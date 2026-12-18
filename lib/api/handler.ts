import { connection, type NextRequest } from "next/server";
import type { z } from "zod";
import { httpError, isHttpError } from "@/lib/http-error";
import { failure } from "@/lib/api/response";

/**
 * Wraps a route so that any error becomes the common JSON response. Errors made
 * with httpError() show their message, anything else is logged and hidden.
 */
export function handler<P = Record<string, never>>(
  work: (request: NextRequest, params: P) => Promise<Response>,
) {
  return async (request: NextRequest, context: { params: Promise<P> }) => {
    // Routes always run per request, never at build. Kept outside the try so
    // that Next.js can end its prerender.
    await connection();
    try {
      return await work(request, await context.params);
    } catch (error) {
      if (isHttpError(error)) return failure(error.message, error.status);
      console.error(error);
      return failure("Something went wrong on the server. Please try again.", 500);
    }
  };
}

export async function readBody(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (typeof body === "object" && body !== null) {
      return body as Record<string, unknown>;
    }
  } catch {}
  throw httpError(400, "The request is not valid.");
}

/** Validates data and throws the first problem as a 400 error. */
export function parseWith<S extends z.ZodType>(
  schema: S,
  data: unknown,
): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) throw httpError(400, result.error.issues[0].message);
  return result.data;
}
