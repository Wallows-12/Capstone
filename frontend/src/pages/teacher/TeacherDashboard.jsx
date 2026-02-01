import { useState, useEffect } from "react";
import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalStudents: 0,
    pendingSubmissions: 0,
    totalActivities: 0,
  });
  const [subjects, setSubjects] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "teacher") {
      window.location.href = "/login";
      return;
    }
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load teacher's subjects
      const subjectsRes = await fetch("http://localhost:4000/api/teacher/subjects", {
        headers: {
          "x-user-role": user.role,
          "x-user-id": String(user.id),
        },
      });
      
      if (subjectsRes.ok) {
        const subjectsData = await subjectsRes.json();
        setSubjects(subjectsData);
        
        // Calculate stats
        let totalStudents = 0;
        let pendingCount = 0;
        let totalActivities = 0;
        
        // Get student count and pending submissions for each subject
        for (const subject of subjectsData) {
          try {
            // Get students
            const studentsRes = await fetch(
              `http://localhost:4000/api/teacher/subjects/${subject.id}/students`,
              {
                headers: {
                  "x-user-role": user.role,
                  "x-user-id": String(user.id),
                },
              }
            );
            if (studentsRes.ok) {
              const students = await studentsRes.json();
              totalStudents += students.length;
            }

            // Get materials to count activities
            const materialsRes = await fetch(
              `http://localhost:4000/api/teacher/subjects/${subject.id}/materials`,
              {
                headers: {
                  "x-user-role": user.role,
                  "x-user-id": String(user.id),
                },
              }
            );
            if (materialsRes.ok) {
              const materials = await materialsRes.json();
              totalActivities += materials.filter(m => m.type === 'activity').length;
            }

            // Get pending outputs
            const outputsRes = await fetch(
              `http://localhost:4000/api/teacher/subjects/${subject.id}/outputs`,
              {
                headers: {
                  "x-user-role": user.role,
                  "x-user-id": String(user.id),
                },
              }
            );
            if (outputsRes.ok) {
              const outputs = await outputsRes.json();
              pendingCount += outputs.filter(o => o.status === 'submitted' && !o.grade).length;
            }
          } catch (err) {
            console.error(`Error loading data for subject ${subject.id}:`, err);
          }
        }

        setStats({
          totalSubjects: subjectsData.length,
          totalStudents,
          pendingSubmissions: pendingCount,
          totalActivities,
        });
      }
      
      setLoading(false);
    } catch (err) {
      console.error("Error loading dashboard:", err);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <TeacherSidebar />

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome back, {user?.firstName || "Teacher"}!
          </h1>
          <p className="text-gray-600 mt-2">Here's what's happening with your classes today.</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Subjects */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Subjects</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalSubjects}</p>
                </div>
              </div>

              {/* Total Students */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Students</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalStudents}</p>
                </div>
              </div>

              {/* Pending Submissions */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Pending Submissions</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.pendingSubmissions}</p>
                </div>
              </div>

              {/* Total Activities */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Activities</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalActivities}</p>
                </div>
              </div>
            </div>

            {/* My Subjects */}
            <div className="bg-white rounded-lg shadow mb-8">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800">My Subjects</h2>
              </div>
              <div className="p-6">
                {subjects.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No subjects assigned yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {subjects.map((subject) => (
                      <div
                        key={subject.id}
                        className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                        onClick={() => window.location.href = `/teacher/subjects`}
                      >
                        <h3 className="font-semibold text-gray-800 mb-2">{subject.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{subject.description || "No description"}</p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">
                            <span className="font-medium">{subject.course}</span> • {subject.level}
                          </span>
                        </div>
                      </div>
                    ))}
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={() => window.location.href = "/teacher/materials"}
                    className="flex items-center gap-3 p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition"
                  >
                    <div className="bg-blue-100 p-2 rounded">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">Upload Materials & Activities</p>
                      <p className="text-sm text-gray-600">Add learning resources and activities</p>
                    </div>
                  </button>

                  <button
                    onClick={() => window.location.href = "/teacher/grades"}
                    className="flex items-center gap-3 p-4 border rounded-lg hover:bg-purple-50 hover:border-purple-500 transition"
                  >
                    <div className="bg-purple-100 p-2 rounded">
                      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">View Grades</p>
                      <p className="text-sm text-gray-600">Check student performance</p>
                    </div>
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

