import { Route, Routes } from "react-router-dom";
import AdminRoute from "./components/auth/AdminRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { DashboardProvider } from "./contexts/DashboardContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import DashboardLayout from "./layouts/DashboardLayout";
import AdminPage from "./pages/AdminPage";
import EmeraldPalaceDemoPage from "./pages/EmeraldPalaceDemoPage";
import EventsPage from "./pages/dashboard/EventsPage";
import ExpensesPage from "./pages/dashboard/ExpensesPage";
import GiftsPage from "./pages/dashboard/GiftsPage";
import GuestInvitationsPage from "./pages/dashboard/GuestInvitationsPage";
import OverviewPage from "./pages/dashboard/OverviewPage";
import PaymentsPage from "./pages/dashboard/PaymentsPage";
import ProfilePage from "./pages/dashboard/ProfilePage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import StudioPage from "./pages/dashboard/StudioPage";
import LoginPage from "./pages/LoginPage";
import PublicHomePage from "./pages/PublicHomePage";
import PublicInvitationPage from "./pages/PublicInvitationPage";
import RegisterPage from "./pages/RegisterPage";
import RoyalAngkorDemoPage from "./pages/RoyalAngkorDemoPage";
import RoyalLavenderDemoPage from "./pages/RoyalLavenderDemoPage";
import ScratchOfLoveDemoPage from "./pages/ScratchOfLoveDemoPage";
import TemplatesPage from "./pages/TemplatesPage";

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<PublicHomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/templates/royal-lavender" element={<RoyalLavenderDemoPage />} />
          <Route path="/templates/emerald-palace" element={<EmeraldPalaceDemoPage />} />
          <Route path="/templates/royal-angkor" element={<RoyalAngkorDemoPage />} />
          <Route path="/templates/scratch-of-love" element={<ScratchOfLoveDemoPage />} />
          <Route path="/i/:slug" element={<PublicInvitationPage />} />
          <Route path="/invite/:token" element={<PublicInvitationPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardProvider>
                  <DashboardLayout />
                </DashboardProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="studio" element={<StudioPage />} />
            <Route path="studio/:eventId" element={<StudioPage />} />
            <Route path="guests" element={<GuestInvitationsPage />} />
            <Route path="guests/:eventId" element={<GuestInvitationsPage />} />
            <Route path="guest-invitations" element={<GuestInvitationsPage />} />
            <Route path="guest-invitations/:eventId" element={<GuestInvitationsPage />} />
            <Route path="gifts" element={<GiftsPage />} />
            <Route path="gifts/:eventId" element={<GiftsPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="expenses/:eventId" element={<ExpensesPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<PublicHomePage />} />
        </Routes>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
