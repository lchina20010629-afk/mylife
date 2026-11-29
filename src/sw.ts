import type { PrecacheEntry, RuntimeCaching } from "serwist";
import { CacheFirst, ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist } from "serwist";

const scope = self as unknown as {
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
};

function entryUrl(entry: PrecacheEntry | string) {
  return typeof entry === "string" ? entry : entry.url;
}

const precacheEntries = (scope.__SW_MANIFEST ?? []).filter((entry) => {
  const url = entryUrl(entry);
  return (
    url.startsWith("/_next/static/") ||
    url.startsWith("/icons/") ||
    url === "/manifest.webmanifest" ||
    /\.(?:png|svg|ico|woff2?|webmanifest)$/.test(url)
  );
});

const fresh = (cacheName: string, maxEntries: number) =>
  new NetworkFirst({
    cacheName,
    networkTimeoutSeconds: 4,
    plugins: [new ExpirationPlugin({ maxEntries, maxAgeSeconds: 24 * 60 * 60, maxAgeFrom: "last-used" })],
  });

const retiredCaches = [
  "pages",
  "pages-rsc",
  "pages-rsc-prefetch",
  "apis",
  "others",
  "next-data",
  "cross-origin",
  "static-data-assets",
  "static-js-assets",
  "static-style-assets",
  "static-image-assets",
  "static-font-assets",
  "google-fonts-webfonts",
  "google-fonts-stylesheets",
  "next-image",
  "static-audio-assets",
  "static-video-assets",
  "next-static-js-assets",
];

const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: ({ sameOrigin, url: { pathname } }) =>
      sameOrigin &&
      (pathname.startsWith("/api/private/") ||
        pathname.startsWith("/api/journal") ||
        pathname.startsWith("/api/days/") ||
        pathname.startsWith("/api/ingest/") ||
        pathname.startsWith("/diary")),
    handler: new NetworkOnly(),
  },
  {
    matcher: ({ sameOrigin, url: { pathname } }) => sameOrigin && pathname.startsWith("/api/"),
    method: "GET",
    handler: fresh("api-public", 24),
  },
  {
    matcher: ({ request, sameOrigin, url: { pathname } }) =>
      sameOrigin && !pathname.startsWith("/api/") && request.headers.get("RSC") === "1",
    handler: fresh("pages-rsc", 32),
  },
  {
    matcher: ({ request, sameOrigin, url: { pathname } }) =>
      sameOrigin && !pathname.startsWith("/api/") && request.mode === "navigate",
    handler: fresh("pages-html", 24),
  },
  {
    matcher: /\/_next\/static.+/i,
    handler: new CacheFirst({
      cacheName: "next-static",
      plugins: [new ExpirationPlugin({ maxEntries: 128, maxAgeSeconds: 30 * 24 * 60 * 60, maxAgeFrom: "last-used" })],
    }),
  },
  {
    matcher: ({ sameOrigin, url: { pathname } }) => sameOrigin && !pathname.startsWith("/api/"),
    handler: fresh("same-origin", 48),
  },
];

const serwist = new Serwist({
  precacheEntries,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  precacheOptions: { cleanupOutdatedCaches: true },
  runtimeCaching,
});

serwist.addEventListeners();

self.addEventListener("activate", (event: Event) => {
  const extendable = event as Event & { waitUntil(promise: Promise<unknown>): void };
  extendable.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => retiredCaches.includes(key)).map((key) => caches.delete(key))),
    ),
  );
});
