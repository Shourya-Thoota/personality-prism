// Errors that are safe to return to a client. Anything else becomes a plain
// 500 so provider messages and internal details never reach the browser.
export class HttpError extends Error {
  constructor(status, message, code, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function toErrorResponse(error) {
  if (error instanceof HttpError) {
    return {
      status: error.status,
      body: {
        error: error.message,
        ...(error.code ? { code: error.code } : {}),
        ...(error.details ? { details: error.details } : {}),
      },
    };
  }
  return { status: 500, body: { error: 'Internal server error' } };
}
