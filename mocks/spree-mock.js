// DEV ONLY. A tiny stand-in for Spree so the landing and campaign pages can be
// seen without a backend. Every value below is MOCK layout data, not real.
// Run: node mocks/spree-mock.js   (port 4010; set NEXT_PUBLIC_SPREE_API_URL to match)
// Query ?mode=funded|closed|soldout is not supported; edit MODE below instead.
const http = require("http");

const MODE = process.env.MOCK_MODE || "live"; // live | funded | draft
const day = 86400;

const campaign = {
  slug: "card-box",
  name: "MOCK: AllRise card box",
  summary:
    "MOCK summary. The physical card box edition of AllRise, as it would be described by the campaign admin.",
  story:
    "MOCK story paragraph one. Real text comes from the campaign story field.\n\nMOCK story paragraph two.",
  image_url: null,
  status: MODE === "funded" ? "funded" : "live",
  currency: "USD",
  goal_amount: "10000.0",
  pledged_amount: MODE === "funded" ? "12000.0" : "3250.0",
  backers_count: MODE === "funded" ? 80 : 41,
  percent_funded: MODE === "funded" ? 120 : 33,
  starts_at: "2026-12-01T00:00:00Z",
  ends_at: "2027-01-15T00:00:00Z",
  seconds_left: MODE === "funded" ? 0 : 9 * day + 3600,
  funding_model: "all_or_nothing",
  open: MODE === "live",
  terms_url: "https://example.com/mock-terms",
  fine_print:
    "MOCK fine print paragraph from the admin.\n\nMOCK generated rule: if the goal is missed, each backer is refunded the amount charged minus the payment processing fee.",
  fees: { percent: "2.9", fixed: "0.3", currency: "USD" },
  tiers: [
    {
      id: 1,
      variant_id: 101,
      title: "MOCK Pledge without reward",
      description: "MOCK description",
      price: "5.0",
      limit: null,
      claimed: 12,
      remaining: null,
      sold_out: false
    },
    {
      id: 2,
      variant_id: 102,
      title: "MOCK One card box",
      description: "MOCK description of one box",
      price: "30.0",
      limit: 200,
      claimed: 150,
      remaining: 50,
      sold_out: false
    },
    {
      id: 3,
      variant_id: 103,
      title: "MOCK Two card boxes",
      description: "MOCK description of two boxes",
      price: "55.0",
      limit: 20,
      claimed: 20,
      remaining: 0,
      sold_out: true
    }
  ]
};

const sections = [
  {
    id: 1,
    title: "MOCK headline from Spree",
    section_type: "hero",
    content: "<p>MOCK body copy for the hero, written in the admin.</p>",
    position: 1,
    is_visible: true,
    settings: { cta_text: "MOCK see the box", cta_link: "/card-box" }
  },
  {
    id: 2,
    title: "MOCK how it works",
    section_type: "features",
    content: "",
    position: 2,
    is_visible: true,
    settings: {
      features: [
        { title: "MOCK read", description: "MOCK step description" },
        { title: "MOCK rule", description: "MOCK step description" }
      ]
    }
  },
  {
    id: 3,
    title: "MOCK card box",
    section_type: "custom",
    content: "",
    position: 3,
    is_visible: true,
    settings: { componentType: "campaign", campaign_slug: "card-box" }
  },
  {
    id: 4,
    title: "MOCK closing call",
    section_type: "call_to_action",
    content: "MOCK text",
    position: 4,
    is_visible: true,
    settings: { button_text: "MOCK button", button_link: "/card-box" }
  }
];

const send = (res, code, body) => {
  res.writeHead(code, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS"
  });
  res.end(JSON.stringify(body));
};

http
  .createServer((req, res) => {
    const url = req.url.split("?")[0];
    if (req.method === "OPTIONS") return send(res, 204, {});
    if (url === "/api/v1/homepage_sections")
      return send(res, 200, {
        response_code: 200,
        response_message: "ok",
        response_data: {
          total_records: sections.length,
          offset: 0,
          homepage_sections: sections
        }
      });
    if (url === "/api/v2/storefront/crowdfunding/campaigns/card-box")
      return MODE === "draft"
        ? send(res, 404, { error: "not found" })
        : send(res, 200, {
            data: { id: "1", type: "campaign", attributes: campaign }
          });
    if (url === "/api/v2/storefront/cart" && req.method === "POST")
      return send(res, 200, {
        data: {
          id: "1",
          type: "cart",
          attributes: { token: "mock-order-token" }
        }
      });
    if (url === "/api/v2/storefront/cart/add_item")
      return send(res, 200, {
        data: {
          id: "1",
          type: "cart",
          attributes: { token: "mock-order-token" }
        }
      });
    send(res, 404, { error: "mock: not implemented " + url });
  })
  .listen(4010, () => console.log("MOCK spree on :4010, mode " + MODE));
