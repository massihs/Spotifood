import type { MetadataRoute } from "next";

/** Web app manifest of the site and the dashboard: the home-screen shortcut opens the restaurant's dashboard.
 * Guest pages (/table) link their own manifest, see menu.webmanifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Spotifood",
    short_name: "Spotifood",
    description: "Gestion du restaurant : commandes, caisse, cuisine, menu.",
    id: "/dashboard",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
