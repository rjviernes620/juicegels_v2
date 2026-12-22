import { CONFIG } from "../config.js";
import { db } from "./firestore.js";
import { getSanityClient } from "./sanity.js";

export type ServiceState = "operational" | "degraded" | "outage";

export interface CheckResult {
  key: string;
  name: string;
  target: string;
  status: ServiceState;
  latencyMs: number;
  detail: string;
  critical: boolean;
  httpStatus?: number;
  diagnostics?: string;
}

export interface HealthReport {
  overallStatus: ServiceState;
  timestamp: string;
  maintenanceMode: boolean;
  stripeMode: "live" | "test";
  checks: CheckResult[];
}

const DEFAULT_TIMEOUT_MS = 2500;
const MAX_DIAGNOSTIC_LEN = 220;
const DISCORD_FIELD_MAX_LEN = 1024;

function sanitizeText(input: string, maxLen = MAX_DIAGNOSTIC_LEN): string {
  const cleaned = input
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [REDACTED]")
    .replace(/(sk_(?:live|test)_[A-Za-z0-9]+)/gi, "[REDACTED_KEY]")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1)}…`;
}

function formatErrorCause(err: any): string {
  if (!err) return "Unknown error";
  if (err?.name === "AbortError" || err?.message === "timeout") {
    return `Request timed out after ${DEFAULT_TIMEOUT_MS}ms`;
  }
  const code = err?.cause?.code || err?.code;
  const message = err?.cause?.message || err?.message || String(err);
  const combined = code && !String(message).includes(String(code))
    ? `${code}: ${message}`
    : String(message);
  return sanitizeText(combined);
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "JuiceGels-StatusBot/1.0"
      }
    });
  } finally {
    clearTimeout(timer);
  }
}

async function readBodySnippet(res: Response): Promise<string> {
  try {
    const raw = await res.text();
    const stripped = raw.replace(/<[^>]*>/g, " ");
    return sanitizeText(stripped, 140);
  } catch {
    return "";
  }
}

async function checkHttpEndpoint(
  key: string,
  name: string,
  url: string,
  critical: boolean,
  validateBody?: (text: string) => { ok: boolean; detail: string; diagnostics?: string }
): Promise<CheckResult> {
  const start = Date.now();
  try {
    const res = await fetchWithTimeout(url);
    const latencyMs = Date.now() - start;

    if (!res.ok) {
      const snippet = await readBodySnippet(res);
      const statusText = res.statusText ? ` ${res.statusText}` : "";
      return {
        key,
        name,
        target: url,
        status: critical ? "outage" : "degraded",
        latencyMs,
        httpStatus: res.status,
        detail: `HTTP ${res.status}`,
        diagnostics: snippet
          ? `HTTP ${res.status}${statusText} — ${snippet}`
          : `HTTP ${res.status}${statusText}`,
        critical
      };
    }

    if (validateBody) {
      const text = await res.text();
      const validation = validateBody(text);
      return {
        key,
        name,
        target: url,
        status: validation.ok ? "operational" : "degraded",
        latencyMs,
        httpStatus: res.status,
        detail: validation.detail,
        diagnostics: validation.ok ? undefined : validation.diagnostics || validation.detail,
        critical
      };
    }

    return {
      key,
      name,
      target: url,
      status: "operational",
      latencyMs,
      httpStatus: res.status,
      detail: `HTTP ${res.status}`,
      critical
    };
  } catch (err: any) {
    const latencyMs = Date.now() - start;
    const isTimeout = err?.name === "AbortError";
    const code = err?.cause?.code || err?.code;
    const detail = isTimeout
      ? `Timeout (>${DEFAULT_TIMEOUT_MS}ms)`
      : code
        ? `Error (${code})`
        : "Unreachable";

    return {
      key,
      name,
      target: url,
      status: critical ? "outage" : "degraded",
      latencyMs,
      detail,
      diagnostics: formatErrorCause(err),
      critical
    };
  }
}

async function checkFirestoreAndMaintenance(): Promise<{
  check: CheckResult;
  maintenanceMode: boolean;
}> {
  const target = "firestore://(default)/system/config";
  const start = Date.now();
  const envFlag = (process.env.MAINTENANCE_MODE || "").trim().toLowerCase();
  const envMaintenance = Boolean(
    envFlag && !["false", "0", "no", "off"].includes(envFlag)
  );

  try {
    const doc = await Promise.race([
      db.collection("system").doc("config").get(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), DEFAULT_TIMEOUT_MS)
      )
    ]);
    const latencyMs = Date.now() - start;
    const docMaintenance = doc.exists ? Boolean(doc.data()?.maintenanceMode) : false;
    const maintenanceMode = envMaintenance || docMaintenance;

    const maintenanceReason = envMaintenance && docMaintenance
      ? "MAINTENANCE_MODE env var and Firestore flag are both enabled"
      : envMaintenance
        ? "MAINTENANCE_MODE environment variable is enabled"
        : "Firestore system/config.maintenanceMode is true";

    return {
      maintenanceMode,
      check: {
        key: "firestore",
        name: "Firestore (eur3)",
        target,
        status: maintenanceMode ? "degraded" : "operational",
        latencyMs,
        detail: maintenanceMode ? "Connected (Maintenance ON)" : "Connected",
        diagnostics: maintenanceMode ? `Maintenance mode active: ${maintenanceReason}` : undefined,
        critical: true
      }
    };
  } catch (err: any) {
    const latencyMs = Date.now() - start;
    const isTimeout = err?.message === "timeout";
    const detail = isTimeout ? `Timeout (>${DEFAULT_TIMEOUT_MS}ms)` : "Read failed";
    return {
      maintenanceMode: envMaintenance,
      check: {
        key: "firestore",
        name: "Firestore (eur3)",
        target,
        status: "outage",
        latencyMs,
        detail,
        diagnostics: formatErrorCause(err),
        critical: true
      }
    };
  }
}

async function checkSanityCms(): Promise<CheckResult> {
  const target = `sanity://${CONFIG.SANITY_PROJECT_ID}/${CONFIG.SANITY_DATASET}`;
  const start = Date.now();
  try {
    const client = getSanityClient();
    const count = await Promise.race([
      client.fetch<number>('count(*[_type == "product" && !(_id in path("drafts.**"))])'),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), DEFAULT_TIMEOUT_MS)
      )
    ]);
    const latencyMs = Date.now() - start;
    const valid = typeof count === "number" && count >= 0;
    return {
      key: "sanity_cms",
      name: "Sanity CMS",
      target,
      status: valid ? "operational" : "degraded",
      latencyMs,
      detail: valid ? `${count} products` : "Unexpected response",
      diagnostics: valid
        ? undefined
        : `Expected numeric product count, received ${typeof count}`,
      critical: false
    };
  } catch (err: any) {
    const latencyMs = Date.now() - start;
    const isTimeout = err?.message === "timeout";
    const httpStatus = typeof err?.statusCode === "number" ? err.statusCode : undefined;
    const detail = isTimeout
      ? `Timeout (>${DEFAULT_TIMEOUT_MS}ms)`
      : httpStatus
        ? `HTTP ${httpStatus}`
        : "Query failed";

    return {
      key: "sanity_cms",
      name: "Sanity CMS",
      target,
      status: "degraded",
      latencyMs,
      httpStatus,
      detail,
      diagnostics: formatErrorCause(err),
      critical: false
    };
  }
}

