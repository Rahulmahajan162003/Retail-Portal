"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { AdminOnlyNotice, Badge, Button, DataState, FormField, Input, Notice, SectionCard } from "@/components/ui";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { currency } from "@/lib/format";

const defaults = {
  partNumber: "",
  manufacturerSku: "",
  name: "",
  category: "",
  stock: 0,
  minThreshold: 0,
  cost: 0,
  salePrice: 0,
  compatibleModels: "",
};

const samplePart = {
  partNumber: "BRK-PAD-204",
  manufacturerSku: "OEM-88421",
  name: "Front Brake Pad Kit",
  category: "Brakes",
  stock: 14,
  minThreshold: 4,
  cost: 68,
  salePrice: 129,
  compatibleModels: "Honda Accord, Toyota Camry, Hyundai Sonata",
};

export default function PartsPage() {
  const { isAdmin } = useAuth();
  const { data, loading, error, refresh } = useApi(() => api.get("/parts"), []);
  const [form, setForm] = useState(defaults);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [notice, setNotice] = useState({ tone: "default", message: "" });

  const savePart = async (event) => {
    event.preventDefault();
    try {
      await api.post("/parts", {
        ...form,
        stock: Number(form.stock),
        minThreshold: Number(form.minThreshold),
        cost: Number(form.cost),
        salePrice: Number(form.salePrice),
        compatibleModels: form.compatibleModels.split(",").map((item) => item.trim()).filter(Boolean),
      });
      setForm(defaults);
      setNotice({ tone: "success", message: "Part saved successfully." });
      await refresh();
    } catch (err) {
      setNotice({ tone: "error", message: err.message || "Unable to save part." });
    }
  };

  return (
    <AppShell
      title="Parts Inventory"
      subtitle="Stock, low-level alerts, and a searchable mock manufacturer catalog for service-job parts assignment."
      actions={isAdmin ? <Button type="button" variant="secondary" onClick={() => setForm(samplePart)}>Fill form</Button> : null}
    >
      <div className="page-grid">
        <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
          <SectionCard title="Add part" subtitle="Stock changes are immediately reflected in workshop bookings and alerts." variant="soft">
            {isAdmin ? <form className="form-grid" onSubmit={savePart}>
              <Notice tone={notice.tone} message={notice.message} />
              <FormField label="Part number"><Input required value={form.partNumber} onChange={(e) => setForm({ ...form, partNumber: e.target.value })} /></FormField>
              <FormField label="Manufacturer SKU"><Input value={form.manufacturerSku} onChange={(e) => setForm({ ...form, manufacturerSku: e.target.value })} /></FormField>
              <FormField label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
              <FormField label="Category"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></FormField>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Stock"><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></FormField>
                <FormField label="Min threshold"><Input type="number" value={form.minThreshold} onChange={(e) => setForm({ ...form, minThreshold: e.target.value })} /></FormField>
                <FormField label="Cost"><Input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></FormField>
                <FormField label="Sale price"><Input type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} /></FormField>
              </div>
              <FormField label="Compatible models"><Input placeholder="Toyota Camry, Ford F-150" value={form.compatibleModels} onChange={(e) => setForm({ ...form, compatibleModels: e.target.value })} /></FormField>
              <div className="flex gap-3">
                <Button type="submit">Save part</Button>
                <Button type="button" variant="secondary" onClick={() => setForm(defaults)}>Clear</Button>
              </div>
            </form> : <AdminOnlyNotice />}
          </SectionCard>
          <SectionCard title="Parts stock and alerts" subtitle="Use the search to simulate a manufacturer catalog lookup." variant="muted">
            <div className="mb-4 flex gap-3">
              <Input placeholder="Search part catalog" value={search} onChange={(e) => setSearch(e.target.value)} />
              <Button type="button" variant="secondary" onClick={async () => { try { setResults(await api.get(`/parts/catalog/search?q=${encodeURIComponent(search)}`)); setNotice({ tone: "success", message: "Catalog search completed." }); } catch (err) { setNotice({ tone: "error", message: err.message || "Catalog search failed." }); } }}>Search</Button>
            </div>
            {results.length ? (
              <div className="mb-4 rounded-[24px] bg-white/70 p-4">
                <p className="section-title">Catalog results</p>
                <div className="mt-3 grid gap-2">
                  {results.map((part) => (
                    <div key={part._id} className="rounded-2xl bg-white px-3 py-2 text-sm">{part.name} - {part.partNumber}</div>
                  ))}
                </div>
              </div>
            ) : null}
            <DataState loading={loading} error={error} empty="No parts found." isEmpty={!data?.parts?.length}>
              <div className="table-grid">
                {data?.parts.map((part) => (
                  <div key={part._id} className="rounded-[24px] bg-white/70 p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold">{part.name}</h3>
                          <Badge tone={part.stock <= part.minThreshold ? "warning" : "accent"}>{part.stock} in stock</Badge>
                        </div>
                        <p className="mt-2 text-sm text-[var(--muted)]">{part.partNumber} - {part.category} - Sell {currency(part.salePrice)}</p>
                      </div>
                      <div className="flex gap-2">
                        {isAdmin ? <Button type="button" variant="secondary" onClick={async () => { try { await api.put(`/parts/${part._id}`, { stock: part.stock + 1 }); setNotice({ tone: "success", message: `${part.name} stock increased.` }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to update stock." }); } }}>+1</Button> : null}
                        {isAdmin ? <Button type="button" variant="secondary" onClick={async () => { try { await api.put(`/parts/${part._id}`, { stock: Math.max(0, part.stock - 1) }); setNotice({ tone: "success", message: `${part.name} stock decreased.` }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to update stock." }); } }}>-1</Button> : null}
                        {isAdmin ? <Button type="button" variant="danger" onClick={async () => { try { await api.delete(`/parts/${part._id}`); setNotice({ tone: "success", message: "Part deleted." }); await refresh(); } catch (err) { setNotice({ tone: "error", message: err.message || "Unable to delete part." }); } }}>Delete</Button> : null}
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
