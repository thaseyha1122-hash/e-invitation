import CustomerAccountViews from "../../components/dashboard/CustomerAccountViews";
import { useDashboard } from "../../contexts/DashboardContext";

function SettingsPage() {
  const { payments, showToast, setError } = useDashboard();
  return (
    <CustomerAccountViews
      mode="settings"
      payments={payments}
      onToast={showToast}
      onError={setError}
    />
  );
}

export default SettingsPage;
