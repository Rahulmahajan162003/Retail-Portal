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
import { currency, dateTime } from "@/lib/format";

const serviceTypeOptions = [
  "Routine Maintenance",
  "Brake Service",
  "Battery / EV Check",
  "Diagnostic Inspection",
  "Accessory Installation",
  "Pre-Delivery Preparation",
];

const bayOptions = ["Bay 1", "Bay 2", "Bay 3", "Bay 4", "Bay 5", "Express 1"];
const quantityOptions = [1, 2, 3, 4, 5];

const defaults = {
  customer: "",
  vehicle: "",
  advisor: "",
  technicians: "",
  title: "Routine Maintenance",
  concern: "",
  startAt: "",
  endAt: "",
  bay: "Bay 1",
  status: "Scheduled",
  laborHours: 1,
  estimatedRevenue: 0,
  part: "",
  quantity: 1,
};

const serviceSampleBase = {
  customer: "",
  vehicle: "",
  advisor: "",
  technicians: "",
  title: "Routine Maintenance",
  concern: "Oil change, tire rotation, and brake inspection before weekend trip.",
  startAt: "",
  endAt: "",
  bay: "Bay 2",
  status: "Scheduled",
  laborHours: 2,
  estimatedRevenue: 249,
  part: "",
  quantity: 1,
};

