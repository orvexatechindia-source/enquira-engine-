// Which product this deployment shows: "engine" (Enquira) or "full" (EnquiraCRM).
// Set NEXT_PUBLIC_PRODUCT in Vercel to override the default below.
const fromEnv = process.env.NEXT_PUBLIC_PRODUCT;
export const PRODUCT = fromEnv === "full" || fromEnv === "engine" ? fromEnv : "engine";
export const PRODUCT_NAME = PRODUCT === "full" ? "EnquiraCRM" : "Enquira";
