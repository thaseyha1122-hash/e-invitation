import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function seoVerificationPlugin(verificationToken) {
  return {
    name: "seo-verification-meta",
    transformIndexHtml(html) {
      if (!verificationToken) return html;
      const safeToken = String(verificationToken).replace(/"/g, "&quot;");
      const metaTag = `    <meta name="google-site-verification" content="${safeToken}" />\n`;
      return html.replace("</head>", `${metaTag}  </head>`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoVerificationPlugin(env.VITE_GOOGLE_SITE_VERIFICATION),
    ],
    build: {
      target: "es2020",
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return undefined;
            if (id.includes("react-router-dom") || id.includes("react-dom") || id.includes("/react/")) {
              return "vendor-react";
            }
            if (id.includes("framer-motion")) {
              return "vendor-motion";
            }
            if (id.includes("lucide-react")) {
              return "vendor-icons";
            }
            return undefined;
          },
        },
      },
    },
    server: {
      host: true,
      proxy: {
        "/api": {
          target: "http://localhost:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
