export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Self-hosted auth: send users to the built-in email/password login page.
// (Manus OAuth portal removed.) Optional returnPath is preserved as a query param.
export const getLoginUrl = (returnPath?: string) => {
  const base = "/custom-login";
  if (returnPath && returnPath.startsWith("/")) {
    return `${base}?returnPath=${encodeURIComponent(returnPath)}`;
  }
  return base;
};
