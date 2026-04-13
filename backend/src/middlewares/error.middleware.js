import { logger } from "../utils/logger.js";

export function notFoundHandler(request, response) {
  response.status(404).json({
    message: `Route ${request.method} ${request.originalUrl} was not found`,
  });
}

export function errorHandler(error, _request, response, _next) {
  const statusCode = error.statusCode ?? 500;
  const message = error.message ?? "Internal server error";

  if (statusCode >= 500) {
    logger.error(message, error);
  } else {
    logger.warn(message, error.details);
  }

  response.status(statusCode).json({
    message,
    details: error.details ?? null,
  });
}
