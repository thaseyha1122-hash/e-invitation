import { useMemo, useState } from "react";

function getLastSixMonths() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }
  return months;
}

function MiniBarChart({
  title,
  subtitle,
  data,
  valuePrefix = "",
  barColor = "#E52D43",
  hoverColor = "#C91F35",
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5 transition hover:border-[#D0D5DD]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[15px] font-semibold text-[#191919]">{title}</h3>
          <p className="mt-0.5 text-[13px] text-[#667085]">{subtitle}</p>
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <span className="rounded-md border border-[#EAECF0] bg-[#FFF0F1] px-2.5 py-1 text-xs font-semibold text-[#E52D43]">
            {data[hoveredIdx].label}: {valuePrefix}
            {data[hoveredIdx].value.toLocaleString()}
          </span>
        )}
      </div>

      <div className="mt-6 flex h-36 items-end justify-between gap-2 border-b border-[#EAECF0] pb-2">
        {data.map((item, idx) => {
          const heightPct = Math.max(6, Math.round((item.value / maxVal) * 100));
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.key}
              className="group flex flex-1 flex-col items-center"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div className="relative flex h-28 w-full items-end justify-center">
                <div
                  className="w-full max-w-[30px] rounded-t-md transition-all duration-200"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: isHovered ? hoverColor : barColor,
                    opacity: item.value === 0 ? 0.16 : 1,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        {data.map((item) => (
          <span key={item.key} className="flex-1 text-center text-xs font-medium text-[#667085]">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function AdminAnalytics({ events, payments, customers }) {
  const series = useMemo(() => {
    const months = getLastSixMonths();
    const toKey = (dateStr) => {
      const d = new Date(dateStr);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    };

    const eventsByMonth = months.map((m) => ({
      ...m,
      value: events.filter((e) => toKey(e.createdAt) === m.key).length,
    }));

    const revenueByMonth = months.map((m) => ({
      ...m,
      value: payments
        .filter((p) => p.status === "PAID" && toKey(p.paidAt || p.createdAt) === m.key)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0),
    }));

    const customersByMonth = months.map((m) => ({
      ...m,
      value: customers.filter((c) => toKey(c.createdAt) === m.key).length,
    }));

    return { eventsByMonth, revenueByMonth, customersByMonth };
  }, [events, payments, customers]);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <MiniBarChart
        title="Events Created"
        subtitle="Last 6 months"
        data={series.eventsByMonth}
        barColor="#E52D43"
        hoverColor="#C91F35"
      />
      <MiniBarChart
        title="Revenue Overview"
        subtitle="Verified payments (USD)"
        data={series.revenueByMonth}
        valuePrefix="$"
        barColor="#191919"
        hoverColor="#E52D43"
      />
      <MiniBarChart
        title="Customer Registrations"
        subtitle="New accounts per month"
        data={series.customersByMonth}
        barColor="#667085"
        hoverColor="#191919"
      />
    </div>
  );
}

export default AdminAnalytics;
