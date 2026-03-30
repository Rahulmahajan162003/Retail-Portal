"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Button, FormField, Input, Select } from "@/components/ui";

const demoAccounts = [
  { label: "Admin", email: "admin@nexgile.com", password: "password123", role: "Full access to all dealership modules" },
  { label: "Sales", email: "sales1@nexgile.com", password: "password123", role: "Lead, deal, and customer workflow view" },
  { label: "Service", email: "service1@nexgile.com", password: "password123", role: "Service calendar and parts operations view" },
];

export default function LoginPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "admin@nexgile.com",
    password: "password123",
    role: "sales",
    department: "Retail Sales",
    phone: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="login-screen flex items-center justify-center px-4 py-4">
      <section className="login-panel panel panel-strong w-full max-w-[520px] rounded-[28px] p-6 lg:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="section-title">Automotive Retail Portal</p>
              <h2 className="mt-2 text-2xl font-bold">{mode === "login" ? "Sign in" : "Create account"}</h2>
              <p className="mt-1.5 text-[13px] text-[var(--muted)]">
                {mode === "login"
                  ? "Enter your credentials or choose a seeded account."
                  : "Create a new user and enter the portal immediately."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="rounded-xl bg-white px-3 py-2 text-[13px] font-semibold"
            >
              {mode === "login" ? "New user? Sign up" : "Have an account? Login"}
            </button>
          </div>

          {mode === "login" ? (
            <div className="mt-5 grid gap-2.5">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => setForm({ ...form, email: account.email, password: account.password })}
                  className="rounded-[18px] bg-white/80 p-3 text-left transition hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-3">
                    <strong className="text-sm">{account.label}</strong>
                    <span className="pill bg-[rgba(31,107,111,0.12)] text-[var(--accent)]">{account.email}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[var(--muted)]">{account.role}</p>
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="mt-5 form-grid"
            onSubmit={async (event) => {
              event.preventDefault();
              setSubmitting(true);
              setError("");
              try {
                if (mode === "login") {
                  await login({ email: form.email, password: form.password });
                } else {
                  await register({
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    role: form.role,
                    department: form.department,
                    phone: form.phone,
                  });
                }
              } catch (err) {
                setError(err.message || "Login failed");
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {mode === "register" ? (
              <>
                <FormField label="Full name">
                  <Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </FormField>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Role">
                    <Select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value, department: event.target.value === "service" ? "Fixed Ops" : event.target.value === "admin" ? "Leadership" : "Retail Sales" })}>
                      <option value="sales">Sales</option>
                      <option value="service">Service</option>
                      <option value="admin">Admin</option>
                    </Select>
                  </FormField>
                  <FormField label="Department">
                    <Input value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} />
                  </FormField>
                </div>
                <FormField label="Phone">
                  <Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
                </FormField>
              </>
            ) : null}
            <FormField label="Email">
              <Input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </FormField>
            <FormField label="Password">
              <Input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            </FormField>
            {error ? <div className="rounded-xl bg-[rgba(178,66,53,0.12)] px-3 py-2.5 text-[13px] text-[var(--danger)]">{error}</div> : null}
            <Button type="submit">
              {submitting ? (mode === "login" ? "Signing in..." : "Creating account...") : mode === "login" ? "Login" : "Create account"}
            </Button>
          </form>

          {mode === "login" ? (
            <div className="mt-5 rounded-[18px] bg-[rgba(20,16,15,0.04)] p-3 text-[13px] text-[var(--muted)]">
              Demo password for all seeded accounts: <strong>password123</strong>
            </div>
          ) : (
            <div className="mt-5 rounded-[18px] bg-[rgba(20,16,15,0.04)] p-3 text-[13px] text-[var(--muted)]">
              New users are stored in MongoDB and logged in immediately after successful registration.
            </div>
          )}
      </section>
    </div>
  );
}
