"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Badge, DataState, SectionCard } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { currency, dateTime } from "@/lib/format";

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { data, loading, error } = useApi(
    () => (customerId ? api.get(`/customers/${customerId}`) : Promise.resolve(null)),
    [customerId]
  );

  return (
    <AppShell title="Customer Profile" subtitle="One profile across leads, deliveries, owned vehicles, and workshop visits.">
      <DataState loading={loading} error={error} isEmpty={!data}>
        {data ? (
          <div className="page-grid">
            <Link href="/customers" className="w-fit rounded-2xl bg-white px-4 py-3 text-sm font-semibold">
              Back to customers
            </Link>

            <SectionCard
              title={`${data.customer.firstName} ${data.customer.lastName}`}
              subtitle={`${data.customer.email} - ${data.customer.phone}`}
              variant="brand"
            >
              <div className="flex flex-wrap gap-2">
                <Badge tone="accent">Preferred {data.customer.preferredContact}</Badge>
                <Badge tone="success">Retention {data.customer.retentionScore}</Badge>
                <Badge tone="brand">Satisfaction {data.customer.satisfactionScore}</Badge>
              </div>
            </SectionCard>

            <div className="grid gap-4 xl:grid-cols-3">
              <SectionCard title="Lead history" variant="soft">
                <div className="grid gap-3">
                  {data.leads.map((lead) => (
                    <div key={lead._id} className="rounded-2xl bg-white/70 p-4 text-sm">
                      <strong>{lead.status}</strong>
                      <p className="mt-2 text-[var(--muted)]">
                        {lead.vehicleInterest?.year} {lead.vehicleInterest?.make} {lead.vehicleInterest?.model}
                      </p>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Deals" variant="accent">
                <div className="grid gap-3">
                  {data.deals.map((deal) => (
                    <div key={deal._id} className="rounded-2xl bg-white/70 p-4 text-sm">
                      <strong>{deal.vehicle?.year} {deal.vehicle?.make} {deal.vehicle?.model}</strong>
                      <p className="mt-2 text-[var(--muted)]">{currency(deal.finalPrice)} - {deal.status}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Service visits" variant="muted">
                <div className="grid gap-3">
                  {data.services.map((service) => (
                    <div key={service._id} className="rounded-2xl bg-white/70 p-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <strong>{service.title}</strong>
                        <Badge tone="accent">{service.status}</Badge>
                      </div>
                      <p className="mt-2 text-[var(--muted)]">{dateTime(service.startAt)}</p>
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
