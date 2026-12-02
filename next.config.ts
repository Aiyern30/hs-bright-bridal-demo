import type { NextConfig } from "next";
import { BASE_PATH } from "./lib/hosting";

const config: NextConfig = {
  output: "export",
  basePath: BASE_PATH,
  trailingSlash: true,
  devIndicators: false,
  agentRules: false,
  images: { unoptimized: true },
};

export default config;
