import { useState, useEffect } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || "Login failed");
      } else {
        // ✅ Save user data in localStorage
        localStorage.setItem("user", JSON.stringify(data.user));

        setMessage(`Welcome, ${data.user.firstName}! Redirecting...`);
        console.log("User data:", data.user);

        // ✅ Redirect to dashboard after 1 second
        setTimeout(() => {
          if (data.user.role === 'admin'){
            window.location.href = '/admin'
          } else if (data.user.role === 'teacher'){
            window.location.href = "/teacher"
          }
           else {
            window.location.href = "/dashboard";
          }
        }, 1000);
      }
    } catch (error) {
      console.error(error);
      setMessage("Cannot connect to backend");
    }

    setLoading(false);
  };

  // ✅ Redirect user if already logged in
  useEffect(() => {
    const loggedIn = localStorage.getItem("user");
    if (loggedIn) {
      window.location.href = "/dashboard";
    }
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md w-full max-w-sm"
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Login</h2>

        <input
          type="email"
          placeholder="Email"
          className="border p-2 w-full mb-3 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 w-full mb-3 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className={`w-full py-2 rounded text-white ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && (
          <p className="text-center mt-3 text-gray-700">{message}</p>
        )}
      </form>
    </div>
  );
}
