"use client";

import Link from "next/link";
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
import { currency } from "@/lib/format";

const initialForm = {
  vin: "",
  make: "",
  model: "",
  trim: "",
  year: 2025,
  type: "new",
  lifecycleStatus: "Delivered",
  retailStatus: "Available",
  price: 0,
  msrp: 0,
  cost: 0,
  mileage: 0,
  color: "Black",
  variant: "Base",
  condition: "Excellent",
  location: "Main Showroom",
  notes: "",
};

const sampleVehicle = {
  vin: "5YJ3E1EA0RF100321",
  make: "Tesla",
  model: "Model 3",
  trim: "Long Range",
  year: 2024,
  type: "used",
  lifecycleStatus: "Delivered",
  retailStatus: "Available",
  price: 38990,
  msrp: 42990,
  cost: 35200,
  mileage: 18420,
  color: "Deep Blue",
  variant: "AWD",
  condition: "Excellent",
  location: "Front Line",
  notes: "Fresh trade-in with completed inspection and detail.",
};

export default function InventoryPage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(() => api.get("/vehicles"), []);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ tone: "default", message: "" });

  const saveVehicle = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      year: Number(form.year),
      price: Number(form.price),
      msrp: Number(form.msrp),
      cost: Number(form.cost),
      mileage: Number(form.mileage),
    };
    try {
      if (editingId) {
        await api.put(`/vehicles/${editingId}`, payload);
        setNotice({ tone: "success", message: "Vehicle updated and inventory list refreshed." });
      } else {
        await api.post("/vehicles", payload);
        setNotice({ tone: "success", message: "Vehicle created successfully." });
      }
      setForm(initialForm);
      setEditingId("");
      await refresh();
    } catch (err) {
      setNotice({ tone: "error", message: err.message || "Unable to save vehicle." });
    } finally {
      setSaving(false);
    }
  };

  const editVehicle = (vehicle) => {
    setEditingId(vehicle._id);
    setForm({
      vin: vehicle.vin || "",
      make: vehicle.make || "",
      model: vehicle.model || "",
      trim: vehicle.trim || "",
      year: vehicle.year || 2025,
      type: vehicle.type || "new",
      lifecycleStatus: vehicle.lifecycleStatus || "Delivered",
      retailStatus: vehicle.retailStatus || "Available",
      price: vehicle.price || 0,
      msrp: vehicle.msrp || 0,
      cost: vehicle.cost || 0,
      mileage: vehicle.mileage || 0,
      color: vehicle.color || "",
      variant: vehicle.variant || "",
      condition: vehicle.condition || "Excellent",
      location: vehicle.location || "",
      notes: vehicle.notes || "",
    });
  };

  const runAppraisal = async (id) => {
    try {
      await api.post(`/vehicles/${id}/appraise`, {});
      setNotice({ tone: "success", message: "Appraisal generated and attached to the vehicle record." });
      await refresh();
    } catch (err) {
      setNotice({ tone: "error", message: err.message || "Unable to generate appraisal." });
    }
  };

  return (
    <AppShell
      title="Vehicle Inventory Management"
      subtitle="Track lifecycle status, used-car appraisal, reconditioning, and inventory performance in one workflow."
      actions={
        isAdmin ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setEditingId("");
              setForm(sampleVehicle);
            }}
          >
            Fill form
          </Button>
        ) : null
      }
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1.1fr_1.7fr]">
          <SectionCard
            title={editingId ? "Edit vehicle" : "Add vehicle"}
            subtitle="Every submission writes directly to MongoDB and is immediately reusable in deal and service workflows."
            variant="soft"
          >
            {isAdmin ? (
              <form className="form-grid" onSubmit={saveVehicle}>
                <Notice tone={notice.tone} message={notice.message} />
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="VIN"><Input value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} required /></FormField>
                  <FormField label="Make"><Input value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} required /></FormField>
                  <FormField label="Model"><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required /></FormField>
                  <FormField label="Trim"><Input value={form.trim} onChange={(e) => setForm({ ...form, trim: e.target.value })} /></FormField>
                  <FormField label="Year"><Input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required /></FormField>
                  <FormField label="Vehicle type">
                    <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                      <option value="new">New</option>
                      <option value="used">Used</option>
                    </Select>
                  </FormField>
                  <FormField label="Lifecycle">
                    <Select value={form.lifecycleStatus} onChange={(e) => setForm({ ...form, lifecycleStatus: e.target.value })}>
                      <option>Factory Order</option>
                      <option>In Transit</option>
                      <option>Delivered</option>
                      <option>Sold</option>
                    </Select>
                  </FormField>
                  <FormField label="Retail status">
                    <Select value={form.retailStatus} onChange={(e) => setForm({ ...form, retailStatus: e.target.value })}>
                      <option>Available</option>
                      <option>Reserved</option>
                      <option>In Service</option>
                      <option>Sold</option>
                    </Select>
                  </FormField>
                  <FormField label="Price"><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></FormField>
                  <FormField label="MSRP"><Input type="number" value={form.msrp} onChange={(e) => setForm({ ...form, msrp: e.target.value })} required /></FormField>
                  <FormField label="Cost"><Input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} required /></FormField>
                  <FormField label="Mileage"><Input type="number" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} /></FormField>
                  <FormField label="Color"><Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></FormField>
                  <FormField label="Variant"><Input value={form.variant} onChange={(e) => setForm({ ...form, variant: e.target.value })} /></FormField>
                  <FormField label="Condition">
                    <Select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                      <option>Excellent</option>
                      <option>Good</option>
                      <option>Fair</option>
                      <option>Poor</option>
                    </Select>
                  </FormField>
                  <FormField label="Location"><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></FormField>
                </div>
                <FormField label="Notes"><TextArea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></FormField>
                <div className="flex gap-3">
                  <Button type="submit">{saving ? "Saving..." : editingId ? "Update vehicle" : "Create vehicle"}</Button>
                  <Button type="button" variant="secondary" onClick={() => { setForm(initialForm); setEditingId(""); }}>
                    Clear
                  </Button>
                </div>
              </form>
            ) : (
              <AdminOnlyNotice />
            )}
          </SectionCard>

          <SectionCard title="Inventory list" subtitle="Use appraisal, edit, and delete actions directly from the live inventory table." variant="brand">
            <DataState loading={loading} error={error} empty="No vehicles available yet." isEmpty={!data?.length}>
              <div className="table-grid">
                {data?.map((vehicle) => (
                  <div key={vehicle._id} className="rounded-[24px] bg-white/70 p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/inventory/${vehicle._id}`} className="text-lg font-bold hover:underline">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </Link>
                          <Badge tone="brand">{vehicle.lifecycleStatus}</Badge>
                          <Badge tone={vehicle.retailStatus === "Sold" ? "success" : "accent"}>{vehicle.retailStatus}</Badge>
                        </div>
                        <p className="mt-2 text-sm text-[var(--muted)]">{vehicle.trim} - {vehicle.variant} - {vehicle.color} - VIN {vehicle.vin}</p>
                        <p className="mt-2 text-sm text-[var(--muted)]">{currency(vehicle.price)} retail - {vehicle.daysInInventory} days in inventory - Margin {vehicle.profitMargin}%</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link href={`/inventory/${vehicle._id}`} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold">
                          Details
                        </Link>
                        {isAdmin ? (
                          <>
                            <Button type="button" variant="secondary" onClick={() => editVehicle(vehicle)}>Edit</Button>
                            <Button type="button" variant="secondary" onClick={() => runAppraisal(vehicle._id)}>Appraise</Button>
                            <Button type="button" variant="danger" onClick={async () => { try { await api.delete(`/vehicles/${vehicle._id}`); setNotice({ tone: "success", message: "Vehicle deleted." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to delete vehicle." }); } }}>
                              Delete
                            </Button>
                          </>
                        ) : null}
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
