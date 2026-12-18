import { ActivityType } from 'discord.js';
import { logger } from './logger.js';

// Rotating presence states ("which game and more").
// Edit these to change what the bot shows in Discord.
export const presenceStates = [
  {
    label: 'Wii U / Miiverse',
    status: 'online',
    activity: { type: ActivityType.Playing, name: 'Wii U | Miiverse setup (dev)' }
  },
  {
    label: 'Friends Service',
    status: 'online',
    activity: { type: ActivityType.Watching, name: 'Jaytendo Friends service development' }
  },
  {
    label: 'Mario Kart 8',
    status: 'online',
    activity: { type: ActivityType.Playing, name: 'Mario Kart 8 on Jaytendo (testing)' }
  },
  {
    label: 'Splatoon',
    status: 'online',
    activity: { type: ActivityType.Playing, name: 'Splatoon on Jaytendo (testing)' }
  },
  {
    label: 'Super Mario 3D World',
    status: 'idle',
    activity: { type: ActivityType.Playing, name: 'Super Mario 3D World (network tests)' }
  },
  {
    label: 'Network Status',
    status: 'online',
    activity: { type: ActivityType.Watching, name: 'Jaytendo Network status | /status' }
  },
  {
    label: 'Support',
    status: 'online',
    activity: { type: ActivityType.Listening, name: 'support requests | /support' }
  },
  {
    label: 'Agreement v1',
    status: 'online',
    activity: { type: ActivityType.Watching, name: 'Agreement v1 compliance' }
  },
  {
    label: 'Moderation',
    status: 'dnd',
    activity: { type: ActivityType.Watching, name: 'moderation alerts (prototype)' }
  }
];

function toActivityTypeName(type) {
  const entries = Object.entries(ActivityType).filter(([, value]) => typeof value === 'number');
  const found = entries.find(([, value]) => value === type);
  return found ? found[0] : String(type);
}

export function getPresenceStatesSummary() {
  return presenceStates.map((state, index) => {
    const type = toActivityTypeName(state.activity?.type ?? ActivityType.Playing);
    const name = state.activity?.name || 'Jaytendo Network';
    const status = state.status || 'online';
    const label = state.label || `State ${index + 1}`;
    return `**${index + 1}. ${label}**\nStatus: \`${status}\` | ${type}: ${name}`;
  }).join('\n\n');
}

export function applyPresence(client, state) {
  if (!client?.user || !state) return;
  client.user.setPresence({
    status: state.status || 'online',
    activities: [
      {
        name: state.activity?.name || 'Jaytendo Network',
        type: state.activity?.type ?? ActivityType.Playing
      }
    ]
  });
  logger.info(
    `Presence updated: [${state.status}] ${toActivityTypeName(state.activity?.type ?? ActivityType.Playing)} ${state.activity?.name}`
  );
}

export function startPresenceRotation(client, intervalSeconds = 30) {
  let index = 0;

  const tick = () => {
    const state = presenceStates[index % presenceStates.length];
    applyPresence(client, state);
    index += 1;
  };

  tick();
  const timer = setInterval(tick, Math.max(10, intervalSeconds) * 1000);
  return () => clearInterval(timer);
}
