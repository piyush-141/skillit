import { asyncHandler } from "../utils/async-handler.js";
import { signAccessToken } from "../utils/jwt.js";
import { authenticateGoogleUser, loginUser, registerUser } from "../services/auth.service.js";
import { buildUserProfile } from "../services/user.service.js";

async function respondWithAuth(response, user) {
  const token = signAccessToken(user._id.toString());
  const profile = await buildUserProfile(user);

  response.status(200).json({
    token,
    user: profile,
  });
}

export const register = asyncHandler(async (request, response) => {
  const user = await registerUser(request.body);
  await respondWithAuth(response, user);
});

export const login = asyncHandler(async (request, response) => {
  const user = await loginUser(request.body);
  await respondWithAuth(response, user);
});

export const googleLogin = asyncHandler(async (request, response) => {
  const user = await authenticateGoogleUser(request.body.credential);
  await respondWithAuth(response, user);
});

export const me = asyncHandler(async (request, response) => {
  const user = await buildUserProfile(request.user);
  response.json({ user });
});
