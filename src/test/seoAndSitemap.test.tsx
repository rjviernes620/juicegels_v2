/** @vitest-environment jsdom */
import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { useSEO } from "../app/utils/useSEO";
import { buildSitemapXml } from "../../functions/src/routes/sitemap";

function SEOHarness(props: Parameters<typeof useSEO>[0]) {
  useSEO(props);
  return null;
}

describe("SEO & Google Search Console Indexing Fixes", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.title = "";
  });

  it("sets self-referencing canonicals for static pages including privacy-policy and terms-of-service", () => {
    const { rerender } = render(<SEOHarness page="custom-orders" />);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://juicegels.com/custom-orders"
    );
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain(
      "index, follow"
    );

    rerender(<SEOHarness page="privacy-policy" />);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://juicegels.com/privacy-policy"
    );

    rerender(<SEOHarness page="terms-of-service" />);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://juicegels.com/terms-of-service"
    );
  });

  it("marks transactional basket and confirmation routes as noindex, nofollow", () => {
    const { rerender } = render(<SEOHarness page="basket" />);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe(
      "noindex, nofollow"
    );

    rerender(<SEOHarness page="confirmation" />);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe(
      "noindex, nofollow"
    );
  });

  it("preserves product canonical while Sanity product details are still loading and emits accurate GBP JSON-LD price", () => {
    const { rerender } = render(
      <SEOHarness page="product" productPath="/product/JUICEGELS-1202" />
    );
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://juicegels.com/product/JUICEGELS-1202"
    );

    rerender(
      <SEOHarness
        page="product"
        productName="Bow Crush Set"
        productDescription="Handmade coquette press-on gel nails."
        productImage="https://cdn.sanity.io/images/5co5ooqr/production/test.jpg"
        productPrice={18.5}
        productPath="/product/JUICEGELS-1127"
      />
    );

    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://juicegels.com/product/JUICEGELS-1127"
    );
    const jsonLd = JSON.parse(
      document.querySelector('script[data-seo="product"]')?.textContent || "{}"
    );
    expect(jsonLd.offers.price).toBe("18.50");
    expect(jsonLd.offers.priceCurrency).toBe("GBP");
  });

  it("builds dynamic sitemap.xml with one canonical base URL per nail design", () => {
    const xml = buildSitemapXml([
      { productId: 1202, title: "Starlit Tips Set" },
      { productId: 286, title: "Nail Sizing Guide" },
      { productId: 1202, title: "Duplicate Entry Ignored" },
    ]);

    expect(xml).toContain("<loc>https://juicegels.com/</loc>");
    expect(xml).toContain("<loc>https://juicegels.com/shop</loc>");
    expect(xml).toContain("<loc>https://juicegels.com/custom-orders</loc>");
    expect(xml).toContain("<loc>https://juicegels.com/privacy-policy</loc>");
    expect(xml).toContain("<loc>https://juicegels.com/terms-of-service</loc>");
    expect(xml).toContain("<loc>https://juicegels.com/product/JUICEGELS-0286</loc>");
    expect(xml).toContain("<loc>https://juicegels.com/product/JUICEGELS-1202</loc>");
    expect(xml.match(/JUICEGELS-1202/g)?.length).toBe(1);
  });
});
