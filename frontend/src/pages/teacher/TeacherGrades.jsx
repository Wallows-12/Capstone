import { useState, useEffect } from "react";
import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherGrades() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [grades, setGrades] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetail, setStudentDetail] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [activeTab, setActiveTab] = useState("class");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.role !== "teacher") {
      window.location.href = "/login";
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      loadGrades();
      loadAnalytics();
      setSelectedStudent(null);
      setStudentDetail(null);
    }
  }, [selectedSubject]);

  const loadSubjects = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/teacher/subjects", {
        headers: { "x-user-role": user.role },
      });
      const data = await res.json();
      setSubjects(data);
      if (data.length > 0 && !selectedSubject) {
        setSelectedSubject(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadGrades = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/grades`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setGrades(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadAnalytics = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/analytics`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadStudentDetail = async (studentId) => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/grades/${studentId}`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setStudentDetail(data);
      setSelectedStudent(studentId);
    } catch (err) {
      console.error(err);
    }
  };

  const getGradeColor = (grade) => {
    if (grade === null) return "text-gray-500";
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getGradeLetter = (grade) => {
    if (grade === null) return "N/A";
    if (grade >= 90) return "A";
    if (grade >= 80) return "B";
    if (grade >= 70) return "C";
    return "F";
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <TeacherSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          Grades & Analytics
        </h1>

        {/* Subject Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Subject</label>
          <select
            className="border p-2 rounded w-full md:w-64"
            value={selectedSubject || ""}
            onChange={(e) => {
              setSelectedSubject(parseInt(e.target.value));
              setSelectedStudent(null);
              setStudentDetail(null);
            }}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab("class")}
            className={`py-2 px-4 font-medium ${
              activeTab === "class"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600"
            }`}
          >
            Class Grades
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`py-2 px-4 font-medium ${
              activeTab === "analytics"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600"
            }`}
          >
            Analytics
          </button>
        </div>

        {/* CLASS GRADES TAB */}
        {activeTab === "class" && (
          <div className="grid grid-cols-3 gap-6">
            {/* Student List */}
            <div className="col-span-1 bg-white rounded-lg shadow p-4">
              <h2 className="font-semibold mb-4">Students</h2>
              {grades.length === 0 ? (
                <p className="text-gray-500 text-sm">No students enrolled.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-auto">
                  {grades.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => loadStudentDetail(g.id)}
                      className={`w-full text-left p-3 rounded border-l-4 hover:bg-gray-100 transition ${
                        selectedStudent === g.id
                          ? "bg-blue-50 border-blue-500"
                          : "border-gray-300"
                      }`}
                    >
                      <p className="font-medium text-sm">
                        {g.firstName} {g.lastName}
                      </p>
                      <p className="text-xs text-gray-600">{g.lrn}</p>
                      <p
                        className={`font-bold text-sm mt-1 ${getGradeColor(
                          g.overall_grade
                        )}`}
                      >
                        {g.overall_grade ? parseFloat(g.overall_grade).toFixed(2) : "N/A"} ({getGradeLetter(g.overall_grade)})
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Student Detail */}
            <div className="col-span-2">
              {studentDetail ? (
                <div className="bg-white rounded-lg shadow p-6">
                  {/* Student Info */}
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold">
                      {grades.find((g) => g.id === selectedStudent)?.firstName}{" "}
                      {grades.find((g) => g.id === selectedStudent)?.lastName}
                    </h2>
                    <p className="text-gray-600">
                      LRN: {grades.find((g) => g.id === selectedStudent)?.lrn}
                    </p>
                  </div>

                  {/* Summary Grades */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-blue-50 rounded border border-blue-200">
                      <p className="text-xs text-gray-600 mb-1">
                        Output Average
                      </p>
                      <p className="text-2xl font-bold text-blue-600">
                        {studentDetail.summary.avg_output_grade
                          ? parseFloat(
                              studentDetail.summary.avg_output_grade
                            ).toFixed(1)
                          : "N/A"}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        ({studentDetail.outputs.length} submissions)
                      </p>
                    </div>

                    <div className="p-4 bg-green-50 rounded border border-green-200">
                      <p className="text-xs text-gray-600 mb-1">Quiz Average</p>
                      <p className="text-2xl font-bold text-green-600">
                        {studentDetail.summary.avg_quiz_score
                          ? parseFloat(
                              studentDetail.summary.avg_quiz_score
                            ).toFixed(1)
                          : "N/A"}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        ({studentDetail.quizzes.length} attempts)
                      </p>
                    </div>

                    <div className="p-4 bg-purple-50 rounded border border-purple-200">
                      <p className="text-xs text-gray-600 mb-1">Overall Grade</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {studentDetail.summary.overall_grade
                          ? parseFloat(
                              studentDetail.summary.overall_grade
                            ).toFixed(1)
                          : "N/A"}
                      </p>
                      <p
                        className={`text-lg font-bold mt-1 ${getGradeColor(
                          studentDetail.summary.overall_grade
                        )}`}
                      >
                        {getGradeLetter(studentDetail.summary.overall_grade)}
                      </p>
                    </div>
                  </div>

                  {/* Output Grades */}
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3">Output Submissions</h3>
                    {studentDetail.outputs.length === 0 ? (
                      <p className="text-gray-500 text-sm">
                        No submissions yet.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-40 overflow-auto">
                        {studentDetail.outputs.map((o) => (
                          <div
                            key={o.id}
                            className="p-3 bg-gray-50 rounded border flex justify-between items-center"
                          >
                            <div>
                              <p className="font-medium text-sm">{o.title}</p>
                              <p className="text-xs text-gray-600">
                                Status: {o.status}
                              </p>
                            </div>
                            <p
                              className={`font-bold text-lg ${getGradeColor(
                                o.grade
                              )}`}
                            >
                              {o.grade !== null
                                ? parseFloat(o.grade).toFixed(1)
                                : "—"}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quiz Scores */}
                  <div>
                    <h3 className="font-semibold mb-3">Quiz Attempts</h3>
                    {studentDetail.quizzes.length === 0 ? (
                      <p className="text-gray-500 text-sm">No quiz attempts yet.</p>
                    ) : (
                      <div className="space-y-2 max-h-40 overflow-auto">
                        {studentDetail.quizzes.map((q) => (
                          <div
                            key={q.id}
                            className="p-3 bg-gray-50 rounded border flex justify-between items-center"
                          >
                            <div>
                              <p className="font-medium text-sm">{q.title}</p>
                              <p className="text-xs text-gray-600">
                                Status: {q.status}
                              </p>
                            </div>
                            <p
                              className={`font-bold text-lg ${getGradeColor(
                                q.score
                              )}`}
                            >
                              {q.score !== null
                                ? parseFloat(q.score).toFixed(1)
                                : "—"}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  Select a student to view detailed grades
                </div>
              )}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "analytics" && analytics && (
          <div className="space-y-6">
            {/* Class Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-xs text-gray-600 mb-1">Total Students</p>
                <p className="text-3xl font-bold text-gray-800">
                  {analytics.statistics.total_students}
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-xs text-gray-600 mb-1">Avg Output Grade</p>
                <p className="text-3xl font-bold text-blue-600">
                  {analytics.statistics.class_avg_output_grade || "N/A"}
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-xs text-gray-600 mb-1">Avg Quiz Score</p>
                <p className="text-3xl font-bold text-green-600">
                  {analytics.statistics.class_avg_quiz_score || "N/A"}
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-xs text-gray-600 mb-1">Total Graded</p>
                <p className="text-xl font-bold text-gray-800">
                  {analytics.statistics.total_outputs_graded} /{" "}
                  {analytics.statistics.total_quizzes_attempted}
                </p>
              </div>
            </div>

            {/* Grade Distribution */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-lg mb-4">Grade Distribution</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="mb-2">
                    <span className="text-4xl font-bold text-green-600">
                      {analytics.distribution.grade_A || 0}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-green-600">A (90+)</p>
                  <div className="mt-2 bg-green-100 h-32 rounded flex items-end justify-center">
                    <div
                      className="bg-green-600 w-8 rounded"
                      style={{
                        height: `${
                          ((analytics.distribution.grade_A || 0) /
                            (analytics.statistics.total_students || 1)) *
                          100
                        }%`,
                        minHeight: "8px",
                      }}
                    />
                  </div>
                </div>

                <div className="text-center">
                  <div className="mb-2">
                    <span className="text-4xl font-bold text-blue-600">
                      {analytics.distribution.grade_B || 0}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-blue-600">B (80-89)</p>
                  <div className="mt-2 bg-blue-100 h-32 rounded flex items-end justify-center">
                    <div
                      className="bg-blue-600 w-8 rounded"
                      style={{
                        height: `${
                          ((analytics.distribution.grade_B || 0) /
                            (analytics.statistics.total_students || 1)) *
                          100
                        }%`,
                        minHeight: "8px",
                      }}
                    />
                  </div>
                </div>

                <div className="text-center">
                  <div className="mb-2">
                    <span className="text-4xl font-bold text-yellow-600">
                      {analytics.distribution.grade_C || 0}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-yellow-600">C (70-79)</p>
                  <div className="mt-2 bg-yellow-100 h-32 rounded flex items-end justify-center">
                    <div
                      className="bg-yellow-600 w-8 rounded"
                      style={{
                        height: `${
                          ((analytics.distribution.grade_C || 0) /
                            (analytics.statistics.total_students || 1)) *
                          100
                        }%`,
                        minHeight: "8px",
                      }}
                    />
                  </div>
                </div>

                <div className="text-center">
                  <div className="mb-2">
                    <span className="text-4xl font-bold text-red-600">
                      {analytics.distribution.grade_F || 0}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-red-600">F (&lt;70)</p>
                  <div className="mt-2 bg-red-100 h-32 rounded flex items-end justify-center">
                    <div
                      className="bg-red-600 w-8 rounded"
                      style={{
                        height: `${
                          ((analytics.distribution.grade_F || 0) /
                            (analytics.statistics.total_students || 1)) *
                          100
                        }%`,
                        minHeight: "8px",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Range Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold mb-4">Output Grades Range</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Highest:</span>
                    <span className="font-bold text-green-600">
                      {analytics.statistics.max_output_grade || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Lowest:</span>
                    <span className="font-bold text-red-600">
                      {analytics.statistics.min_output_grade || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Average:</span>
                    <span className="font-bold text-blue-600">
                      {analytics.statistics.class_avg_output_grade || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold mb-4">Quiz Scores Range</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Highest:</span>
                    <span className="font-bold text-green-600">
                      {analytics.statistics.max_quiz_score || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Lowest:</span>
                    <span className="font-bold text-red-600">
                      {analytics.statistics.min_quiz_score || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Average:</span>
                    <span className="font-bold text-blue-600">
                      {analytics.statistics.class_avg_quiz_score || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
