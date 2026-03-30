"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { AdminOnlyNotice, Badge, Button, DataState, FormField, Input, Notice, SectionCard, Select } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { currency, percent } from "@/lib/format";

const defaults = {
  lead: "",
  vehicle: "",
  financingType: "Finance",
  salePrice: 0,
  discount: 0,
  taxes: 0,
  fees: 0,
  addOnName: "",
  addOnPrice: 0,
};

const baseSampleDeal = {
  lead: "",
  vehicle: "",
  financingType: "Finance",
  salePrice: 0,
  discount: 1500,
  taxes: 2350,
  fees: 699,
  addOnName: "Protection Package",
  addOnPrice: 1295,
};

export default function DealsPage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(
    () => Promise.all([api.get("/deals"), api.get("/leads"), api.get("/vehicles")]).then(([deals, leadData, vehicles]) => ({ deals, leads: leadData.leads, vehicles })),
    []
  );
  const [form, setForm] = useState(defaults);
  const [creditResult, setCreditResult] = useState(null);
  const [notice, setNotice] = useState({ tone: "default", message: "" });

  const selectedVehicle = data?.vehicles.find((vehicle) => vehicle._id === form.vehicle);
  const subtotal = Number(form.salePrice || selectedVehicle?.price || 0) - Number(form.discount || 0) + Number(form.taxes || 0) + Number(form.fees || 0) + Number(form.addOnPrice || 0);
  const leaseMonthly = Math.round(subtotal / 36);
  const purchaseMonthly = Math.round((subtotal * 1.11) / 72);

  const createDeal = async (event) => {
    event.preventDefault();
    try {
      await api.post("/deals", {
        lead: form.lead,
        vehicle: form.vehicle,
        financingType: form.financingType,
        salePrice: Number(form.salePrice || selectedVehicle?.price || 0),
        discount: Number(form.discount || 0),
        taxes: Number(form.taxes || 0),
        fees: Number(form.fees || 0),
        addOns: form.addOnName ? [{ name: form.addOnName, price: Number(form.addOnPrice || 0) }] : [],
        leaseComparison: { monthly: leaseMonthly, dueAtSigning: 2999, termMonths: 36 },
        purchaseComparison: { apr: 6.1, monthly: purchaseMonthly, downPayment: 3000, termMonths: 72 },
        creditApproval: creditResult || undefined,
      });
      setForm(defaults);
      setCreditResult(null);
      setNotice({ tone: "success", message: "Deal created successfully." });
      await refresh();
    } catch (err) {
      setNotice({ tone: "error", message: err.message || "Unable to create deal." });
    }
  };

  return (
    <AppShell
      title="Deal Builder and F&I"
      subtitle="Interactive desking with taxes, discounts, lease versus purchase comparison, mock credit approval, and funded-deal status sync."
      actions={
        isAdmin ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const nextVehicle = data?.vehicles?.find((vehicle) => vehicle.retailStatus !== "Sold");
              setForm({
                ...baseSampleDeal,
                lead: data?.leads?.[0]?._id || "",
                vehicle: nextVehicle?._id || "",
                salePrice: nextVehicle?.price || 0,
              });
              setCreditResult(null);
            }}
          >
            Fill form
          </Button>
        ) : null
      }
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1.05fr_1.95fr]">
          <SectionCard title="Interactive desking" subtitle="Select a lead and unit, then generate a deal that updates downstream inventory and revenue metrics." variant="soft">
            {isAdmin ? (
              <form className="form-grid" onSubmit={createDeal}>
                <Notice tone={notice.tone} message={notice.message} />
                <FormField label="Lead">
                  <Select required value={form.lead} onChange={(e) => setForm({ ...form, lead: e.target.value })}>
                    <option value="">Select lead</option>
                    {data?.leads.map((lead) => (
                      <option key={lead._id} value={lead._id}>{lead.name} - {lead.status}</option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Vehicle">
                  <Select required value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value, salePrice: data?.vehicles.find((vehicle) => vehicle._id === e.target.value)?.price || 0 })}>
                    <option value="">Select vehicle</option>
                    {data?.vehicles.filter((vehicle) => vehicle.retailStatus !== "Sold").map((vehicle) => (
                      <option key={vehicle._id} value={vehicle._id}>{vehicle.year} {vehicle.make} {vehicle.model}</option>
                    ))}
                  </Select>
                </FormField>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Financing type">
                    <Select value={form.financingType} onChange={(e) => setForm({ ...form, financingType: e.target.value })}>
                      <option>Cash</option>
                      <option>Finance</option>
                      <option>Lease</option>
                    </Select>
                  </FormField>
                  <FormField label="Sale price"><Input type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} /></FormField>
                  <FormField label="Discount"><Input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} /></FormField>
                  <FormField label="Taxes"><Input type="number" value={form.taxes} onChange={(e) => setForm({ ...form, taxes: e.target.value })} /></FormField>
                  <FormField label="Fees"><Input type="number" value={form.fees} onChange={(e) => setForm({ ...form, fees: e.target.value })} /></FormField>
                  <FormField label="F&I add-on"><Input value={form.addOnName} onChange={(e) => setForm({ ...form, addOnName: e.target.value })} placeholder="Warranty / GAP / Insurance" /></FormField>
                  <FormField label="Add-on price"><Input type="number" value={form.addOnPrice} onChange={(e) => setForm({ ...form, addOnPrice: e.target.value })} /></FormField>
                </div>
                <div className="rounded-[24px] bg-white/70 p-4 text-sm">
                  <div className="flex items-center justify-between"><span>Total customer out-the-door</span><strong>{currency(subtotal)}</strong></div>
                  <div className="mt-2 flex items-center justify-between"><span>Lease estimate</span><strong>{currency(leaseMonthly)}/mo</strong></div>
                  <div className="mt-2 flex items-center justify-between"><span>Purchase estimate</span><strong>{currency(purchaseMonthly)}/mo</strong></div>
                  {creditResult ? <div className="mt-3 rounded-2xl bg-white px-3 py-2"><strong>{creditResult.status}</strong> - {creditResult.tier} - Score {creditResult.score}</div> : null}
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="secondary" onClick={async () => { try { const result = await api.post("/deals/credit-check", { score: 710 }); setCreditResult(result); setNotice({ tone: "success", message: "Credit approval simulation completed." }); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to run credit check." }); } }}>
                    Run credit approval
                  </Button>
                  <Button type="submit">Create deal</Button>
                </div>
              </form>
            ) : <AdminOnlyNotice />}
          </SectionCard>

          <SectionCard title="Deal pipeline" subtitle="Updating status to funded will automatically mark the vehicle sold and move the lead to converted." variant="brand">
            <DataState loading={loading} error={error} empty="No deals yet." isEmpty={!data?.deals?.length}>
              <div className="table-grid">
                {data?.deals.map((deal) => (
                  <div key={deal._id} className="rounded-[24px] bg-white/70 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">{deal.customer?.firstName} {deal.customer?.lastName}</h3>
                          <Badge tone={deal.status === "Funded" ? "success" : "accent"}>{deal.status}</Badge>
                          <Badge tone="brand">{deal.financingType}</Badge>
                        </div>
                        <p className="mt-2 text-sm text-[var(--muted)]">{deal.vehicle?.year} {deal.vehicle?.make} {deal.vehicle?.model} - {currency(deal.finalPrice)}</p>
                        <p className="mt-2 text-sm text-[var(--muted)]">Lease {currency(deal.leaseComparison?.monthly || 0)}/mo - Purchase {currency(deal.purchaseComparison?.monthly || 0)}/mo - F&I {percent((deal.addOns?.reduce((sum, item) => sum + item.price, 0) / Math.max(deal.finalPrice, 1)) * 100)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isAdmin ? ["Submitted", "Approved", "Signed", "Funded"].map((status) => (
                          <Button key={status} type="button" variant="secondary" onClick={async () => { try { await api.put(`/deals/${deal._id}`, { status, documentSigned: status === "Signed" || status === "Funded" }); setNotice({ tone: "success", message: `Deal moved to ${status}.` }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to update deal." }); } }}>
                            {status}
                          </Button>
                        )) : null}
                        {isAdmin ? <Button type="button" variant="danger" onClick={async () => { try { await api.delete(`/deals/${deal._id}`); setNotice({ tone: "success", message: "Deal deleted." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to delete deal." }); } }}>Delete</Button> : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </DataState>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
