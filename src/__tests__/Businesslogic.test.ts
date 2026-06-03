// src/__tests__/utils/businessLogic.test.ts

describe("Discount percentage calculation", () => {
  const pct = (price: number, after: number) =>
    Math.round(((price - after) / price) * 100);

  it("rounds 16.75% to 17%", () => { expect(pct(1200, 999)).toBe(17); });
  it("computes 20%",           () => { expect(pct(500, 400)).toBe(20); });
  it("computes 50%",           () => { expect(pct(200, 100)).toBe(50); });
  it("returns 0 when no discount", () => { expect(pct(300, 300)).toBe(0); });
  it("handles 1 EGP discount", () => { expect(pct(100, 99)).toBe(1); });
});

describe("Effective price", () => {
  const ep = (p: number, a?: number) => a ?? p;
  it("uses priceAfterDiscount when set", () => { expect(ep(1200, 999)).toBe(999); });
  it("falls back to price when no discount", () => { expect(ep(850)).toBe(850); });
});

describe("Cart total calculation", () => {
  const total = (items: { price: number; count: number }[]) =>
    items.reduce((s, i) => s + i.price * i.count, 0);

  it("single item",    () => { expect(total([{ price: 1200, count: 2 }])).toBe(2400); });
  it("multiple items", () => {
    expect(total([{ price: 1200, count: 2 }, { price: 850, count: 1 }])).toBe(3050);
  });
  it("empty cart",    () => { expect(total([])).toBe(0); });
});

describe("Cart item count", () => {
  const count = (items: { count: number }[]) => items.reduce((s, i) => s + i.count, 0);
  it("sums correctly",  () => { expect(count([{ count: 2 }, { count: 1 }])).toBe(3); });
  it("empty list is 0", () => { expect(count([])).toBe(0); });
});

describe("Pagination ellipsis logic", () => {
  function getPages(total: number, current: number): (number | "...")[] {
    return Array.from({ length: total }, (_, i) => i + 1)
      .filter((p) => p === 1 || p === total || Math.abs(p - current) <= 1)
      .reduce<(number | "...")[]>((acc, p, idx, arr) => {
        if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
        acc.push(p);
        return acc;
      }, []);
  }

  it("shows all pages when total ≤ 3",          () => { expect(getPages(3, 2)).toEqual([1, 2, 3]); });
  it("adds ellipsis in middle for many pages",   () => { expect(getPages(10, 5)).toContain("..."); });
  it("always shows first and last page",         () => {
    const p = getPages(10, 5);
    expect(p[0]).toBe(1);
    expect(p[p.length - 1]).toBe(10);
  });
});

describe("Order status logic", () => {
  const status = (paid: boolean, delivered: boolean) =>
    delivered ? "Delivered" : paid ? "Paid · Processing" : "Pending Payment";

  it("Delivered when isDelivered=true",     () => { expect(status(true, true)).toBe("Delivered"); });
  it("Processing when paid not delivered",  () => { expect(status(true, false)).toBe("Paid · Processing"); });
  it("Pending when neither",                () => { expect(status(false, false)).toBe("Pending Payment"); });
});

describe("Egyptian phone number validation", () => {
  const re = /^01[0125][0-9]{8}$/;
  it("accepts 010", () => { expect(re.test("01012345678")).toBe(true); });
  it("accepts 011", () => { expect(re.test("01112345678")).toBe(true); });
  it("accepts 012", () => { expect(re.test("01212345678")).toBe(true); });
  it("accepts 015", () => { expect(re.test("01512345678")).toBe(true); });
  it("rejects 013", () => { expect(re.test("01312345678")).toBe(false); });
  it("rejects short number", () => { expect(re.test("0101234567")).toBe(false); });
  it("rejects empty string", () => { expect(re.test("")).toBe(false); });
});

describe("Password rules", () => {
  const upper = (p: string) => /[A-Z]/.test(p);
  const num   = (p: string) => /[0-9]/.test(p);
  const len   = (p: string) => p.length >= 6;

  it("rejects no-uppercase", () => { expect(upper("test1234")).toBe(false); });
  it("accepts uppercase",    () => { expect(upper("Test1234")).toBe(true); });
  it("rejects no-number",    () => { expect(num("TestTest")).toBe(false); });
  it("accepts number",       () => { expect(num("Test1234")).toBe(true); });
  it("rejects too short",    () => { expect(len("Test1")).toBe(false); });
  it("accepts 6+ chars",     () => { expect(len("Test12")).toBe(true); });
});

describe("Axios token injection logic", () => {
  const headers = (token: string | null) => {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (token) h["token"] = token;
    return h;
  };

  it("includes token when present",       () => { expect(headers("jwt")["token"]).toBe("jwt"); });
  it("omits token when null",             () => { expect(headers(null)["token"]).toBeUndefined(); });
  it("always includes Content-Type",      () => { expect(headers(null)["Content-Type"]).toBe("application/json"); });
});