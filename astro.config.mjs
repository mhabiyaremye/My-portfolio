import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://mustakim-dev-portfolio.netlify.app",
  integrations: [react()],
  output: "static",
});
