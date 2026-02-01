import { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";

export default function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalSubjects: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      window.location.href = "/login";
      return;
    }
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load all users
      const usersRes = await fetch("http://localhost:4000/api/users");
      
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        const teachers = usersData.filter(u => u.role === "teacher");
        const students = usersData.filter(u => u.role === "jhs" || u.role === "shs" || u.role === "learner");
        
        // Get recent users (last 5)
        const sortedUsers = [...usersData].sort((a, b) => b.id - a.id).slice(0, 5);
        setRecentUsers(sortedUsers);
        
        setStats(prev => ({
          ...prev,
          totalUsers: usersData.length,
          totalTeachers: teachers.length,
          totalStudents: students.length,
        }));
      }

      // Load subjects
      const subjectsRes = await fetch("http://localhost:4000/api/admin/subjects", {
        headers: {
          "x-user-role": user.role,
          "x-user-id": String(user.id),
        },
      });
      
      if (subjectsRes.ok) {
        const subjectsData = await subjectsRes.json();
        setStats(prev => ({
          ...prev,
          totalSubjects: subjectsData.length,
        }));
      }
      
      setLoading(false);
    } catch (err) {
      console.error("Error loading dashboard:", err);
      setLoading(false);
    }
  };

  if (!user || user.role !== "admin") return null;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome back, {user?.firstName || "Admin"}!
          </h1>
          <p className="text-gray-600 mt-2">Overview</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Users */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Users</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalUsers}</p>
                </div>
              </div>

              {/* Total Teachers */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Teachers</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalTeachers}</p>
                </div>
              </div>

              {/* Total Students */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Students</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalStudents}</p>
                </div>
              </div>

              {/* Total Subjects */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Subjects</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalSubjects}</p>
                </div>
              </div>
            </div>

            {/* Recent Users */}
            <div className="bg-white rounded-lg shadow mb-8">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">Recent Users</h2>
              </div>
              <div className="p-6">
                {recentUsers.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No users found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentUsers.map((u) => (
                          <tr key={u.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4 text-gray-800">
                              {[u.firstName, u.middleName, u.lastName].filter(Boolean).join(" ")}
                            </td>
                            <td className="py-3 px-4 text-gray-600">{u.email}</td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                u.role === 'admin' ? 'bg-red-100 text-red-700' :
                                u.role === 'teacher' ? 'bg-green-100 text-green-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {u.role.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">Quick Actions</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => window.location.href = "/admin/add-user"}
                    className="flex items-center justify-center gap-3 p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition"
                  >
                    <span className="text-blue-600 font-semibold">Add New User</span>
                  </button>

                  <button
                    onClick={() => window.location.href = "/admin/users"}
                    className="flex items-center justify-center gap-3 p-4 border rounded-lg hover:bg-green-50 hover:border-green-500 transition"
                  >
                    <span className="text-green-600 font-semibold">Manage Users</span>
                  </button>

                  <button
                    onClick={() => window.location.href = "/admin/adminsubjects"}
                    className="flex items-center justify-center gap-3 p-4 border rounded-lg hover:bg-purple-50 hover:border-purple-500 transition"
                  >
                    <span className="text-purple-600 font-semibold">Manage Subjects</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
