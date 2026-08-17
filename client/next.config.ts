import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Fix for monorepo: create-next-app ran `git init` inside client/, so Turbopack
  // detects client/ as the workspace root. Setting turbopack.root to the monorepo
  // root (roof-estimator/) allows it to find node_modules correctly.
  turbopack: {
    root: path.resolve(__dirname, ".."),
  },
};

export default nextConfig;
