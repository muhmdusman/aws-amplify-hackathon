import type { MetadataRoute } from "next";

/** Lets a phone add Nodal to its home screen; with lessons saved, it opens offline. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nodal: understand science by watching it work",
    short_name: "Nodal",
    description: "Free guided physics lessons for students aged about 13 to 18. Watch each idea happen, then change it yourself.",
    start_url: "/learn",
    scope: "/",
    display: "standalone",
    background_color: "#eef3f6",
    theme_color: "#13315c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
