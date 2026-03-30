"use client";

import { AppShell } from "@/components/app-shell";
import { InventoryTrendChart, SalesTrendChart, ServicePerformanceChart } from "@/components/charts";
import { DataState, MetricCard, SectionCard, Badge } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { currency, dateTime, percent } from "@/lib/format";

export default function DashboardPage() {
  const { data, loading, error, refresh } = useApi(() => api.get("/dashboard"), []);

  return (
    <AppShell
      title="Unified Operations Hub"
      subtitle="Live dealer performance across inventory, sales, service, customer retention, and follow-up execution."
      contentClassName="overflow-hidden"
      actions={
        <button className="rounded-2xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white" onClick={refresh}>
          Refresh live data
        </button>
      }
    >
      <DataState loading={loading} error={error} isEmpty={!data}>
        {data ? (
          <div className="page-grid">
            <div className="grid gap-4 lg:grid-cols-5">
              <MetricCard label="Vehicles in inventory" value={data.summary.vehiclesAvailable} meta={`Average turn ${data.summary.avgDays} days`} />
              <MetricCard label="Active leads" value={data.summary.activeLeads} meta="Open opportunities needing action" tone="accent" />
              <MetricCard label="Sales conversions" value={data.summary.conversions} meta="Funded or delivered deals" tone="success" />
              <MetricCard label="Service bookings" value={data.summary.serviceBookings} meta="Non-cancelled workshop volume" tone="warning" />
              <MetricCard label="Revenue booked" value={currency(data.summary.revenue)} meta={`${data.summary.customers} active customer records`} />
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
              <SectionCard title="Sales trends" subtitle="Revenue and conversion movement by month" variant="brand">
                <SalesTrendChart data={data.charts.salesTrend} />
              </SectionCard>
              <SectionCard title="KPI tracker" subtitle="Operational and customer experience metrics" variant="soft">
                <div className="grid gap-3">
                  <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                    <span>Manual work reduction</span>
                    <Badge tone="success">{percent(data.kpis.manualWorkReduction)}</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                    <span>Processing speed improvement</span>
                    <Badge tone="accent">{percent(data.kpis.processingSpeed)}</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                    <span>F&I penetration</span>
                    <Badge tone="brand">{percent(data.kpis.fiPenetration)}</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                    <span>Conversion rate</span>
                    <Badge tone="warning">{percent(data.kpis.conversionRate)}</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                    <span>Retention rate</span>
                    <Badge tone="success">{percent(data.kpis.retentionRate)}</Badge>
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <SectionCard title="Inventory analytics" subtitle="Gross margin distribution by unit" variant="accent">
                <InventoryTrendChart data={data.charts.inventoryTrend} />
              </SectionCard>
              <SectionCard title="Service performance" subtitle="Expected throughput across the work week" variant="muted">
                <ServicePerformanceChart data={data.charts.servicePerformance} />
              </SectionCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr_1fr]">
              <SectionCard title="Notifications" subtitle="Lead reminders, low stock, and service alerts" variant="soft">
                <div className="grid gap-3">
                  {data.notifications.map((item, index) => (
                    <div key={`${item.message}-${index}`} className="rounded-2xl bg-white/70 px-4 py-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span>{item.message}</span>
                        <Badge tone={item.level === "warning" ? "warning" : "accent"}>{item.level}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Predictive suggestions" subtitle="Basic simulation based on live activity" variant="accent">
                <div className="grid gap-3">
                  {data.recommendations.map((item) => (
                    <div key={item} className="rounded-2xl bg-white/70 px-4 py-3 text-sm text-[var(--muted)]">
                      {item}
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Activity timeline" subtitle="Recent changes across all modules" variant="brand">
                <div className="grid gap-3">
                  {data.activity.map((item, index) => (
                    <div key={`${item.title}-${index}`} className="rounded-2xl bg-white/70 px-4 py-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <strong>{item.title}</strong>
                        <Badge tone="default">{item.type}</Badge>
                      </div>
                      <p className="mt-2 text-[var(--muted)]">{item.detail}</p>
                      <p className="mt-2 text-xs text-[var(--muted)]">{dateTime(item.at)}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        ) : null}
      </DataState>
    </AppShell>
  );
}
