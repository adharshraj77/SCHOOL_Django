import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/LoginPage';

// Admin pages
import AdminDashboard       from './pages/admin/AdminDashboard';
import AdminUsersPage       from './pages/admin/AdminUsersPage';
import AdminAcademicsPage   from './pages/admin/AdminAcademicsPage';
import AdminTimetablePage   from './pages/admin/AdminTimetablePage';
import AdminAttendancePage  from './pages/admin/AdminAttendancePage';
import AdminExamsPage       from './pages/admin/AdminExamsPage';
import AdminAssignmentsPage from './pages/admin/AdminAssignmentsPage';
import AdminFinancePage     from './pages/admin/AdminFinancePage';
import AdminPayrollPage     from './pages/admin/AdminPayrollPage';
import AdminAnnouncementsPage from './pages/admin/AdminAnnouncementsPage';
import AdminCertificatesPage from './pages/admin/AdminCertificatesPage';

// Teacher pages
import TeacherDashboard       from './pages/teacher/TeacherDashboard';
import TeacherClassesPage     from './pages/teacher/TeacherClassesPage';
import TeacherTimetablePage   from './pages/teacher/TeacherTimetablePage';
import TeacherAttendancePage  from './pages/teacher/TeacherAttendancePage';
import TeacherAssignmentsPage from './pages/teacher/TeacherAssignmentsPage';
import TeacherExamsPage       from './pages/teacher/TeacherExamsPage';

// Student pages
import StudentDashboard       from './pages/student/StudentDashboard';
import StudentCoursesPage     from './pages/student/StudentCoursesPage';
import StudentTimetablePage   from './pages/student/StudentTimetablePage';
import StudentAttendancePage  from './pages/student/StudentAttendancePage';
import StudentAssignmentsPage from './pages/student/StudentAssignmentsPage';
import StudentExamsPage       from './pages/student/StudentExamsPage';
import StudentFeesPage        from './pages/student/StudentFeesPage';
import StudentFeedbackPage    from './pages/student/StudentFeedbackPage';

export default function App() {
  const { initialize, isLoading, isAuthenticated, user } = useAuthStore();

  useEffect(() => { initialize(); }, [initialize]);

  if (isLoading) {
    return (
      <div style={{ minHeight:'100dvh', background:'var(--bg-base)', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1rem' }}>
        <div style={{ width:'40px', height:'40px', border:'3px solid var(--border)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <p style={{ color:'var(--txt-muted)', fontSize:'0.875rem', fontWeight:500 }}>Loading EduCore…</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login"
        element={isAuthenticated ? <Navigate to={`/${user?.role || 'admin'}`} replace /> : <LoginPage />} />

      {/* ── Admin ── */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin"               element={<AdminDashboard />} />
          <Route path="/admin/users"         element={<AdminUsersPage />} />
          <Route path="/admin/academics"     element={<AdminAcademicsPage />} />
          <Route path="/admin/timetable"     element={<AdminTimetablePage />} />
          <Route path="/admin/attendance"    element={<AdminAttendancePage />} />
          <Route path="/admin/exams"         element={<AdminExamsPage />} />
          <Route path="/admin/assignments"   element={<AdminAssignmentsPage />} />
          <Route path="/admin/finance"       element={<AdminFinancePage />} />
          <Route path="/admin/payroll"       element={<AdminPayrollPage />} />
          <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
          <Route path="/admin/certificates" element={<AdminCertificatesPage />} />
        </Route>
      </Route>

      {/* ── Teacher ── */}
      <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/teacher"             element={<TeacherDashboard />} />
          <Route path="/teacher/classes"     element={<TeacherClassesPage />} />
          <Route path="/teacher/timetable"   element={<TeacherTimetablePage />} />
          <Route path="/teacher/attendance"  element={<TeacherAttendancePage />} />
          <Route path="/teacher/assignments" element={<TeacherAssignmentsPage />} />
          <Route path="/teacher/exams"       element={<TeacherExamsPage />} />
        </Route>
      </Route>

      {/* ── Student ── */}
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student"             element={<StudentDashboard />} />
          <Route path="/student/courses"     element={<StudentCoursesPage />} />
          <Route path="/student/timetable"   element={<StudentTimetablePage />} />
          <Route path="/student/attendance"  element={<StudentAttendancePage />} />
          <Route path="/student/assignments" element={<StudentAssignmentsPage />} />
          <Route path="/student/exams"       element={<StudentExamsPage />} />
          <Route path="/student/fees"        element={<StudentFeesPage />} />
          <Route path="/student/feedback"    element={<StudentFeedbackPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
