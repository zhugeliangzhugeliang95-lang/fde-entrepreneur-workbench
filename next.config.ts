import type { NextConfig } from "next";

const config: NextConfig = {
  allowedDevOrigins: ["terminal.local"],
  async headers() {
    return [{
      source: "/sw.js",
      headers: [
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        { key: "Cache-Control", value: "no-cache, max-age=0, must-revalidate" },
        { key: "Service-Worker-Allowed", value: "/" },
        { key: "X-Content-Type-Options", value: "nosniff" }
      ]
    }];
  }
};
export default config;
