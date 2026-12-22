export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const send = (res, data, { status = 200, message = 'OK', meta } = {}) =>
  res.status(status).json({ success: true, message, data, meta });
