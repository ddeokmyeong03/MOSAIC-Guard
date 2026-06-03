import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_TELEMETRY_DISABLED: "1",
  },
  // 폐쇄망 배포용 standalone 빌드 — Node.js만 있으면 실행 가능
  output: "standalone",
};

export default nextConfig;
