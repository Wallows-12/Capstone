import LearnerSidebar from "../components/LearnerSidebar";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    // if not logged in, redirect to login
    window.location.href = "/login";
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <LearnerSidebar />
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">
          Welcome back, {user.name}!
        </h1>
        <p>Your role: <span className="font-semibold">{user.role}</span></p>
        <button
          onClick={() => {
            localStorage.removeItem("user");
            window.location.href = "/login";
          }}
          className="mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
