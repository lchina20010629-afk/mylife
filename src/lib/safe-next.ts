export function safeNext(value: string | null | undefined, fallback = "/diary") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) return fallback;
  if (value.startsWith("/login")) return fallback;
  return value;
}
