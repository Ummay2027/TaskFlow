import { getToken } from "./tokenStorage";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function request(endpoint, options = {}) {
  const token = await getToken();

  if (!token) {
    throw new Error("You must be logged in.");
  }

  const response = await fetch(`${API_URL}/api/notifications${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to process notification request.");
  }

  return data;
}

// Get notifications with pagination.
export async function getNotifications(page = 1, limit = 20) {
  return request(`/?page=${page}&limit=${limit}`);
}

// Get unread notification count.
export async function getUnreadNotificationCount() {
  return request("/unread-count");
}

// Mark one notification as read.
export async function markNotificationAsRead(notificationId) {
  return request(`/${notificationId}/read`, {
    method: "PATCH",
  });
}

// Mark all notifications as read.
export async function markAllNotificationsAsRead() {
  return request("/read-all", {
    method: "PATCH",
  });
}
