import { Client, Events, GatewayIntentBits, MessageFlags, Partials } from 'discord.js';
import { config, validateConfigForRun } from './config.js';
import { logger } from './logger.js';
import { startPresenceRotation } from './presence.js';
import {
  buildAgreementReply,
  buildHelpReply,
  buildModPanelReply,
  buildSayReply,
  buildStatesReply,
  buildStatusReply,
  buildSupportReply,
  buildUnknownCommandReply
} from './commands.js';

const missing = validateConfigForRun();
if (missing.length) {
  logger.error(`Missing required config: ${missing.join(', ')}`);
  logger.error('Copy bot/.env.example to bot/.env and fill in the values.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

let stopPresenceRotation = null;

function isStaffMember(member) {
  if (!member) return false;
  const roleIds = [config.ownerRoleId, config.modRoleId].filter(Boolean);
  if (roleIds.length > 0) {
    return roleIds.some((id) => member.roles.cache.has(id));
  }
  // Fallback when role IDs aren't configured yet (prototype mode)
  return member.permissions?.has?.('ManageGuild') || member.permissions?.has?.('Administrator') || false;
}

async function sendModStartupNotice() {
  if (!config.modLogChannelId) return;
  try {
    const channel = await client.channels.fetch(config.modLogChannelId);
    if (!channel || !channel.isTextBased()) {
      logger.warn('MOD_LOG_CHANNEL_ID is set but channel is not text-based or not found.');
      return;
    }
    await channel.send({
      content: `✅ **Jaytendo Network bot online** (prototype). Presence rotation active. Time: ${new Date().toISOString()}`
    });
  } catch (err) {
    logger.warn('Failed to send startup notice to mod log channel:', err?.message || err);
  }
}

function handlePrefixCommand(message) {
  const prefix = config.prefix || '!';
  if (!message.content.startsWith(prefix) || message.author.bot) return null;

  const raw = message.content.slice(prefix.length).trim();
  if (!raw) return null;
  const [name, ...rest] = raw.split(/\s+/);
  const argText = rest.join(' ').trim();
  return { name: name.toLowerCase(), argText };
}

async function handleCommand(name, context) {
  switch (name) {
    case 'help':
      return buildHelpReply();
    case 'status':
      return buildStatusReply();
    case 'states':
      return buildStatesReply();
    case 'agreement':
      return buildAgreementReply();
    case 'support':
      return buildSupportReply();
    case 'modpanel':
      if (!isStaffMember(context.member)) {
        return { content: 'You do not have permission to use this command.', ephemeral: true };
      }
      return buildModPanelReply();
    case 'say': {
      if (!isStaffMember(context.member)) {
        return { content: 'You do not have permission to use this command.', ephemeral: true };
      }
      const text = (context.argText || '').trim();
      if (!text) {
        return { content: `Usage: \`${config.prefix}say <message>\``, ephemeral: true };
      }
      return buildSayReply(text, context.userTag || 'staff');
    }
    default:
      return buildUnknownCommandReply();
  }
}

client.once(Events.ClientReady, async (readyClient) => {
  logger.info(`Bot logged in as ${readyClient.user.tag}`);
  logger.info(`Guilds: ${readyClient.guilds.cache.size}`);
  logger.info(`Prefix: ${config.prefix} | Status rotation: ${config.statusIntervalSeconds}s`);

  stopPresenceRotation = startPresenceRotation(readyClient, config.statusIntervalSeconds);
  await sendModStartupNotice();
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    const reply = await handleCommand(interaction.commandName, {
      member: interaction.member,
      userTag: interaction.user?.tag,
      argText: interaction.options.getString('message') || ''
    });

    const payload = { ...reply };
    if (reply?.ephemeral) payload.flags = MessageFlags.Ephemeral;
    delete payload.ephemeral;

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  } catch (err) {
    logger.error('Interaction command error:', err);
    const msg = { content: 'An error occurred while running that command.', flags: MessageFlags.Ephemeral };
    if (interaction.deferred || interaction.replied) await interaction.followUp(msg).catch(() => {});
    else await interaction.reply(msg).catch(() => {});
  }
});

client.on(Events.MessageCreate, async (message) => {
  try {
    const parsed = handlePrefixCommand(message);
    if (!parsed) return;

    const reply = await handleCommand(parsed.name, {
      member: message.member,
      userTag: message.author?.tag,
      argText: parsed.argText
    });

    // Prefix commands don't support ephemeral; send a normal reply.
    const payload = { ...reply };
    delete payload.ephemeral;
    await message.reply(payload);
  } catch (err) {
    logger.error('Prefix command error:', err);
  }
});

client.on(Events.Error, (err) => {
  logger.error('Discord client error:', err);
});

process.on('SIGINT', () => {
  logger.info('Shutting down bot (SIGINT)...');
  if (stopPresenceRotation) stopPresenceRotation();
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Shutting down bot (SIGTERM)...');
  if (stopPresenceRotation) stopPresenceRotation();
  client.destroy();
  process.exit(0);
});

client.login(config.token).catch((err) => {
  logger.error('Login failed. Check DISCORD_TOKEN in bot/.env');
  logger.error(err?.message || err);
  process.exit(1);
});
