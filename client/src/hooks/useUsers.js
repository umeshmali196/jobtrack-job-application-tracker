import { useCallback, useEffect, useState } from "react";
import { fetchUsers } from "../services/adminService";
import { getErrorMessage } from "../utils/errors";

// Loads all users (admin only). `notFound` is true when the backend doesn't have the admin routes yet.
export default function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchUsers();
      setUsers(data);
      setError("");
      setNotFound(false);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reload = useCallback(() => {
    setLoading(true);
    load();
  }, [load]);

  return { users, setUsers, loading, error, notFound, reload };
}