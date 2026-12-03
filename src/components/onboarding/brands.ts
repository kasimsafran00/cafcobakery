import type { Brand } from "./AuthShell";

/** Right-panel art + copy for each onboarding screen, sized as in Figma. */
export const BRANDS = {
  signIn: {
    art: { src: "/onboarding/sign-in.png", width: 469, height: 313, offsetY: -1.5 },
    headline: ["Manage your bakery", "business in one platform."],
    text: "From stock and billing to deliveries, keep daily work running smoothly.",
    headlineSize: 25,
  },
  signUp: {
    art: { src: "/onboarding/create-account.png", width: 520, height: 347, offsetY: 0.5 },
    headline: ["Manage your bakery", "business in one platform."],
    text: "From stock and billing to deliveries, keep daily work running smoothly.",
  },
  business: {
    art: { src: "/onboarding/business.png", width: 520, height: 480, fit: "contain" },
    headline: ["Set up your bakery", "in one workspace."],
    text: "Add your business details and get ready to manage daily operations.",
  },
  products: {
    art: { src: "/onboarding/products.png", width: 469, height: 433, offsetY: 0.5, fit: "contain" },
    headline: ["Know your stock.", "Stay ready."],
    text: "Keep product quantities and restocking needs easy to track.",
  },
  team: {
    art: { src: "/onboarding/team.png", width: 437, height: 404, offsetY: -24 },
    headline: ["Bring your team", "into one workspace."],
    text: "Give every employee clear access based on their responsibilities.",
  },
  review: {
    art: {
      src: "/onboarding/review.png",
      width: 462,
      height: 424,
      offsetY: -57,
      crop: { width: "94.79%", height: "113.21%", left: "2.39%", top: "-0.08%" },
    },
    headline: ["Review before", "you finish."],
    text: "Check names, contact details and roles before completing setup.",
  },
  complete: {
    art: { src: "/onboarding/complete.png", width: 520, height: 347, offsetY: -29.5 },
    headline: ["Your bakery business,", "all in one place."],
    text: "Your CAFCO workspace is ready for day-to-day operations.",
  },
} satisfies Record<string, Brand>;

export const SETUP_STEPS = ["Account", "Business", "Products", "Team"] as const;
