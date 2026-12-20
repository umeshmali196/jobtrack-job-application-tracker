import api from "./api";

// POST /api/auth/register -> { success, message, token, user:{id,name,email,role} }
export const registerRequest = async ({ name, email, password }) => {
  const { data } = await api.post("/api/auth/register", { name, email, password });
  return data;
};

// POST /api/auth/login -> { success, message, token, user:{id,name,email,role} }
export const loginRequest = async ({ email, password }) => {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data;
};

// GET /api/auth/me -> { success, user:{id,name,email,role} }
export const getMeRequest = async () => {
  const { data } = await api.get("/api/auth/me");
  return data;
};