import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/app-error.js";

export async function registerUser({ name, email, password, preferredDomains }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    preferredDomains,
  });

  return user;
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await user.comparePassword(password);
  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  return user;
}

export async function authenticateGoogleUser(credential) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError("Google sign-in is not configured on the server", 500);
  }

  const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  if (!payload?.email) {
    throw new AppError("Google account email is unavailable", 400);
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name: payload.name ?? email.split("@")[0],
      email,
      googleId: payload.sub,
      password: null,
      preferredDomains: [],
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    await user.save();
  }

  return user;
}
