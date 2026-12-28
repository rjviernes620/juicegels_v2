import { EUROPEAN_COUNTRIES } from "./countries";
import type { FormData, ShippingOptionId } from "../types";

export const HANDCRAFTING_BUSINESS_DAYS = 5;

const GCR_SCRIPT_ID = "google-customer-reviews-platform";
const GCR_SCRIPT_SRC = "https://apis.google.com/js/platform.js?onload=renderOptIn";

export interface GoogleCustomerReviewsPayload {
  merchant_id: number;
  order_id: string;
  email: string;
  delivery_country: string;
  estimated_delivery_date: string;
  opt_in_style?: "CENTER_DIALOG" | "BOTTOM_RIGHT_DIALOG" | "BOTTOM_LEFT_DIALOG" | "TOP_RIGHT_DIALOG" | "TOP_LEFT_DIALOG" | "BOTTOM_TRAY";
}

declare global {
  interface Window {
    gapi?: {
      load: (name: string, callback: () => void) => void;
      surveyoptin?: {
        render: (config: GoogleCustomerReviewsPayload) => void;
      };
    };
    renderOptIn?: () => void;
  }
}

export function getGoogleMerchantId(): number | null {
  const raw = import.meta.env.VITE_GOOGLE_MERCHANT_ID;
  if (!raw) return null;

  const parsed = Number.parseInt(String(raw).trim(), 10);
  if (Number.isInteger(parsed) && parsed > 0) {
    return parsed;
  }
  return null;
}

function addBusinessDaysUtc(startDate: Date, businessDays: number): Date {
  const result = new Date(
    Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate())
  );
  let added = 0;

  while (added < businessDays) {
    result.setUTCDate(result.getUTCDate() + 1);
    const day = result.getUTCDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }

  return result;
}

export function getTransitBusinessDays(
  country?: string,
  shippingOptionId?: ShippingOptionId | string
): number {
  const code = (country || "GB").trim().toUpperCase();
  const isUK = !code || code === "GB" || code === "UK";

  if (isUK) {
    return shippingOptionId === "tracked24" ? 1 : 2;
  }

  if (EUROPEAN_COUNTRIES.has(code)) {
    return 5; // Royal Mail International Tracked Europe (3-5 business days)
  }

  return 7; // Royal Mail International Tracked Rest of World (6-7 business days)
}

export function calculateEstimatedDeliveryDate(
  country?: string,
  baseDate: Date = new Date(),
  shippingOptionId?: ShippingOptionId | string
): string {
  const totalBusinessDays =
    HANDCRAFTING_BUSINESS_DAYS + getTransitBusinessDays(country, shippingOptionId);
  const target = addBusinessDaysUtc(baseDate, totalBusinessDays);
  const year = target.getUTCFullYear();
  const month = String(target.getUTCMonth() + 1).padStart(2, "0");
  const day = String(target.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function extractStripeOrderDetails(raw: any): {
  orderId: string;
  shippingOptionId: string;
  form: Partial<FormData>;
} {
  if (!raw || typeof raw !== "object") {
    return { orderId: "", shippingOptionId: "", form: {} };
  }

  const metadata = raw.metadata && typeof raw.metadata === "object" ? raw.metadata : {};
  const customerDetails =
    raw.customer_details && typeof raw.customer_details === "object" ? raw.customer_details : {};
  const customerAddress =
    customerDetails.address && typeof customerDetails.address === "object"
      ? customerDetails.address
      : {};

  const fullName = String(customerDetails.name || "").trim();
  const [derivedFirst = "", ...derivedRest] = fullName ? fullName.split(/\s+/) : [];
  const derivedLast = derivedRest.join(" ");

  const rawCountry =
    raw.country ||
    metadata.shipping_country ||
    customerAddress.country ||
    "GB";

  const form: Partial<FormData> = {};

  const firstName = raw.firstName || metadata.first_name || derivedFirst;
  if (firstName) form.firstName = String(firstName);

  const lastName = raw.lastName || metadata.last_name || derivedLast;
  if (lastName) form.lastName = String(lastName);

  const email = raw.email || customerDetails.email || raw.customer_email || raw.receipt_email;
  if (email) form.email = String(email).trim();

  const phone = raw.phone || metadata.phone || customerDetails.phone;
  if (phone) form.phone = String(phone);

  const address = raw.address || metadata.shipping_address || customerAddress.line1;
  if (address) form.address = String(address);

  const instagram = raw.instagram || metadata.instagram;
  if (instagram) form.instagram = String(instagram);

  const city = raw.city || metadata.shipping_city || customerAddress.city;
  if (city) form.city = String(city);

  const postcode = raw.postcode || metadata.shipping_postcode || customerAddress.postal_code;
  if (postcode) form.postcode = String(postcode);

  const notes = raw.notes || metadata.notes;
  if (notes) form.notes = String(notes);

  const contactMethod = raw.contactMethod || metadata.contact_preference;
  if (contactMethod === "email" || contactMethod === "instagram") {
    form.contactMethod = contactMethod;
  }

  if (rawCountry) {
    form.country = String(rawCountry).trim().toUpperCase();
  }

  const orderId = String(raw.id || raw.orderId || "").trim();
  const shippingOptionId = String(raw.shippingOptionId || metadata.shipping_option_id || "").trim();
  return { orderId, shippingOptionId, form };
}

export function loadAndRenderGoogleCustomerReviews(config: GoogleCustomerReviewsPayload): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const normalizedCountry = config.delivery_country.trim().toUpperCase();
  if (
    !config.merchant_id ||
    !config.order_id.trim() ||
    !config.email.trim() ||
    !/^[A-Z]{2}$/.test(normalizedCountry) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(config.estimated_delivery_date)
  ) {
    return false;
  }

  const payload: GoogleCustomerReviewsPayload = {
    merchant_id: config.merchant_id,
    order_id: config.order_id.trim(),
    email: config.email.trim(),
    delivery_country: normalizedCountry,
    estimated_delivery_date: config.estimated_delivery_date,
    opt_in_style: config.opt_in_style ?? "CENTER_DIALOG",
  };

  window.renderOptIn = () => {
    window.gapi?.load("surveyoptin", () => {
      window.gapi?.surveyoptin?.render(payload);
    });
  };

  if (window.gapi?.load) {
    window.renderOptIn();
    return true;
  }

  if (!document.getElementById(GCR_SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = GCR_SCRIPT_ID;
    script.src = GCR_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  return true;
}
