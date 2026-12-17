import CustomerAccountViews from "../../components/dashboard/CustomerAccountViews";
import { useDashboard } from "../../contexts/DashboardContext";

function ProfilePage() {
  const { payments, showToast, setError } = useDashboard();
  return (
    <CustomerAccountViews
      mode="profile"
      payments={payments}
      onToast={showToast}
      onError={setError}
    />
  );
}

export default ProfilePage;
