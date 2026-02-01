import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";

// Public pages
import Home from "./pages/Home";
import Login from "./pages/Login";

// Learner pages
import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";

// Teacher pages
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherSubjects from "./pages/teacher/TeacherSubjects";
import TeacherMaterials from "./pages/teacher/TeacherMaterials";
import TeacherGrades from "./pages/teacher/TeacherGrades";
import TeacherMessages from "./pages/teacher/TeacherMessages";
import TeacherSettings from "./pages/teacher/TeacherSettings";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AddUser from "./pages/admin/AddUser";
import Users from "./pages/admin/Users";
import SubjectsAdmin from "./pages/admin/AdminSubjects";
import ActivityLog from "./pages/admin/ActivityLog";

function App() {
  const user = JSON.parse(localStorage.getItem("user"));

  const isLearner = user && user.role === "learner";
  const isTeacher = user && user.role === "teacher";
  const isAdmin = user && user.role === "admin";

  return (
    <Router>
      <Routes>

        {/* ------- Public Routes ------- */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
        </Route>

        {/* ------- Learner Routes ------- */}
        <Route
          path="/dashboard"
          element={isLearner ? <Dashboard /> : <Navigate to="/login" replace />}
        />


        <Route
          path="/subjects"
          element={isLearner ? <Subjects /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/messages"
          element={isLearner ? <Messages /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/settings"
          element={isLearner ? <Settings /> : <Navigate to="/login" replace />}
        />

        {/* Teacher Routes */}
        <Route path="/teacher" element={isTeacher ? <TeacherDashboard /> : <Navigate to="/login" replace />} />
        <Route path="/teacher/subjects" element={isTeacher ? <TeacherSubjects /> : <Navigate to="/login" replace />} />
        <Route path="/teacher/materials" element={isTeacher ? <TeacherMaterials /> : <Navigate to="/login" replace />} />
        <Route path="/teacher/grades" element={isTeacher ? <TeacherGrades /> : <Navigate to="/login" replace />} />
        <Route path="/teacher/messages" element={isTeacher ? <TeacherMessages /> : <Navigate to="/login" replace />} />
        <Route path="/teacher/settings" element={isTeacher ? <TeacherSettings /> : <Navigate to="/login" replace />} />


        {/* ------- Admin Routes ------- */}
        <Route
          path="/admin"
          element={isAdmin ? <AdminDashboard /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/admin/add-user"
          element={isAdmin ? <AddUser /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/admin/users"
          element={isAdmin ? <Users /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/admin/adminsubjects"
          element={isAdmin ? <SubjectsAdmin /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/admin/activity"
          element={isAdmin ? <ActivityLog /> : <Navigate to="/login" replace />}
        />

      </Routes>
    </Router>
  );
}

export default App;
