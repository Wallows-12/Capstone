import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "../../components/AdminSidebar";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingUser, setEditingUser] = useState(null);

  const [editForm, setEditForm] = useState({
    lrn: "",
    firstName: "",
    middleName: "",
    lastName: "",
    birthday: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
    parentName: "",
    parentPhone: "",
    role: "",
    level: "",
    course_id: "",
    password: "",
  });
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState("admin");

  const user = JSON.parse(localStorage.getItem("user"));

  // Redirect non-admin
  useEffect(() => {
    if (!user || user.role !== "admin") {
      window.location.href = "/login";
    }
  }, []);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/users");
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to fetch users.");
      } else {
        setUsers(data);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setMessage("⚠️ Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/courses");
      const data = await res.json();
      setCourses(data || []);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  // Delete a user
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const res = await fetch(`http://localhost:4000/api/users/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to delete user.");
      } else {
        setMessage("✅ User deleted successfully!");
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server error while deleting.");
    }
  };

  // Open edit modal
  const handleEdit = (u) => {
    setEditingUser(u);

    console.log('edit: ', u)

    setEditForm({
      lrn: u.lrn || "",
      firstName: u.firstName || "",
      middleName: u.middleName || "",
      lastName: u.lastName || "",
      birthday: u.birthday || "",
      gender: u.gender || "",
      email: u.email || "",
      phone: u.phone || "",
      address: u.address || "",
      parentName: u.parentName || "",
      parentPhone: u.parentPhone || "",
      role: u.role || "learner",
      level: u.level || "",
      course_id: u.course_id || "",
      password: "",
    });
  };

  // Submit user update
  const handleUpdate = async (e) => {
    e.preventDefault();

    // List of required fields except password
    const requiredFields = [
      "lrn",
      "firstName",
      "lastName",
      "birthday",
      "gender",
      "email",
      "phone",
      "address",
      "role",
    ];

    // Check for empty required fields
    const emptyFields = requiredFields.filter(
      (field) => !editForm[field] || editForm[field].trim() === ""
    );

    if (emptyFields.length > 0) {
      const readableFields = emptyFields
        .map((f) =>
          f
            .replace(/([A-Z])/g, " $1")
            .replace(/^./, (str) => str.toUpperCase())
        )
        .join(", ");
      setMessage(`⚠️ Please fill in: ${readableFields}`);
      return;
    }

    // Prepare only fields that are changed
    const updates = {};
    Object.keys(editForm).forEach((key) => {
      if (
        (key === "password" && editForm[key].trim() !== "") ||
        (editForm[key] !== "" && editForm[key] !== editingUser[key])
      ) {
        updates[key] = editForm[key];
      }
    });

    if (Object.keys(updates).length === 0) {
      setMessage("⚠️ No changes detected.");
      return;
    }

    console.log('updates: ', updates)

    try {
      const res = await fetch(
        `http://localhost:4000/api/users/${editingUser.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to update user.");
      } else {
        setMessage("✅ User updated successfully!");
        setEditingUser(null);
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server error while updating.");
    }
  };

  // Filter users by tab
  const getFilteredUsers = () => {
    switch (activeTab) {
      case "admin":
        return users.filter((u) => u.role === "admin");
      case "teacher":
        return users.filter((u) => u.role === "teacher");
      case "jhs":
        return users.filter((u) => u.role === "learner" && u.level === "JHS");
      case "shs":
        return users.filter((u) => u.role === "learner" && u.level === "SHS");
      default:
        return users;
    }
  };

  const filteredUsers = getFilteredUsers();

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Manage Users</h1>
          <Link
            to="/admin/add-user"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            + Add User
          </Link>
        </div>

        {message && (
          <p className="mb-4 text-center text-gray-700 font-medium">{message}</p>
        )}

        {/* Tabs */}
        <div className="flex space-x-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab("admin")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "admin"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            Admin ({users.filter((u) => u.role === "admin").length})
          </button>
          <button
            onClick={() => setActiveTab("teacher")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "teacher"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            Teachers ({users.filter((u) => u.role === "teacher").length})
          </button>
          <button
            onClick={() => setActiveTab("jhs")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "jhs"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            JHS Students ({users.filter((u) => u.role === "learner" && u.level === "JHS").length})
          </button>
          <button
            onClick={() => setActiveTab("shs")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "shs"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            SHS Students ({users.filter((u) => u.role === "learner" && u.level === "SHS").length})
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          {loading ? (
            <p className="text-center p-4 text-gray-500">Loading users...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-center p-4 text-gray-500">No users found in this category.</p>
          ) : (
            <table className="w-full border">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="p-3 border">#</th>
                  {(activeTab === "jhs" || activeTab === "shs") && <th className="p-3 border">LRN</th>}
                  <th className="p-3 border">Name</th>
                  <th className="p-3 border">Email</th>
                  {(activeTab === "jhs" || activeTab === "shs") && <th className="p-3 border">Course</th>}
                  <th className="p-3 border text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, i) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="p-3 border">{i + 1}</td>
                    {(activeTab === "jhs" || activeTab === "shs") && <td className="p-3 border">{u.lrn}</td>}
                    <td className="p-3 border">
                      {u.firstName} {u.middleName} {u.lastName}
                    </td>
                    <td className="p-3 border">{u.email}</td>
                    {(activeTab === "jhs" || activeTab === "shs") && (
                      <td className="p-3 border">{(courses.find((c) => String(c.id) === String(u.course_id)) || {}).name || 'N/A'}</td>
                    )}
                    <td className="p-3 border text-center space-x-2">
                      <button
                        onClick={() => handleEdit(u)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      {u.role !== "admin" && (
                        <button
                          onClick={() => handleDelete(u.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Edit Modal */}
                {editingUser && (
          <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <h2 className="text-xl font-semibold mb-4">Edit User</h2>

              <form onSubmit={handleUpdate}>
                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="LRN"
                  value={editForm.lrn}
                  onChange={(e) =>
                    setEditForm({ ...editForm, lrn: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="First Name"
                  value={editForm.firstName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, firstName: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Middle Name"
                  value={editForm.middleName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, middleName: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Last Name"
                  value={editForm.lastName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, lastName: e.target.value })
                  }
                />

                <input
                  type="date"
                  className="border p-2 w-full mb-3 rounded"
                  value={editForm.birthday}
                  onChange={(e) => {
                    console.log('birthdate, ', e.target.value)
                    setEditForm({ ...editForm, birthday: e.target.value })
                  }}
                />

                <select
                  className="border p-2 w-full mb-3 rounded"
                  value={editForm.gender}
                  onChange={(e) =>
                    setEditForm({ ...editForm, gender: e.target.value })
                  }
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Phone Number"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phone: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Address"
                  value={editForm.address}
                  onChange={(e) =>
                    setEditForm({ ...editForm, address: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Parent/Guardian Name"
                  value={editForm.parentName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, parentName: e.target.value })
                  }
                />

                <input
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="Parent/Guardian Phone"
                  value={editForm.parentPhone}
                  onChange={(e) =>
                    setEditForm({ ...editForm, parentPhone: e.target.value })
                  }
                />

                <select
                  className="border p-2 w-full mb-3 rounded"
                  value={editForm.role}
                  onChange={(e) =>
                    setEditForm({ ...editForm, role: e.target.value })
                  }
                >
                  <option value="learner">Learner</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>

                {editForm.role === "learner" && (
                  <>
                    <select
                      className="border p-2 w-full mb-3 rounded"
                      value={editForm.level}
                      onChange={(e) =>
                        setEditForm({ ...editForm, level: e.target.value, course_id: "" })
                      }
                    >
                      <option value="">Select Level</option>
                      <option value="JHS">JHS</option>
                      <option value="SHS">SHS</option>
                    </select>

                    <select
                      className="border p-2 w-full mb-3 rounded"
                      value={editForm.course_id}
                      onChange={(e) =>
                        setEditForm({ ...editForm, course_id: e.target.value })
                      }
                    >
                      <option value="">Select Course</option>
                      {courses
                        .filter((c) => !editForm.level || c.level === editForm.level)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </>
                )}

                <input
                  type="password"
                  className="border p-2 w-full mb-3 rounded"
                  placeholder="New Password (optional)"
                  value={editForm.password}
                  onChange={(e) =>
                    setEditForm({ ...editForm, password: e.target.value })
                  }
                />

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
