"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { AdminOnlyNotice, Badge, Button, DataState, FormField, Input, Notice, SectionCard, Select } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";

const defaults = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  preferredContact: "Email",
};

const sampleCustomer = {
  firstName: "Jordan",
  lastName: "Reeves",
  email: "jordan.reeves@example.com",
  phone: "555-0191",
  city: "Austin",
  state: "TX",
  preferredContact: "Phone",
};

export default function CustomersPage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(() => api.get("/customers"), []);
  const [form, setForm] = useState(defaults);
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState({ tone: "default", message: "" });

  return (
    <AppShell
      title="Customer Profiles"
      subtitle="Connected view of dealership customers, their lead history, deals, retention, and service activity."
      actions={isAdmin ? <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(sampleCustomer); }}>Fill form</Button> : null}
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
          <SectionCard title={editingId ? "Edit customer" : "Add customer"} subtitle="Customer records are fully editable and immediately available in leads, deals, and service forms." variant="soft">
            {isAdmin ? <form className="form-grid" onSubmit={async (event) => { event.preventDefault(); try { if (editingId) { await api.put(`/customers/${editingId}`, form); setNotice({ tone: "success", message: "Customer updated." }); } else { await api.post("/customers", form); setNotice({ tone: "success", message: "Customer created." }); } setEditingId(""); setForm(defaults); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to save customer." }); } }}>
              <Notice tone={notice.tone} message={notice.message} />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="First name"><Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></FormField>
                <FormField label="Last name"><Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></FormField>
                <FormField label="Email"><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
                <FormField label="Phone"><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></FormField>
                <FormField label="City"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></FormField>
                <FormField label="State"><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></FormField>
                <FormField label="Preferred contact">
                  <Select value={form.preferredContact} onChange={(e) => setForm({ ...form, preferredContact: e.target.value })}>
                    <option>Email</option>
                    <option>Phone</option>
                    <option>SMS</option>
                  </Select>
                </FormField>
              </div>
              <div className="flex gap-3">
                <Button type="submit">{editingId ? "Update customer" : "Create customer"}</Button>
                <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(defaults); }}>Clear</Button>
              </div>
            </form> : <AdminOnlyNotice />}
          </SectionCard>

          <SectionCard title="Customer directory" subtitle="Open a profile, edit a customer, or remove old records." variant="accent">
            <DataState loading={loading} error={error} empty="No customers found." isEmpty={!data?.length}>
              <div className="table-grid">
                {data?.map((customer) => (
                  <div key={customer._id} className="rounded-[24px] bg-white/70 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <Link href={`/customers/${customer._id}`} className="block flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-bold">{customer.firstName} {customer.lastName}</h3>
                            <p className="mt-2 text-sm text-[var(--muted)]">{customer.email} - {customer.phone}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge tone="accent">Retention {customer.retentionScore}</Badge>
                            <Badge tone="success">CSAT {customer.satisfactionScore}</Badge>
                          </div>
                        </div>
                      </Link>
                      <div className="flex gap-2">
                        {isAdmin ? <Button type="button" variant="secondary" onClick={() => { setEditingId(customer._id); setForm({ firstName: customer.firstName, lastName: customer.lastName, email: customer.email, phone: customer.phone, city: customer.city || "", state: customer.state || "", preferredContact: customer.preferredContact || "Email" }); }}>Edit</Button> : null}
                        {isAdmin ? <Button type="button" variant="danger" onClick={async () => { try { await api.delete(`/customers/${customer._id}`); setNotice({ tone: "success", message: "Customer deleted." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to delete customer." }); } }}>Delete</Button> : null}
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