export default function ServicePage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(
    () =>
      Promise.all([
        api.get("/services"),
        api.get("/services/availability"),
        api.get("/services/catalog"),
        api.get("/customers"),
        api.get("/vehicles"),
        api.get("/auth/users"),
      ]).then(([services, availability, catalog, customers, vehicles, users]) => ({
        services,
        availability,
        catalog,
        customers,
        vehicles,
        users,
      })),
    []
  );
  const [form, setForm] = useState(defaults);
  const [message, setMessage] = useState({ tone: "default", message: "" });

  const saveAppointment = async (event) => {
    event.preventDefault();
    setMessage({ tone: "default", message: "" });
    try {
      await api.post("/services", {
        customer: form.customer,
        vehicle: form.vehicle || undefined,
        advisor: form.advisor || undefined,
        technicians: form.technicians ? [form.technicians] : [],
        title: form.title,
        concern: form.concern,
        startAt: form.startAt,
        endAt: form.endAt,
        bay: form.bay,
        status: form.status,
        laborHours: Number(form.laborHours || 1),
        estimatedRevenue: Number(form.estimatedRevenue || 0),
        parts: form.part ? [{ part: form.part, quantity: Number(form.quantity || 1) }] : [],
      });
      setForm(defaults);
      setMessage({ tone: "success", message: "Service appointment booked." });
      await refresh();
    } catch (err) {
      setMessage({ tone: "error", message: err.message || "Unable to book service." });
    }
  };

  return (
    <AppShell
      title="Service and Workshop Scheduling"
      subtitle="Calendar-style booking, technician assignment, bay planning, and parts usage all connect back to the same inventory."
      actions={
        isAdmin ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
              const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
              const serviceUser = data?.users?.find((user) => user.role === "service");
              const openVehicle = data?.vehicles?.find((vehicle) => vehicle.retailStatus !== "Sold");
              setForm({
                ...serviceSampleBase,
                customer: data?.customers?.[0]?._id || "",
                vehicle: openVehicle?._id || "",
                advisor: serviceUser?._id || "",
                technicians: serviceUser?._id || "",
                part: data?.catalog?.[0]?._id || "",
                startAt: start.toISOString().slice(0, 16),
                endAt: end.toISOString().slice(0, 16),
              });
            }}
          >
            Fill form
          </Button>
        ) : null
      }
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1.1fr_1.7fr]">
          <SectionCard title="Book service" subtitle="Technician overlap is validated in the backend before the booking is accepted." variant="muted">
            {isAdmin ? (
              <form className="form-grid" onSubmit={saveAppointment}>
                <Notice tone={message.tone} message={message.message} />
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Customer">
                    <Select required value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })}>
                      <option value="">Select customer</option>
                      {data?.customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.firstName} {customer.lastName}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Vehicle">
                    <Select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })}>
                      <option value="">Optional vehicle</option>
                      {data?.vehicles.filter((vehicle) => vehicle.retailStatus !== "Sold").map((vehicle) => <option key={vehicle._id} value={vehicle._id}>{vehicle.year} {vehicle.make} {vehicle.model}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Advisor">
                    <Select value={form.advisor} onChange={(e) => setForm({ ...form, advisor: e.target.value })}>
                      <option value="">Select advisor</option>
                      {data?.users.filter((user) => user.role === "service").map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Technician">
                    <Select value={form.technicians} onChange={(e) => setForm({ ...form, technicians: e.target.value })}>
                      <option value="">Select technician</option>
                      {data?.users.filter((user) => user.role === "service").map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Service type">
                    <Select value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}>
                      {serviceTypeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Bay">
                    <Select value={form.bay} onChange={(e) => setForm({ ...form, bay: e.target.value })}>
                      {bayOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Start"><Input required type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} /></FormField>
                  <FormField label="End"><Input required type="datetime-local" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} /></FormField>
                  <FormField label="Labor hours"><Input type="number" value={form.laborHours} onChange={(e) => setForm({ ...form, laborHours: e.target.value })} /></FormField>
                  <FormField label="Estimated revenue"><Input type="number" value={form.estimatedRevenue} onChange={(e) => setForm({ ...form, estimatedRevenue: e.target.value })} /></FormField>
                  <FormField label="Catalog part">
                    <Select value={form.part} onChange={(e) => setForm({ ...form, part: e.target.value })}>
                      <option value="">No part</option>
                      {data?.catalog.map((part) => <option key={part._id} value={part._id}>{part.name} ({part.stock} in stock)</option>)}
                    </Select>
                  </FormField>
                  <FormField label="Part quantity">
                    <Select value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}>
                      {quantityOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </Select>
                  </FormField>
                </div>
                <FormField label="Customer concern"><TextArea rows={3} value={form.concern} onChange={(e) => setForm({ ...form, concern: e.target.value })} /></FormField>
                <div className="flex gap-3">
                  <Button type="submit">Book service</Button>
                  <Button type="button" variant="secondary" onClick={() => setForm(defaults)}>Clear</Button>
                </div>
              </form>
            ) : <AdminOnlyNotice />}
          </SectionCard>

          <SectionCard title="Service calendar" subtitle="Real-time schedule and technician load." variant="soft">
            <DataState loading={loading} error={error} empty="No service bookings yet." isEmpty={!data?.services?.length}>
              <div className="grid gap-4">
                <div className="rounded-[24px] bg-white/70 p-4">
                  <p className="section-title">Busy technicians</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data?.availability.techniciansBusy.map((slot) => (
                      <Badge key={slot.id} tone="warning">{slot.bay} - {dateTime(slot.startAt)}</Badge>
                    ))}
                  </div>
                </div>
                {data?.services.map((service) => (
                  <div key={service._id} className="rounded-[24px] bg-white/70 p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">{service.title}</h3>
                          <Badge tone={service.status === "Completed" ? "success" : "accent"}>{service.status}</Badge>
                        </div>
                        <p className="mt-2 text-sm text-[var(--muted)]">{service.customer?.firstName} {service.customer?.lastName} - {service.vehicle?.make} {service.vehicle?.model}</p>
                        <p className="mt-2 text-sm text-[var(--muted)]">{dateTime(service.startAt)} to {dateTime(service.endAt)} - {service.bay} - {currency(service.estimatedRevenue)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isAdmin ? ["Checked In", "In Progress", "Ready", "Completed"].map((status) => (
                          <Button key={status} type="button" variant="secondary" onClick={async () => { try { await api.put(`/services/${service._id}`, { status }); setMessage({ tone: "success", message: `Service moved to ${status}.` }); await refresh(); } catch (err) { setMessage({ tone: "error", message: err.message || "Unable to update service." }); } }}>
                            {status}
                          </Button>
                        )) : null}
                        {isAdmin ? <Button type="button" variant="danger" onClick={async () => { try { await api.delete(`/services/${service._id}`); setMessage({ tone: "success", message: "Service booking deleted." }); await refresh(); } catch (err) { setMessage({ tone: "error", message: err.message || "Unable to delete booking." }); } }}>Delete</Button> : null}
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
