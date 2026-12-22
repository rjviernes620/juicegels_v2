/**
 * One-time script to register the /status slash command on your Discord server.
 *
 * Usage (Node 22+):
 *   DISCORD_APP_ID=... DISCORD_BOT_TOKEN=... DISCORD_GUILD_ID=... node scripts/register-discord-command.mjs
 */
const appId = process.env.DISCORD_APP_ID?.trim();
const botToken = process.env.DISCORD_BOT_TOKEN?.trim();
const guildId = process.env.DISCORD_GUILD_ID?.trim();

if (!appId || !botToken || !guildId) {
  console.error(
    "Missing required env vars. Provide DISCORD_APP_ID, DISCORD_BOT_TOKEN, and DISCORD_GUILD_ID."
  );
  process.exit(1);
}

const url = `https://discord.com/api/v10/applications/${appId}/guilds/${guildId}/commands`;

const command = {
  name: "status",
  description: "Run live JuiceGels service health checks and refresh the pinned status board."
};

const res = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bot ${botToken}`
  },
  body: JSON.stringify(command)
});

if (!res.ok) {
  const errText = await res.text();
  console.error(`Failed to register /status command (${res.status}):`, errText);
  process.exit(1);
}

const data = await res.json();
console.log(`Registered /${data.name} (id: ${data.id}) on guild ${guildId}.`);
