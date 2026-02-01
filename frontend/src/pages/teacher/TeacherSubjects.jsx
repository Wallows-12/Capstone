import { useState, useEffect } from "react";
import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState({});
  const [allUsers, setAllUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [newStudent, setNewStudent] = useState({});

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.role !== "teacher") {
      window.location.href = "/login";
    }
  }, []);

  // Load subjects and users
  useEffect(() => {
    loadSubjects();
    loadUsers();
  }, []);

  const loadSubjects = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/teacher/subjects", {
        headers: { 
          "x-user-role": user.role,
          "x-user-id": user.id 
        },
      });
      const data = await res.json();
      setSubjects(data);
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Failed to load subjects");
    }
  };

  const loadUsers = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/users");
      const data = await res.json();
      setAllUsers(data.filter((u) => u.role === "learner"));
    } catch (err) {
      console.error(err);
    }
  };

  const loadStudentsForSubject = async (subjectId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/teacher/subjects/${subjectId}/students`, {
        headers: { 
          "x-user-role": user.role,
          "x-user-id": user.id 
        },
      });
      const data = await res.json();
      setStudents((prev) => ({ ...prev, [subjectId]: data }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnrollStudent = async (subjectId, studentId) => {
    if (!studentId) return;
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${subjectId}/students`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": user.role,
            "x-user-id": user.id,
          },
          body: JSON.stringify({ student_id: studentId }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        loadStudentsForSubject(subjectId);
        setNewStudent((prev) => ({ ...prev, [subjectId]: "" }));
        setMessage("✅ Student enrolled successfully");
      } else {
        setMessage(data.message || "❌ Failed to enroll student");
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Connection error");
    }
  };

  const handleRemoveStudent = async (subjectId, studentId) => {
    if (!confirm("Remove this student?")) return;
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${subjectId}/students/${studentId}`,
        {
          method: "DELETE",
          headers: { 
            "x-user-role": user.role,
            "x-user-id": user.id 
          },
        }
      );
      if (res.ok) {
        loadStudentsForSubject(subjectId);
        setMessage("✅ Student removed successfully");
      } else {
        setMessage("❌ Failed to remove student");
      }
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Connection error");
    }
  };

  const toggleExpand = (subjectId) => {
    if (expandedSubject === subjectId) {
      setExpandedSubject(null);
    } else {
      setExpandedSubject(subjectId);
      if (!students[subjectId]) {
        loadStudentsForSubject(subjectId);
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <TeacherSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          My Subjects
        </h1>

        <p className="mb-6 text-gray-600">
          These are the subjects assigned to you by the admin. You can manage students enrolled in each subject.
        </p>

        {message && (
          <p className="mb-4 p-3 bg-blue-100 border border-blue-300 rounded text-gray-800">
            {message}
          </p>
        )}

        {/* Subjects List */}
        <div className="space-y-4">
          {subjects.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <p className="text-gray-500 text-lg">
                No subjects assigned yet. Please contact your administrator.
              </p>
            </div>
          ) : (
            subjects.map((subject) => (
              <div
                key={subject.id}
                className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800">
                      {subject.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {subject.description}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      <span className="font-semibold">Course:</span> {subject.course} ({subject.level})
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleExpand(subject.id)}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      {expandedSubject === subject.id
                        ? "Hide Students"
                        : "Manage Students"}
                    </button>
                  </div>
                </div>

                {/* Student Management */}
                {expandedSubject === subject.id && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-semibold text-gray-700 mb-3">
                      Enrolled Students
                    </h4>

                    {/* List Enrolled Students */}
                    <div className="mb-4 max-h-48 overflow-auto">
                      {students[subject.id] &&
                      students[subject.id].length > 0 ? (
                        <ul className="space-y-2">
                          {students[subject.id].map((s) => (
                            <li
                              key={s.id}
                              className="flex justify-between items-center bg-gray-50 p-2 rounded"
                            >
                              <div>
                                <p className="text-sm font-medium">
                                  {s.firstName} {s.lastName}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {s.lrn} | {s.email}
                                </p>
                              </div>
                              <button
                                onClick={() =>
                                  handleRemoveStudent(subject.id, s.id)
                                }
                                className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500">
                          No students enrolled yet.
                        </p>
                      )}
                    </div>

                    {/* Enroll New Student */}
                    <div className="flex gap-2">
                      <select
                        className="border p-2 rounded text-sm flex-1"
                        value={newStudent[subject.id] || ""}
                        onChange={(e) =>
                          setNewStudent({
                            ...newStudent,
                            [subject.id]: e.target.value,
                          })
                        }
                      >
                        <option value="">Select student to enroll</option>
                        {allUsers
                          .filter(
                            (u) =>
                              !students[subject.id] ||
                              !students[subject.id].find(
                                (s) => s.id === u.id
                              )
                          )
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.firstName} {u.lastName} ({u.lrn})
                            </option>
                          ))}
                      </select>
                      <button
                        onClick={() =>
                          handleEnrollStudent(
                            subject.id,
                            newStudent[subject.id]
                          )
                        }
                        className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700"
                      >
                        Enroll
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}