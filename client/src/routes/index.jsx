import { createBrowserRouter, Navigate } from 'react-router-dom';
import LoginPage from '../features/auth/pages/LoginPage';
import SignupPage from '../features/auth/pages/SignupPage';
import SubjectsPage from '../features/academics/pages/SubjectsPage';
import DivisionsPage from '../features/academics/pages/DivisionsPage';
import RosterImportPage from '../features/roster/pages/RosterImportPage';
import TakeAttendancePage from '../features/attendance/pages/TakeAttendancePage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import HistoryPage from '../features/history/pages/HistoryPage';
import RecycleBinPage from '../features/history/pages/RecycleBinPage';
import AnalyticsPage from '../features/analytics/pages/AnalyticsPage';
import ReportsPage from '../features/reports/pages/ReportsPage';
import SettingsPage from '../features/settings/pages/SettingsPage';
import HolidaysPage from '../features/settings/pages/HolidaysPage';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/AppLayout';

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/attendance', element: <TakeAttendancePage /> },
          { path: '/history', element: <HistoryPage /> },
          { path: '/recycle-bin', element: <RecycleBinPage /> },
          { path: '/analytics', element: <AnalyticsPage /> },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '/holidays', element: <HolidaysPage /> },
          { path: '/subjects', element: <SubjectsPage /> },
          { path: '/divisions', element: <DivisionsPage /> },
          { path: '/divisions/:divisionId/roster', element: <RosterImportPage /> },
        ],
      },
    ],
  },
]);

export default router;