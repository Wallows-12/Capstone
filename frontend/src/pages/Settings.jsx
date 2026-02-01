import { useEffect, useState } from "react";
import LearnerSidebar from "../components/LearnerSidebar";

export default function Settings() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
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
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    fetchLearner();
  }, []);

  // Load saved learner info
  const fetchLearner = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/users/${user.id}`);
      const data = await res.json();

      if (!res.ok) {
        setMessage("⚠️ Failed to load settings.");
      } else {
        setForm({
          lrn: data.lrn || "",
          firstName: data.firstName || "",
          middleName: data.middleName || "",
          lastName: data.lastName || "",
          birthday: data.birthday || "",
          gender: data.gender || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          parentName: data.parentName || "",
          parentPhone: data.parentPhone || "",
        });
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server connection error.");
    } finally {
      setLoading(false);
    }
  };

  // Input handler
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Save changes
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(
        `http://localhost:4000/api/users/${user.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to update profile.");
      } else {
        setMessage("✅ Settings saved successfully!");
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Cannot connect to server.");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <LearnerSidebar />

      <div className="p-6 w-full">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          Learner Settings
        </h1>

        {message && (
          <p className="mb-4 text-center font-medium text-gray-700">
            {message}
          </p>
        )}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white shadow-md p-6 rounded-lg max-w-2xl"
          >
            {/* Student Information Section */}
            <h2 className="text-lg font-semibold mb-3">Student Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="block mb-1 font-medium">LRN *</label>
                <input
                  type="text"
                  name="lrn"
                  value={form.lrn}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Middle Name (Optional)
                </label>
                <input
                  type="text"
                  name="middleName"
                  value={form.middleName}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Birthday *</label>
                <input
                  type="date"
                  name="birthday"
                  value={form.birthday}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Gender *</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                >
                  <option value="">Select Gender</option>
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 font-medium">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Phone *</label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block mb-1 font-medium">Address *</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>
            </div>

            {/* Parent Section */}
            <h2 className="text-lg font-semibold mt-6 mb-3">
              Parent / Guardian Contact
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 font-medium">
                  Parent/Guardian Name
                </label>
                <input
                  type="text"
                  name="parentName"
                  value={form.parentName}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Parent/Guardian Phone
                </label>
                <input
                  type="text"
                  name="parentPhone"
                  value={form.parentPhone}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
