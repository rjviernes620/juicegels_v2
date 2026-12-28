import { describe, it, expect, afterEach, vi } from "vitest";
import {
  HANDCRAFTING_BUSINESS_DAYS,
  calculateEstimatedDeliveryDate,
  extractStripeOrderDetails,
  getGoogleMerchantId,
  getTransitBusinessDays,
} from "../app/utils/googleReviews";

describe("Google Customer Reviews Helpers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads the Merchant Center ID strictly from VITE_GOOGLE_MERCHANT_ID", () => {
    vi.stubEnv("VITE_GOOGLE_MERCHANT_ID", "");
    expect(getGoogleMerchantId()).toBeNull();

    vi.stubEnv("VITE_GOOGLE_MERCHANT_ID", "5874371425");
    expect(getGoogleMerchantId()).toBe(5874371425);
  });

  it("adds Royal Mail transit days separately on top of 5 working days handcrafting", () => {
    expect(HANDCRAFTING_BUSINESS_DAYS).toBe(5);
    expect(getTransitBusinessDays("GB", "tracked24")).toBe(1);
    expect(getTransitBusinessDays("GB", "tracked48")).toBe(2);
    expect(getTransitBusinessDays("GB")).toBe(2);
    expect(getTransitBusinessDays("FR")).toBe(5);
    expect(getTransitBusinessDays("US")).toBe(7);

    // Monday 2026-12-28
    const base = new Date("2026-12-28T12:00:00Z");

    // UK Tracked 24: 5 + 1 = 6 business days -> Tue 2027-01-05
    expect(calculateEstimatedDeliveryDate("GB", base, "tracked24")).toBe("2027-01-05");

    // UK Tracked 48 / default: 5 + 2 = 7 business days -> Wed 2027-01-06
    expect(calculateEstimatedDeliveryDate("GB", base, "tracked48")).toBe("2027-01-06");
    expect(calculateEstimatedDeliveryDate("", base)).toBe("2027-01-06");

    // Europe: 5 + 5 = 10 business days -> Mon 2027-01-11
    expect(calculateEstimatedDeliveryDate("FR", base, "international")).toBe("2027-01-11");

    // Rest of World: 5 + 7 = 12 business days -> Wed 2027-01-13
    expect(calculateEstimatedDeliveryDate("US", base, "international")).toBe("2027-01-13");
  });

  it("extracts details including shippingOptionId from a raw Stripe Checkout Session", () => {
    const result = extractStripeOrderDetails({
      id: "cs_test_12345",
      customer_details: {
        email: " buyer@example.com ",
        name: "Jane Doe",
        address: {
          line1: "10 High Street",
          city: "London",
          postal_code: "SW1A 1AA",
          country: "gb",
        },
      },
      metadata: {
        first_name: "Jane",
        last_name: "Doe",
        instagram: "@janedoe",
        contact_preference: "email",
        shipping_country: "GB",
        shipping_option_id: "tracked24",
      },
    });

    expect(result.orderId).toBe("cs_test_12345");
    expect(result.shippingOptionId).toBe("tracked24");
    expect(result.form.email).toBe("buyer@example.com");
    expect(result.form.firstName).toBe("Jane");
    expect(result.form.lastName).toBe("Doe");
    expect(result.form.address).toBe("10 High Street");
    expect(result.form.city).toBe("London");
    expect(result.form.postcode).toBe("SW1A 1AA");
    expect(result.form.country).toBe("GB");
    expect(result.form.contactMethod).toBe("email");
  });

  it("extracts details from a raw Stripe PaymentIntent object", () => {
    const result = extractStripeOrderDetails({
      id: "pi_test_98765",
      receipt_email: "express@example.com",
      metadata: {
        first_name: "Sam",
        shipping_country: "fr",
        shipping_option_id: "international",
      },
    });

    expect(result.orderId).toBe("pi_test_98765");
    expect(result.shippingOptionId).toBe("international");
    expect(result.form.email).toBe("express@example.com");
    expect(result.form.firstName).toBe("Sam");
    expect(result.form.country).toBe("FR");
  });

  it("still handles legacy flat order payloads", () => {
    const result = extractStripeOrderDetails({
      orderId: "ORD-1",
      firstName: "Alex",
      email: "alex@example.com",
      country: "us",
      shippingOptionId: "tracked48",
    });

    expect(result.orderId).toBe("ORD-1");
    expect(result.shippingOptionId).toBe("tracked48");
    expect(result.form.firstName).toBe("Alex");
    expect(result.form.email).toBe("alex@example.com");
    expect(result.form.country).toBe("US");
  });
});
