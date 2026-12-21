/**
 * Error from a service call, shaped like the future API errors: a stable
 * `code` for the code and a French `message` for the user.
 *   network: the request failed (offline, server down)
 *   not_found, forbidden, invalid_transition, duplicate_name,
 *   category_has_products, validation, invalid_credentials, account_suspended
 */
export class ServiceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
  }
}