export async function runHealthChecks(): Promise<HealthReport> {
  const storefrontUrl = CONFIG.STOREFRONT_URL;
  const studioUrl = CONFIG.STUDIO_URL;

  const [
    storefront,
    studio,
    firestoreResult,
    sanityCms,
    googleMerchantFeed,
    metaCatalogFeed
  ] = await Promise.all([
    checkHttpEndpoint("storefront", "Storefront", storefrontUrl, true),
    checkHttpEndpoint("studio", "Sanity Studio", studioUrl, false),
    checkFirestoreAndMaintenance(),
    checkSanityCms(),
    checkHttpEndpoint(
      "google_merchant",
      "Google Merchant Feed",
      `${storefrontUrl}/google-merchant-feed.xml`,
      false,
      (body) => {
        const trimmed = body.trim();
        if (!trimmed) {
          return {
            ok: false,
            detail: "Empty body",
            diagnostics: "Endpoint returned HTTP 200 with an empty response body"
          };
        }
        if (!trimmed.includes("<")) {
          return {
            ok: false,
            detail: "Invalid XML",
            diagnostics: `Expected XML markup, received: ${sanitizeText(trimmed, 120)}`
          };
        }
        return { ok: true, detail: "XML OK" };
      }
    ),
    checkHttpEndpoint(
      "meta_catalog",
      "Meta Catalog Feed",
      `${storefrontUrl}/api/meta-catalog`,
      false,
      (body) => {
        const trimmed = body.trim();
        const lines = trimmed ? trimmed.split("\n").length : 0;
        if (lines <= 1) {
          return {
            ok: false,
            detail: "Empty catalog",
            diagnostics: trimmed
              ? `CSV contains only header/single line (${sanitizeText(trimmed, 100)})`
              : "Endpoint returned HTTP 200 with an empty CSV body"
          };
        }
        return { ok: true, detail: `CSV OK (${lines - 1} rows)` };
      }
    )
  ]);

  const checks: CheckResult[] = [
    storefront,
    studio,
    firestoreResult.check,
    sanityCms,
    googleMerchantFeed,
    metaCatalogFeed
  ];

  let overallStatus: ServiceState = "operational";
  if (checks.some((c) => c.status === "outage")) {
    overallStatus = "outage";
  } else if (checks.some((c) => c.status === "degraded") || firestoreResult.maintenanceMode) {
    overallStatus = "degraded";
  }

  return {
    overallStatus,
    timestamp: new Date().toISOString(),
    maintenanceMode: firestoreResult.maintenanceMode,
    stripeMode: firestoreResult.maintenanceMode ? "test" : "live",
    checks
  };
}

