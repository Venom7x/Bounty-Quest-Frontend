import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import AchievementsPage from '../pages/achievements/AchievementsPage';
import AnalyticsPage from '../pages/analytics/AnalyticsPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import CalendarPage from '../pages/calendar/CalendarPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import NegativeHabitsPage from '../pages/habits/NegativeHabitsPage';
import NotFoundPage from '../pages/NotFoundPage';
import XpHistoryPage from '../pages/player/XpHistoryPage';
import ProfilePage from '../pages/profile/ProfilePage';
import AllQuestsPage from '../pages/quests/AllQuestsPage';
import CreateQuestPage from '../pages/quests/CreateQuestPage';
import DailyQuestsPage from '../pages/quests/DailyQuestsPage';
import EditQuestPage from '../pages/quests/EditQuestPage';
import PositiveQuestsPage from '../pages/quests/PositiveQuestsPage';
import QuestDetailsPage from '../pages/quests/QuestDetailsPage';
import WeeklyQuestsPage from '../pages/quests/WeeklyQuestsPage';
import SettingsPage from '../pages/settings/SettingsPage';
import { useAuthStore } from '../store/authStore';
import ProtectedRoute from './ProtectedRoute';

export default function AppRoutes() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Protected Application Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/quests" element={<AllQuestsPage />} />
          <Route path="/quests/positive" element={<PositiveQuestsPage />} />
          <Route path="/quests/daily" element={<DailyQuestsPage />} />
          <Route path="/quests/weekly" element={<WeeklyQuestsPage />} />
          <Route path="/quests/new" element={<CreateQuestPage />} />
          <Route path="/quests/:id" element={<QuestDetailsPage />} />
          <Route path="/quests/:id/edit" element={<EditQuestPage />} />
          <Route path="/habits" element={<NegativeHabitsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/xp-history" element={<XpHistoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}