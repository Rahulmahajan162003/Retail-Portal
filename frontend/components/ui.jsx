"use client";

export function SectionCard({ title, subtitle, action, children, className = "", variant = "default" }) {
  const variants = {
    default: "bg-white/78",
    soft: "bg-[rgba(255,255,255,0.62)]",
    accent: "bg-[linear-gradient(180deg,rgba(31,107,111,0.08),rgba(255,255,255,0.78))]",
    brand: "bg-[linear-gradient(180deg,rgba(198,93,46,0.08),rgba(255,255,255,0.78))]",
    muted: "bg-[linear-gradient(180deg,rgba(20,16,15,0.04),rgba(255,255,255,0.8))]",
  };

  return (
    <section className={`panel rounded-[24px] p-4 lg:p-5 ${variants[variant]} ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="section-title">{title}</p>
          {subtitle ? <p className="mt-1.5 text-[13px] text-[var(--muted)]">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function MetricCard({ label, value, meta, tone = "brand" }) {
  const tones = {
    brand: "from-[rgba(198,93,46,0.2)] to-white",
    accent: "from-[rgba(31,107,111,0.18)] to-white",
    success: "from-[rgba(31,143,95,0.18)] to-white",
    warning: "from-[rgba(199,147,42,0.18)] to-white",
  };

  return (
    <div className={`panel metric-gradient rounded-[22px] bg-gradient-to-br ${tones[tone]} p-4`}>
      <p className="section-title">{label}</p>
      <h3 className="mt-3 text-2xl font-bold">{value}</h3>
      {meta ? <p className="mt-2 text-[13px] text-[var(--muted)]">{meta}</p> : null}
    </div>
  );
}

export function FormField({ label, children, hint }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {hint ? <span className="text-xs text-[var(--muted)]">{hint}</span> : null}
    </label>
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--brand)] ${props.className || ""}`}
    />
  );
}

export function Select(props) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--brand)] ${props.className || ""}`}
    />
  );
}

export function TextArea(props) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--brand)] ${props.className || ""}`}
    />
  );
}

export function Button({ children, variant = "primary", ...props }) {
  const styles = {
    primary: "bg-[var(--brand)] text-white hover:bg-[var(--brand-dark)]",
    secondary: "bg-white text-[var(--foreground)] hover:bg-[rgba(255,255,255,0.75)]",
    ghost: "bg-transparent text-[var(--muted)] hover:bg-white/70",
    danger: "bg-[var(--danger)] text-white hover:opacity-90",
  };

  return (
    <button
      {...props}
      className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${styles[variant]} ${props.className || ""}`}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = "default" }) {
  const tones = {
    default: "bg-white text-[var(--muted)]",
    brand: "bg-[rgba(198,93,46,0.14)] text-[var(--brand-dark)]",
    success: "bg-[rgba(31,143,95,0.14)] text-[var(--success)]",
    warning: "bg-[rgba(199,147,42,0.16)] text-[var(--warning)]",
    danger: "bg-[rgba(178,66,53,0.14)] text-[var(--danger)]",
    accent: "bg-[rgba(31,107,111,0.14)] text-[var(--accent)]",
  };

  return <span className={`pill ${tones[tone]}`}>{children}</span>;
}

export function DataState({ loading, error, empty, isEmpty = false, children }) {
  if (loading) {
    return <div className="panel rounded-[24px] p-8 text-sm text-[var(--muted)]">Loading live data...</div>;
  }

  if (error) {
    return <div className="panel rounded-[24px] p-8 text-sm text-[var(--danger)]">{error}</div>;
  }

  if (isEmpty) {
    return <div className="panel rounded-[24px] p-8 text-sm text-[var(--muted)]">{empty}</div>;
  }

  return children;
}

export function Notice({ message, tone = "default" }) {
  if (!message) {
    return null;
  }

  const tones = {
    default: "bg-white/70 text-[var(--foreground)]",
    success: "bg-[rgba(31,143,95,0.12)] text-[var(--success)]",
    error: "bg-[rgba(178,66,53,0.12)] text-[var(--danger)]",
    warning: "bg-[rgba(199,147,42,0.16)] text-[var(--warning)]",
  };

  return <div className={`rounded-2xl px-4 py-3 text-sm ${tones[tone]}`}>{message}</div>;
}

export function AdminOnlyNotice() {
  return (
    <div className="rounded-2xl bg-[rgba(199,147,42,0.16)] px-4 py-3 text-sm text-[var(--warning)]">
      Only admin users can create, edit, or delete records.
    </div>
  );
}
