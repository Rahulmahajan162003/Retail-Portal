"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Badge, DataState, MetricCard, SectionCard } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { currency, dateTime } from "@/lib/format";

export default function VehicleDetailPage() {
  const params = useParams();
  const vehicleId = params?.id;
  const { data, loading, error } = useApi(
    () => (vehicleId ? api.get(`/vehicles/${vehicleId}`) : Promise.resolve(null)),
    [vehicleId]
  );

  return (
    <AppShell title="Vehicle Details" subtitle="Complete vehicle record, pricing, lifecycle, appraisals, service, and deal history.">
      <DataState loading={loading} error={error} isEmpty={!data}>
        {data ? (
          <div className="page-grid">
            <div className="flex items-center gap-3">
              <Link href="/inventory" className="rounded-xl bg-white px-3 py-2 text-[13px] font-semibold">
                Back to inventory
              </Link>
              <Badge tone="brand">{data.vehicle.lifecycleStatus}</Badge>
              <Badge tone="accent">{data.vehicle.retailStatus}</Badge>
              <Badge tone={data.vehicle.type === "used" ? "warning" : "success"}>{data.vehicle.type}</Badge>
            </div>

            <div className="grid gap-4 lg:grid-cols-4">
              <MetricCard label="Retail price" value={currency(data.vehicle.price)} />
              <MetricCard label="Inventory days" value={data.vehicle.daysInInventory} tone="warning" />
              <MetricCard label="Gross margin" value={`${data.vehicle.profitMargin}%`} tone="success" />
              <MetricCard label="Turn rate" value={data.vehicle.turnRate} tone="accent" />
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              <SectionCard title="Vehicle record" subtitle="Core unit information" variant="brand">
                <div className="grid gap-3 text-sm">
                  <div><strong>Vehicle</strong>: {data.vehicle.year} {data.vehicle.make} {data.vehicle.model} {data.vehicle.trim}</div>
                  <div><strong>VIN</strong>: {data.vehicle.vin}</div>
                  <div><strong>Variant</strong>: {data.vehicle.variant}</div>
                  <div><strong>Color</strong>: {data.vehicle.color}</div>
                  <div><strong>Fuel</strong>: {data.vehicle.fuelType}</div>
                  <div><strong>Transmission</strong>: {data.vehicle.transmission}</div>
                  <div><strong>Condition</strong>: {data.vehicle.condition}</div>
                  <div><strong>Mileage</strong>: {data.vehicle.mileage}</div>
                  <div><strong>Location</strong>: {data.vehicle.location}</div>
                  <div><strong>Listed</strong>: {dateTime(data.vehicle.listedAt)}</div>
                  <div><strong>Arrival</strong>: {data.vehicle.arrivalDate ? dateTime(data.vehicle.arrivalDate) : "Not set"}</div>
                  <div><strong>Sold at</strong>: {data.vehicle.soldAt ? dateTime(data.vehicle.soldAt) : "Open inventory"}</div>
                </div>
              </SectionCard>

              <SectionCard title="Pricing and lifecycle" subtitle="Operational and financial context" variant="soft">
                <div className="grid gap-3 text-sm">
                  <div><strong>MSRP</strong>: {currency(data.vehicle.msrp)}</div>
                  <div><strong>Cost</strong>: {currency(data.vehicle.cost)}</div>
                  <div><strong>Retail</strong>: {currency(data.vehicle.price)}</div>
                  <div><strong>Lifecycle</strong>: {data.vehicle.lifecycleStatus}</div>
                  <div><strong>Retail status</strong>: {data.vehicle.retailStatus}</div>
                  <div><strong>Profit margin</strong>: {data.vehicle.profitMargin}%</div>
                  <div><strong>Turn rate</strong>: {data.vehicle.turnRate}</div>
                  <div><strong>Days in inventory</strong>: {data.vehicle.daysInInventory}</div>
                </div>
              </SectionCard>

              <SectionCard title="Reconditioning and features" subtitle="Prep status and highlights" variant="accent">
                <div className="grid gap-3 text-sm">
                  <div><strong>Recon status</strong>: {data.vehicle.reconditioning?.status || "Not Required"}</div>
                  <div><strong>Recon budget</strong>: {currency(data.vehicle.reconditioning?.budget || 0)}</div>
                  <div><strong>Recon notes</strong>: {data.vehicle.reconditioning?.notes || "No notes"}</div>
                  <div>
                    <strong>Features</strong>:
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(data.vehicle.features?.length ? data.vehicle.features : ["No features listed"]).map((feature) => (
                        <Badge key={feature} tone="default">{feature}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <SectionCard title="Appraisal workflow" subtitle="Market valuations and recommendations" variant="muted">
                <div className="grid gap-3">
                  {data.appraisals.length ? data.appraisals.map((item) => (
                    <div key={item._id} className="rounded-xl bg-white/70 p-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <strong>{currency(item.valuation)}</strong>
                        <Badge tone="warning">{item.reconditioningStatus}</Badge>
                      </div>
                      <p className="mt-2 text-[var(--muted)]">{item.provider}</p>
                      <p className="mt-2">{item.recommendation}</p>
                    </div>
                  )) : <div className="rounded-xl bg-white/70 p-4 text-sm text-[var(--muted)]">No appraisals yet.</div>}
                </div>
              </SectionCard>

              <SectionCard title="Service history" subtitle="Workshop jobs connected to this vehicle" variant="soft">
                <div className="grid gap-3">
                  {data.services.length ? data.services.map((service) => (
                    <div key={service._id} className="rounded-xl bg-white/70 p-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <strong>{service.title}</strong>
                        <Badge tone={service.status === "Completed" ? "success" : "accent"}>{service.status}</Badge>
                      </div>
                      <p className="mt-2 text-[var(--muted)]">{service.customer?.firstName} {service.customer?.lastName}</p>
                      <p className="mt-2 text-[var(--muted)]">{dateTime(service.startAt)} - {service.bay}</p>
                    </div>
                  )) : <div className="rounded-xl bg-white/70 p-4 text-sm text-[var(--muted)]">No service history for this vehicle yet.</div>}
                </div>
              </SectionCard>
            </div>

            <SectionCard title="Connected deals" subtitle="Desking and delivery records tied to this unit" variant="brand">
              <div className="grid gap-3">
                {data.deals.length ? data.deals.map((deal) => (
                  <div key={deal._id} className="rounded-xl bg-white/70 p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <strong>{deal.customer?.firstName} {deal.customer?.lastName}</strong>
                      <Badge tone={deal.status === "Funded" ? "success" : "accent"}>{deal.status}</Badge>
                    </div>
                    <p className="mt-2 text-[var(--muted)]">{currency(deal.finalPrice)} - {deal.financingType}</p>
                    <p className="mt-2 text-xs text-[var(--muted)]">Updated {dateTime(deal.updatedAt)}</p>
                  </div>
                )) : <div className="rounded-xl bg-white/70 p-4 text-sm text-[var(--muted)]">No deals connected to this vehicle yet.</div>}
              </div>
            </SectionCard>
          </div>
        ) : null}
      </DataState>
    </AppShell>
  );
}
