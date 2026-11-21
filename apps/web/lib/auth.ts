// Lightweight token storage: cookie for middleware routing plus local read for API Bearer headers.
// MVP approach; production can move to httpOnly cookies with a route-handler proxy.
import { tokenCookieName } from "@/lib/auth-cookie";

function tokenKey(): string {
  return tokenCookieName(window.location.host);
}

export function setToken(token: string) {
  if (typeof document === "undefined") return;
  // 7 days, SameSite=Lax
  document.cookie = `${tokenKey()}=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function getToken(): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${tokenKey()}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function clearToken() {
  if (typeof document === "undefined") return;
  document.cookie = `${tokenKey()}=; path=/; max-age=0`;
}
