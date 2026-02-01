import TeacherSidebar from "../../components/TeacherSidebar";

export default function TeacherMessages() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <TeacherSidebar />

      
    </div>
  );
}