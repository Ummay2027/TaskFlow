import { getToken } from "./tokenStorage";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function getTaskActivities(taskId) {
  const token = await getToken();

  if (!token) {
    throw new Error("You must be logged in to view task activity.");
  }

  if (!taskId) {
    throw new Error("Task ID is required.");
  }

  const response = await fetch(`${API_URL}/api/tasks/${taskId}/activities`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to load task activities.");
  }

  return Array.isArray(data) ? data : data.activities || [];
}
