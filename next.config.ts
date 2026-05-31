import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Render 등 외부 배포 환경에서 텔레메트리 비활성화
  env: {
    NEXT_TELEMETRY_DISABLED: "1",
  },
};

export default nextConfig;
