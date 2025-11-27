const DEFAULT_PUBLIC_BASE_URL = process.env.NEXT_PUBLIC_API_BASE || "https://financial-production-7adf.up.railway.app";
const DEFAULT_SERVER_BASE_URL =
  process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE || "https://financial-production-7adf.up.railway.app";
const AUTH_COOKIE_NAME = "fm-auth-token";
const DEFAULT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

type JwtPayload = {
  exp?: number | string;
};

const TOKEN_EXPIRY_LEEWAY_SECONDS = 30;

function normalizeBase64(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  return normalized.padEnd(normalized.length + paddingLength, "=");
}

function decodeBase64ToString(base64: string) {
  if (typeof window === "undefined") {
    const bufferCtor = (globalThis as any)?.Buffer;
    if (bufferCtor) {
      return bufferCtor.from(base64, "base64").toString("utf-8");
    }
    return "";
  }

  if (typeof atob === "function") {
    return atob(base64);
  }

  // Fallback for uncommon environments
  const bufferCtor = (globalThis as any)?.Buffer;
  if (bufferCtor) {
    return bufferCtor.from(base64, "base64").toString("utf-8");
  }

  return "";
}

function parseJwtPayload(token: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;

  try {
    const payloadSegment = normalizeBase64(parts[1]);
    const decoded = decodeBase64ToString(payloadSegment);
    return JSON.parse(decoded) as JwtPayload;
  } catch (error) {
    console.warn("Unable to parse JWT payload:", error);
    return null;
  }
}

function isTokenExpired(token: string, leeway = TOKEN_EXPIRY_LEEWAY_SECONDS) {
  const payload = parseJwtPayload(token);
  if (!payload) return false;

  const expValue =
    typeof payload.exp === "string" ? Number.parseInt(payload.exp, 10) : payload.exp;

  if (!expValue || Number.isNaN(expValue)) return false;

  const nowInSeconds = Math.floor(Date.now() / 1000);
  return expValue <= nowInSeconds + leeway;
}

let logoutInFlight: Promise<void> | null = null;

async function triggerLogout(reason: "expired" | "unauthorized") {
  if (logoutInFlight) {
    return logoutInFlight;
  }

  const performLogout = async () => {
    if (typeof window === "undefined") {
      try {
        await clearAuthTokenCookie();
      } catch (error) {
        console.warn(`Failed to clear auth token cookie after ${reason} token handling:`, error);
      }
      return;
    }

    await logout();

    if (reason === "expired" || reason === "unauthorized") {
      try {
        const { pathname, search } = window.location;
        if (pathname !== "/login") {
          const redirectTarget = encodeURIComponent(`${pathname}${search}`);
          window.location.replace(`/login?redirectTo=${redirectTarget}`);
        }
      } catch (error) {
        console.warn("Failed to redirect after automatic logout:", error);
      }
    }
  };

  logoutInFlight = performLogout().finally(() => {
    logoutInFlight = null;
  });

  return logoutInFlight;
}

function resolveUrl(endpoint: string) {
  const isServer = typeof window === "undefined";
  const baseUrl = isServer ? DEFAULT_SERVER_BASE_URL : DEFAULT_PUBLIC_BASE_URL;
  if (endpoint.startsWith("http")) return endpoint;
  return `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
}

function readCookieFromDocument(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const pattern = new RegExp(`(?:^|; )${name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&")}=([^;]*)`);
  const match = document.cookie.match(pattern);
  return match ? decodeURIComponent(match[1]) : undefined;
}

async function getAuthTokenFromCookies(): Promise<string | undefined> {
  let token: string | undefined;

  if (typeof window !== "undefined") {
    token = readCookieFromDocument(AUTH_COOKIE_NAME);
  } else {
    try {
      const { cookies } = await import("next/headers");
      const cookieStore = await await cookies();
      token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    } catch {
      token = undefined;
    }
  }

  if (!token) return undefined;

  if (isTokenExpired(token)) {
    await triggerLogout("expired");
    return undefined;
  }

  return token;
}

async function setAuthTokenCookie(token: string, maxAgeSeconds = DEFAULT_COOKIE_MAX_AGE_SECONDS) {
  if (typeof window !== "undefined") {
    document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
    return;
  }

  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await await cookies();
    cookieStore.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      maxAge: maxAgeSeconds,
      path: "/",
      sameSite: "lax",
      httpOnly: false,
    });
  } catch (error) {
    console.warn("Unable to persist auth token on the server:", error);
  }
}

