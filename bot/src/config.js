import 'dotenv/config';

function readBool(value, fallback = false) {
  if (value == null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function readInt(value, fallback) {
  const n = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(n) ? n : fallback;
}

export const config = {
  token: process.env.DISCORD_TOKEN || '',
  clientId: process.env.DISCORD_CLIENT_ID || '',
  guildId: process.env.DISCORD_GUILD_ID || '',
  prefix: process.env.BOT_PREFIX || '!',
  statusIntervalSeconds: Math.max(10, readInt(process.env.BOT_STATUS_INTERVAL_SECONDS, 30)),
  modLogChannelId: process.env.MOD_LOG_CHANNEL_ID || '',
  supportChannelId: process.env.SUPPORT_CHANNEL_ID || '',
  ownerRoleId: process.env.OWNER_ROLE_ID || '',
  modRoleId: process.env.MOD_ROLE_ID || '',
  links: {
    website: process.env.WEBSITE_URL || 'https://jaytendonetwork2.netlify.app',
    status: process.env.STATUS_URL || 'https://jaytendonetwork2.netlify.app/status.html',
    agreement: process.env.AGREEMENT_URL || 'https://jaytendonetwork2.netlify.app/agreement.html',
    support: process.env.SUPPORT_URL || 'https://jaytendonetwork2.netlify.app/support.html',
    modPanel: process.env.MOD_PANEL_URL || 'https://jaytendonetwork2.netlify.app/mod-panel.html'
  },
  networkStatusSummary:
    process.env.NETWORK_STATUS_SUMMARY ||
    'Jaytendo Network is in development. Website is online; backend/Wii U services are still being built.',
  debug: readBool(process.env.DEBUG, false)
};

export function validateConfigForRun() {
  const missing = [];
  if (!config.token) missing.push('DISCORD_TOKEN');
  return missing;
}

export function validateConfigForRegister() {
  const missing = [];
  if (!config.token) missing.push('DISCORD_TOKEN');
  if (!config.clientId) missing.push('DISCORD_CLIENT_ID');
  if (!config.guildId) missing.push('DISCORD_GUILD_ID');
  return missing;
}

