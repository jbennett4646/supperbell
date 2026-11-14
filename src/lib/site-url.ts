import "server-only";
import { headers } from "next/headers";

// The public address of the site, for QR codes and notification links. Set
// SITE_URL once the app is online; until then it's whatever address this
// request came in on.
export async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// True for addresses only this computer or this Wi-Fi can reach.
export function isPrivateUrl(url: string) {
  const host = new URL(url).hostname;
  return (
    host === "localhost" ||
    host.endsWith(".local") ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  );
}
