import api from "./api";

// GET /api/applications -> { success, count, applications:[...] }
export const fetchApplications = async (params = {}) => {
  const { data } = await api.get("/api/applications", { params });
  return data.applications;
};

// POST /api/applications -> { success, message, application }
export const createApplication = async (payload) => {
  const { data } = await api.post("/api/applications", payload);
  return data.application;
};

// PUT /api/applications/:id -> { success, message, application }
export const updateApplication = async (id, payload) => {
  const { data } = await api.put(`/api/applications/${id}`, payload);
  return data.application;
};

// DELETE /api/applications/:id -> { success, message }
export const deleteApplication = async (id) => {
  const { data } = await api.delete(`/api/applications/${id}`);
  return data;
};