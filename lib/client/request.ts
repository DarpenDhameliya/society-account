import type { ApiResponse } from "@/types";

export type Endpoint = { method: "POST" | "PUT" | "DELETE"; url: string };

/** Calls an API route from the browser and never throws. */
export async function request(
  { method, url }: Endpoint,
  body?: Record<string, unknown>,
): Promise<ApiResponse> {
  try {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body && JSON.stringify(body),
    });
    return await response.json();
  } catch {
    return {
      success: false,
      message: "Could not reach the server. Check your internet and try again.",
    };
  }
}
