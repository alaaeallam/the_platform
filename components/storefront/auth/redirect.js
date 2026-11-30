// Where to go after signing in: the page the user was bounced from
// (NextAuth's ?callbackUrl=…) when it's on this site, otherwise home.
export function afterLoginPath() {
  if (typeof window === "undefined") return "/";
  const raw = new URLSearchParams(window.location.search).get("callbackUrl");
  if (!raw) return window.location.pathname === "/login" ? "/" : null;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    return url.pathname + url.search;
  } catch {
    return "/";
  }
}
