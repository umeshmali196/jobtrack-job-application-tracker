import { useCallback, useEffect, useState } from "react";
import { fetchApplications } from "../services/applicationService";
import { getErrorMessage } from "../utils/errors";

// Loads the logged-in user's applications (admins receive everyone's, per the backend)
export default function useApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await fetchApplications();
      setApplications(data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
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

  return { applications, setApplications, loading, error, reload };
}