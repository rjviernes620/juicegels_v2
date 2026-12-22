import { Router, Request, Response } from "express";
import * as crypto from "crypto";
import { CONFIG } from "../config.js";
import { buildDiscordStatusEmbed, runHealthChecks } from "../services/health.js";
import { reportStatusToDiscord } from "../services/discordReporter.js";

export const discordRouter = Router();

// SPKI DER prefix for raw 32-byte Ed25519 public keys
const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

export function verifyDiscordSignature(
  rawBody: Buffer | undefined,
  signatureHex: string | undefined,
  timestamp: string | undefined,
  publicKeyHex: string
): boolean {
  if (!rawBody || !signatureHex || !timestamp || !publicKeyHex) {
    return false;
  }

  try {
    const keyDer = Buffer.concat([
      ED25519_SPKI_PREFIX,
      Buffer.from(publicKeyHex, "hex")
    ]);
    const publicKey = crypto.createPublicKey({
      key: keyDer,
      format: "der",
      type: "spki"
    });
    const message = Buffer.concat([Buffer.from(timestamp, "utf-8"), rawBody]);
    const signature = Buffer.from(signatureHex, "hex");
    return crypto.verify(null, message, publicKey, signature);
  } catch {
    return false;
  }
}

// Public JSON health check (exempt from App Check)
discordRouter.get("/api/health", async (_req: Request, res: Response): Promise<void> => {
  try {
    const report = await runHealthChecks();
    const statusCode = report.overallStatus === "outage" ? 503 : 200;
    res.status(statusCode).json(report);
  } catch (err: any) {
    console.error("Health check error:", err);
    res.status(503).json({
      overallStatus: "outage",
      timestamp: new Date().toISOString(),
      error: "Health check execution failed"
    });
  }
});

// Discord HTTP Interactions endpoint for /status (exempt from App Check)
discordRouter.post(
  "/api/discord/interactions",
  async (req: Request, res: Response): Promise<void> => {
    const publicKey = CONFIG.DISCORD_PUBLIC_KEY;
    if (!publicKey) {
      res.status(500).json({ error: "DISCORD_PUBLIC_KEY is not configured." });
      return;
    }

    const signature = req.header("X-Signature-Ed25519");
    const timestamp = req.header("X-Signature-Timestamp");
    const rawBody = (req as any).rawBody as Buffer | undefined;

    if (!verifyDiscordSignature(rawBody, signature, timestamp, publicKey)) {
      res.status(401).send("Invalid request signature");
      return;
    }

    const interaction = req.body;

    // 1 = PING (required by Discord when validating Interactions Endpoint URL)
    if (interaction?.type === 1) {
      res.json({ type: 1 });
      return;
    }

    // 2 = APPLICATION_COMMAND
    if (interaction?.type === 2 && interaction?.data?.name === "status") {
      try {
        const report = await runHealthChecks();

        // Refresh the single pinned webhook message in place (non-blocking error handling)
        void reportStatusToDiscord("command", report).catch((err) => {
          console.warn("Failed to refresh pinned status message from /status:", err);
        });

        const embed = buildDiscordStatusEmbed(report, "command");
        res.json({
          type: 4, // CHANNEL_MESSAGE_WITH_SOURCE
          data: {
            embeds: [embed]
          }
        });
        return;
      } catch (err: any) {
        console.error("/status interaction error:", err);
        res.json({
          type: 4,
          data: {
            content: "🔴 Failed to run JuiceGels health checks. Please check Cloud Function logs."
          }
        });
        return;
      }
    }

    res.status(400).json({ error: "Unsupported interaction type or command" });
  }
);
