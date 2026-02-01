import { useCallback, useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";

const roleLabels = {
  all: "All",
  admin: "Admin",
  teacher: "Teacher",
  learner: "Learner",
};

const roleStyles = {
  admin: "bg-red-100 text-red-700",
  teacher: "bg-green-100 text-green-700",
  learner: "bg-blue-100 text-blue-700",
};

export default function ActivityLog() {
  let parsedUser = null;
  const storedUser = localStorage.getItem("user");
  try {
    parsedUser = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    parsedUser = null;
  }

  const user = parsedUser;
  const userId = user?.id || null;
  const userRole = user?.role || null;
  const [activities, setActivities] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    if (!user || user.role !== "admin") {
      return;
    }
    setLoading(true);
    setError("");
    try {
      const roleFilter = activeTab === "all" ? "" : `?role=${activeTab}`;
      const res = await fetch(`http://localhost:4000/api/admin/activity${roleFilter}`, {
        headers: {
          "x-user-role": user?.role || "",
          "x-user-id": String(user?.id || ""),
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch activity logs");
      }

      const data = await res.json();
      const activityItems = (data.data || []).map((log) => {
        const actorName = log.firstName && log.lastName 
          ? `${log.firstName} ${log.lastName}` 
          : `User ${log.actor_id}`;
        return {
          id: `activity-${log.id}`,
          role: log.actor_role,
          type: log.entity_type,
          title: `${log.action} ${log.entity_type}`,
          description: log.entity_name && log.description || `${log.action} on ${log.entity_type}`,
          timestamp: log.created_at,
          orderIndex: log.id,
          actorName,
          action: log.action,
        };
      });

      setActivities(activityItems);
    } catch (err) {
      console.error("Failed to load activity log", err);
      setError("Unable to load activity log. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [activeTab, userId, userRole]);

  useEffect(() => {
    if (!userRole || userRole !== "admin") {
      window.location.href = "/login";
      return;
    }
    loadActivities();
  }, [loadActivities]);

  const counts = useMemo(() => {
    const base = { all: activities.length, admin: 0, teacher: 0, learner: 0 };
    activities.forEach((a) => {
      if (a.role === "admin") base.admin += 1;
      if (a.role === "teacher") base.teacher += 1;
      if (a.role === "learner") base.learner += 1;
    });
    return base;
  }, [activities]);

  const filtered = useMemo(() => {
    if (activeTab === "all") return activities;
    return activities.filter((a) => a.role === activeTab);
  }, [activities, activeTab]);

  if (!user || user.role !== "admin") return null;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Activity Log</h1>
            <p className="text-gray-600 mt-1">Recent actions grouped by role</p>
          </div>
          <button
            onClick={loadActivities}
            className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-6 border-b">
          {Object.keys(roleLabels).map((key) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 font-medium transition ${
                activeTab === key
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-600 hover:text-blue-600"
              }`}
            >
              {roleLabels[key]} ({counts[key] || 0})
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold text-gray-800">
              {roleLabels[activeTab]} Activity
            </h2>
          </div>
          <div className="p-6">
            {loading ? (
              <p className="text-gray-500 text-center py-8">Loading activity log...</p>
            ) : error ? (
              <p className="text-red-600 text-center py-8">{error}</p>
            ) : filtered.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No activity found.</p>
            ) : (
              <div className="space-y-4">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 rounded-lg border hover:shadow-sm transition"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            roleStyles[item.role] || "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.role.toUpperCase()}
                        </span>
                        <span className="text-sm text-gray-500">{item.title}</span>
                      </div>
                      <p className="text-gray-800 font-medium">{item.description}</p>
                      <p className="text-xs text-gray-400 mt-1">By: {item.actorName}</p>
                    </div>
                    <div className="text-xs text-gray-500 whitespace-nowrap">
                      {item.timestamp
                        ? new Date(item.timestamp).toLocaleString()
                        : "No timestamp"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}