import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "../components/common/LandingPage";
import AdminLayout from "../layouts/AdminLayout";
import FacultyLayout from "../layouts/FacultyLayout";
import StudentLayout from "../layouts/StudentLayout";

import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";
import AdminAnalytics from "../pages/admin/AdminAnalytics";
import AdminCourseManagement from "../pages/admin/AdminCourseManagement";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProfile from "../pages/admin/AdminProfile";
import DepartmentManagement from "../pages/admin/DepartmentManagement";
import Reports from "../pages/admin/Reports";
import UserManagement from "../pages/admin/UserManagement";
import AssignmentCreation from "../pages/faculty/AssignmentCreation";
import FacultyCourseManagement from "../pages/faculty/FacultyCourseManagement";
import FacultyDashboard from "../pages/faculty/FacultyDashboard";
import FacultyProfile from "../pages/faculty/FacultyProfile";
import Grading from "../pages/faculty/Grading";
import MarkAttendance from "../pages/faculty/MarkAttendance";
import Assignments from "../pages/student/Assignments";
import Attendance from "../pages/student/Attendance";
import CourseRegistration from "../pages/student/CourseRegistration";
import ExamSchedule from "../pages/student/ExamSchedule";
import Notices from "../pages/student/Notices";
import Results from "../pages/student/Results";
import StudentDashboard from "../pages/student/StudentDashboard";
import StudentProfile from "../pages/student/StudentProfile";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../types";

function ProtectedRoute({ allowedRole, children }) {
  const { user } = useAuth();
  if (!user || user.role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-app-background text-app-text grid place-items-center">
        Loading...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={`/${user.role}/dashboard`} replace />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/signup"
          element={
            user ? (
              <Navigate to={`/${user.role}/dashboard`} replace />
            ) : (
              <Signup />
            )
          }
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRole={ROLES.STUDENT}>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="course-registration" element={<CourseRegistration />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="exam-schedule" element={<ExamSchedule />} />
          <Route path="results" element={<Results />} />
          <Route path="notices" element={<Notices />} />
        </Route>

        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRole={ROLES.FACULTY}>
              <FacultyLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<FacultyDashboard />} />
          <Route path="profile" element={<FacultyProfile />} />
          <Route path="courses" element={<FacultyCourseManagement />} />
          <Route path="attendance" element={<MarkAttendance />} />
          <Route path="assignments" element={<AssignmentCreation />} />
          <Route path="grading" element={<Grading />} />
          <Route path="exam-schedule" element={<ExamSchedule />} />
          <Route path="notices" element={<Notices />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole={ROLES.ADMIN}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="courses" element={<AdminCourseManagement />} />
          <Route path="departments" element={<DepartmentManagement />} />
          <Route path="reports" element={<Reports />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="exam-schedule" element={<ExamSchedule />} />
          <Route path="notices" element={<Notices />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
