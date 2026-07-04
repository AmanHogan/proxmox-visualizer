/** Unwraps `error.cause` chains (undici wraps the real reason there) into one readable string. */

/**
 * Narrows an unknown value to an object exposing an optional `code` string, as
 * Node's system errors (ECONNREFUSED, ETIMEDOUT, etc.) do.
 * @param value the value to check
 * @returns the value's `code` property if present
 */
function getErrorCode(value: unknown): string | undefined {
  if (typeof value === "object" && value !== null && "code" in value) {
    const code = (value as { code: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

/**
 * Builds a readable message from an error, walking its `cause` chain — undici's
 * top-level `fetch failed` message hides the actual reason (connection refused,
 * DNS failure, TLS error, timeout) one level down in `.cause`.
 * @param error the caught error, of unknown shape
 * @returns a readable, single-line description
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) {
    return "Unreachable";
  }

  if (error.name === "AbortError") {
    return "Timed out";
  }

  const parts = [error.message];
  let cause: unknown = error.cause;
  while (cause instanceof Error) {
    const code = getErrorCode(cause);
    parts.push(code ? `${cause.message} (${code})` : cause.message);
    cause = cause.cause;
  }
  return parts.join(": ");
}
