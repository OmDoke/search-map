import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Weekend Map",
    description: "Where Maharashtra goes this weekend",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F4",
    theme_color: "#0F4D3A",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
