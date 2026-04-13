import { User } from "../models/User.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { AppError } from "../utils/app-error.js";

export async function requireAuth(request, _response, next) {
  try {
    const authHeader = request.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      throw new AppError("Authentication required", 401);
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      throw new AppError("User not found", 401);
    }

    request.user = user;
    next();
  } catch (error) {
    next(new AppError("Invalid or expired token", 401, error.message));
  }
}
