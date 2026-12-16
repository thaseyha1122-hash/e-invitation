import { Route, Routes } from "react-router-dom";
import AdminRoute from "./components/auth/AdminRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import AdminPage from "./pages/AdminPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import PublicHomePage from "./pages/PublicHomePage";
import PublicInvitationPage from "./pages/PublicInvitationPage";
import RegisterPage from "./pages/RegisterPage";
import RoyalLavenderDemoPage from "./pages/RoyalLavenderDemoPage";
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
          <Route path="/i/:slug" element={<PublicInvitationPage />} />
          <Route path="/invite/:token" element={<PublicInvitationPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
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
