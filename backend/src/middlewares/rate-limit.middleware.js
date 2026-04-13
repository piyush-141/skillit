import rateLimit from "express-rate-limit";

export const companySearchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many company searches. Please try again later.",
  },
});
