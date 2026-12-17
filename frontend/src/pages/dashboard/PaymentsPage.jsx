import CustomerAccountViews from "../../components/dashboard/CustomerAccountViews";
import { useDashboard } from "../../contexts/DashboardContext";

function PaymentsPage() {
  const { payments, showToast, setError } = useDashboard();
  return (
    <CustomerAccountViews
      mode="payments"
      payments={payments}
      onToast={showToast}
      onError={setError}
    />
  );
}

export default PaymentsPage;
