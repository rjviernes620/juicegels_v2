import { FieldValue } from "firebase-admin/firestore";
import { CONFIG } from "../config.js";
import { db } from "./firestore.js";
import {
  buildDiscordStatusEmbed,
  HealthReport,
  runHealthChecks
} from "./health.js";

const STATUS_DOC_REF = () => db.collection("system").doc("discord_status");

interface SavedStatusState {
  messageId?: string;
  status?: string;
}

async function getSavedMessageId(): Promise<string> {
  if (CONFIG.DISCORD_STATUS_MESSAGE_ID) {
    return CONFIG.DISCORD_STATUS_MESSAGE_ID;
  }

  try {
    const doc = await STATUS_DOC_REF().get();
    if (doc.exists) {
      const data = doc.data() as SavedStatusState | undefined;
      return (data?.messageId || "").trim();
    }
  } catch (err) {
    console.warn("Failed to read saved Discord status messageId:", err);
  }
  return "";
}

async function saveStatusState(messageId: string, status: string): Promise<void> {
  try {
    await STATUS_DOC_REF().set(
      {
        messageId,
        status,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("Failed to persist Discord status state:", err);
  }
}

export async function reportStatusToDiscord(
  source: "scheduled" | "command" = "scheduled",
  existingReport?: HealthReport
): Promise<{ ok: boolean; action: "edited" | "created" | "skipped"; messageId?: string }> {
  const webhookUrl = CONFIG.DISCORD_STATUS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn("DISCORD_STATUS_WEBHOOK_URL is not configured. Skipping pinned status update.");
    return { ok: false, action: "skipped" };
  }

  const report = existingReport || (await runHealthChecks());
  const embed = buildDiscordStatusEmbed(report, source);
  const payload = JSON.stringify({ embeds: [embed] });
  const baseUrl = webhookUrl.split("?")[0];

  const savedMessageId = await getSavedMessageId();

  // Attempt to edit the single pinned webhook message first
  if (savedMessageId) {
    const patchRes = await fetch(`${baseUrl}/messages/${savedMessageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: payload
    });

    if (patchRes.ok) {
      await saveStatusState(savedMessageId, report.overallStatus);
      return { ok: true, action: "edited", messageId: savedMessageId };
    }

    if (patchRes.status !== 404) {
      const errText = await patchRes.text().catch(() => "");
      throw new Error(`Discord webhook PATCH failed (${patchRes.status}): ${errText}`);
    }
    // 404 means the pinned message was deleted — fall through and create a new one
  }

  const postRes = await fetch(`${baseUrl}?wait=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload
  });

  if (!postRes.ok) {
    const errText = await postRes.text().catch(() => "");
    throw new Error(`Discord webhook POST failed (${postRes.status}): ${errText}`);
  }

  const created = (await postRes.json()) as { id?: string };
  if (created.id) {
    await saveStatusState(created.id, report.overallStatus);
  }

  return { ok: true, action: "created", messageId: created.id };
}
