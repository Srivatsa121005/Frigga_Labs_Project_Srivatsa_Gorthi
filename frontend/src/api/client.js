const TOKEN_KEY = "devtrack.token";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export async function request(path, { method = "GET", body, signal } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Could not reach DevTrack. Check the server connection and try again.", 0);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/auth/login") && !path.startsWith("/auth/register")) {
      window.dispatchEvent(new CustomEvent("devtrack:session-expired"));
    }
    throw new ApiError(payload.message || "Something went wrong. Please try again.", response.status, payload);
  }
  return payload;
}

export const authApi = {
  login: (credentials) => request("/auth/login", { method: "POST", body: credentials }),
  register: (details) => request("/auth/register", { method: "POST", body: details }),
  me: () => request("/auth/me"),
};

export const issueApi = {
  list: (params = {}) => request(`/issues?${new URLSearchParams(params)}`),
  get: (id) => request(`/issues/${id}`),
  create: (input) => request("/issues", { method: "POST", body: input }),
  update: (id, input) => request(`/issues/${id}`, { method: "PUT", body: input }),
  remove: (id) => request(`/issues/${id}`, { method: "DELETE" }),
  assign: (id, assignedTo) => request(`/issues/${id}/assign`, { method: "PATCH", body: { assignedTo } }),
  comments: (id) => request(`/issues/${id}/comments`),
  addComment: (id, text) => request(`/issues/${id}/comments`, { method: "POST", body: { text } }),
};

export const dashboardApi = {
  stats: () => request("/dashboard/stats"),
};

export const usersApi = {
  list: (search = "") => request(`/users${search ? `?${new URLSearchParams({ search })}` : ""}`),
};

export { TOKEN_KEY };
