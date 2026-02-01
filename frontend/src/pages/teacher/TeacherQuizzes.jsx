import { useState, useEffect } from "react";
import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherQuizzes() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizDetail, setQuizDetail] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [attemptDetail, setAttemptDetail] = useState(null);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("quizzes");
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [showQuestionsForm, setShowQuestionsForm] = useState(false);

  const [quizForm, setQuizForm] = useState({
    title: "",
    description: "",
    total_points: 100,
  });

  const [questionForm, setQuestionForm] = useState({
    question_text: "",
    question_type: "multiple_choice",
    points: 1,
    options: [
      { option_text: "", is_correct: false },
      { option_text: "", is_correct: false },
    ],
  });

  const [gradeForm, setGradeForm] = useState({
    score: "",
    status: "graded",
  });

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
      loadQuizzes();
      setSelectedQuiz(null);
      setQuizDetail(null);
    }
  }, [selectedSubject]);

  useEffect(() => {
    if (selectedQuiz && selectedSubject) {
      loadQuizDetail();
      loadAttempts();
    }
  }, [selectedQuiz, selectedSubject]);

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

  const loadQuizzes = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setQuizzes(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadQuizDetail = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setQuizDetail(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadAttempts = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}/attempts`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setAttempts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadAttemptDetail = async (attemptId) => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}/attempts/${attemptId}`,
        { headers: { "x-user-role": user.role } }
      );
      const data = await res.json();
      setAttemptDetail(data);
      setSelectedAttempt(attemptId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddQuiz = async (e) => {
    e.preventDefault();
    setMessage("⏳ Creating quiz...");

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": user.role,
          },
          body: JSON.stringify(quizForm),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Quiz created!");
        setQuizForm({ title: "", description: "", total_points: 100 });
        setShowQuizForm(false);
        loadQuizzes();
      } else {
        setMessage(data.message || "❌ Failed");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  const handleDeleteQuiz = async () => {
    if (!confirm("Delete this quiz?")) return;
    setMessage("⏳ Deleting...");

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}`,
        { method: "DELETE", headers: { "x-user-role": user.role } }
      );

      if (res.ok) {
        setMessage("✅ Quiz deleted");
        setSelectedQuiz(null);
        setQuizDetail(null);
        loadQuizzes();
      } else {
        setMessage("❌ Failed to delete");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!questionForm.question_text.trim()) {
      alert("Please enter a question");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}/questions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": user.role,
          },
          body: JSON.stringify(questionForm),
        }
      );

      if (res.ok) {
        setMessage("✅ Question added!");
        setQuestionForm({
          question_text: "",
          question_type: "multiple_choice",
          points: 1,
          options: [
            { option_text: "", is_correct: false },
            { option_text: "", is_correct: false },
          ],
        });
        setShowQuestionsForm(false);
        loadQuizDetail();
      } else {
        setMessage("❌ Failed to add question");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!confirm("Delete this question?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}/questions/${qId}`,
        { method: "DELETE", headers: { "x-user-role": user.role } }
      );

      if (res.ok) {
        loadQuizDetail();
      } else {
        alert("Failed to delete question");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleGradeAttempt = async (e) => {
    e.preventDefault();
    if (!gradeForm.score) {
      alert("Please enter a score");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:4000/api/teacher/subjects/${selectedSubject}/quizzes/${selectedQuiz}/attempts/${selectedAttempt}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-user-role": user.role,
          },
          body: JSON.stringify({
            score: parseFloat(gradeForm.score),
            status: gradeForm.status,
          }),
        }
      );

      if (res.ok) {
        setMessage("✅ Attempt graded!");
        loadAttemptDetail(selectedAttempt);
        loadAttempts();
        setGradeForm({ score: "", status: "graded" });
      } else {
        setMessage("❌ Failed to grade");
      }
    } catch (error) {
      setMessage("⚠️ Connection error");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <TeacherSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Quizzes</h1>

        {message && (
          <p className="mb-4 p-3 bg-gray-200 rounded text-gray-800">
            {message}
          </p>
        )}

        {/* Subject Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Subject</label>
          <select
            className="border p-2 rounded w-full md:w-64"
            value={selectedSubject || ""}
            onChange={(e) => {
              setSelectedSubject(parseInt(e.target.value));
              setSelectedQuiz(null);
              setSelectedAttempt(null);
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
            onClick={() => setActiveTab("quizzes")}
            className={`py-2 px-4 font-medium ${
              activeTab === "quizzes"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600"
            }`}
          >
            Manage Quizzes
          </button>
          <button
            onClick={() => setActiveTab("attempts")}
            className={`py-2 px-4 font-medium ${
              activeTab === "attempts"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600"
            }`}
          >
            Student Attempts
          </button>
        </div>

        {/* QUIZZES TAB */}
        {activeTab === "quizzes" && (
          <div className="grid grid-cols-3 gap-6">
            {/* Quiz List */}
            <div className="col-span-1 bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-semibold">Quizzes</h2>
                <button
                  onClick={() => setShowQuizForm(!showQuizForm)}
                  className="bg-green-600 text-white px-2 py-1 rounded text-sm hover:bg-green-700"
                >
                  + Add
                </button>
              </div>

              {showQuizForm && (
                <form onSubmit={handleAddQuiz} className="mb-4 p-3 bg-gray-50 rounded border">
                  <input
                    type="text"
                    placeholder="Title"
                    className="border p-2 w-full mb-2 rounded text-sm"
                    value={quizForm.title}
                    onChange={(e) =>
                      setQuizForm({ ...quizForm, title: e.target.value })
                    }
                    required
                  />
                  <textarea
                    placeholder="Description"
                    className="border p-2 w-full mb-2 rounded text-sm"
                    rows="2"
                    value={quizForm.description}
                    onChange={(e) =>
                      setQuizForm({ ...quizForm, description: e.target.value })
                    }
                  />
                  <input
                    type="number"
                    placeholder="Total Points"
                    className="border p-2 w-full mb-2 rounded text-sm"
                    value={quizForm.total_points}
                    onChange={(e) =>
                      setQuizForm({ ...quizForm, total_points: e.target.value })
                    }
                  />
                  <div className="flex gap-1">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-2 py-1 rounded text-sm hover:bg-blue-700 flex-1"
                    >
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowQuizForm(false)}
                      className="bg-gray-400 text-white px-2 py-1 rounded text-sm hover:bg-gray-500 flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {quizzes.length === 0 ? (
                <p className="text-gray-500 text-sm">No quizzes yet.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-auto">
                  {quizzes.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => setSelectedQuiz(q.id)}
                      className={`w-full text-left p-3 rounded border-l-4 hover:bg-gray-100 transition ${
                        selectedQuiz === q.id
                          ? "bg-blue-50 border-blue-500"
                          : "border-gray-300"
                      }`}
                    >
                      <p className="font-medium text-sm">{q.title}</p>
                      <p className="text-xs text-gray-600">
                        Points: {q.total_points}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quiz Detail */}
            <div className="col-span-2">
              {quizDetail ? (
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-semibold">{quizDetail.title}</h2>
                      <p className="text-gray-600">{quizDetail.description}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Total Points: {quizDetail.total_points}
                      </p>
                    </div>
                    <button
                      onClick={handleDeleteQuiz}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Questions */}
                  <h3 className="font-semibold mt-6 mb-3">Questions</h3>
                  
                  {showQuestionsForm && (
                    <form onSubmit={handleAddQuestion} className="mb-4 p-4 bg-blue-50 rounded border border-blue-300">
                      <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">
                          Question
                        </label>
                        <textarea
                          className="border p-2 w-full rounded text-sm"
                          rows="2"
                          value={questionForm.question_text}
                          onChange={(e) =>
                            setQuestionForm({
                              ...questionForm,
                              question_text: e.target.value,
                            })
                          }
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Type
                          </label>
                          <select
                            className="border p-2 w-full rounded text-sm"
                            value={questionForm.question_type}
                            onChange={(e) =>
                              setQuestionForm({
                                ...questionForm,
                                question_type: e.target.value,
                              })
                            }
                          >
                            <option value="multiple_choice">Multiple Choice</option>
                            <option value="true_false">True/False</option>
                            <option value="short_answer">Short Answer</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Points
                          </label>
                          <input
                            type="number"
                            className="border p-2 w-full rounded text-sm"
                            value={questionForm.points}
                            onChange={(e) =>
                              setQuestionForm({
                                ...questionForm,
                                points: e.target.value,
                              })
                            }
                            min="0.5"
                            step="0.5"
                          />
                        </div>
                      </div>

                      {questionForm.question_type !== "short_answer" && (
                        <div className="mb-3">
                          <label className="block text-sm font-medium mb-2">
                            Options
                          </label>
                          {questionForm.options.map((opt, idx) => (
                            <div key={idx} className="flex gap-2 mb-2">
                              <input
                                type="text"
                                placeholder="Option text"
                                className="border p-2 flex-1 rounded text-sm"
                                value={opt.option_text}
                                onChange={(e) => {
                                  const newOpts = [...questionForm.options];
                                  newOpts[idx].option_text = e.target.value;
                                  setQuestionForm({
                                    ...questionForm,
                                    options: newOpts,
                                  });
                                }}
                              />
                              <label className="flex items-center gap-1 text-sm">
                                <input
                                  type="checkbox"
                                  checked={opt.is_correct}
                                  onChange={(e) => {
                                    const newOpts = [...questionForm.options];
                                    newOpts[idx].is_correct = e.target.checked;
                                    setQuestionForm({
                                      ...questionForm,
                                      options: newOpts,
                                    });
                                  }}
                                />
                                Correct
                              </label>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setQuestionForm({
                                ...questionForm,
                                options: [
                                  ...questionForm.options,
                                  { option_text: "", is_correct: false },
                                ],
                              });
                            }}
                            className="text-blue-600 text-sm hover:underline"
                          >
                            + Add Option
                          </button>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                        >
                          Add Question
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowQuestionsForm(false)}
                          className="bg-gray-400 text-white px-3 py-1 rounded text-sm hover:bg-gray-500"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {!showQuestionsForm && (
                    <button
                      onClick={() => setShowQuestionsForm(true)}
                      className="mb-4 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      + Add Question
                    </button>
                  )}

                  {quizDetail.questions && quizDetail.questions.length > 0 ? (
                    <div className="space-y-3">
                      {quizDetail.questions.map((q, idx) => (
                        <div key={q.id} className="p-3 bg-gray-50 rounded border">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="font-medium text-sm">
                                {idx + 1}. {q.question_text}
                              </p>
                              <p className="text-xs text-gray-600 mt-1">
                                Type: {q.question_type} | Points: {q.points}
                              </p>
                              {q.options && q.options.length > 0 && (
                                <div className="mt-2 space-y-1">
                                  {q.options.map((o) => (
                                    <p
                                      key={o.id}
                                      className={`text-xs ${
                                        o.is_correct ? "text-green-600 font-semibold" : ""
                                      }`}
                                    >
                                      ○ {o.option_text}
                                      {o.is_correct && " ✓"}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 ml-2"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No questions yet.</p>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  Select a quiz to view details
                </div>
              )}
            </div>
          </div>
        )}

        {/* ATTEMPTS TAB */}
        {activeTab === "attempts" && selectedQuiz && (
          <div className="grid grid-cols-3 gap-6">
            {/* Attempts List */}
            <div className="col-span-1 bg-white rounded-lg shadow p-4">
              <h2 className="font-semibold mb-4">Student Attempts</h2>
              {attempts.length === 0 ? (
                <p className="text-gray-500 text-sm">No attempts yet.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-auto">
                  {attempts.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => loadAttemptDetail(a.id)}
                      className={`w-full text-left p-3 rounded border-l-4 hover:bg-gray-100 transition ${
                        selectedAttempt === a.id
                          ? "bg-blue-50 border-blue-500"
                          : "border-gray-300"
                      }`}
                    >
                      <p className="font-medium text-sm">
                        {a.firstName} {a.lastName}
                      </p>
                      <p className="text-xs text-gray-600">{a.lrn}</p>
                      <p className={`text-xs font-semibold ${
                        a.status === 'graded' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {a.status}
                      </p>
                      {a.score !== null && (
                        <p className="text-xs font-medium mt-1">Score: {a.score}</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Attempt Detail */}
            <div className="col-span-2">
              {attemptDetail ? (
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-2xl font-semibold mb-4">
                    {attemptDetail.firstName} {attemptDetail.lastName}
                  </h2>
                  <div className="mb-4 p-4 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">
                      <strong>Status:</strong> {attemptDetail.status}
                    </p>
                    {attemptDetail.submitted_at && (
                      <p className="text-sm text-gray-600">
                        <strong>Submitted:</strong>{" "}
                        {new Date(attemptDetail.submitted_at).toLocaleString()}
                      </p>
                    )}
                  </div>

                  {/* Answers Review */}
                  <h3 className="font-semibold mt-6 mb-3">Answers</h3>
                  {attemptDetail.answers && attemptDetail.answers.length > 0 ? (
                    <div className="space-y-3 mb-6">
                      {attemptDetail.answers.map((ans, idx) => (
                        <div key={ans.id} className="p-3 bg-gray-50 rounded border">
                          <p className="font-medium text-sm mb-1">
                            {idx + 1}. {ans.question_text}
                          </p>
                          <p className="text-sm text-gray-800 mb-2">
                            <strong>Student Answer:</strong>{" "}
                            {ans.option_text || ans.answer_text || "(No answer)"}
                          </p>
                          <p className={`text-xs ${
                            ans.is_correct ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {ans.is_correct ? "✓ Correct" : "✗ Incorrect"}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">
                            Points: {ans.points_earned}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mb-6">No answers recorded.</p>
                  )}

                  {/* Grading Form */}
                  <form onSubmit={handleGradeAttempt} className="bg-blue-50 p-4 rounded">
                    <h3 className="font-semibold mb-3">Update Score</h3>
                    <div className="flex gap-3 items-end">
                      <div className="flex-1">
                        <label className="block text-sm font-medium mb-1">
                          Score
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          className="border p-2 w-full rounded text-sm"
                          value={gradeForm.score}
                          onChange={(e) =>
                            setGradeForm({ ...gradeForm, score: e.target.value })
                          }
                          required
                        />
                      </div>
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
                      <button
                        type="submit"
                        className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  Select an attempt to review answers
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
