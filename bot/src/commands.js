import { EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { config } from './config.js';
import { getPresenceStatesSummary, presenceStates } from './presence.js';

export const slashCommands = [
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show Jaytendo Network bot commands'),
  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Show Jaytendo Network status (prototype)'),
  new SlashCommandBuilder()
    .setName('states')
    .setDescription('Show the bot rotating status states (which game/service and more)'),
  new SlashCommandBuilder()
    .setName('agreement')
    .setDescription('Get the Jaytendo Account Agreement v1 link/info'),
  new SlashCommandBuilder()
    .setName('support')
    .setDescription('Get support links and how to ask for help'),
  new SlashCommandBuilder()
    .setName('modpanel')
    .setDescription('Get the mod panel link (mods/owner)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName('say')
    .setDescription('Send a message as the bot (mods/owner)')
    .addStringOption((opt) =>
      opt
        .setName('message')
        .setDescription('Message to send')
        .setRequired(true)
        .setMaxLength(500)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
];

export function getSlashCommandJson() {
  return slashCommands.map((cmd) => cmd.toJSON());
}

function makeBaseEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(0x2fb3ff)
    .setTimestamp(new Date())
    .setFooter({ text: 'Jaytendo Network Bot (Prototype)' });
}

function linksBlock() {
  return [
    `**Website:** ${config.links.website}`,
    `**Status:** ${config.links.status}`,
    `**Agreement:** ${config.links.agreement}`,
    `**Support:** ${config.links.support}`
  ].join('\n');
}

export function buildHelpReply() {
  const embed = makeBaseEmbed(
    'Jaytendo Network Bot Help',
    'Prototype bot for Jaytendo Network (Wii U). Some features are manual until the backend is connected.'
  ).addFields(
    {
      name: 'Slash Commands',
      value: [
        '`/help` - Show this help',
        '`/status` - Network status summary',
        '`/states` - Show rotating bot states (which game/service and more)',
        '`/agreement` - Agreement v1 link/info',
        '`/support` - Support links/info',
        '`/modpanel` - Mod panel link (mods/owner)',
        '`/say` - Send a bot message (mods/owner)'
      ].join('\n')
    },
    {
      name: 'Prefix Commands',
      value: '`!help`, `!status`, `!states`, `!agreement`, `!support`, `!modpanel`, `!say <message>`'
    },
    { name: 'Links', value: linksBlock() }
  );
  return { embeds: [embed] };
}

export function buildStatusReply() {
  const embed = makeBaseEmbed('Jaytendo Network Status (Prototype)', config.networkStatusSummary)
    .addFields(
      { name: 'Website', value: `Online (${config.links.website})`, inline: true },
      { name: 'Backend API', value: 'Planned / Not connected', inline: true },
      { name: 'Wii U Services', value: 'Planned (Jaytendo only)', inline: true },
      { name: 'More Info', value: `${config.links.status}` }
    );
  return { embeds: [embed] };
}

export function buildStatesReply() {
  const embed = makeBaseEmbed(
    'Jaytendo Bot Rotating States',
    `These are the bot presence states that rotate every ${config.statusIntervalSeconds}s (which game/service and more).`
  ).addFields(
    { name: 'Current Rotation', value: getPresenceStatesSummary() || 'No states configured.' },
    { name: 'Customize', value: 'Edit `bot/src/presence.js` to change states, games/services, activity type, and status.' }
  );
  return { embeds: [embed] };
}

export function buildAgreementReply() {
  const embed = makeBaseEmbed(
    'Jaytendo Network Account Agreement (v1)',
    'The v1 account agreement has been approved and published on the Jaytendo website. Backend acceptance tracking/enforcement will be added later.'
  ).addFields(
    { name: 'Agreement Page', value: config.links.agreement },
    { name: 'Note', value: 'New users will be required to accept the agreement before using supported network services once backend enforcement is implemented.' }
  );
  return { embeds: [embed] };
}

export function buildSupportReply() {
  const embed = makeBaseEmbed(
    'Jaytendo Network Support',
    'Need help? Use the support page and include as much detail as possible (username, issue, error code, what happened).'
  ).addFields(
    { name: 'Support Page', value: config.links.support },
    { name: 'Website', value: config.links.website },
    { name: 'Safety', value: 'Never share your password. Staff will not ask for it.' }
  );
  return { embeds: [embed] };
}

export function buildModPanelReply() {
  const embed = makeBaseEmbed(
    'Jaytendo Mod Panel (Prototype)',
    'Mod panel link for staff. Current panel is a website demo prototype until backend auth/roles are implemented.'
  ).addFields(
    { name: 'Mod Panel', value: config.links.modPanel },
    { name: 'Reminder', value: 'Do not treat the current web panel as production-secure moderation yet.' }
  );
  return { embeds: [embed] };
}

export function buildSayReply(message, authorTag) {
  const embed = makeBaseEmbed('Jaytendo Network Message', message)
    .setFooter({ text: `Sent by ${authorTag} • Jaytendo Network Bot` });
  return { embeds: [embed] };
}

export function buildUnknownCommandReply() {
  return { content: `Unknown command. Try \`${config.prefix}help\` or \`/help\`.`, ephemeral: true };
}
