import prisma from "../config/prisma.js";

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
