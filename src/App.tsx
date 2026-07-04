import { useMemo, useState } from "react";
import {
  compute,
  paybackVerdict,
  ratioVerdict,
  type Inputs,
} from "./lib";

const DEFAULTS: Inputs = {
  marketingSpend: 15000,
  newCustomers: 50,
  avgOrderValue: 100,
  ordersPerYear: 6,
  lifespanYears: 3,
  grossMarginPct: 75,
};

const CURRENCIES: Record<string, string> = { EUR: "€", USD: "$", GBP: "£" };

function NumberField(props: {
  id: keyof Inputs;
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  step?: number;
}) {
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      <div style={{ position: "relative" }}>
        <input
          id={props.id}
          type="number"
          inputMode="decimal"
          min={0}
          step={props.step ?? 1}
          value={Number.isFinite(props.value) ? props.value : 0}
          onChange={(e) => props.onChange(parseFloat(e.target.value) || 0)}
          style={props.suffix ? { paddingRight: 34 } : undefined}
        />
        {props.suffix && (
          <span
            className="muted"
            style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 13 }}
          >
            {props.suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function Bar({ label, value, max, color, fmt }: { label: string; value: number; max: number; color: string; fmt: (n: number) => string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
        <span>{label}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(value)}</span>
      </div>
      <div style={{ height: 16, background: "var(--panel-2)", borderRadius: 8, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 8, transition: "width .45s cubic-bezier(.22,1,.36,1)" }} />
      </div>
    </div>
  );
}

export default function App() {
  const [inp, setInp] = useState<Inputs>(DEFAULTS);
  const [currency, setCurrency] = useState("EUR");

  const set = (key: keyof Inputs, value: number) => setInp((prev) => ({ ...prev, [key]: value }));
  const r = useMemo(() => compute(inp), [inp]);

  const money = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(
      Number.isFinite(n) ? n : 0,
    );
  const num = (n: number, d = 1) => (Number.isFinite(n) ? n : 0).toFixed(d);

  const rv = ratioVerdict(r.ratio);
  const pv = paybackVerdict(r.paybackMonths);
  const barMax = Math.max(r.cac, r.ltvMargin, 1);

  return (
    <div className="app">
      <div className="masthead">
        <span className="logo" aria-hidden="true">R</span>
        <h1>Marketing ROI Calculator</h1>
      </div>
      <p className="sub">
        Turn spend and revenue assumptions into the metrics that decide whether a channel
        scales: CAC, LTV, payback period and the LTV:CAC ratio.
      </p>

      <div className="grid two">
        <section className="card" aria-label="Your numbers">
          <div className="row-between" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <h2 style={{ margin: 0 }}>Your numbers</h2>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency" style={{ width: "auto", padding: "6px 10px", borderRadius: 8, border: "1px solid var(--line)", background: "var(--bg)", color: "var(--fg)", font: "inherit", fontSize: 13 }}>
              {Object.entries(CURRENCIES).map(([code, sym]) => (
                <option key={code} value={code}>{sym} {code}</option>
              ))}
            </select>
          </div>
          <NumberField id="marketingSpend" label="Marketing spend (period)" value={inp.marketingSpend} onChange={(v) => set("marketingSpend", v)} suffix={CURRENCIES[currency]} step={500} />
          <NumberField id="newCustomers" label="New customers acquired" value={inp.newCustomers} onChange={(v) => set("newCustomers", v)} />
          <NumberField id="avgOrderValue" label="Average order value" value={inp.avgOrderValue} onChange={(v) => set("avgOrderValue", v)} suffix={CURRENCIES[currency]} step={5} />
          <NumberField id="ordersPerYear" label="Orders per year (per customer)" value={inp.ordersPerYear} onChange={(v) => set("ordersPerYear", v)} />
          <NumberField id="lifespanYears" label="Avg customer lifespan (years)" value={inp.lifespanYears} onChange={(v) => set("lifespanYears", v)} step={0.5} />
          <NumberField id="grossMarginPct" label="Gross margin" value={inp.grossMarginPct} onChange={(v) => set("grossMarginPct", v)} suffix="%" />
        </section>

        <div className="grid">
          <section className="card" aria-label="Results">
            <h2>Results</h2>
            <div className="stats">
              <div className="stat">
                <div className="k">CAC</div>
                <div className="v">{money(r.cac)}</div>
                <div className="cap">cost to acquire one</div>
              </div>
              <div className="stat">
                <div className="k">LTV</div>
                <div className="v">{money(r.ltvMargin)}</div>
                <div className="cap">margin-adjusted</div>
              </div>
              <div className="stat">
                <div className="k">LTV : CAC</div>
                <div className="v">{num(r.ratio, 1)}×</div>
                <div className="cap"><span className={`pill ${rv.tone}`}>{rv.label}</span></div>
              </div>
              <div className="stat">
                <div className="k">Payback</div>
                <div className="v">{num(r.paybackMonths, 1)}<span style={{ fontSize: 14 }}> mo</span></div>
                <div className="cap"><span className={`pill ${pv.tone}`}>{pv.label}</span></div>
              </div>
            </div>
          </section>

          <section className="card" aria-label="LTV versus CAC">
            <h2>How far LTV covers CAC</h2>
            <Bar label="CAC (cost to acquire)" value={r.cac} max={barMax} color="var(--muted)" fmt={money} />
            <Bar label="LTV (margin-adjusted)" value={r.ltvMargin} max={barMax} color="var(--accent)" fmt={money} />
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
              A ratio of <strong>3× or higher</strong> is the common benchmark for a healthy,
              scalable acquisition channel. You also earn back CAC in about{" "}
              <strong>{num(r.paybackMonths, 0)} months</strong>, and every {money(1)} of spend
              returns roughly <strong>{num(r.roas, 1)}×</strong> in lifetime margin.
            </p>
          </section>
        </div>
      </div>

      <footer className="footer">
        A planning aid, not financial advice. Built with React, TypeScript &amp; Vite ·{" "}
        <a href="https://fallrep.com">fallrep.com</a>
      </footer>
    </div>
  );
}
