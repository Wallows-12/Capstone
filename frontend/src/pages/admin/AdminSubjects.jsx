import { useEffect, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [level, setLevel] = useState("SHS");
  const [courseFilter, setCourseFilter] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    course_id: "",
  });
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  
  // Teacher assignment states
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [assignedTeachers, setAssignedTeachers] = useState([]);
  const [teacherToAssign, setTeacherToAssign] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  // ✅ Admin guard
  useEffect(() => {
    if (!user || user.role !== "admin") {
      window.location.href = "/login";
    }
  }, []);

  // ✅ Fetch subjects
  const fetchSubjects = async () => {
    try {
      const params = new URLSearchParams();
      if (level) params.append("level", level);
      if (courseFilter) params.append("course_id", courseFilter);

      const res = await fetch(`http://localhost:4000/api/admin/subjects?${params.toString()}`, {
        headers: {
          'x-user-role': 'admin',
          'x-user-id': user?.id || '1'
        }
      });
      const data = await res.json();
      setSubjects(data);
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Failed to load subjects");
    }
  };

  // ✅ Fetch courses (JHS / SHS)
  const fetchCourses = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/courses?level=${level}`);
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchCourses();
  }, []);

  useEffect(() => {
    // refetch when level or course filter changes
    fetchCourses();
    fetchSubjects();
  }, [level, courseFilter]);
  

  // ✅ Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const url = editing
      ? `http://localhost:4000/api/admin/subjects/${editing.id}`
      : "http://localhost:4000/api/admin/subjects";

    const method = editing ? "PUT" : "POST";

    try {
        // client-side validation: ensure selected course matches current level
        const selectedCourse = courses.find((c) => String(c.id) === String(form.course_id));
        if (!selectedCourse) {
          setMessage("❌ Please select a valid course");
          return;
        }
        if (selectedCourse.level && selectedCourse.level !== level) {
          setMessage("❌ Selected course does not belong to the chosen level");
          return;
        }

        const payload = { ...form, level };
        const res = await fetch(url, {
          method,
          headers: { 
            "Content-Type": "application/json",
            'x-user-role': 'admin',
            'x-user-id': user?.id || '1'
          },
          body: JSON.stringify(payload),
        });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to save subject");
      } else {
        setMessage(editing ? "✅ Subject updated" : "✅ Subject added");
        setForm({ title: "", description: "", course_id: "" });
        setEditing(null);
        fetchSubjects();
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server error");
    }
  };

  // ✅ Edit
  const handleEdit = (subject) => {
    setEditing(subject);
    setForm({
      title: subject.title,
      description: subject.description,
      course_id: subject.course_id,
    });
    if (subject.level) setLevel(subject.level);
  };

  // ✅ Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this subject?")) return;

    try {
      const res = await fetch(`http://localhost:4000/api/admin/subjects/${id}`, {
        method: "DELETE",
        headers: {
          'x-user-role': 'admin',
          'x-user-id': user?.id || '1'
        }
      });
      const data = await res.json();
      
      if (!res.ok) {
        setMessage(data.message || "❌ Failed to delete subject");
      } else {
        setMessage("✅ Subject deleted");
        fetchSubjects();
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server error");
    }
  };

  // ✅ Fetch all teachers
  const fetchTeachers = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/users', {
        headers: {
          'x-user-role': 'admin',
          'x-user-id': user?.id || '1'
        }
      });
      const data = await res.json();
      setTeachers(data.filter(u => u.role === 'teacher'));
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ Fetch assigned teachers for a subject
  const fetchAssignedTeachers = async (subjectId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/admin/subjects/${subjectId}/teachers`, {
        headers: {
          'x-user-role': 'admin',
          'x-user-id': user?.id || '1'
        }
      });
      const data = await res.json();
      setAssignedTeachers(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ Open teacher management modal
  const handleManageTeachers = async (subject) => {
    setSelectedSubject(subject);
    setShowTeacherModal(true);
    await fetchTeachers();
    await fetchAssignedTeachers(subject.id);
  };

  // ✅ Assign teacher to subject
  const handleAssignTeacher = async () => {
    if (!teacherToAssign) {
      setMessage("❌ Please select a teacher");
      return;
    }

    try {
      const res = await fetch(`http://localhost:4000/api/admin/subjects/${selectedSubject.id}/teachers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'admin',
          'x-user-id': user?.id || '1'
        },
        body: JSON.stringify({ teacher_id: teacherToAssign })
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to assign teacher");
      } else {
        setMessage("✅ Teacher assigned successfully");
        setTeacherToAssign("");
        await fetchAssignedTeachers(selectedSubject.id);
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server error");
    }
  };

  // ✅ Unassign teacher from subject
  const handleUnassignTeacher = async (teacherId) => {
    if (!window.confirm("Remove this teacher from the subject?")) return;

    try {
      const res = await fetch(`http://localhost:4000/api/admin/subjects/${selectedSubject.id}/teachers/${teacherId}`, {
        method: 'DELETE',
        headers: {
          'x-user-role': 'admin',
          'x-user-id': user?.id || '1'
        }
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to remove teacher");
      } else {
        setMessage("✅ Teacher removed successfully");
        await fetchAssignedTeachers(selectedSubject.id);
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Server error");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="p-8 w-full">
        <h1 className="text-3xl font-bold mb-6">Manage Subjects</h1>

        <div className="mb-4 flex items-center space-x-4">
          <div>
            <label className="mr-2 font-medium">Level:</label>
            <select
              value={level}
              onChange={(e) => { setLevel(e.target.value); setCourseFilter(""); }}
              className="border p-2 rounded"
            >
              <option value="SHS">SHS</option>
              <option value="JHS">JHS</option>
            </select>
          </div>

          <div>
            <label className="mr-2 font-medium">Filter by course:</label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="border p-2 rounded"
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded shadow max-w-lg mb-8"
        >
          <h2 className="text-xl font-semibold mb-4">
            {editing ? "Edit Subject" : "Add Subject"}
          </h2>

          <input
            className="border p-2 w-full mb-3 rounded"
            placeholder="Subject title"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />

          <textarea
            className="border p-2 w-full mb-3 rounded"
            placeholder="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />

          <select
            className="border p-2 w-full mb-3 rounded"
            value={form.course_id}
            onChange={(e) =>
              setForm({ ...form, course_id: e.target.value })
            }
            required
          >
            <option value="">Select Course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button className="bg-blue-600 text-white px-4 py-2 rounded">
            {editing ? "Update" : "Add"} Subject
          </button>
        </form>

        {message && <p className="mb-4">{message}</p>}

        {/* TABLE */}
        <div className="bg-white p-6 rounded shadow">
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">#</th>
                <th className="border p-2">Title</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Course</th>
                <th className="border p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s, i) => (
                <tr key={s.id}>
                  <td className="border p-2">{i + 1}</td>
                  <td className="border p-2">{s.title}</td>
                  <td className="border p-2">{s.description || '-'}</td>
                  <td className="border p-2">{s.course}</td>
                  <td className="border p-2 space-x-2">
                    <button
                      onClick={() => handleEdit(s)}
                      className="bg-yellow-500 text-white px-2 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleManageTeachers(s)}
                      className="bg-green-600 text-white px-2 py-1 rounded"
                    >
                      Manage Teachers
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="bg-red-600 text-white px-2 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* TEACHER ASSIGNMENT MODAL */}
        {showTeacherModal && selectedSubject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  Manage Teachers - {selectedSubject.title}
                </h2>
                <button
                  onClick={() => setShowTeacherModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Assign Teacher Section */}
              <div className="mb-6 p-4 bg-gray-50 rounded">
                <h3 className="text-lg font-semibold mb-3">Assign Teacher</h3>
                <div className="flex gap-2">
                  <select
                    value={teacherToAssign}
                    onChange={(e) => setTeacherToAssign(e.target.value)}
                    className="border p-2 rounded flex-1"
                  >
                    <option value="">Select a teacher...</option>
                    {teachers
                      .filter(t => !assignedTeachers.some(at => at.id === t.id))
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.firstName} {t.lastName} ({t.email})
                        </option>
                      ))}
                  </select>
                  <button
                    onClick={handleAssignTeacher}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Assign
                  </button>
                </div>
              </div>

              {/* Assigned Teachers List */}
              <div>
                <h3 className="text-lg font-semibold mb-3">
                  Assigned Teachers ({assignedTeachers.length})
                </h3>
                {assignedTeachers.length === 0 ? (
                  <p className="text-gray-500 italic">No teachers assigned yet</p>
                ) : (
                  <ul className="space-y-2">
                    {assignedTeachers.map((teacher) => (
                      <li
                        key={teacher.id}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded"
                      >
                        <span>
                          {teacher.firstName} {teacher.lastName}
                          <span className="text-gray-500 ml-2">({teacher.email})</span>
                        </span>
                        <button
                          onClick={() => handleUnassignTeacher(teacher.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowTeacherModal(false)}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
