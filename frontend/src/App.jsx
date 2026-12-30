import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AdminRoute from "./components/auth/AdminRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import VisitorTracker from "./components/analytics/VisitorTracker";
import RouteSeoManager from "./components/seo/RouteSeoManager";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { DashboardProvider } from "./contexts/DashboardContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import PublicHomePage from "./pages/PublicHomePage";
import { getStoredToken } from "./services/api";

const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const DashboardLayout = lazy(() => import("./layouts/DashboardLayout"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const CustomerTemplatesPage = lazy(() => import("./pages/admin/CustomerTemplatesPage"));
const PublicSiteVisualEditorPage = lazy(() => import("./pages/admin/PublicSiteVisualEditorPage"));
const PricingManagementPage = lazy(() => import("./pages/admin/PricingManagementPage"));
const VisitorAnalyticsPage = lazy(() => import("./pages/admin/VisitorAnalyticsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const EmeraldPalaceDemoPage = lazy(() => import("./pages/EmeraldPalaceDemoPage"));
const EventsPage = lazy(() => import("./pages/dashboard/EventsPage"));
const ExpensesPage = lazy(() => import("./pages/dashboard/ExpensesPage"));
const GiftsPage = lazy(() => import("./pages/dashboard/GiftsPage"));
const GuestInvitationsPage = lazy(() => import("./pages/dashboard/GuestInvitationsPage"));
const OverviewPage = lazy(() => import("./pages/dashboard/OverviewPage"));
const PaymentsPage = lazy(() => import("./pages/dashboard/PaymentsPage"));
const ProfilePage = lazy(() => import("./pages/dashboard/ProfilePage"));
const SettingsPage = lazy(() => import("./pages/dashboard/SettingsPage"));
const StudioPage = lazy(() => import("./pages/dashboard/StudioPage"));
const TemplatesCatalogPage = lazy(() => import("./pages/dashboard/TemplatesCatalogPage"));
const MyGreetingsPage = lazy(() => import("./pages/dashboard/MyGreetingsPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const OwnerInvitationPreviewPage = lazy(() => import("./pages/OwnerInvitationPreviewPage"));
const PublicInvitationPage = lazy(() => import("./pages/PublicInvitationPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const RoyalAngkorDemoPage = lazy(() => import("./pages/RoyalAngkorDemoPage"));
const RoyalLavenderDemoPage = lazy(() => import("./pages/RoyalLavenderDemoPage"));
const ScratchOfLoveDemoPage = lazy(() => import("./pages/ScratchOfLoveDemoPage"));
const TemplatesPage = lazy(() => import("./pages/TemplatesPage"));
const TrifoldCardDemoPage = lazy(() => import("./pages/TrifoldCardDemoPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const NewYear2027Page = lazy(() => import("./pages/NewYear2027Page"));
const NewYear2027CreatePage = lazy(() => import("./pages/NewYear2027CreatePage"));
const GreetingPublicPage = lazy(() => import("./pages/GreetingPublicPage"));

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white text-sm font-semibold text-[#667085]">
      Loading...
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return undefined;
    }

    const id = hash.slice(1);
    let attempts = 0;
    let timer = null;

    const tryScroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (attempts < 15) {
        attempts += 1;
        timer = setTimeout(tryScroll, 80);
      }
    };

    tryScroll();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [pathname, hash]);
  return null;
}

function HomeRoute() {
  const { user, loading } = useAuth();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const viewPublic = params.get("view") === "public";

  if (viewPublic) {
    return <PublicHomePage />;
  }

  if (loading && getStoredToken()) {
    return <PageFallback />;
  }

  if (user) {
    return (
      <Navigate
        to={user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return <PublicHomePage />;
}

function GuestOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading && getStoredToken()) {
    return <PageFallback />;
  }

  if (user) {
    return (
      <Navigate
        to={user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return children;
}

function AuthenticatedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageFallback />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ScrollToTop />
        <RouteSeoManager />
        <VisitorTracker />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <LoginPage />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestOnlyRoute>
                  <RegisterPage />
                </GuestOnlyRoute>
              }
            />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/templates/royal-lavender" element={<RoyalLavenderDemoPage />} />
            <Route path="/templates/emerald-palace" element={<EmeraldPalaceDemoPage />} />
            <Route path="/templates/royal-angkor" element={<RoyalAngkorDemoPage />} />
            <Route path="/templates/scratch-of-love" element={<ScratchOfLoveDemoPage />} />
            <Route path="/templates/wedding-trifold-card" element={<TrifoldCardDemoPage />} />
            <Route path="/new-year-2027" element={<NewYear2027Page />} />
            <Route
              path="/new-year-2027/create/:templateId"
              element={
                <AuthenticatedRoute>
                  <NewYear2027CreatePage />
                </AuthenticatedRoute>
              }
            />
            <Route path="/greeting/:slug" element={<GreetingPublicPage />} />
            <Route path="/new-year/:slug" element={<GreetingPublicPage />} />
            <Route path="/i/:slug" element={<PublicInvitationPage />} />
            <Route path="/invite/:token" element={<PublicInvitationPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/preview/:eventId"
              element={
                <ProtectedRoute>
                  <OwnerInvitationPreviewPage />
                </ProtectedRoute>
              }
            />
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
              <Route path="templates" element={<TemplatesCatalogPage />} />
              <Route path="greetings" element={<MyGreetingsPage />} />
              <Route path="invitation-studio" element={<StudioPage />} />
              <Route path="invitation-studio/:eventId" element={<StudioPage />} />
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
              <Route path="settings" element={<Navigate to="/dashboard/profile" replace />} />
              <Route
                path="*"
                element={
                  <NotFoundPage
                    compact
                    homeTo="/dashboard"
                    homeLabel="Back to Dashboard"
                  />
                }
              />
            </Route>
            <Route
              path="/admin/public-site/editor"
              element={
                <AdminRoute>
                  <PublicSiteVisualEditorPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminPage section="dashboard" />} />
              <Route path="analytics" element={<VisitorAnalyticsPage />} />
              <Route path="users" element={<AdminPage section="users" />} />
              <Route path="roles" element={<AdminPage section="roles" />} />
              <Route path="customers" element={<AdminPage section="customers" />} />
              <Route path="customers/:customerId/templates" element={<CustomerTemplatesPage />} />
              <Route path="events" element={<AdminPage section="events" />} />
              <Route path="event-categories" element={<AdminPage section="categories" />} />
              <Route path="templates" element={<AdminPage section="templates" />} />
              <Route path="payments" element={<AdminPage section="payments" />} />
              <Route path="pricing" element={<PricingManagementPage />} />
              <Route path="public-site" element={<AdminPage section="public-site" />} />
              <Route path="settings" element={<AdminPage section="settings" />} />
              <Route path="audit-logs" element={<AdminPage section="logs" />} />
              <Route path="profile" element={<AdminPage section="profile" />} />
              <Route
                path="*"
                element={
                  <NotFoundPage
                    compact
                    homeTo="/admin/dashboard"
                    homeLabel="Back to Admin Dashboard"
                  />
                }
              />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
