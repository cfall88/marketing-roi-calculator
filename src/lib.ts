// Pure unit-economics math for the marketing ROI calculator.

export interface Inputs {
  marketingSpend: number;
  newCustomers: number;
  avgOrderValue: number;
  ordersPerYear: number;
  lifespanYears: number;
  grossMarginPct: number;
}

export interface Results {
  cac: number;
  annualRevenue: number;
  ltvGross: number;
  ltvMargin: number;
  ratio: number;
  paybackMonths: number;
  roas: number;
}

export type Tone = "good" | "warn" | "bad";

const safeDiv = (a: number, b: number): number => (b > 0 ? a / b : 0);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

export function compute(input: Inputs): Results {
  const margin = clamp(input.grossMarginPct, 0, 100) / 100;
  const cac = safeDiv(input.marketingSpend, input.newCustomers);
  const annualRevenue = input.avgOrderValue * input.ordersPerYear;
  const ltvGross = annualRevenue * input.lifespanYears;
  const ltvMargin = ltvGross * margin;
  const ratio = safeDiv(ltvMargin, cac);
  const monthlyMargin = safeDiv(annualRevenue * margin, 12);
  const paybackMonths = safeDiv(cac, monthlyMargin);
  const roas = safeDiv(input.newCustomers * ltvMargin, input.marketingSpend);
  return { cac, annualRevenue, ltvGross, ltvMargin, ratio, paybackMonths, roas };
}

/** Rule-of-thumb read on the LTV:CAC ratio. */
export function ratioVerdict(ratio: number): { label: string; tone: Tone } {
  if (ratio <= 0) return { label: "Add your numbers", tone: "warn" };
  if (ratio < 1) return { label: "Unprofitable", tone: "bad" };
  if (ratio < 3) return { label: "Sustainable but thin", tone: "warn" };
  if (ratio <= 5) return { label: "Healthy", tone: "good" };
  return { label: "Strong (or under-investing)", tone: "good" };
}

/** Rule-of-thumb read on the payback period, in months. */
export function paybackVerdict(months: number): { label: string; tone: Tone } {
  if (months <= 0) return { label: "Add your numbers", tone: "warn" };
  if (months <= 12) return { label: "Fast payback", tone: "good" };
  if (months <= 18) return { label: "Acceptable", tone: "warn" };
  return { label: "Slow payback", tone: "bad" };
}
