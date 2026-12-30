import type { NextConfig } from "next";

// "export" builds plain files, so GitHub Pages can host the app for free.
// GitHub Pages serves it from a subfolder; the deploy workflow passes that in.
const config: NextConfig = {
  output: "export",
  basePath: process.env.PAGES_BASE_PATH ?? "",
};

export default config;
