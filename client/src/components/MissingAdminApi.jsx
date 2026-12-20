import { ServerCrash } from "lucide-react";

// Shown when the backend doesn't have the /api/admin routes yet
export default function MissingAdminApi() {
  return (
    <div className="card missing-api">
      <div className="empty-icon" style={{ background: "var(--warning-soft)", color: "var(--warning)" }}>
        <ServerCrash size={28} />
      </div>
      <h3>Admin API not found on the server</h3>
      <p>
        The backend answered <strong>404</strong> for <code>/api/admin/users</code>. Add the admin routes
        to the server and restart it:
      </p>
      <ul>
        <li><code>server/controllers/adminController.js</code></li>
        <li><code>server/routes/adminRoutes.js</code></li>
        <li><code>server.js</code>: require the routes and add <code>app.use(&quot;/api/admin&quot;, adminRoutes)</code></li>
      </ul>
    </div>
  );
}