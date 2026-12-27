import { S3Client } from "@aws-sdk/client-s3";
import env from "./env.js";

function normalizeAccountId(raw) {
  return String(raw || "")
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .replace(/^https?:\/\//i, "")
    .replace(/\.r2\.cloudflarestorage\.com.*$/i, "")
    .replace(/\/.*$/, "")
    .trim();
}

export function isR2Configured() {
  return Boolean(
    normalizeAccountId(env.r2.accountId) &&
      env.r2.accessKeyId &&
      env.r2.secretAccessKey &&
      env.r2.bucketName
  );
}

export function getR2Client() {
  if (!isR2Configured()) {
    return null;
  }

  const accountId = normalizeAccountId(env.r2.accountId);

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: {
      accessKeyId: String(env.r2.accessKeyId).trim().replace(/^['"]+|['"]+$/g, ""),
      secretAccessKey: String(env.r2.secretAccessKey).trim().replace(/^['"]+|['"]+$/g, ""),
    },
  });
}
