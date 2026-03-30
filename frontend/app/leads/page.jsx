"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import {
  AdminOnlyNotice,
  Badge,
  Button,
  DataState,
  FormField,
  Input,
  Notice,
  SectionCard,
  Select,
  TextArea,
} from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { dateTime } from "@/lib/format";

const leadDefaults = {
  name: "",
  email: "",
  phone: "",
  source: "Web Form",
  status: "New",
  budget: 0,
  notes: "",
  nextFollowUpAt: "",
  vehicleInterest: "",
  assignedTo: "",
};

const sampleLead = {
  name: "Maya Thompson",
  email: "maya.thompson@example.com",
  phone: "555-0148",
  source: "Web Form",
  status: "Qualified",
  budget: 42000,
  notes: "Interested in a compact SUV and wants finance options with trade-in support.",
  nextFollowUpAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16),
  vehicleInterest: "",
  assignedTo: "",
};

export default function LeadsPage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(
    () => Promise.all([api.get("/leads"), api.get("/auth/users"), api.get("/vehicles")]).then(([leadData, users, vehicles]) => ({ ...leadData, users, vehicles })),
    []
  );
  const [form, setForm] = useState(leadDefaults);
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState({ tone: "default", message: "" });

  const saveLead = async (event) => {
    event.preventDefault();
    const payload = { ...form, budget: Number(form.budget || 0) };
    try {
      if (editingId) {
        await api.put(`/leads/${editingId}`, payload);
        setNotice({ tone: "success", message: "Lead updated." });
      } else {
        await api.post("/leads", payload);
        setNotice({ tone: "success", message: "Lead created." });
      }
      setForm(leadDefaults);
      setEditingId("");
      await refresh();
    } catch (err) {
      setNotice({ tone: "error", message: err.message || "Unable to save lead." });
    }
  };

  return (
    <AppShell
      title="Omnichannel Lead Management"
      subtitle="Capture web, phone, and partner leads, then manage contact progression from one simple workspace."
      actions={isAdmin ? <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(sampleLead); }}>Fill form</Button> : null}
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1.05fr_1.95fr]">
          <SectionCard title={editingId ? "Edit lead" : "Capture lead"} subtitle="All saved leads are immediately visible in pipeline, deals, and follow-up workflows." variant="soft">
            {isAdmin ? (
              <form className="form-grid" onSubmit={saveLead}>
                <Notice tone={notice.tone} message={notice.message} />
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Customer name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
                  <FormField label="Email"><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
                  <FormField label="Phone"><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></FormField>
                  <FormField label="Source">
                    <Select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                      <option>Web Form</option>
                      <option>Phone</option>
                      <option>Third Party</option>
                      <option>Walk-in</option>
                    </Select>
                  </FormField>
                  <FormField label="Status">
                    <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      <option>New</option>
                      <option>Contacted</option>
                      <option>Qualified</option>
                      <option>Converted</option>
                      <option>Lost</option>
                    </Select>
                  </FormField>
                  <FormField label="Budget"><Input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></FormField>
                  <FormField label="Vehicle interest">
                    <Select value={form.vehicleInterest} onChange={(e) => setForm({ ...form, vehicleInterest: e.target.value })}>
                      <option value="">Unassigned</option>
                      {data?.vehicles.map((vehicle) => <option key={vehicle._id} value={vehicle._id}>{vehicle.year} {vehicle.make} {vehicle.model}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Sales owner">
                    <Select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                      <option value="">Auto-assign</option>
                      {data?.users.filter((user) => user.role === "sales").map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Next follow-up"><Input type="datetime-local" value={form.nextFollowUpAt} onChange={(e) => setForm({ ...form, nextFollowUpAt: e.target.value })} /></FormField>
                </div>
                <FormField label="Notes"><TextArea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
                <div className="flex gap-2">
                  <Button type="submit">{editingId ? "Update lead" : "Save lead"}</Button>
                  <Button type="button" variant="ghost" onClick={() => { setEditingId(""); setForm(leadDefaults); }}>Clear</Button>
                </div>
              </form>
            ) : <AdminOnlyNotice />}
          </SectionCard>

          <SectionCard title="Lead pipeline" subtitle="Recent timeline entries and fast actions for each active lead." variant="accent">
            <DataState loading={loading} error={error} empty="No leads yet." isEmpty={!data?.leads?.length}>
              <div className="table-grid">
                {data?.leads.map((lead) => (
                  <div key={lead._id} className="rounded-[18px] bg-white/70 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold">{lead.name}</h3>
                          <Badge tone="brand">{lead.source}</Badge>
                          <Badge tone={lead.status === "Converted" ? "success" : lead.status === "Lost" ? "danger" : "accent"}>{lead.status}</Badge>
                        </div>
                        <p className="mt-2 text-[13px] text-[var(--muted)]">{lead.email} - {lead.phone}</p>
                        <p className="mt-2 text-[13px] text-[var(--muted)]">Assigned to {lead.assignedTo?.name || "Unassigned"} - Next follow-up {lead.nextFollowUpAt ? dateTime(lead.nextFollowUpAt) : "TBD"}</p>
                        <div className="mt-3 grid gap-2">
                          {lead.timeline?.slice(-2).map((entry, index) => (
                            <div key={`${lead._id}-${index}`} className="rounded-xl bg-white px-3 py-2 text-[13px]">
                              <strong>{entry.label}</strong>
                              <p className="mt-1 text-[var(--muted)]">{entry.detail}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      {isAdmin ? (
                        <div className="flex flex-wrap items-start gap-2">
                          <Button type="button" className="min-w-[72px]" variant="secondary" onClick={() => { setForm({ name: lead.name, email: lead.email, phone: lead.phone, source: lead.source, status: lead.status, budget: lead.budget || 0, notes: lead.notes || "", assignedTo: lead.assignedTo?._id || "", vehicleInterest: lead.vehicleInterest?._id || "", nextFollowUpAt: lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toISOString().slice(0, 16) : "" }); setEditingId(lead._id); }}>Edit</Button>
                          <Button type="button" className="min-w-[88px]" variant="secondary" onClick={async () => { const dueAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); try { await api.post(`/leads/${lead._id}/tasks`, { title: "Automated follow-up", detail: "Check lead engagement and update deal readiness.", dueAt, type: "Call" }); setNotice({ tone: "success", message: "Follow-up task created." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to add follow-up." }); } }}>Add task</Button>
                          <Button type="button" className="min-w-[84px]" variant="ghost" onClick={async () => { try { await api.delete(`/leads/${lead._id}`); setNotice({ tone: "success", message: "Lead deleted." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to delete lead." }); } }}>Remove</Button>
                        </div>
                      ) : null}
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