export async function getAuthToken() {
  return getAuthTokenFromCookies();
}

async function clearAuthTokenCookie() {
  if (typeof window !== "undefined") {
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; SameSite=Lax`;
    return;
  }

  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await await cookies();
    cookieStore.set({
      name: AUTH_COOKIE_NAME,
      value: "",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
      sameSite: "lax",
      httpOnly: false,
    });
  } catch (error) {
    console.warn("Unable to clear auth token on the server:", error);
  }
}

type FetchFallbackOptions = RequestInit & {
  suppressWarnings?: boolean;
};

export async function fetchWithFallback<T>(
  endpoint: string,
  fallback: T,
  options: FetchFallbackOptions = {}
): Promise<T> {
  const { suppressWarnings, ...fetchOptions } = options;
  const url = resolveUrl(endpoint);

  try {
    const headers = new Headers(fetchOptions.headers ?? {});
    const token = await getAuthTokenFromCookies();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, {
      ...fetchOptions,
      cache: "no-store",
      headers,
    });

    if (response.status === 401) {
      await triggerLogout("unauthorized");
      throw new Error("Unauthorized");
    }

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = (await response.json()) as T;
    return data;
  } catch (error) {
    if (!suppressWarnings) {
      console.warn(`Falling back to static data for ${url}:`, error);
    }
    return fallback;
  }
}

// lib/api.ts
export type AddDataOptions = RequestInit & {
  /**
   * Optional bearer token to attach to the Authorization header.
   * If omitted, the token stored in cookies will be used when available.
   */
  token?: string;
  /**
   * If true, the function will return undefined instead of throwing on network error.
   * Use sparingly — callers usually prefer to catch thrown errors.
   */
  suppressErrors?: boolean;
};

export async function AddData<T>(
  endpoint: string,
  payload?: unknown,
  options: AddDataOptions = {}
): Promise<T | undefined> {
  const { token, suppressErrors, ...fetchOptions } = options;
  const url = resolveUrl(endpoint);

  try {
    const headers = new Headers(fetchOptions.headers ?? {});
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const finalToken = token ?? (await getAuthTokenFromCookies());
    if (finalToken && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${finalToken}`);
    }

    const response = await fetch(url, {
      method: "POST",
      ...fetchOptions,
      body: payload !== undefined ? JSON.stringify(payload) : fetchOptions.body,
      headers,
      cache: "no-store",
    });

    if (response.status === 401) {
      const text = await response.text().catch(() => "");
      await triggerLogout("unauthorized");
      const err = new Error("Your session has expired. Please sign in again.");
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      const err = new Error(
        `Request failed: ${response.status} ${response.statusText}${text ? ` - ${text}` : ""}`
      );
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }

    if (response.status === 204) return undefined;

    const data = (await response.json()) as T;
    return data;
  } catch (error) {
    if (suppressErrors) {
      console.warn(`AddData suppressed error for ${url}:`, error);
      return undefined;
    }
    throw error;
  }
}

export type UpdateDataOptions = AddDataOptions & {
  method?: "PUT" | "PATCH";
};

