import { Link, useLocation } from "react-router-dom";

export default function AdminSidebar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  
  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 to-gray-950 text-gray-100 flex flex-col h-screen shadow-2xl">
      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
        <div className="text-2xl font-bold text-white tracking-wide">VirtuALS</div>
        <div className="mt-4 pt-4 border-t border-blue-500/30">
          <div className="font-semibold text-sm text-white">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-xs text-blue-100 mt-1">Admin Account</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <Link
          to="/admin"
          className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive("/admin")
              ? "bg-blue-600 text-white font-semibold shadow-lg border-l-4 border-blue-400"
              : "text-gray-300 hover:bg-gray-800 hover:text-white hover:shadow-md hover:translate-x-1"
          }`}
        >
          <span>Dashboard</span>
        </Link>

        <Link
          to="/admin/users"
          className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive("/admin/users")
              ? "bg-blue-600 text-white font-semibold shadow-lg border-l-4 border-blue-400"
              : "text-gray-300 hover:bg-gray-800 hover:text-white hover:shadow-md hover:translate-x-1"
          }`}
        >
          <span>Manage Users</span>
        </Link>

        <Link
          to="/admin/add-user"
          className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive("/admin/add-user")
              ? "bg-blue-600 text-white font-semibold shadow-lg border-l-4 border-blue-400"
              : "text-gray-300 hover:bg-gray-800 hover:text-white hover:shadow-md hover:translate-x-1"
          }`}
        >
          <span>Add User</span>
        </Link>

        <Link
          to="/admin/adminsubjects"
          className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive("/admin/adminsubjects")
              ? "bg-blue-600 text-white font-semibold shadow-lg border-l-4 border-blue-400"
              : "text-gray-300 hover:bg-gray-800 hover:text-white hover:shadow-md hover:translate-x-1"
          }`}
        >
          <span>Subjects</span>
        </Link>

        <Link
          to="/admin/activity"
          className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
            isActive("/admin/activity")
              ? "bg-blue-600 text-white font-semibold shadow-lg border-l-4 border-blue-400"
              : "text-gray-300 hover:bg-gray-800 hover:text-white hover:shadow-md hover:translate-x-1"
          }`}
        >
          <span>Activity Log</span>
        </Link>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-200 font-semibold text-sm shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
