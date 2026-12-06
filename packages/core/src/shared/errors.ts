// One error type for every rule a service checks. Routes turn it into JSON with the same code,
// and pages show the message from the "errors" section of the language file.
export class AppError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number = 400,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export const notFound = (what = 'not_found') => new AppError(what, 404);
export const forbidden = (code = 'forbidden') => new AppError(code, 403);
