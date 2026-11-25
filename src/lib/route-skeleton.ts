export type SkeletonVariant = "grid" | "split";

// One item (detail page, form, passport) reads as a two-column layout; everything else is a card list.
const DETAIL = /^\/(events|polls|giveaways|tickets|scholarships|discounts|ecosystem)\/[^/]+(\/[^/]+)?$/;
const SPLIT_PAGES = new Set(["/my-passport", "/verify-student", "/connect"]);

/** Which skeleton best matches the page a link leads to, so the placeholder does not jump when the page arrives. */
export function skeletonFor(pathname: string): SkeletonVariant {
  return SPLIT_PAGES.has(pathname) || DETAIL.test(pathname) ? "split" : "grid";
}
