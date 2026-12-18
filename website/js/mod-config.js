// Local demo configuration for the Mod Panel prototype.
// This is NOT secure enforcement. Real role/permission checks must be added in the backend.
window.JAYTENDO_MOD_CONFIG = {
  projectName: "Jaytendo Network",
  panelMode: "local-demo",
  owner: {
    username: "admin",
    role: "owner",
    note: "Project owner (default demo account label)"
  },
  // Add moderator usernames here (local demo only). You can also add/remove in the panel UI.
  moderators: [
    // Example:
    // { username: "mod1", role: "moderator", addedBy: "admin" }
  ],
  commandHelp: [
    "help",
    "list-mods",
    "add-mod <username>",
    "remove-mod <username>",
    "ban <username> [reason]",
    "unban <username>",
    "list-bans",
    "reports",
    "clear-log"
  ]
};
