import { API_BASE_URL, getStoredToken } from "../services/api";

function compressImageFile(file, maxWidth = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadPublicSiteImage(file) {
  const token = getStoredToken();
  if (token) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("purpose", "TEMPLATE");
      formData.append("folder", "public-site");
      const res = await fetch(`${API_BASE_URL}/media/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.url) return json.data.url;
      } else {
        const err = await res.json().catch(() => ({}));
        console.warn("R2 public-site upload failed, falling back to data URL:", err?.message || res.status);
      }
    } catch (err) {
      console.warn("R2 public-site upload error, falling back to data URL:", err?.message || err);
    }
  }
  return compressImageFile(file);
}
