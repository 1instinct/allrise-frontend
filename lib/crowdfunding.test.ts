import {
  Campaign,
  clampPercent,
  fetchCampaign,
  finePrintParagraphs,
  formatMoney,
  normalizeCampaign,
  pledgeState,
  safeHref,
  timeLeftLabel
} from "./crowdfunding";

const flat = {
  slug: "test-campaign",
  name: "Test",
  status: "live",
  currency: "USD",
  goal_amount: "1000.0",
  pledged_amount: "1500.0",
  backers_count: "3",
  percent_funded: 150,
  seconds_left: 90000,
  open: true,
  tiers: [
    {
      id: 1,
      variant_id: 11,
      title: "A",
      price: "10.0",
      limit: 5,
      claimed: 5,
      remaining: 0,
      sold_out: true
    },
    {
      id: 2,
      variant_id: 12,
      title: "B",
      price: "20.0",
      limit: null,
      claimed: 0,
      remaining: null,
      sold_out: false
    }
  ]
};

describe("normalizeCampaign", () => {
  it("reads a flat object", () => {
    expect(normalizeCampaign(flat)?.slug).toBe("test-campaign");
  });
  it("reads a JSON:API envelope", () => {
    const c = normalizeCampaign({ data: { id: "1", attributes: flat } });
    expect(c?.name).toBe("Test");
    expect(c?.backers_count).toBe(3);
  });
  it("returns null for junk", () => {
    expect(normalizeCampaign(null)).toBeNull();
    expect(normalizeCampaign({ data: {} })).toBeNull();
  });
  it("keeps percent above 100 and defaults tiers", () => {
    const c = normalizeCampaign({ ...flat, tiers: undefined })!;
    expect(c.percent_funded).toBe(150);
    expect(c.tiers).toEqual([]);
  });
});

describe("display helpers", () => {
  it("formats money from decimal strings", () => {
    expect(formatMoney("1500.0", "USD")).toBe("$1,500");
    expect(formatMoney("12.5", "USD")).toBe("$12.50");
  });
  it("clamps only for the bar", () => {
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(-3)).toBe(0);
  });
  it("labels time left", () => {
    expect(timeLeftLabel(0)).toBe("Ended");
    expect(timeLeftLabel(86400 * 9 + 5)).toBe("9 days left");
    expect(timeLeftLabel(86400)).toBe("1 day left");
    expect(timeLeftLabel(7300)).toBe("2 hours left");
    expect(timeLeftLabel(30)).toBe("1 minute left");
  });
  it("accepts only site paths and https links", () => {
    expect(safeHref("https://example.com/terms")).toBe(
      "https://example.com/terms"
    );
    expect(safeHref("/terms")).toBe("/terms");
    expect(safeHref("http://example.com")).toBeNull();
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
    expect(safeHref(null)).toBeNull();
  });
  it("splits fine print into paragraphs", () => {
    expect(finePrintParagraphs("One.\n\nTwo  words.\n\n\nThree")).toEqual([
      "One.",
      "Two words.",
      "Three"
    ]);
    expect(finePrintParagraphs(null)).toEqual([]);
  });
});

describe("pledgeState", () => {
  const base = normalizeCampaign(flat) as Campaign;
  it("allows a live open campaign with an available tier", () => {
    expect(pledgeState(base)).toEqual({ canPledge: true });
  });
  it("blocks funded, closed and not open", () => {
    expect(pledgeState({ ...base, status: "funded" }).canPledge).toBe(false);
    expect(pledgeState({ ...base, status: "failed" }).canPledge).toBe(false);
    expect(pledgeState({ ...base, open: false }).canPledge).toBe(false);
  });
  it("blocks when every tier is sold out", () => {
    const c = { ...base, tiers: [base.tiers[0]] };
    expect(pledgeState(c)).toEqual({
      canPledge: false,
      reason: "Every tier is sold out."
    });
  });
});

describe("fetchCampaign", () => {
  const original = global.fetch;
  afterEach(() => {
    global.fetch = original;
  });
  it("returns null on 404", async () => {
    global.fetch = jest.fn().mockResolvedValue({ status: 404, ok: false });
    expect(await fetchCampaign("x")).toBeNull();
  });
  it("throws on server error", async () => {
    global.fetch = jest.fn().mockResolvedValue({ status: 500, ok: false });
    await expect(fetchCampaign("x")).rejects.toThrow("500");
  });
  it("requests the slug path and parses", async () => {
    const f = jest.fn().mockResolvedValue({
      status: 200,
      ok: true,
      json: async () => ({ data: { attributes: flat } })
    });
    global.fetch = f;
    const c = await fetchCampaign("a b");
    expect(f.mock.calls[0][0]).toContain(
      "/api/v2/storefront/crowdfunding/campaigns/a%20b"
    );
    expect(c?.slug).toBe("test-campaign");
  });
});
