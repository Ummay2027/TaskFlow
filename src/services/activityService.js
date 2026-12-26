import { getToken } from "./tokenStorage";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function getTaskActivities(taskId) {
  const token = await getToken();

  if (!token) {
    throw new Error("You must be logged in.");
  }

  const response = await fetch(`${API_URL}/api/tasks/${taskId}/activities`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to load task activity history.");
  }

  return data.activities || [];
}
