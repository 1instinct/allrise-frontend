import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Campaign } from "@lib/crowdfunding";
import { PledgeForm } from "./PledgeForm";
import { Progress } from "./Progress";

const mockPush = jest.fn().mockResolvedValue(true);
jest.mock("next/router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ href, children }: any) => <a href={href}>{children}</a>
}));
const mockAddItem = jest.fn();
jest.mock("@hooks/useCart", () => ({
  addItemToCart: (...a: any[]) => mockAddItem(...a)
}));

const campaign: Campaign = {
  slug: "t",
  name: "Test campaign",
  status: "live",
  currency: "USD",
  goal_amount: "1000",
  pledged_amount: "1500",
  backers_count: 3,
  percent_funded: 150,
  seconds_left: 86400 * 3,
  open: true,
  ends_at: "2026-12-30T00:00:00Z",
  terms_url: "https://example.com/terms",
  fine_print: "First paragraph.\n\nRefund rule sentence.",
  tiers: [
    {
      id: 1,
      variant_id: 11,
      title: "Sold tier",
      price: "10",
      limit: 5,
      claimed: 5,
      remaining: 0,
      sold_out: true
    },
    {
      id: 2,
      variant_id: 12,
      title: "Open tier",
      price: "25",
      limit: 50,
      claimed: 38,
      remaining: 12,
      sold_out: false
    }
  ]
};

beforeEach(() => {
  mockPush.mockClear();
  mockAddItem.mockReset();
});

describe("PledgeForm", () => {
  it("shows fine print and the Terms link from the API", () => {
    render(<PledgeForm campaign={campaign} />);
    expect(screen.getByText("Refund rule sentence.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Terms and Conditions/ })
    ).toHaveAttribute("href", "https://example.com/terms");
  });

  it("does not link an unsafe terms URL", () => {
    render(
      <PledgeForm
        campaign={{ ...campaign, terms_url: "javascript:alert(1)" }}
      />
    );
    expect(
      screen.queryByRole("link", { name: /Terms and Conditions/ })
    ).toBeNull();
    expect(screen.getByText(/link has not been published/)).toBeInTheDocument();
  });

  it("disables sold out tiers and shows remaining inventory", () => {
    render(<PledgeForm campaign={campaign} />);
    expect(screen.getByRole("radio", { name: /Sold tier/ })).toBeDisabled();
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByText("12 of 50 left")).toBeInTheDocument();
  });

  it("needs a tier and the acknowledgement before pledging", async () => {
    const user = userEvent.setup();
    render(<PledgeForm campaign={campaign} />);
    const button = screen.getByRole("button", { name: "Pledge" });
    expect(button).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: /Open tier/ }));
    expect(screen.getByRole("button", { name: "Pledge $25" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    expect(screen.getByRole("button", { name: "Pledge $25" })).toBeEnabled();
  });

  it("adds the tier's variant to the cart and goes to the cart", async () => {
    mockAddItem.mockResolvedValue({});
    const user = userEvent.setup();
    render(<PledgeForm campaign={campaign} />);
    await user.click(screen.getByRole("radio", { name: /Open tier/ }));
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Pledge $25" }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/cart"));
    expect(mockAddItem).toHaveBeenCalledWith({
      variant_id: "12",
      quantity: 1
    });
  });

  it("shows the store's refusal inline and does not navigate", async () => {
    mockAddItem.mockRejectedValue(new Error("This campaign has closed"));
    const user = userEvent.setup();
    render(<PledgeForm campaign={campaign} />);
    await user.click(screen.getByRole("radio", { name: /Open tier/ }));
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Pledge $25" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This campaign has closed"
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("cannot be used when the campaign is not open", () => {
    render(
      <PledgeForm campaign={{ ...campaign, status: "funded", open: false }} />
    );
    expect(screen.getByRole("status")).toHaveTextContent("funded and closed");
    expect(screen.getByRole("radio", { name: /Open tier/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pledge" })).toBeDisabled();
  });
});

describe("Progress", () => {
  it("shows the real percent above 100 but caps the bar", () => {
    render(<Progress campaign={campaign} />);
    expect(screen.getByText(/\$1,500 \(150%\)/)).toBeInTheDocument();
    expect(screen.getByText("3 days left")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    expect(bar).toHaveAttribute("aria-valuetext", "150 percent of goal");
  });
});
