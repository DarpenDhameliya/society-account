/** An error with an HTTP status and a message that is safe to show to the user. */
export type HttpError = Error & { status: number; expose: true };

export function httpError(status: number, message: string): HttpError {
  return Object.assign(new Error(message), { status, expose: true as const });
}

export function isHttpError(error: unknown): error is HttpError {
  return error instanceof Error && "expose" in error && "status" in error;
}