const STATUS_META: Record<
  ServiceState,
  { label: string; emoji: string; color: number }
> = {
  operational: {
    label: "All Systems Operational",
    emoji: "🟢",
    color: 0x22c55e
  },
  degraded: {
    label: "Degraded / Maintenance",
    emoji: "🟡",
    color: 0xf59e0b
  },
  outage: {
    label: "Service Outage Detected",
    emoji: "🔴",
    color: 0xef4444
  }
};

function buildIssueDetailsValue(checks: CheckResult[]): string {
  const affected = checks.filter((c) => c.status !== "operational");
  if (!affected.length) return "";

  const lines = affected.map((c) => {
    const emoji = STATUS_META[c.status].emoji;
    const reason = c.diagnostics || c.detail;
    const statusLabel = c.httpStatus ? `HTTP ${c.httpStatus} • ` : "";
    return `${emoji} **${c.name}** (\`${c.target}\`)\n↳ ${statusLabel}${reason} (\`${c.latencyMs}ms\`)`;
  });

  const full = lines.join("\n\n");
  if (full.length <= DISCORD_FIELD_MAX_LEN) return full;
  return `${full.slice(0, DISCORD_FIELD_MAX_LEN - 1)}…`;
}

export function buildDiscordStatusEmbed(
  report: HealthReport,
  source: "scheduled" | "command" | "api" = "scheduled"
) {
  const meta = STATUS_META[report.overallStatus];
  const sourceLabel =
    source === "command"
      ? "Refreshed via /status"
      : source === "scheduled"
        ? "Daily scheduled check"
        : "On-demand check";

  const fields: Array<{ name: string; value: string; inline: boolean }> = report.checks.map(
    (c) => ({
      name: `${STATUS_META[c.status].emoji} ${c.name}`,
      value: `${c.detail}\n\`${c.latencyMs}ms\``,
      inline: true
    })
  );

  if (report.overallStatus !== "operational") {
    const issueDetails = buildIssueDetailsValue(report.checks);
    if (issueDetails) {
      fields.push({
        name: "⚠️ Issue Details",
        value: issueDetails,
        inline: false
      });
    }
  }

  return {
    title: `${meta.emoji} JuiceGels Status — ${meta.label}`,
    url: CONFIG.STOREFRONT_URL,
    color: meta.color,
    description: [
      `**Maintenance Mode:** ${report.maintenanceMode ? "ON" : "OFF"}`,
      `**Stripe Mode:** \`${report.stripeMode.toUpperCase()}\``
    ].join("  •  "),
    fields,
    footer: {
      text: `${sourceLabel} • juicegels.com`
    },
    timestamp: report.timestamp
  };
}
