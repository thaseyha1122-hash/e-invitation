import prisma from "../config/prisma.js";

export async function logActivity({ userId = null, action, entityType, entityId = null, metadataJson = null, ipAddress = null }) {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        metadataJson,
        ipAddress,
      },
    });
  } catch (error) {
    // Activity logging should never block primary business operations
    console.error("Failed to write activity log:", error.message);
  }
}
