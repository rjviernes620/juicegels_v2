import { Router, Request, Response } from "express";
import { fetchCatalogProducts } from "../services/sanity.js";

export const sitemapRouter = Router();

const FRONTEND_BASE_URL = "https://juicegels.com";

const STATIC_ROUTES: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/shop", changefreq: "weekly", priority: "0.9" },
  { path: "/custom-orders", changefreq: "monthly", priority: "0.8" },
  { path: "/videos", changefreq: "weekly", priority: "0.7" },
  { path: "/about", changefreq: "monthly", priority: "0.7" },
  { path: "/faq", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/search", changefreq: "weekly", priority: "0.5" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms-of-service", changefreq: "yearly", priority: "0.3" },
];

function xmlEscape(str: string): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(products: any[]): string {
  const urlEntries: string[] = [];

  for (const route of STATIC_ROUTES) {
    const loc = `${FRONTEND_BASE_URL}${route.path}`;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`);
  }

  const seenIds = new Set<string>();
  const productNumbers: number[] = [];

  for (const p of products || []) {
    const productId = parseInt(p?.productId ?? p?.baseId, 10);
    if (isNaN(productId) || productId <= 0) continue;
    const idStr = `JUICEGELS-${productId.toString().padStart(4, "0")}`;
    if (seenIds.has(idStr)) continue;
    seenIds.add(idStr);
    productNumbers.push(productId);
  }

  productNumbers.sort((a, b) => a - b);

  for (const num of productNumbers) {
    const idStr = `JUICEGELS-${num.toString().padStart(4, "0")}`;
    const loc = `${FRONTEND_BASE_URL}/product/${idStr}`;
    urlEntries.push(`  <url>
    <loc>${xmlEscape(loc)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join("\n")}
</urlset>`;
}

async function handleSitemap(_req: Request, res: Response): Promise<void> {
  try {
    const products = await fetchCatalogProducts();
    const xml = buildSitemapXml(products);
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
    res.send(xml);
  } catch (err) {
    console.error("Sitemap generation error:", err);
    const fallbackXml = buildSitemapXml([]);
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
    res.send(fallbackXml);
  }
}

sitemapRouter.get("/sitemap.xml", handleSitemap);
sitemapRouter.get("/api/sitemap.xml", handleSitemap);
