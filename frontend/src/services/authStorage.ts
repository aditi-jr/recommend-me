import type { AuthUser, UserProfile } from "@/services/api";

const AUTH_STORAGE_KEY = "recommendme-auth-session-v1";

export interface AuthSession {
  token: string;
  user: AuthUser;
  profile?: UserProfile;
}

interface DecodedTokenPayload {
  sub?: string;
  exp?: number;
  iat?: number;
  sid?: string | null;
}

function base64UrlDecode(segment: string): string {
  const padded = segment + "=".repeat((4 - (segment.length % 4)) % 4);
  const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  try {
    const binary = atob(base64);
    let result = "";
    for (let i = 0; i < binary.length; i++) {
      result += String.fromCharCode(binary.charCodeAt(i));
    }
    // Convert to UTF-8 string (handles non-ASCII safely).
    return decodeURIComponent(escape(result));
  } catch {
    return "";
  }
}

function decodeTokenPayload(token: string): DecodedTokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  // Standard JWT (Supabase): header.payload.signature — payload is at index 1.
  // Legacy custom token: payload.signature — payload is at index 0.
  const payloadSegment = parts.length >= 3 ? parts[1] : parts[0];
  if (!payloadSegment) return null;

  const json = base64UrlDecode(payloadSegment);
  if (!json) return null;

  try {
    const parsed = JSON.parse(json) as DecodedTokenPayload;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeTokenPayload(token);
  if (!payload || typeof payload.exp !== "number") {
    return true;
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds;
}

export function getAuthSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token || !parsed?.user) return null;
    if (isTokenExpired(parsed.token)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  const session = getAuthSession();
  return session?.token || null;
}

export function saveAuthSession(session: AuthSession): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function isAuthenticated(): boolean {
  return Boolean(getAuthSession());
}
