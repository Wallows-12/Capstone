import { useState, useEffect } from "react";
import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherMaterials() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [activities, setActivities] = useState([]);
  const [outputs, setOutputs] = useState([]);
  const [selectedOutput, setSelectedOutput] = useState(null);
  const [outputDetail, setOutputDetail] = useState(null);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("materials");

  const [materialForm, setMaterialForm] = useState({
    title: "",
    description: "",
    file_url: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);

  const [commentForm, setCommentForm] = useState("");
  const [gradeForm, setGradeForm] = useState({ status: "submitted", grade: "" });

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.role !== "teacher") {
      window.location.href = "/login";
    }
  }, []);

  // Load subjects on mount
  useEffect(() => {
    loadSubjects();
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
      
      if (res.ok && Array.isArray(data)) {
        setSubjects(data);
        if (data.length > 0 && !selectedSubject) {
          setSelectedSubject(data[0].id);
        }
      } else {
        setSubjects([]);
        setMessage(data.message || "⚠️ Failed to load subjects");
      }
    } catch (err) {
      console.error(err);
      setSubjects([]);
      setMessage("⚠️ Failed to load subjects");
    }
  };

  // Load materials when subject changes
  useEffect(() => {
    if (selectedSubject) {
      loadMaterials();
      loadOutputs();
    }
  }, [selectedSubject]);

  const loadMaterials = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/materials`,
        { headers: { 
          "x-user-role": user.role,
          "x-user-id": user.id 
        } }
      );
      const data = await res.json();
      
      if (res.ok && Array.isArray(data)) {
        // Separate materials and activities based on type
        const learningMaterials = data.filter(item => item.type === 'material');
        const activityItems = data.filter(item => item.type === 'activity');
        setMaterials(learningMaterials);
        setActivities(activityItems);
      } else {
        setMaterials([]);
        setActivities([]);
        setMessage(data.message || "⚠️ Failed to load materials");
      }
    } catch (err) {
      console.error(err);
      setMaterials([]);
      setMessage("⚠️ Failed to load materials");
    }
  };

  const loadOutputs = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/outputs`,
        { headers: { 
          "x-user-role": user.role,
          "x-user-id": user.id 
        } }
      );
      const data = await res.json();
      
      if (res.ok && Array.isArray(data)) {
        setOutputs(data);
      } else {
        setOutputs([]);
        setMessage(data.message || "⚠️ Failed to load outputs");
      }
    } catch (err) {
      console.error(err);
      setOutputs([]);
      setMessage("⚠️ Failed to load outputs");
    }
  };

  const loadOutputDetail = async (outputId) => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/outputs/${outputId}`,
        { headers: { 
          "x-user-role": user.role,
          "x-user-id": user.id 
        } }
      );
      const data = await res.json();
      setOutputDetail(data);
      setSelectedOutput(outputId);
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Failed to load output details");
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    setMessage("⏳ Adding...");

    try {
      const formData = new FormData();
      formData.append('title', materialForm.title);
      formData.append('description', materialForm.description);
      formData.append('type', activeTab === 'activities' ? 'activity' : 'material');
      
      // If file is selected, upload it; otherwise use the URL
      if (selectedFile) {
        formData.append('file', selectedFile);
      } else if (materialForm.file_url) {
        formData.append('file_url', materialForm.file_url);
      }

      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/materials`,
        {
          method: "POST",
          headers: {
            "x-user-role": user.role,
            "x-user-id": user.id,
          },
          body: formData,
        }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Material added!");
        setMaterialForm({ title: "", description: "", file_url: "" });
        setSelectedFile(null);
        loadMaterials();
      } else {
        setMessage(data.message || "❌ Failed to add material");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    if (!confirm("Delete this material?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/materials/${materialId}`,
        { method: "DELETE", headers: { 
          "x-user-role": user.role,
          "x-user-id": user.id 
        } }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Material deleted");
        loadMaterials();
      } else {
        setMessage(data.message || "❌ Failed to delete");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentForm.trim()) return;

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/outputs/${selectedOutput}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": user.role,
            "x-user-id": user.id,
          },
          body: JSON.stringify({ comment_text: commentForm }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Comment added");
        setCommentForm("");
        loadOutputDetail(selectedOutput);
      } else {
        setMessage(data.message || "❌ Failed to add comment");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  const handleGradeOutput = async (e) => {
    e.preventDefault();
    if (!gradeForm.grade) {
      alert("Please enter a grade");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/outputs/${selectedOutput}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": user.role,
            "x-user-id": user.id,
          },
          body: JSON.stringify({
            status: gradeForm.status,
            grade: parseFloat(gradeForm.grade),
          }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Output graded!");
        loadOutputDetail(selectedOutput);
        loadOutputs();
        setGradeForm({ status: "submitted", grade: "" });
      } else {
        setMessage(data.message || "❌ Failed to grade output");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <TeacherSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          Materials & Outputs
        </h1>

        {message && (
          <p className="mb-4 p-3 bg-gray-200 rounded text-gray-800">
            {message}
          </p>
        )}

        {/* Subject Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Subject</label>
          {subjects.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
              <p className="text-gray-700">
                No subjects assigned yet. Please contact your administrator to assign you to subjects.
              </p>
            </div>
          ) : (
            <select
              className="border p-2 rounded w-full md:w-64"
              value={selectedSubject || ""}
              onChange={(e) => {
                setSelectedSubject(parseInt(e.target.value));
                setSelectedOutput(null);
                setOutputDetail(null);
              }}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Tabs */}
        {selectedSubject && subjects.length > 0 && (
          <>
            <div className="flex gap-4 mb-6 border-b">
              <button
                onClick={() => setActiveTab("materials")}
                className={`py-2 px-4 font-medium ${
                  activeTab === "materials"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-600"
                }`}
              >
                Learning Materials
              </button>
              <button
                onClick={() => setActiveTab("activities")}
                className={`py-2 px-4 font-medium ${
                  activeTab === "activities"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-600"
                }`}
              >
                Activities
              </button>
              <button
                onClick={() => setActiveTab("outputs")}
                className={`py-2 px-4 font-medium ${
                  activeTab === "outputs"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-600"
                }`}
              >
                Student Outputs
              </button>
            </div>

        {/* MATERIALS TAB */}
        {activeTab === "materials" && (
          <div>
            {/* Add Material Form */}
            <form onSubmit={handleAddMaterial} className="mb-6 bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Add Learning Material</h2>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  className="border p-2 w-full rounded"
                  value={materialForm.title}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <textarea
                  className="border p-2 w-full rounded"
                  rows="3"
                  value={materialForm.description}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, description: e.target.value })
                  }
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Upload File
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.zip,.rar"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {selectedFile ? (
                      <span className="text-green-600">
                        ✓ {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    ) : (
                      <span>📁 Click to upload file (Max 50MB)</span>
                    )}
                  </label>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="ml-3 text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Supported: PDF, DOC, PPT, XLS, TXT, Images, ZIP
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Or paste external URL (optional)
                </label>
                <input
                  type="text"
                  className="border p-2 w-full rounded"
                  placeholder="https://example.com/file.pdf"
                  value={materialForm.file_url}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, file_url: e.target.value })
                  }
                  disabled={selectedFile !== null}
                />
                {selectedFile && (
                  <p className="text-xs text-gray-500 mt-1">
                    Remove uploaded file to use external URL
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Add Material
              </button>
            </form>

            {/* Materials List */}
            <div className="space-y-3">
              {materials.length === 0 ? (
                <p className="text-gray-500">No materials uploaded yet.</p>
              ) : (
                materials.map((m) => (
                  <div key={m.id} className="bg-white p-4 rounded-lg shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-800">
                          {m.title}
                        </h3>
                        <p className="text-sm text-gray-600">{m.description}</p>
                        {m.file_url && (
                          <a
                            href={m.file_url.startsWith('/uploads') 
                              ? `http://localhost:4000${m.file_url}` 
                              : m.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-blue-600 text-sm hover:underline mt-2"
                          >
                            📎 Download File
                          </a>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          Uploaded by {m.firstName} {m.lastName}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteMaterial(m.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ACTIVITIES TAB */}
        {activeTab === "activities" && (
          <div>
            {/* Add Activity Form */}
            <form onSubmit={handleAddMaterial} className="mb-6 bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Add Activity</h2>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Activity Title</label>
                <input
                  type="text"
                  className="border p-2 w-full rounded"
                  value={materialForm.title}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Instructions
                </label>
                <textarea
                  className="border p-2 w-full rounded"
                  rows="3"
                  value={materialForm.description}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, description: e.target.value })
                  }
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Upload Activity File (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.zip,.rar"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {selectedFile ? (
                      <span className="text-green-600">
                        ✓ {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    ) : (
                      <span>📁 Click to upload file (Max 50MB)</span>
                    )}
                  </label>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="ml-3 text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Supported: PDF, DOC, PPT, XLS, TXT, Images, ZIP
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Create Activity
              </button>
            </form>

            {/* Activities List */}
            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-gray-500">No activities created yet.</p>
              ) : (
                activities.map((activity) => (
                  <div key={activity.id} className="bg-white p-4 rounded-lg shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-800">
                          {activity.title}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          {activity.description}
                        </p>
                        {activity.file_url && (
                          <a
                            href={`http://localhost:4000${activity.file_url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline text-sm mt-2 inline-block"
                          >
                            📄 Download Activity File
                          </a>
                        )}
                        <p className="text-gray-500 text-xs mt-2">
                          Posted by {activity.firstName} {activity.lastName} •{" "}
                          {new Date(activity.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteMaterial(activity.id)}
                        className="text-red-600 hover:text-red-800 text-sm px-3 py-1 rounded border border-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* STUDENT OUTPUTS TAB */}
        {activeTab === "outputs" && (
          <div className="grid grid-cols-3 gap-6">
            {/* Outputs List */}
            <div className="col-span-1 bg-white rounded-lg shadow p-4">
              <h2 className="font-semibold mb-4">Student Submissions</h2>
              {outputs.length === 0 ? (
                <p className="text-gray-500 text-sm">No submissions yet.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-auto">
                  {outputs.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => loadOutputDetail(o.id)}
                      className={`w-full text-left p-3 rounded border-l-4 hover:bg-gray-100 transition ${
                        selectedOutput === o.id
                          ? "bg-blue-50 border-blue-500"
                          : "border-gray-300"
                      }`}
                    >
                      <p className="font-medium text-sm">
                        {o.firstName} {o.lastName}
                      </p>
                      <p className="text-xs text-gray-600">{o.lrn}</p>
                      <p className={`text-xs font-semibold ${
                        o.status === 'graded' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {o.status}
                      </p>
                      {o.grade && <p className="text-xs">Grade: {o.grade}/100</p>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Output Detail */}
            <div className="col-span-2">
              {outputDetail ? (
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-2xl font-semibold mb-4">
                    {outputDetail.firstName} {outputDetail.lastName}
                  </h2>
                  <div className="mb-4 p-4 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">
                      <strong>LRN:</strong> {outputDetail.lrn}
                    </p>
                    <p className="text-sm text-gray-600">
                      <strong>Status:</strong> {outputDetail.status}
                    </p>
                    {outputDetail.submitted_at && (
                      <p className="text-sm text-gray-600">
                        <strong>Submitted:</strong>{" "}
                        {new Date(outputDetail.submitted_at).toLocaleString()}
                      </p>
                    )}
                  </div>

                  {/* Output Content */}
                  {outputDetail.content && (
                    <div className="mb-4 p-4 bg-gray-50 rounded">
                      <h3 className="font-semibold mb-2">Submission Content</h3>
                      <p className="text-sm whitespace-pre-wrap">
                        {outputDetail.content}
                      </p>
                    </div>
                  )}

                  {outputDetail.file_url && (
                    <div className="mb-4">
                      <a
                        href={outputDetail.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        📎 Download Submission File
                      </a>
                    </div>
                  )}

                  {/* Comments */}
                  <div className="mb-4 p-4 bg-gray-50 rounded">
                    <h3 className="font-semibold mb-3">Feedback</h3>
                    {outputDetail.comments && outputDetail.comments.length > 0 ? (
                      <div className="space-y-3 mb-4 max-h-40 overflow-auto">
                        {outputDetail.comments.map((c) => (
                          <div key={c.id} className="bg-white p-3 rounded border-l-2 border-gray-300">
                            <p className="text-sm font-medium">
                              {c.firstName} {c.lastName}
                            </p>
                            <p className="text-sm text-gray-800">{c.comment_text}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(c.created_at).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 mb-4">No feedback yet.</p>
                    )}

                    {/* Add Comment */}
                    <form onSubmit={handleAddComment} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add feedback..."
                        className="border p-2 flex-1 rounded text-sm"
                        value={commentForm}
                        onChange={(e) => setCommentForm(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
                      >
                        Send
                      </button>
                    </form>
                  </div>

                  {/* Grading */}
                  <form onSubmit={handleGradeOutput} className="bg-blue-50 p-4 rounded">
                    <h3 className="font-semibold mb-3">Grade & Mark</h3>
                    <div className="flex gap-3 items-end">
                      <div className="flex-1">
                        <label className="block text-sm font-medium mb-1">
                          Status
                        </label>
                        <select
                          className="border p-2 w-full rounded text-sm"
                          value={gradeForm.status}
                          onChange={(e) =>
                            setGradeForm({ ...gradeForm, status: e.target.value })
                          }
                        >
                          <option value="submitted">Submitted</option>
                          <option value="graded">Graded</option>
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium mb-1">
                          Grade (0-100)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="border p-2 w-full rounded text-sm"
                          value={gradeForm.grade}
                          onChange={(e) =>
                            setGradeForm({ ...gradeForm, grade: e.target.value })
                          }
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700"
                      >
                        Submit
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  Select a submission to view details
                </div>
              )}
            </div>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
}
