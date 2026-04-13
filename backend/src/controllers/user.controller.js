import { asyncHandler } from "../utils/async-handler.js";
import { removeUserItem, saveUserItem, updateUserPreferences } from "../services/user.service.js";

export const updatePreferences = asyncHandler(async (request, response) => {
  const user = await updateUserPreferences(request.user._id, request.body.preferredDomains);
  response.json({ user });
});

export const saveItem = asyncHandler(async (request, response) => {
  const user = await saveUserItem(request.user._id, request.body.itemType, request.body.itemId);
  response.json({ user });
});

export const removeItem = asyncHandler(async (request, response) => {
  const user = await removeUserItem(request.user._id, request.body.itemType, request.body.itemId);
  response.json({ user });
});
