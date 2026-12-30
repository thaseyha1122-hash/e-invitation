import prisma from "../config/prisma.js";
import { getEntitlementsMap } from "./hybridPricing.js";
import { getAllPricingPackages, resolvePackageTemplateIds } from "./pricingPackages.js";

const ACCESS_KEY = "customer_template_access";

export async function getTemplateAccessMap() {
  const row = await prisma.platformSetting.findUnique({ where: { key: ACCESS_KEY } });
  const value = row?.valueJson;
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return value;
}

export async function getCustomerAssignedTemplateIds(customerId) {
  if (!customerId) return [];
  const map = await getTemplateAccessMap();
  const list = map[customerId];
  return Array.isArray(list) ? Array.from(new Set(list.filter(Boolean))) : [];
}

export async function setCustomerAssignedTemplateIds(customerId, templateIds) {
  const map = await getTemplateAccessMap();
  const nextIds = Array.from(new Set((templateIds || []).map(String).filter(Boolean)));
  const nextMap = { ...map, [customerId]: nextIds };

  await prisma.platformSetting.upsert({
    where: { key: ACCESS_KEY },
    update: { valueJson: nextMap },
    create: { key: ACCESS_KEY, valueJson: nextMap },
  });

  return nextIds;
}

export async function getCustomerAllowedTemplateSet(customerId, eligibleTemplates = null) {
  if (!customerId) {
    return { assignedIds: [], purchasedIds: [], packageSlugs: [], allowedSet: new Set() };
  }

  const [assignedIds, entitlementsMap, allPackages] = await Promise.all([
    getCustomerAssignedTemplateIds(customerId),
    getEntitlementsMap(),
    getAllPricingPackages(),
  ]);

  const ent = entitlementsMap[customerId] || {};
  const purchasedIds = Array.isArray(ent.templateIds) ? ent.templateIds.map(String) : [];
  const packageSlugs = Array.isArray(ent.packageSlugs) ? ent.packageSlugs.map(String) : [];

  const allowedSet = new Set([...assignedIds, ...purchasedIds]);

  if (packageSlugs.length > 0) {
    const templates =
      eligibleTemplates ||
      (await prisma.template.findMany({
        where: { isActive: true, isArchived: false },
        select: { id: true, isPublished: true, isArchived: true, isActive: true },
      }));

    for (const slug of packageSlugs) {
      const pkg = allPackages.find((p) => p.slug === slug && p.status !== "ARCHIVED");
      if (!pkg) continue;
      const pkgTplIds = resolvePackageTemplateIds(pkg, allPackages, templates);
      for (const id of pkgTplIds) {
        allowedSet.add(id);
      }
    }
  }

  return { assignedIds, purchasedIds, packageSlugs, allowedSet };
}

export function canUserAccessTemplate(user, template, allowedSet) {
  if (!template || template.isActive === false) return false;
  if (user?.role === "ADMIN") return true;
  if (allowedSet && allowedSet.has(template.id)) return true;
  if (template.isPublished && !template.isArchived && !template.isPremium) return true;
  return false;
}
