const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const getToken = () => localStorage.getItem("token");

export const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`,
    );
  }

  return result;
};

export const authAPI = {
  register: (data) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: () => apiRequest("/auth/me"),
};

export const conversationAPI = {
  getAll: () => apiRequest("/conversations"),

  create: (title = "New Conversation") =>
    apiRequest("/conversations", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),

  getMessages: (conversationId) =>
    apiRequest(`/conversations/${conversationId}/messages`),

  rename: (conversationId, title) =>
    apiRequest(`/conversations/${conversationId}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }),

  delete: (conversationId) =>
    apiRequest(`/conversations/${conversationId}`, {
      method: "DELETE",
    }),
};
