// Conditionally export based on env vars:
// NEXT_PUBLIC_LANDING_PAGE=true     Spree-driven AllRise landing (components/Landing)
// NEXT_PUBLIC_DYNAMIC_HOMEPAGE=true the original dynamic home
import { StaticHome } from "./StaticHome";
import { DynamicHome } from "./DynamicHome";
import { Landing } from "../Landing";

export const isLanding = process.env.NEXT_PUBLIC_LANDING_PAGE === "true";
const isDynamic = process.env.NEXT_PUBLIC_DYNAMIC_HOMEPAGE === "true";

export const Home = isLanding ? Landing : isDynamic ? DynamicHome : StaticHome;

// Also export both for direct access if needed
export { StaticHome } from "./StaticHome";
export { DynamicHome } from "./DynamicHome";
