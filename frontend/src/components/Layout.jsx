import { Link, Outlet, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

// Helper logout: call backend endpoint (no server session today) then clear localStorage
async function doLogout(navigate) {
  try {
    await fetch("http://localhost:4000/api/auth/logout", { method: "POST" });
  } catch (e) {
    // ignore network errors — still clear local state
  }
  localStorage.removeItem("user");
  navigate("/login");
}

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Load unread notification count for teachers
    if (user && user.role === "teacher") {
      loadUnreadCount();
      // Refresh every 30 seconds
      const interval = setInterval(loadUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadUnreadCount = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/teacher/notifications/count", {
        headers: {
          "x-user-role": user.role,
          "x-user-id": user.id,
        },
      });
      const data = await res.json();
      setUnreadCount(data.unread_count || 0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="font-bold text-lg">Virtuals ELMS</h1>
        <div className="space-x-4 flex items-center">
          <Link to="/">Home</Link>
          {!user && <Link to="/login">Login</Link>}
          {user && <Link to="/dashboard">Dashboard</Link>}
          {user && user.role === "teacher" && (
            <Link
              to="/teacher/settings"
              className="relative hover:text-blue-200 transition"
              title="Notifications"
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}
          {user && (
            <button
              onClick={() => doLogout(navigate)}
              className="bg-red-500 px-3 py-1 rounded text-white hover:bg-red-600"
            >
              Logout
            </button>
          )}
        </div>
      </nav>

      <main className="flex-1 bg-gray-50 p-6">
        <Outlet />
      </main>

      <footer className="bg-blue-600 text-white text-center py-2 text-sm">
        © 2025 Virtuals | Alternative Learning System
      </footer>
    </div>
  );
}
