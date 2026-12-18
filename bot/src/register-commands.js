import { REST, Routes } from 'discord.js';
import { config, validateConfigForRegister } from './config.js';
import { logger } from './logger.js';
import { getSlashCommandJson } from './commands.js';

const missing = validateConfigForRegister();
if (missing.length) {
  logger.error(`Missing required config for command registration: ${missing.join(', ')}`);
  logger.error('Fill in DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in bot/.env');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(config.token);

async function main() {
  const commands = getSlashCommandJson();
  logger.info(`Registering ${commands.length} guild slash commands...`);
  logger.info(`Client ID: ${config.clientId}`);
  logger.info(`Guild ID: ${config.guildId}`);

  const data = await rest.put(
    Routes.applicationGuildCommands(config.clientId, config.guildId),
    { body: commands }
  );

  logger.info(`Registered ${Array.isArray(data) ? data.length : 0} commands successfully.`);
  logger.info('If Discord does not show them immediately, wait a moment and restart the Discord client.');
}

main().catch((err) => {
  logger.error('Failed to register slash commands:', err?.message || err);
  process.exit(1);
});
