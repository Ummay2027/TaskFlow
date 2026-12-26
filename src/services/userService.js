import * as FileSystem from "expo-file-system/legacy";
import { getToken } from "./tokenStorage";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function request(endpoint, options = {}) {
  const token = await getToken();

  if (!token) {
    throw new Error("You must be logged in.");
  }

  const response = await fetch(`${API_URL}/api/auth${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to process request.");
  }

  return data;
}

// Admin: Get everyone
export async function getTeamMembers() {
  const data = await request("/users");
  return data.users;
}

// Manager: Get only assigned employees
export async function getManagerTeam() {
  const data = await request("/team");
  return data.users;
}

// Admin: Promote or change an employee's role
export async function updateUserRole(userId, role) {
  return request(`/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

// Admin: Assign an employee to a manager, or remove the assignment
export async function assignEmployeeToManager(userId, managerId) {
  return request(`/users/${userId}/manager`, {
    method: "PATCH",
    body: JSON.stringify({ managerId }),
  });
}

// Update the logged-in user's own profile
export async function updateMyProfile(profileData) {
  return request("/profile", {
    method: "PATCH",
    body: JSON.stringify(profileData),
  });
}

// Get a secure Cloudinary upload signature
export async function getAvatarUploadSignature() {
  return request("/avatar-signature", {
    method: "GET",
  });
}

// Upload an image to Cloudinary
export async function uploadAvatar(imageUri) {
  const uploadInfo = await getAvatarUploadSignature();

  const uploadUrl = `https://api.cloudinary.com/v1_1/${uploadInfo.cloudName}/image/upload`;

  const result = await FileSystem.uploadAsync(uploadUrl, imageUri, {
    httpMethod: "POST",
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: "file",
    mimeType: "image/jpeg",
    parameters: {
      api_key: String(uploadInfo.apiKey),
      timestamp: String(uploadInfo.timestamp),
      signature: String(uploadInfo.signature),
      folder: String(uploadInfo.folder),
    },
  });

  const data = JSON.parse(result.body);

  if (result.status < 200 || result.status >= 300) {
    throw new Error(data.error?.message || "Photo upload failed.");
  }

  return data.secure_url;
}
