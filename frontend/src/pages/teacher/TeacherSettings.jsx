import { useState, useEffect } from "react";
import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherSettings() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [activeTab, setActiveTab] = useState("profile");

  // Profile state
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [profileMessage, setProfileMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || user.role !== "teacher") {
      window.location.href = "/login";
      return;
    }
    loadProfile();
    loadNotifications();
    loadUnreadCount();
  }, []);

  const loadProfile = async () => {
    try {
      if (!user || !user.id) {
        setProfileMessage("User not logged in");
        console.error("No user or user.id found in localStorage");
        return;
      }

      console.log("Loading profile for user:", user.id);
      const res = await fetch("http://localhost:4000/api/teacher/profile", {
        headers: {
          "x-user-role": user.role,
          "x-user-id": String(user.id),
        },
      });
      
      console.log("Profile response status:", res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Failed to load profile:", res.status, errorText);
        setProfileMessage(`Failed to load profile: ${res.status}`);
        return;
      }
      const data = await res.json();
      console.log("Profile data:", data);
      setProfile(data);
      setFormData(data);
      setProfileMessage("");
    } catch (err) {
      console.error("Error loading profile:", err);
      setProfileMessage(`Error loading profile: ${err.message}`);
    }
  };

  const loadNotifications = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/teacher/notifications", {
        headers: {
          "x-user-role": user.role,
          "x-user-id": String(user.id),
        },
      });
      if (!res.ok) {
        console.warn("Notifications not available");
        return;
      }
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.warn("Notifications feature not available:", err);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/teacher/notifications/count", {
        headers: {
          "x-user-role": user.role,
          "x-user-id": String(user.id),
        },
      });
      if (!res.ok) {
        setUnreadCount(0);
        return;
      }
      const data = await res.json();
      setUnreadCount(data.unread_count);
    } catch (err) {
      console.warn("Notifications count not available:", err);
      setUnreadCount(0);
    }
  };

  const handleProfileChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleProfileSave = async () => {
    try {
      // Validate password change fields
      if (newPassword || confirmPassword || currentPassword) {
        if (!currentPassword) {
          setProfileMessage("Please enter your current password to change password!");
          return;
        }
        if (!newPassword || !confirmPassword) {
          setProfileMessage("Please fill in both new password fields!");
          return;
        }
        if (newPassword !== confirmPassword) {
          setProfileMessage("New passwords do not match!");
          return;
        }
        if (newPassword.length < 6) {
          setProfileMessage("New password must be at least 6 characters!");
          return;
        }
      }

      const updateData = {
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
      };

      // Add passwords if changing
      if (currentPassword && newPassword) {
        updateData.currentPassword = currentPassword;
        updateData.password = newPassword;
      }

      const res = await fetch("http://localhost:4000/api/teacher/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": user.role,
          "x-user-id": user.id,
        },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        setProfileMessage(newPassword ? "Profile and password updated successfully!" : "Profile updated successfully!");
        setEditMode(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        
        // Update localStorage with new user data
        const updatedUser = {
          ...user,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        loadProfile();
        setTimeout(() => setProfileMessage(""), 3000);
      } else {
        const errorData = await res.json();
        setProfileMessage(errorData.message || "Error updating profile");
      }
    } catch (err) {
      console.error(err);
      setProfileMessage("Error updating profile");
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      await fetch(
        `http://localhost:4000/api/teacher/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: {
            "x-user-role": user.role,
            "x-user-id": user.id,
          },
        }
      );
      loadNotifications();
      loadUnreadCount();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await fetch("http://localhost:4000/api/teacher/notifications/read-all", {
        method: "PUT",
        headers: {
          "x-user-role": user.role,
          "x-user-id": user.id,
        },
      });
      loadNotifications();
      loadUnreadCount();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <TeacherSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Settings</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab("profile")}
            className={`py-2 px-4 font-medium ${
              activeTab === "profile"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600"
            }`}
          >
            My Profile
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`py-2 px-4 font-medium flex items-center gap-2 ${
              activeTab === "notifications"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600"
            }`}
          >
            Notifications
            {unreadCount > 0 && (
              <span className="bg-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="max-w-2xl bg-white rounded-lg shadow p-6">
            {profileMessage && (
              <div
                className={`mb-4 p-3 rounded ${
                  profileMessage.includes("successfully")
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {profileMessage}
              </div>
            )}

            {!profile ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading profile...</p>
              </div>
            ) : editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={formData.firstName || ""}
                    onChange={(e) =>
                      handleProfileChange("firstName", e.target.value)
                    }
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={formData.lastName || ""}
                    onChange={(e) =>
                      handleProfileChange("lastName", e.target.value)
                    }
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Middle Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.middleName || ""}
                    onChange={(e) =>
                      handleProfileChange("middleName", e.target.value)
                    }
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => handleProfileChange("email", e.target.value)}
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ""}
                    onChange={(e) => handleProfileChange("phone", e.target.value)}
                    className="border p-2 w-full rounded"
                  />
                </div>

                <hr className="my-4" />
                <p className="text-sm font-medium text-gray-700 mb-2">Change Password (Optional)</p>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password to change"
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="border p-2 w-full rounded"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={handleProfileSave}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditMode(false);
                      setFormData(profile);
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmPassword("");
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <button
                    onClick={() => setEditMode(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    Edit Profile
                  </button>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="text-lg font-semibold">
                      {profile.firstName} {profile.middleName && `${profile.middleName} `}{profile.lastName}
                    </p>
                  </div>
                  
                </div>

                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="text-lg">{profile.email}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="text-lg">{profile.phone || "Not set"}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Role</p>
                  <p className="text-lg capitalize">{profile.role}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === "notifications" && (
          <div className="max-w-2xl space-y-4">
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsAsRead}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                Mark All as Read
              </button>
            )}

            {notifications.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-lg border-l-4 cursor-pointer transition ${
                      notif.is_read
                        ? "bg-gray-50 border-gray-300"
                        : "bg-blue-50 border-blue-500"
                    }`}
                    onClick={() => !notif.is_read && markNotificationAsRead(notif.id)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold">
                          {notif.title}
                          {!notif.is_read && (
                            <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded">
                              NEW
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {notif.description}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(notif.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded ml-2">
                        {notif.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}