"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { AdminOnlyNotice, Badge, Button, DataState, FormField, Input, Notice, SectionCard, Select, TextArea } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { dateTime } from "@/lib/format";

const defaults = {
  title: "",
  detail: "",
  dueAt: "",
  type: "Reminder",
  status: "Pending",
  lead: "",
  customer: "",
  assignedTo: "",
};

const sampleTask = {
  title: "Second-day follow-up call",
  detail: "Confirm showroom visit timing and trade-in documents before Saturday appointment.",
  dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  type: "Call",
  status: "Pending",
  lead: "",
  customer: "",
  assignedTo: "",
};

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(
    () => Promise.all([api.get("/tasks"), api.get("/leads"), api.get("/customers"), api.get("/auth/users")]).then(([tasks, leadData, customers, users]) => ({ tasks, leads: leadData.leads, customers, users })),
    []
  );
  const [form, setForm] = useState(defaults);
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState({ tone: "default", message: "" });

  async function saveTask(event) {
    event.preventDefault();
    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, form);
        setNotice({ tone: "success", message: "Task updated successfully." });
      } else {
        await api.post("/tasks", form);
        setNotice({ tone: "success", message: "Follow-up task created." });
      }
      setEditingId("");
      setForm(defaults);
      await refresh();
    } catch (err) {
      setNotice({ tone: "error", message: err.message || "Unable to save task." });
    }
  }

  return (
    <AppShell
      title="Tasks and Follow-ups"
      subtitle="Central follow-up queue for sales outreach, reminders, and service callbacks."
      actions={isAdmin ? <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(sampleTask); }}>Fill form</Button> : null}
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
          <SectionCard title={editingId ? "Edit follow-up" : "Create follow-up"} subtitle="Tasks are linked to leads, customers, and assignees and update immediately in the live queue." variant="soft">
            {isAdmin ? <form className="form-grid" onSubmit={saveTask}>
              <Notice tone={notice.tone} message={notice.message} />
              <FormField label="Title"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></FormField>
              <FormField label="Detail"><TextArea rows={3} value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} /></FormField>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Due at"><Input type="datetime-local" required value={form.dueAt} onChange={(e) => setForm({ ...form, dueAt: e.target.value })} /></FormField>
                <FormField label="Type">
                  <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option>Call</option>
                    <option>Email</option>
                    <option>SMS</option>
                    <option>Reminder</option>
                    <option>Service</option>
                  </Select>
                </FormField>
                <FormField label="Lead">
                  <Select value={form.lead} onChange={(e) => setForm({ ...form, lead: e.target.value })}>
                    <option value="">No lead</option>
                    {data?.leads.map((lead) => <option key={lead._id} value={lead._id}>{lead.name}</option>)}
                  </Select>
                </FormField>
                <FormField label="Customer">
                  <Select value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })}>
                    <option value="">No customer</option>
                    {data?.customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.firstName} {customer.lastName}</option>)}
                  </Select>
                </FormField>
                <FormField label="Assigned to">
                  <Select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                    <option value="">Unassigned</option>
                    {data?.users.map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
                  </Select>
                </FormField>
                <FormField label="Status">
                  <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option>Pending</option>
                    <option>Done</option>
                  </Select>
                </FormField>
              </div>
              <div className="flex gap-3">
                <Button type="submit">{editingId ? "Update task" : "Create task"}</Button>
                <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(defaults); }}>Clear</Button>
              </div>
            </form> : <AdminOnlyNotice />}
          </SectionCard>

          <SectionCard title="Active queue" subtitle="Mark tasks done, edit details, or remove outdated follow-ups." variant="muted">
            <DataState loading={loading} error={error} empty="No follow-up tasks available." isEmpty={!data?.tasks?.length}>
              <div className="table-grid">
                {data?.tasks.map((task) => (
                  <div key={task._id} className="rounded-[24px] bg-white/70 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">{task.title}</h3>
                          <Badge tone={task.status === "Done" ? "success" : "warning"}>{task.status}</Badge>
                          <Badge tone="accent">{task.type}</Badge>
                        </div>
                        <p className="mt-2 text-sm text-[var(--muted)]">{task.detail}</p>
                        <p className="mt-2 text-sm text-[var(--muted)]">Due {dateTime(task.dueAt)} - {task.customer ? `${task.customer.firstName} ${task.customer.lastName}` : "No customer"} - {task.assignedTo?.name || "Unassigned"}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isAdmin ? <Button type="button" variant="secondary" onClick={() => { setEditingId(task._id); setForm({ title: task.title, detail: task.detail || "", dueAt: new Date(task.dueAt).toISOString().slice(0, 16), type: task.type, status: task.status, lead: task.lead?._id || "", customer: task.customer?._id || "", assignedTo: task.assignedTo?._id || "" }); }}>Edit</Button> : null}
                        {isAdmin ? <Button type="button" variant="secondary" onClick={async () => { try { await api.put(`/tasks/${task._id}`, { status: task.status === "Done" ? "Pending" : "Done" }); setNotice({ tone: "success", message: "Task status updated." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to update task." }); } }}>{task.status === "Done" ? "Reopen" : "Mark done"}</Button> : null}
                        {isAdmin ? <Button type="button" variant="danger" onClick={async () => { try { await api.delete(`/tasks/${task._id}`); setNotice({ tone: "success", message: "Task deleted." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to delete task." }); } }}>Delete</Button> : null}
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
