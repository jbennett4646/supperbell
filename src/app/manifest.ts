import type { MetadataRoute } from "next";

// Lets guests add their order page to the home screen, which is what turns on
// notifications for iPhone. No start_url, so the icon opens the page they
// added (their order), not the home page.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Supper Bell",
    short_name: "Supper Bell",
    description: "Order from the line. Wait from the hayride.",
    display: "standalone",
    background_color: "#F6EFD9",
    theme_color: "#1F3A2E",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
