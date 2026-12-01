/** Guests' manifest: adding the menu to the home screen reopens the table's menu, not the dashboard. */
export function GET() {
  return Response.json(
    {
      name: "Spotifood",
      short_name: "Spotifood",
      description: "Menu, commande et paiement à table.",
      id: "/table",
      start_url: "/table",
      scope: "/",
      display: "standalone",
      orientation: "portrait",
      background_color: "#ffffff",
      theme_color: "#ffffff",
      icons: [
        { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