export async function UpdateData<T>(
  endpoint: string,
  payload?: unknown,
  options: UpdateDataOptions = {}
): Promise<T | undefined> {
  const { token, suppressErrors, method = "PUT", ...fetchOptions } = options;
  const url = resolveUrl(endpoint);

  try {
    const headers = new Headers(fetchOptions.headers ?? {});
    if (payload !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const finalToken = token ?? (await getAuthTokenFromCookies());
    if (finalToken && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${finalToken}`);
    }

    const response = await fetch(url, {
      method,
      ...fetchOptions,
      body:
        payload !== undefined ? JSON.stringify(payload) : fetchOptions.body,
      headers,
      cache: "no-store",
    });

    if (response.status === 401) {
      const text = await response.text().catch(() => "");
      await triggerLogout("unauthorized");
      const err = new Error("Your session has expired. Please sign in again.");
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      const err = new Error(
        `Request failed: ${response.status} ${response.statusText}${
          text ? ` - ${text}` : ""
        }`
      );
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }

    if (response.status === 204) return undefined;

    const text = await response.text().catch(() => "");
    if (!text) return undefined;
    try {
      return JSON.parse(text) as T;
    } catch (parseError) {
      throw new Error(
        `Failed to parse JSON response from ${url}: ${
          (parseError as Error).message
        }`
      );
    }
  } catch (error) {
    if (suppressErrors) {
      console.warn(`UpdateData suppressed error for ${url}:`, error);
      return undefined;
    }
    throw error;
  }
}

export type DeleteDataOptions = RequestInit & {
  token?: string;
  suppressErrors?: boolean;
};

export async function DeleteData(
  endpoint: string,
  options: DeleteDataOptions = {}
): Promise<void> {
  const { token, suppressErrors, ...fetchOptions } = options;
  const url = resolveUrl(endpoint);

  try {
    const headers = new Headers(fetchOptions.headers ?? {});

    const finalToken = token ?? (await getAuthTokenFromCookies());
    if (finalToken && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${finalToken}`);
    }

    const response = await fetch(url, {
      method: "DELETE",
      ...fetchOptions,
      headers,
      cache: "no-store",
    });

    if (response.status === 401) {
      const text = await response.text().catch(() => "");
      await triggerLogout("unauthorized");
      const err = new Error("Your session has expired. Please sign in again.");
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      const err = new Error(
        `Request failed: ${response.status} ${response.statusText}${
          text ? ` - ${text}` : ""
        }`
      );
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }
  } catch (error) {
    if (suppressErrors) {
      console.warn(`DeleteData suppressed error for ${url}:`, error);
      return;
    }
    throw error;
  }
}

export type LoanInstallmentPayload = {
  loanId: string | number;
  accountId: string | number;
  amount: number;
  note?: string;
  paidAt?: string;
};

export async function payLoanInstallment({
  loanId,
  accountId,
  amount,
  note,
  paidAt,
}: LoanInstallmentPayload) {
  if (loanId === undefined || loanId === null || loanId === "") {
    throw new Error("Loan id is required to record an installment.");
  }

  const numericAccountId =
    typeof accountId === "string" ? Number.parseInt(accountId, 10) : accountId;

  if (!Number.isFinite(numericAccountId)) {
    throw new Error("Account id must be a valid number.");
  }

  const payload: Record<string, unknown> = {
    accountId: numericAccountId,
    amount,
  };

  if (note) {
    payload.note = note;
  }

  if (paidAt) {
    payload.paidAt = paidAt;
  }

  return AddData(`/api/loans/${loanId}/installments`, payload);
}

type LoginPayload = {
  username: string;
  password: string;
};

type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
};

function extractTokenFromResponse(data: any): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  if (typeof data.token === "string") return data.token;
  if (typeof data.accessToken === "string") return data.accessToken;
  if (typeof data.jwt === "string") return data.jwt;
  if (typeof data.authenticationToken === "string") return data.authenticationToken;

  const nestedKey = ["data", "result", "payload"].find(
    (key) => data[key] && typeof data[key] === "object"
  );
  if (nestedKey) {
    return extractTokenFromResponse(data[nestedKey]);
  }

  return undefined;
}

async function postJson<T>(endpoint: string, body: unknown): Promise<T> {
  const url = resolveUrl(endpoint);
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const text = await response.text().catch(() => "");
  const parseJson = () => {
    try {
      return text ? (JSON.parse(text) as T) : ({} as T);
    } catch (error) {
      throw new Error(`Failed to parse JSON response from ${endpoint}: ${(error as Error).message}`);
    }
  };

  if (!response.ok) {
    const errorPayload = text || response.statusText;
    throw new Error(`Request failed: ${response.status} ${errorPayload}`);
  }

  return parseJson();
}

export async function login(payload: LoginPayload) {
  const data = await postJson<any>("/api/auth/login", payload);
  const token = extractTokenFromResponse(data);
  if (!token) {
    throw new Error("Login succeeded but no token was returned by the server.");
  }
  await setAuthTokenCookie(token);
  return data;
}

export async function register(payload: RegisterPayload) {
  const data = await postJson<any>("/api/auth/register", payload);
  const token = extractTokenFromResponse(data);
  if (token) {
    await setAuthTokenCookie(token);
  }
  return data;
}

export async function logout() {
  try {
    const response = await fetch(resolveUrl("/api/auth/logout"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok && response.status !== 404) {
      console.warn(`Logout endpoint responded with ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.warn("Logout request failed:", error);
  } finally {
    await clearAuthTokenCookie();
  }
}

export const authTokenCookieName = AUTH_COOKIE_NAME;
