(function () {
  const STORAGE_KEY = "jaytendo_mod_panel_demo_v1";
  const config = window.JAYTENDO_MOD_CONFIG || {
    owner: { username: "admin", role: "owner" },
    moderators: [],
    commandHelp: []
  };

  const els = {
    actorName: document.getElementById("actorName"),
    actorRole: document.getElementById("actorRole"),
    saveActorBtn: document.getElementById("saveActorBtn"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    commandInput: document.getElementById("commandInput"),
    runCommandBtn: document.getElementById("runCommandBtn"),
    helpBtn: document.getElementById("helpBtn"),
    output: document.getElementById("commandOutput"),
    modsTableBody: document.getElementById("modsTableBody"),
    bansList: document.getElementById("bansList"),
    reportsList: document.getElementById("reportsList"),
    modsCount: document.getElementById("modsCount"),
    bansCount: document.getElementById("bansCount"),
    reportsCount: document.getElementById("reportsCount")
  };

  if (!els.output) return; // not on mod panel page

  function nowTime() {
    return new Date().toLocaleTimeString();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      // ignore and reset
    }
    return {
      actor: { username: config.owner?.username || "admin", role: "owner" },
      moderators: Array.isArray(config.moderators) ? [...config.moderators] : [],
      bans: [],
      reports: [
        { id: "R-1001", user: "example_user", reason: "Cheater report (demo)", status: "open" },
        { id: "R-1002", user: "spammer123", reason: "Spam report (demo)", status: "open" }
      ],
      logs: [
        { ts: nowTime(), level: "ok", text: "Mod panel demo initialized." },
        { ts: nowTime(), level: "warn", text: "Demo mode: no real backend authentication or permissions." }
      ]
    };
  }

  let state = loadState();

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function writeLine(text, level) {
    state.logs.push({ ts: nowTime(), level: level || "ok", text: String(text) });
    if (state.logs.length > 200) state.logs = state.logs.slice(-200);
    saveState();
    renderLogs();
  }

  function renderLogs() {
    els.output.innerHTML = state.logs
      .map((l) => `<div class="terminal-line ${escapeHtml(l.level || "")}"><span class="ts">[${escapeHtml(l.ts)}]</span> ${escapeHtml(l.text)}</div>`)
      .join("");
    els.output.scrollTop = els.output.scrollHeight;
  }

  function renderMods() {
    if (!state.moderators.length) {
      els.modsTableBody.innerHTML = '<tr><td colspan="3" class="muted">No moderators added yet.</td></tr>';
      return;
    }
    els.modsTableBody.innerHTML = state.moderators
      .map((m) => `
        <tr>
          <td>${escapeHtml(m.username)}</td>
          <td><span class="pill">${escapeHtml(m.role || "moderator")}</span></td>
          <td>${escapeHtml(m.addedBy || "-")}</td>
        </tr>
      `)
      .join("");
  }

  function renderBans() {
    if (!state.bans.length) {
      els.bansList.innerHTML = '<li class="muted">No bans.</li>';
      return;
    }
    els.bansList.innerHTML = state.bans
      .map((b) => `<li><strong>${escapeHtml(b.username)}</strong> <span class="muted">— ${escapeHtml(b.reason || "No reason")}</span></li>`)
      .join("");
  }

  function renderReports() {
    els.reportsList.innerHTML = state.reports
      .map((r) => `<li><strong>${escapeHtml(r.id)}</strong> ${escapeHtml(r.user)} <span class="muted">(${escapeHtml(r.status)})</span><br><span class="muted">${escapeHtml(r.reason)}</span></li>`)
      .join("");
  }

  function renderStats() {
    if (els.modsCount) els.modsCount.textContent = String(state.moderators.length);
    if (els.bansCount) els.bansCount.textContent = String(state.bans.length);
    if (els.reportsCount) els.reportsCount.textContent = String(state.reports.length);
  }

  function renderActor() {
    els.actorName.value = state.actor?.username || "admin";
    els.actorRole.value = state.actor?.role || "owner";
  }

  function normalizeName(name) {
    return String(name || "").trim();
  }

  function isOwner() {
    return (state.actor?.role || "").toLowerCase() === "owner";
  }

  function canModerate() {
    const role = (state.actor?.role || "").toLowerCase();
    return role === "owner" || role === "moderator";
  }

  function findMod(username) {
    const u = username.toLowerCase();
    return state.moderators.find((m) => (m.username || "").toLowerCase() === u);
  }

  function findBan(username) {
    const u = username.toLowerCase();
    return state.bans.find((b) => (b.username || "").toLowerCase() === u);
  }

  function setActor() {
    const username = normalizeName(els.actorName.value) || "admin";
    const role = els.actorRole.value || "owner";
    state.actor = { username, role };
    saveState();
    writeLine(`Acting as ${username} (${role}).`, "warn");
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    saveState();
    renderAll();
    writeLine("Demo data reset to defaults.", "warn");
  }

  function printHelp() {
    const lines = [
      "Available commands (demo):",
      ...((config.commandHelp && config.commandHelp.length) ? config.commandHelp : [
        "help",
        "list-mods",
        "add-mod <username>",
        "remove-mod <username>",
        "ban <username> [reason]",
        "unban <username>",
        "list-bans",
        "reports",
        "clear-log"
      ]),
      "Notes: owner can add/remove mods. This is a local prototype only."
    ];
    lines.forEach((l) => writeLine(l, "warn"));
  }

  function runCommand(raw) {
    const input = String(raw || "").trim();
    if (!input) return;
    writeLine(`> ${input}`, "warn");

    const parts = input.split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const arg1 = parts[1] ? normalizeName(parts[1]) : "";
    const rest = parts.slice(2).join(" ").trim();

    switch (cmd) {
      case "help":
        printHelp();
        break;
      case "list-mods":
        if (!state.moderators.length) {
          writeLine("No moderators configured.", "warn");
        } else {
          state.moderators.forEach((m) => writeLine(`- ${m.username} (${m.role || "moderator"}) added by ${m.addedBy || "-"}`, "ok"));
        }
        break;
      case "add-mod": {
        if (!isOwner()) { writeLine("Permission denied: only owner can add mods (demo rule).", "err"); break; }
        if (!arg1) { writeLine("Usage: add-mod <username>", "err"); break; }
        if (arg1.toLowerCase() === (config.owner?.username || "admin").toLowerCase()) { writeLine("Owner is already the top-level admin.", "warn"); break; }
        if (findMod(arg1)) { writeLine(`Moderator '${arg1}' already exists.`, "warn"); break; }
        state.moderators.push({ username: arg1, role: "moderator", addedBy: state.actor.username || "admin" });
        saveState(); renderMods(); renderStats();
        writeLine(`Moderator added: ${arg1}`, "ok");
        break;
      }
      case "remove-mod": {
        if (!isOwner()) { writeLine("Permission denied: only owner can remove mods (demo rule).", "err"); break; }
        if (!arg1) { writeLine("Usage: remove-mod <username>", "err"); break; }
        const before = state.moderators.length;
        state.moderators = state.moderators.filter((m) => (m.username || "").toLowerCase() !== arg1.toLowerCase());
        if (state.moderators.length === before) { writeLine(`Moderator '${arg1}' not found.`, "warn"); break; }
        saveState(); renderMods(); renderStats();
        writeLine(`Moderator removed: ${arg1}`, "ok");
        break;
      }
      case "ban": {
        if (!canModerate()) { writeLine("Permission denied: moderator/owner role required (demo rule).", "err"); break; }
        if (!arg1) { writeLine("Usage: ban <username> [reason]", "err"); break; }
        if (findBan(arg1)) { writeLine(`User '${arg1}' is already banned (demo).`, "warn"); break; }
        state.bans.push({ username: arg1, reason: rest || "No reason provided", by: state.actor.username || "unknown", at: new Date().toISOString() });
        saveState(); renderBans(); renderStats();
        writeLine(`Banned ${arg1}${rest ? ` (reason: ${rest})` : ""}.`, "ok");
        break;
      }
      case "unban": {
        if (!canModerate()) { writeLine("Permission denied: moderator/owner role required (demo rule).", "err"); break; }
        if (!arg1) { writeLine("Usage: unban <username>", "err"); break; }
        const before = state.bans.length;
        state.bans = state.bans.filter((b) => (b.username || "").toLowerCase() !== arg1.toLowerCase());
        if (state.bans.length === before) { writeLine(`User '${arg1}' is not banned (demo).`, "warn"); break; }
        saveState(); renderBans(); renderStats();
        writeLine(`Unbanned ${arg1}.`, "ok");
        break;
      }
      case "list-bans":
        if (!state.bans.length) { writeLine("No banned users (demo).", "warn"); break; }
        state.bans.forEach((b) => writeLine(`- ${b.username}: ${b.reason || "No reason"} (by ${b.by || "unknown"})`, "ok"));
        break;
      case "reports":
        if (!state.reports.length) { writeLine("No reports in queue (demo).", "warn"); break; }
        state.reports.forEach((r) => writeLine(`- ${r.id} | ${r.user} | ${r.status} | ${r.reason}`, "ok"));
        break;
      case "clear-log":
        state.logs = [];
        saveState();
        renderLogs();
        writeLine("Log cleared.", "warn");
        break;
      default:
        writeLine(`Unknown command: ${cmd}. Type 'help' for commands.`, "err");
    }
  }

  function renderAll() {
    renderActor();
    renderMods();
    renderBans();
    renderReports();
    renderStats();
    renderLogs();
  }

  els.saveActorBtn.addEventListener("click", setActor);
  els.resetDemoBtn.addEventListener("click", resetDemo);
  els.runCommandBtn.addEventListener("click", () => {
    runCommand(els.commandInput.value);
    els.commandInput.value = "";
    els.commandInput.focus();
  });
  els.helpBtn.addEventListener("click", printHelp);
  els.commandInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      els.runCommandBtn.click();
    }
  });

  document.querySelectorAll("[data-command], [data-command-template]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cmd = btn.getAttribute("data-command");
      const template = btn.getAttribute("data-command-template");
      if (cmd) {
        runCommand(cmd);
        els.commandInput.value = "";
      } else if (template) {
        els.commandInput.value = template;
      }
      els.commandInput.focus();
    });
  });

  saveState();
  renderAll();
  if (!state.logs.length) {
    writeLine("Mod panel demo initialized.", "ok");
  }
})();
