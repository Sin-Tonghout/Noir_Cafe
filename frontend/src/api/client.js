const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export function getToken() {
  return localStorage.getItem("cn_token");
}

export function setSession(token, user) {
  if (token) localStorage.setItem("cn_token", token);
  if (user) localStorage.setItem("cn_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("cn_token");
  localStorage.removeItem("cn_user");
}

export async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
  return data;
}