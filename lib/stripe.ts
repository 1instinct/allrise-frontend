import { loadStripe, Stripe } from "@stripe/stripe-js";

// Lazily load Stripe.js once, and only when a publishable key is configured.
// Calling loadStripe() at module scope with an undefined key crashes every page
// that bundles the checkout (Sentry ALLRISE-FRONTEND-1/3/5: `t[0].match`).
let stripePromise: Promise<Stripe | null> | null = null;

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      console.warn(
        "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set; payments disabled."
      );
    }
    stripePromise = key ? loadStripe(key) : Promise.resolve(null);
  }
  return stripePromise;
};
