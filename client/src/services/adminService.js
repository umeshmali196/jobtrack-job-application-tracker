import api from "./api";

// Admin-only endpoints (the backend rejects non-admins with 403)

// GET /api/admin/users -> { success, count, users:[{ _id, name, email, role, createdAt, applicationCount }] }
export const fetchUsers = async () => {
  const { data } = await api.get("/api/admin/users");
  return data.users;
};

// PATCH /api/admin/users/:id/role -> { success, message, user }
export const updateUserRole = async (id, role) => {
  const { data } = await api.patch(`/api/admin/users/${id}/role`, { role });
  return data.user;
};

// DELETE /api/admin/users/:id -> { success, message, deletedApplications }
export const deleteUser = async (id) => {
  const { data } = await api.delete(`/api/admin/users/${id}`);
  return data;
};