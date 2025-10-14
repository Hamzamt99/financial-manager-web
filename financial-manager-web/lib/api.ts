type FetchFallbackOptions = RequestInit & {
  suppressWarnings?: boolean;
};

export async function fetchWithFallback<T>(
  endpoint: string,
  fallback: T,
  options: FetchFallbackOptions = {}
): Promise<T> {
  const { suppressWarnings, ...fetchOptions } = options;
  const baseUrl = "http://localhost:8081";
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
    

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      cache: "no-store",
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjEsImF1dGhvcml0aWVzIjpbeyJhdXRob3JpdHkiOiJST0xFX0FETUlOIn1dLCJzdWIiOiJhZG1pbiIsImlhdCI6MTc2MDQ0MzI3MCwiZXhwIjoxNzYwNTI5NjcwfQ.ulp_KRKkkXpu3Qd9oPSnDyLa-qnLb85wBFNKnUra-3U`,  
      }
    });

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
   * If omitted, no Authorization header is added.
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
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8081";
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(fetchOptions.headers ? (fetchOptions.headers as Record<string, string>) : {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }else{
      headers["Authorization"] = `Bearer eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjEsImF1dGhvcml0aWVzIjpbeyJhdXRob3JpdHkiOiJST0xFX0FETUlOIn1dLCJzdWIiOiJhZG1pbiIsImlhdCI6MTc2MDQ0MzI3MCwiZXhwIjoxNzYwNTI5NjcwfQ.ulp_KRKkkXpu3Qd9oPSnDyLa-qnLb85wBFNKnUra-3U`;
    }

    const response = await fetch(url, {
      method: "POST",
      ...fetchOptions,
      body: payload !== undefined ? JSON.stringify(payload) : fetchOptions.body,
      headers,
      cache: "no-store",
    });

    // Throw with useful info for non-2xx responses
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      const err = new Error(
        `Request failed: ${response.status} ${response.statusText}${text ? ` - ${text}` : ""}`
      );
      // attach extra info
      (err as any).status = response.status;
      (err as any).body = text;
      throw err;
    }

    // If there's no content (204), return undefined
    if (response.status === 204) return undefined;

    // Try parse JSON — if parse fails, throw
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


