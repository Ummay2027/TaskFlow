import { getToken } from "./tokenStorage";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Shared request handler
async function request(endpoint, options = {}) {
  const token = await getToken();

  if (!token) {
    throw new Error("You must be logged in to manage tasks.");
  }

  const response = await fetch(`${API_URL}/api/tasks${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

// Create a task
export async function createTask(taskData) {
  return request("/", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

// Get all tasks
<<<<<<< Updated upstream
export async function getTasks() {
  return request("/", {
=======

export async function getTasks(page = 1, limit = 10, filters = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (filters.search?.trim()) {
    params.append("search", filters.search.trim());
  }

  if (filters.status) {
    params.append("status", filters.status);
  }

  if (filters.priority) {
    params.append("priority", filters.priority);
  }

  return request(`/?${params.toString()}`, {
>>>>>>> Stashed changes
    method: "GET",
  });
}

// Update a task
export async function updateTask(taskId, updates) {
  return request(`/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

// Delete a task
export async function deleteTask(taskId) {
  return request(`/${taskId}`, {
    method: "DELETE",
  });
}
