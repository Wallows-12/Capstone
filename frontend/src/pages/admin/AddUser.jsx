import { useState, useEffect } from "react";
import AdminSidebar from "../../components/AdminSidebar";

export default function AddUser() {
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
    password: "",
    role: "learner",
  });

  const [accountType, setAccountType] = useState("jhs");
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  const [message, setMessage] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.role !== "admin") {
      window.location.href = "/login";
    }
  }, []);

  useEffect(() => {
    // load courses when accountType (level) changes for student types
    const load = async () => {
      try {
        if (accountType === "teacher") return setCourses([]);
        const level = accountType === "shs" ? "SHS" : "JHS";
        const res = await fetch(`http://localhost:4000/api/courses?level=${level}`);
        const data = await res.json();
        setCourses(data);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [accountType]);

  useEffect(() => {
    // load subjects for selected course
    const loadSubjects = async () => {
      try {
        if (!form.course_id) return setSubjects([]);
        const res = await fetch(`http://localhost:4000/api/subjects?course_id=${form.course_id}`);
        const data = await res.json();
        setSubjects(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadSubjects();
  }, [form.course_id]);

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("⏳ Creating user...");

    try {
      // prepare payload
      let payload;
      if (accountType === "teacher") {
        // teachers don't need LRN or contact fields
        payload = {
          firstName: form.firstName,
          middleName: form.middleName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          role: "teacher",
        };
      } else {
        payload = { ...form, role: "learner" };
        if (accountType === "shs") payload.level = "SHS";
        if (accountType === "jhs") payload.level = "JHS";
      }

      const res = await fetch("http://localhost:4000/api/users/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to create user.");
      } else {
        setMessage("✅ User created successfully!");

        // enroll created student into selected subjects
        if (payload.role === "learner" && selectedSubjects.length > 0 && data.id) {
          for (const sid of selectedSubjects) {
            try {
              await fetch(`http://localhost:4000/api/subjects/${sid}/students`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ student_id: data.id }),
              });
            } catch (err) {
              console.error("Enroll error", err);
            }
          }
        }

        setForm({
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
          password: "",
          role: "learner",
          course_id: "",
        });
        setSelectedSubjects([]);
      }
    } catch (error) {
      console.error(error);
      setMessage("⚠️ Unable to connect to server.");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md"
        >
          <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
            Create New User
          </h1>

          {/* Account Type */}
          <label className="block mb-2 font-medium">Account Type</label>
          <select
            className="border p-2 w-full mb-3 rounded"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
          >
            <option value="teacher">Teacher</option>
            <option value="jhs">Student (JHS)</option>
            <option value="shs">Student (SHS)</option>
          </select>
          <br />
          {accountType !== "teacher" && (
            <>
              <label className="block mb-2 font-medium">Course</label>
              <select
                className="border p-2 w-full mb-3 rounded"
                value={form.course_id}
                onChange={(e) => setForm({ ...form, course_id: e.target.value })}
                required
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <br /><br />
              <label className="block mb-2 font-medium">Enroll in Subjects</label>
              <div className="mb-3 max-h-40 overflow-auto border p-2 rounded">
                {subjects.length === 0 && <p className="text-sm text-gray-500">No subjects found for selected course.</p>}
                {subjects.map((s) => (
                  <div key={s.id} className="flex items-center mb-1">
                    <input
                      type="checkbox"
                      checked={selectedSubjects.includes(String(s.id))}
                      onChange={(e) => {
                        const id = String(s.id);
                        setSelectedSubjects((prev) =>
                          e.target.checked ? [...prev, id] : prev.filter((x) => x !== id)
                        );
                      }}
                    />
                    <span className="ml-2">{s.title}</span>
                  </div>
                ))}
              </div>
            </>
          )}


          {/* LRN - only for students */}
          {accountType !== "teacher" && (
            <input
              type="text"
              placeholder="LRN"
              className="border p-2 w-full mb-3 rounded"
              value={form.lrn}
              onChange={(e) => setForm({ ...form, lrn: e.target.value })}
              required
            />
          )}

          {/* First Name */}
          <input
            type="text"
            placeholder="First Name"
            className="border p-2 w-full mb-3 rounded"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            required
          />

          {/* Middle Name */}
          <input
            type="text"
            placeholder="Middle Name (Optional)"
            className="border p-2 w-full mb-3 rounded"
            value={form.middleName}
            onChange={(e) => setForm({ ...form, middleName: e.target.value })}
          />

          {/* Last Name */}
          <input
            type="text"
            placeholder="Last Name"
            className="border p-2 w-full mb-3 rounded"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            required
          />

          {/* Birthday */}
          <input
            type="date"
            className="border p-2 w-full mb-3 rounded"
            value={form.birthday}
            onChange={(e) => setForm({ ...form, birthday: e.target.value })}
            required
          />

          {/* Gender */}
          <select
            className="border p-2 w-full mb-3 rounded"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          {/* Email */}
          <input
            type="email"
            placeholder="Email Address"
            className="border p-2 w-full mb-3 rounded"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          {/* Phone - not required/visible for teachers */}
          {accountType !== "teacher" && (
            <input
              type="text"
              placeholder="Phone Number"
              className="border p-2 w-full mb-3 rounded"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          )}

          {/* Address - not required/visible for teachers */}
          {accountType !== "teacher" && (
            <input
              type="text"
              placeholder="Address"
              className="border p-2 w-full mb-3 rounded"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
          )}


          {/* Parent/Guardian fields - only for students */}
          {accountType !== "teacher" && (
            <>
              <input
                type="text"
                placeholder="Parent/Guardian Name"
                className="border p-2 w-full mb-3 rounded"
                value={form.parentName}
                onChange={(e) => setForm({ ...form, parentName: e.target.value })}
              />

              <input
                type="text"
                placeholder="Parent/Guardian Phone Number"
                className="border p-2 w-full mb-3 rounded"
                value={form.parentPhone}
                onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
              />
            </>
          )}

          {/* Password */}
          <input
            type="password"
            placeholder="Password"
            className="border p-2 w-full mb-3 rounded"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          

          {/* Role (hidden) */}
          <input type="hidden" value={form.role} />

          <button
            type="submit"
            className="bg-blue-600 text-white w-full py-2 rounded hover:bg-blue-700 transition"
          >
            Create User
          </button>

          {message && (
            <p className="mt-4 text-center text-gray-700 font-medium">
              {message}
            </p>
          )}
        </form>
      </div>
      </div>
  );
}
