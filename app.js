/**
 * AI Nexus Studio — Standalone HTML / CSS (Tailwind) / JavaScript / JSON Edition
 *
 * How this file works (beginner guide):
 * 1. State lives in one plain JavaScript object (`state`).
 * 2. On first load, it fetches initial sample data from `./data.json` and saves changes
 *    to your browser's `localStorage` so edits survive page refreshes.
 * 3. Typing a prompt calls the free public Wikipedia API directly from your browser
 *    (zero API key, zero billing, zero backend required).
 * 4. Whenever state changes, `render()` redraws the active view cleanly.
 */

const STORAGE_KEY = "ai_nexus_studio_html_v1";

// --- Small helper functions ---

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function nowLogStamp() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// Inline SVG icons (keeps the app dependency-free)
const ICONS = {
  grid: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
  chat: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  checkSquare: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m9 12 2 2 4-4"/></svg>',
  images: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>',
  chart: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
  settings: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  user: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
  search: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  send: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>',
  sparkles: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M5 3v4"/><path d="M3 5h4"/></svg>',
  plus: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
  x: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  check: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>',
  copy: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  external: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>',
  refresh: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>',
  upload: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/></svg>',
  eye: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
  paperclip: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
  book: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  play: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  pause: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  shield: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  logOut: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>',
  key: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
  box: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  terminal: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>',
  fileText: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
  code2: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>',
  braces: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg>',
  sliders: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>',
};

// Reusable Glass Card & Well classes (matches live preview GlassUI.tsx tokens 1:1)
const GLASS_CARD =
  "glass-surface bg-white/5 border border-dark-on-surface-variant/30 rounded-md shadow-glass-card backdrop-blur-2xl";
const GLASS_WELL =
  "glass-surface bg-white/5 border border-dark-on-surface-variant/30 rounded p-gutter-sm shadow-glass-subtle transition-colors duration-150";
const GLASS_SUBTLE =
  "glass-surface bg-dark-background/50 border border-dark-on-surface-variant/40 backdrop-blur-md rounded shadow-glass-subtle";

// --- Global App State ---
let seedData = null;
let state = null;
let isSending = false;
let wikiLatencyMs = 42;
let activeTimerIds = [];

// UI-only transient state (not saved to localStorage)
const ui = {
  promptDraft: "",
  chatSearch: "",
  taskFilter: "ALL",
  taskSearch: "",
  showNewTaskForm: false,
  newTaskTitle: "",
  newTaskPriority: "HIGH",
  assetFilter: "ALL",
  assetTag: "ALL",
  assetSearch: "",
  analyticsRange: "7D",
  selectedBarIdx: 3,
  showAddContextForm: false,
  newCtxName: "",
  newCtxContent: "",
  editingProfile: false,
  showPassword: false,
  signInEmail: "alex@ainexus.studio",
  signInPassword: "••••••••••••",
  commandOpen: false,
  commandQuery: "",
  dialog: null, // { type: 'purge' | 'billing' }
  toasts: [],
};

// --- Load & Persist State ---

function buildInitialState(seed) {
  return {
    route: "dashboard",
    signedIn: true,
    assets: structuredClone(seed.assets),
    threads: structuredClone(seed.threads),
    activeThreadId: seed.threads[0]?.id || "thread-glass-tokens",
    contextSources: structuredClone(seed.contextSources),
    tasks: structuredClone(seed.tasks),
    selectedTaskId: seed.tasks[0]?.id || "task-1",
    selectedAssetId: seed.assets[0]?.id || "asset-nexus-orb",
    automations: structuredClone(seed.automations),
    profile: structuredClone(seed.profile),
    sessions: structuredClone(seed.sessions),
    auditLog: structuredClone(seed.auditLog),
    settings: structuredClone(seed.settings),
    chatControls: {
      ctxAttached: true,
      mode: "PRO",
      memory: true,
      temperature: 0.4,
      maxTokens: 2048,
      outputTarget: "HTML",
    },
  };
}

function saveState() {
  if (!state) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function loadSavedState(seed) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState(seed);
    const parsed = JSON.parse(raw);
    return {
      ...buildInitialState(seed),
      ...parsed,
      settings: { ...seed.settings, ...(parsed.settings || {}) },
      profile: { ...seed.profile, ...(parsed.profile || {}) },
    };
  } catch {
    return buildInitialState(seed);
  }
}

function applyGlassShaderClass() {
  document.documentElement.classList.toggle(
    "glass-shader-off",
    !state?.settings?.glassShaderEnabled
  );
}

// --- Audit Log & Toasts ---

function addAudit(action) {
  state.auditLog.unshift({
    id: uid("aud"),
    action,
    timeLabel: "Just now",
  });
  state.auditLog = state.auditLog.slice(0, 12);
}

function showToast(message, tone = "info") {
  const id = uid("toast");
  ui.toasts.push({ id, message, tone });
  renderToasts();
  setTimeout(() => {
    ui.toasts = ui.toasts.filter((t) => t.id !== id);
    renderToasts();
  }, 3200);
}

function renderToasts() {
  const el = document.getElementById("toast-stack");
  if (!el) return;
  el.innerHTML = ui.toasts
    .map((t) => {
      const border =
        t.tone === "error"
          ? "border-l-2 border-red-400"
          : t.tone === "success"
          ? "border-l-2 border-dark-primary"
          : "border-l-2 border-dark-outline";
      return `<div class="${GLASS_SUBTLE} ${border} px-gutter-md py-gutter-sm text-body-md text-dark-on-surface flex items-center gap-gutter-sm shadow-lg">
        <span class="w-1.5 h-1.5 rounded-full ${t.tone === "error" ? "bg-red-400" : "bg-dark-primary"}"></span>
        <span>${escapeHtml(t.message)}</span>
      </div>`;
    })
    .join("");
}

// --- Navigation & Modals ---

function navigate(route) {
  state.route = route;
  ui.commandOpen = false;
  saveState();
  render();
  renderCommandModal();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openDialog(type) {
  ui.dialog = { type };
  renderDialogModal();
}

function closeDialog() {
  ui.dialog = null;
  renderDialogModal();
}

function toggleCommandPalette(force) {
  ui.commandOpen = typeof force === "boolean" ? force : !ui.commandOpen;
  ui.commandQuery = "";
  renderCommandModal();
  if (ui.commandOpen) {
    setTimeout(() => document.getElementById("cmd-input")?.focus(), 20);
  }
}

// --- Wikipedia Public API (Free, CORS-enabled, Zero API Keys) ---

function cleanWikiQuery(raw) {
  return raw
    .trim()
    .replace(
      /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:tell me about|explain(?:\s+to me)?|what(?:'s| is| are)|who(?:'s| is| are)|where is|when was|define|summarize|search for|look up|describe|about)\s+/i,
      ""
    )
    .replace(/[?!.,;:]+$/g, "")
    .trim();
}

async function fetchWikipediaSummary(prompt) {
  const start = performance.now();
  const query = cleanWikiQuery(prompt) || prompt.trim();

  try {
    // 1. Search Wikipedia for the best matching article title (`origin=*` enables browser CORS)
    const searchUrl =
      "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
      encodeURIComponent(query) +
      "&srlimit=4&format=json&origin=*";

    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) throw new Error("Wikipedia search request failed.");

    const searchJson = await searchRes.json();
    const hits = searchJson?.query?.search || [];

    if (hits.length === 0) {
      return {
        found: false,
        title: query,
        latencyMs: Math.round(performance.now() - start),
        relatedTitles: [],
      };
    }

    const bestTitle = hits[0].title;
    const relatedTitles = hits.slice(1, 4).map((h) => h.title);

    // 2. Fetch the clean REST summary for that article
    const summaryUrl =
      "https://en.wikipedia.org/api/rest_v1/page/summary/" +
      encodeURIComponent(bestTitle.replaceAll(" ", "_"));

    const summaryRes = await fetch(summaryUrl);
    if (!summaryRes.ok) throw new Error("Wikipedia summary lookup failed.");

    const summary = await summaryRes.json();
    const latencyMs = Math.round(performance.now() - start);
    wikiLatencyMs = latencyMs;

    return {
      found: true,
      title: summary.title || bestTitle,
      description: summary.description || "Wikipedia Encyclopedia Entry",
      extract: summary.extract || hits[0].snippet.replace(/<[^>]+>/g, ""),
      thumbnail: summary.thumbnail?.source || "",
      url:
        summary.content_urls?.desktop?.page ||
        `https://en.wikipedia.org/wiki/${encodeURIComponent(bestTitle.replaceAll(" ", "_"))}`,
      relatedTitles,
      latencyMs,
    };
  } catch (err) {
    return {
      found: false,
      error: err?.message || "Unable to reach Wikipedia right now.",
      title: query,
      latencyMs: Math.round(performance.now() - start),
      relatedTitles: [],
    };
  }
}

function getActiveThread() {
  return (
    state.threads.find((t) => t.id === state.activeThreadId) || state.threads[0]
  );
}

async function sendPrompt(text) {
  const prompt = (text ?? ui.promptDraft).trim();
  if (!prompt || isSending) return;

  const thread = getActiveThread();
  if (!thread) return;

  isSending = true;
  ui.promptDraft = "";

  const userMsg = {
    id: uid("msg"),
    role: "user",
    text: prompt,
    timestamp: nowTime(),
  };
  thread.messages.push(userMsg);
  thread.updatedLabel = "NOW";
  thread.preview = prompt.slice(0, 34);

  const assistantId = uid("msg");
  const placeholderMsg = {
    id: assistantId,
    role: "assistant",
    tag: "WIKIPEDIA · SEARCHING",
    text: "Looking up summary on Wikipedia...",
    timestamp: nowTime(),
    latencyMs: 0,
  };
  thread.messages.push(placeholderMsg);
  saveState();
  render();
  scrollChatToBottom();

  const wiki = await fetchWikipediaSummary(prompt);
  const targetMsg = thread.messages.find((m) => m.id === assistantId);
  if (!targetMsg) {
    isSending = false;
    return;
  }

  targetMsg.latencyMs = wiki.latencyMs;

  if (!wiki.found) {
    targetMsg.tag = wiki.error ? "WIKIPEDIA · OFFLINE" : "WIKIPEDIA · NO MATCH";
    targetMsg.text = wiki.error
      ? `Could not reach Wikipedia (${wiki.error}). Check your internet connection and try again.`
      : `I couldn't find an exact Wikipedia article for "${wiki.title}". Try a broader keyword like "Quantum computing", "Neural network", or "Solar System".`;
    isSending = false;
    saveState();
    render();
    scrollChatToBottom();
    return;
  }

  targetMsg.tag = "WIKIPEDIA · LIVE SUMMARY";
  targetMsg.artifact = {
    type: "wiki",
    title: wiki.title,
    subtitle: wiki.description,
    actionLabel: "READ WIKI",
    externalUrl: wiki.url,
    imageUrl: wiki.thumbnail || undefined,
    snippetLines:
      wiki.relatedTitles.length > 0
        ? [`Related: ${wiki.relatedTitles.join(" · ")}`]
        : undefined,
  };

  const fullText = wiki.extract;

  // Word-by-word streaming animation if enabled in Settings / Chat controls
  if (state.settings.streamingEnabled) {
    const words = fullText.split(/\s+/);
    targetMsg.text = "";
    let idx = 0;
    const step = () => {
      idx = Math.min(words.length, idx + 4);
      targetMsg.text = words.slice(0, idx).join(" ");
      render();
      scrollChatToBottom();
      if (idx < words.length) {
        const tid = setTimeout(step, 26);
        activeTimerIds.push(tid);
      } else {
        isSending = false;
        addAudit(`Wikipedia lookup: ${wiki.title}`);
        saveState();
        render();
        scrollChatToBottom();
      }
    };
    step();
  } else {
    targetMsg.text = fullText;
    isSending = false;
    addAudit(`Wikipedia lookup: ${wiki.title}`);
    saveState();
    render();
    scrollChatToBottom();
  }
}

function scrollChatToBottom() {
  const el = document.getElementById("chat-scroll-area");
  if (el) el.scrollTop = el.scrollHeight;
}

// --- Safe Image Component ---

function renderSafeImg(src, alt, className, fallbackLabel = "IMG") {
  if (!src) {
    return `<div class="${className} bg-dark-surface-container-high flex items-center justify-center font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(fallbackLabel)}</div>`;
  }
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" referrerpolicy="no-referrer" class="${className}" onerror="this.style.display='none';this.nextElementSibling.classList.remove('hidden');" /><div class="hidden ${className} bg-dark-surface-container-high flex items-center justify-center font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(fallbackLabel)}</div>`;
}

// --- Shared Navigation Rail & Header ---

function renderNavRail() {
  const items = [
    { id: "dashboard", label: "Dashboard Grid", shortLabel: "Home", icon: "grid" },
    { id: "chat", label: "AI Chat", shortLabel: "Chat", icon: "chat" },
    { id: "tasks", label: "Task Queue", shortLabel: "Tasks", icon: "checkSquare" },
    { id: "assets", label: "Asset Library", shortLabel: "Assets", icon: "images" },
    { id: "analytics", label: "Analytics", shortLabel: "Metrics", icon: "chart" },
  ];

  return `
    <!-- Desktop Flush Left Navigation Rail (md+) — matches live preview -->
    <aside aria-label="Primary Navigation" class="hidden md:flex w-16 shrink-0 min-h-screen sticky top-0 h-screen bg-dark-background/80 backdrop-blur-md border-r border-dark-on-surface-variant/30 flex-col items-center justify-between py-gutter-lg z-30">
      <div class="flex flex-col items-center gap-gutter-lg">
        <button data-nav="dashboard" title="AI Nexus Studio" aria-label="Workspace Logo — Home" class="w-10 h-10 rounded bg-white/15 text-dark-on-surface flex items-center justify-center border border-dark-on-surface-variant/30 hover:border-dark-outline transition-colors cursor-pointer">
          ${ICONS.box}
        </button>

        <div class="w-8 h-px bg-dark-on-surface-variant/30" aria-hidden="true"></div>

        <nav class="flex flex-col items-center gap-gutter-sm" aria-label="Workspace Views">
          ${items
            .map((it) => {
              const active = state.route === it.id;
              return `<button data-nav="${it.id}" title="${it.label}" aria-label="${it.label}" class="inline-flex items-center justify-center w-10 h-10 rounded transition-colors cursor-pointer shadow-glass-subtle ${
                active
                  ? "bg-dark-primary text-dark-on-primary border-2 border-dark-secondary"
                  : "bg-white/5 text-dark-on-surface-variant border border-dark-on-surface-variant/30 hover:border-dark-outline hover:text-dark-on-surface"
              }">${ICONS[it.icon]}</button>`;
            })
            .join("")}
        </nav>
      </div>

      <div class="flex flex-col items-center gap-gutter-sm">
        <button data-nav="settings" title="Settings" aria-label="Settings" class="inline-flex items-center justify-center w-10 h-10 rounded transition-colors cursor-pointer shadow-glass-subtle ${
          state.route === "settings"
            ? "bg-dark-primary text-dark-on-primary border-2 border-dark-secondary"
            : "bg-white/5 text-dark-on-surface-variant border border-dark-on-surface-variant/30 hover:border-dark-outline hover:text-dark-on-surface"
        }">${ICONS.sliders}</button>

        <button data-nav="profile" title="User Profile" aria-label="User Profile" class="w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-glass-subtle ${
          state.route === "profile"
            ? "bg-dark-primary border-2 border-dark-secondary text-dark-on-primary"
            : "bg-white/15 border border-dark-on-surface-variant/30 text-dark-on-surface-variant hover:border-dark-outline hover:text-dark-on-surface"
        }">${ICONS.user}</button>
      </div>
    </aside>

    <!-- Mobile Fixed Bottom Navigation Bar (< md) -->
    <nav aria-label="Mobile Navigation" class="mobile-bottom-nav md:hidden fixed bottom-0 inset-x-0 z-40 bg-dark-background/95 backdrop-blur-xl border-t border-dark-on-surface-variant/30 px-2 pt-1.5 grid grid-cols-5 gap-1 shadow-[0_-4px_24px_rgba(0,0,0,0.45)]">
      ${items
        .map((it) => {
          const active = state.route === it.id;
          return `<button data-nav="${it.id}" aria-label="${it.label}" class="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md transition active:scale-95 ${
            active
              ? "bg-dark-primary/20 text-dark-secondary"
              : "text-dark-on-surface-variant hover:text-dark-on-surface"
          }">${ICONS[it.icon]}<span class="font-label text-[10px] leading-tight ${active ? "text-dark-on-surface font-medium" : "text-dark-on-surface-variant"}">${it.shortLabel}</span></button>`;
        })
        .join("")}
    </nav>
  `;
}

function renderHeader(title, _subtitle, rightHtml = "") {
  return `
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm md:gap-gutter-md pb-gutter-sm md:pb-gutter-md mb-gutter-md md:mb-gutter-lg border-b border-dark-on-surface-variant/30">
      <div class="flex items-center justify-between gap-gutter-sm min-w-0">
        <div class="flex items-center gap-gutter-sm min-w-0">
          <button data-nav="dashboard" aria-label="AI Nexus Studio Home" class="md:hidden w-8 h-8 rounded bg-dark-primary/20 border border-dark-primary/50 text-dark-secondary flex items-center justify-center shrink-0">${ICONS.box}</button>
          <h1 class="font-headline text-[19px] leading-tight sm:text-headline-lg font-semibold text-dark-on-surface truncate">${escapeHtml(title)}</h1>
        </div>
        <div class="flex md:hidden items-center gap-1.5 shrink-0">
          <button data-action="open-command" aria-label="Open search" class="w-9 h-9 rounded bg-dark-background/60 border border-dark-on-surface-variant/30 text-dark-on-surface flex items-center justify-center active:scale-95">${ICONS.search}</button>
          <button data-nav="settings" aria-label="Settings" class="w-9 h-9 rounded border flex items-center justify-center active:scale-95 ${state.route === "settings" ? "bg-dark-primary border-dark-secondary text-dark-on-primary" : "bg-dark-background/60 border-dark-on-surface-variant/30 text-dark-on-surface-variant"}">${ICONS.sliders}</button>
          <button data-nav="profile" aria-label="User Profile" class="w-9 h-9 rounded-full border flex items-center justify-center active:scale-95 ${state.route === "profile" ? "bg-dark-primary border-dark-secondary text-dark-on-primary" : "bg-white/15 border-dark-on-surface-variant/30 text-dark-on-surface-variant"}">${ICONS.user}</button>
        </div>
      </div>

      <div class="hidden md:flex items-center gap-gutter-sm shrink-0">
        ${rightHtml}
        <button data-action="open-command" class="w-56 px-gutter-md py-gutter-sm rounded bg-dark-background/50 backdrop-blur-md border border-dark-on-surface-variant/40 hover:border-dark-outline flex items-center justify-between gap-gutter-sm shadow-glass-subtle cursor-pointer transition-colors">
          <span class="flex items-center gap-gutter-sm min-w-0">
            ${ICONS.search}
            <span class="font-body text-body-md text-dark-on-surface truncate">Command slot...</span>
          </span>
          <span class="font-label text-label-sm text-dark-on-surface px-gutter-xs rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 shrink-0">⌘K</span>
        </button>
      </div>
    </header>
  `;
}

// --- Shared Message / Artifact Renderer ---

function renderMessageBubble(msg) {
  if (msg.role === "user") {
    return `
      <div class="p-3 sm:p-gutter-md rounded bg-dark-primary/20 border border-dark-primary/50 flex flex-col gap-gutter-xs self-end w-[92%] sm:w-11/12 lg:w-4/5 shadow-glass-subtle backdrop-blur-xl">
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-dark-tertiary">YOU · ${escapeHtml(msg.timestamp)}</span>
          <span class="text-dark-tertiary w-4 h-4 flex items-center justify-center">${ICONS.user}</span>
        </div>
        <p class="font-body text-body-md text-dark-on-surface whitespace-pre-wrap">${escapeHtml(msg.text)}</p>
      </div>
    `;
  }

  let artifactHtml = "";
  if (msg.artifact) {
    const a = msg.artifact;
    const isWiki = a.type === "wiki";
    const isCode = a.type === "code";
    const actionBtn = a.externalUrl
      ? `<a href="${escapeHtml(a.externalUrl)}" target="_blank" rel="noopener noreferrer" class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm shrink-0 transition-colors bg-dark-primary text-dark-on-primary hover:bg-dark-primary-container">${escapeHtml(a.actionLabel || "READ WIKI")}</a>`
      : a.targetRoute
      ? `<button data-nav="${escapeHtml(a.targetRoute)}" ${a.assetId ? `data-select-asset="${escapeHtml(a.assetId)}"` : ""} class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm shrink-0 transition-colors cursor-pointer ${
          isCode
            ? "bg-dark-primary text-dark-on-primary hover:bg-dark-primary-container"
            : "bg-white/15 border border-dark-on-surface-variant/30 text-dark-on-surface hover:bg-white/25"
        }">${escapeHtml(a.actionLabel || "OPEN")}</button>`
      : "";

    artifactHtml = `
      <div class="p-gutter-sm rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
        <div class="flex items-center gap-gutter-sm min-w-0">
          ${
            isCode
              ? `<span class="text-dark-secondary shrink-0">${ICONS.code2}</span>`
              : a.imageUrl
              ? `<div class="w-10 h-10 rounded-sm overflow-hidden shrink-0 border border-dark-on-surface-variant/30">${renderSafeImg(a.imageUrl, a.title, "w-10 h-10 object-cover", isWiki ? "WIKI" : "ORB")}</div>`
              : `<div class="w-10 h-10 rounded-sm bg-dark-primary/15 text-dark-secondary flex items-center justify-center shrink-0">${isWiki ? ICONS.book : ICONS.sparkles}</div>`
          }
          <div class="flex flex-col min-w-0">
            <span class="font-title text-title-md text-dark-on-surface truncate">${escapeHtml(a.title)}</span>
            <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums truncate">${escapeHtml(a.subtitle || "")}</span>
          </div>
        </div>
        ${actionBtn}
      </div>
    `;
  }

  return `
    <div class="p-3 sm:p-gutter-md rounded border flex flex-col gap-gutter-sm w-full sm:w-11/12 shadow-glass-subtle backdrop-blur-xl bg-white/5 border-dark-on-surface-variant/30">
      <div class="flex items-center justify-between gap-gutter-sm">
        <span class="font-label text-label-sm text-dark-secondary truncate">${escapeHtml(msg.tag || "AI NEXUS · SYNTHESIS")}</span>
        <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums shrink-0">${msg.latencyMs ? `${msg.latencyMs}ms` : isSending ? "…" : ""}</span>
      </div>
      <p class="font-body text-body-md text-dark-on-surface leading-relaxed whitespace-pre-wrap">${escapeHtml(msg.text)}</p>
      ${artifactHtml}
    </div>
  `;
}

// --- VIEW 1: AI Productivity Dashboard ---

function renderDashboardView() {
  const thread = getActiveThread();
  const recentMessages = thread ? thread.messages.slice(-4) : [];
  const recentTasks = state.tasks.slice(0, 3);
  const featuredAsset = state.assets[0];
  const smallPair = state.assets.slice(1, 3);
  const listPair =
    state.assets.slice(6, 8).length === 2 ? state.assets.slice(6, 8) : state.assets.slice(3, 5);
  const modeLabel =
    state.chatControls.mode === "PRO" ? "SYNTHESIS" : state.chatControls.mode;
  const histogramHeights = ["h-6", "h-10", "h-14", "h-7", "h-11"];

  return `
    <div class="flex flex-col">
      ${renderHeader("AI Productivity Dashboard")}

      <!-- Exact 12-Column Asymmetric Bento Grid (6 / 3 / 3) matching the live preview -->
      <section aria-label="Dashboard Bento Grid Modules" class="grid grid-cols-12 gap-gutter-md items-stretch">
        <!-- LEFT COLUMN (6 cols): Main AI Chat / Prompt Interface -->
        <article class="col-span-12 lg:col-span-6 ${GLASS_CARD} p-gutter-lg flex flex-col gap-gutter-sm">
          <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
            <div class="flex items-center gap-gutter-sm min-w-0">
              <span class="text-dark-on-surface shrink-0">${ICONS.terminal}</span>
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">Main AI Chat / Prompt Interface</h2>
            </div>
          </header>

          <div class="flex flex-wrap items-center gap-gutter-xs shrink-0 pt-gutter-xs">
            <button data-toggle="ctx" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-full bg-white/15 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer transition-colors">
              CTX: ${state.chatControls.ctxAttached ? "WORKSPACE" : "OFF"}
            </button>
            <button data-toggle="mode" title="Click to cycle active mode" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-full bg-white/15 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer transition-colors">
              MODE: ${escapeHtml(modeLabel)}
            </button>
            <button data-toggle="memory" title="Toggle conversation memory" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-full bg-white/15 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer transition-colors">
              MEMORY: ${state.chatControls.memory ? "ON" : "OFF"}
            </button>
          </div>

          <div id="chat-scroll-area" class="flex-1 flex flex-col justify-start gap-gutter-sm py-gutter-xs min-h-0 max-h-[420px] lg:max-h-none overflow-y-auto pr-0.5 sm:pr-1">
            ${recentMessages.map((m) => renderMessageBubble(m)).join("")}
          </div>

          <form data-form="send-prompt" class="p-gutter-sm rounded bg-white/5 border border-dark-on-surface-variant/30 flex items-center justify-between gap-gutter-sm shadow-glass-subtle">
            <div class="flex items-center gap-gutter-sm pl-gutter-xs flex-1 min-w-0">
              <button type="button" data-nav="chat" aria-label="Attach workspace context" class="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer shrink-0">${ICONS.paperclip}</button>
              <input
                id="prompt-input"
                type="text"
                value="${escapeHtml(ui.promptDraft)}"
                placeholder="Ask about any topic (Wikipedia summary)..."
                class="w-full bg-transparent font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none"
              />
            </div>
            <button type="submit" ${isSending ? "disabled" : ""} class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-dark-primary text-dark-on-primary font-body text-label-lg font-medium border border-dark-primary hover:bg-dark-primary-container transition-colors cursor-pointer disabled:opacity-50 shrink-0">
              ${isSending ? "Running" : "Run"}
            </button>
          </form>
        </article>

        <!-- MIDDLE COLUMN (3 cols): Recent Activity + Quick Tools + User Metrics -->
        <div class="col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
          <!-- Recent Activity / Task List -->
          <article class="${GLASS_CARD} p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">Recent Activity / Task List</h2>
            </header>
            <div class="flex flex-col gap-gutter-sm">
              ${recentTasks
                .map(
                  (task) => `<button data-open-task="${task.id}" class="text-left cursor-pointer">
                    <div class="${GLASS_WELL} flex flex-col gap-gutter-xs hover:bg-white/10">
                      <div class="flex items-center justify-between gap-gutter-xs">
                        <span class="font-label text-label-sm text-dark-tertiary tabular-nums">${escapeHtml(task.status)} · ${escapeHtml(task.completedMetric || `${task.progress}%`)}</span>
                        <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">${escapeHtml(task.durationLabel)}</span>
                      </div>
                      <span class="font-body text-body-md text-dark-on-surface truncate">${escapeHtml(task.title)}</span>
                    </div>
                  </button>`
                )
                .join("")}
            </div>
          </article>

          <!-- Quick Tools -->
          <article class="${GLASS_CARD} p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">Quick Tools</h2>
            </header>
            <div class="grid grid-cols-2 gap-gutter-sm">
              <button data-nav="chat" class="text-left cursor-pointer">
                <div class="${GLASS_WELL} h-20 flex flex-col justify-between hover:bg-white/10">
                  <span class="text-dark-secondary">${ICONS.fileText}</span>
                  <span class="font-label text-label-sm text-dark-on-surface">Prompt Studio</span>
                </div>
              </button>
              <button data-nav="chat" class="text-left cursor-pointer">
                <div class="${GLASS_WELL} h-20 flex flex-col justify-between hover:bg-white/10">
                  <span class="text-dark-secondary">${ICONS.code2}</span>
                  <span class="font-label text-label-sm text-dark-on-surface">Code Diff</span>
                </div>
              </button>
              <button data-nav="assets" class="text-left cursor-pointer">
                <div class="${GLASS_WELL} h-20 flex flex-col justify-between hover:bg-white/10">
                  <span class="text-dark-secondary">${ICONS.images}</span>
                  <span class="font-label text-label-sm text-dark-on-surface">Asset Gen</span>
                </div>
              </button>
              <button data-nav="analytics" class="text-left cursor-pointer">
                <div class="${GLASS_WELL} h-20 flex flex-col justify-between hover:bg-white/10">
                  <span class="text-dark-secondary">${ICONS.braces}</span>
                  <span class="font-label text-label-sm text-dark-on-surface">JSON Schema</span>
                </div>
              </button>
            </div>
          </article>

          <!-- User Metrics -->
          <article class="${GLASS_CARD} p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">User Metrics</h2>
            </header>
            <div class="flex flex-col gap-gutter-sm">
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">TOKENS</span>
                <span class="font-title text-title-md text-dark-on-surface tabular-nums">1,420</span>
              </div>
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">VELOCITY</span>
                <span class="font-title text-title-md text-dark-on-surface tabular-nums">84.5%</span>
              </div>
            </div>
            <div class="grid grid-cols-5 gap-gutter-xs items-end h-14 pt-gutter-xs" aria-hidden="true">
              ${histogramHeights
                .map(
                  (h, i) =>
                    `<div class="${h} rounded-sm ${i === 2 ? "bg-dark-primary" : i % 2 === 0 ? "bg-dark-tertiary" : "bg-dark-secondary"}"></div>`
                )
                .join("")}
            </div>
          </article>
        </div>

        <!-- RIGHT COLUMN (3 cols): System Status + Generated Asset Gallery -->
        <div class="col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
          <!-- System Status -->
          <article class="${GLASS_CARD} p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">System Status</h2>
            </header>
            <div class="flex flex-col items-center justify-center gap-gutter-sm py-gutter-sm">
              <div class="w-24 h-24 rounded-full bg-white border-4 border-dark-primary flex items-center justify-center">
                <span class="font-title text-title-md font-semibold text-dark-inverse-on-surface tabular-nums">99%</span>
              </div>
              <span class="font-label text-label-sm text-dark-on-surface tabular-nums">LATENCY: ${wikiLatencyMs}ms</span>
            </div>
            <div class="flex flex-col gap-gutter-xs">
              <div class="flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface">NODE CLUSTER</span>
                <span class="font-label text-label-sm text-dark-on-surface">READY</span>
              </div>
              <div class="h-2 w-full rounded-full bg-white overflow-hidden">
                <div class="h-full w-4/5 bg-dark-primary rounded-full"></div>
              </div>
            </div>
          </article>

          <!-- Generated Asset Gallery -->
          <article class="${GLASS_CARD} p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">Generated Asset Gallery</h2>
              <button data-nav="assets" class="font-label text-label-sm text-dark-on-surface hover:text-dark-secondary transition-colors cursor-pointer shrink-0">ALL (${state.assets.length})</button>
            </header>

            <div class="flex-1 flex flex-col gap-gutter-sm">
              ${
                featuredAsset
                  ? `<button data-open-asset="${featuredAsset.id}" class="text-left cursor-pointer">
                      <div class="${GLASS_WELL} flex flex-col gap-gutter-xs hover:bg-white/10">
                        <div class="h-28 w-full rounded-sm overflow-hidden border border-dark-on-surface-variant/30 bg-dark-background/60">
                          ${renderSafeImg(featuredAsset.imageUrl, featuredAsset.title, "w-full h-full object-cover", featuredAsset.shortTitle)}
                        </div>
                        <span class="font-title text-title-md text-dark-on-surface truncate">${escapeHtml(featuredAsset.title)}</span>
                        <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${escapeHtml(featuredAsset.dimensions.replace(/\s+/g, ""))} · ${escapeHtml(featuredAsset.ageLabel)}</span>
                      </div>
                    </button>`
                  : ""
              }

              <div class="grid grid-cols-2 gap-gutter-sm">
                ${smallPair
                  .map(
                    (asset) => `<button data-open-asset="${asset.id}" class="text-left cursor-pointer min-w-0">
                      <div class="${GLASS_WELL} p-gutter-xs flex flex-col gap-gutter-xs hover:bg-white/10">
                        <div class="h-16 w-full rounded-sm overflow-hidden border border-dark-on-surface-variant/30 bg-dark-background/60">
                          ${renderSafeImg(asset.imageUrl, asset.title, "w-full h-full object-cover", asset.shortTitle)}
                        </div>
                        <span class="font-label text-label-sm text-dark-on-surface truncate">${escapeHtml(asset.shortTitle)}</span>
                      </div>
                    </button>`
                  )
                  .join("")}
              </div>

              ${listPair
                .map(
                  (asset) => `<button data-open-asset="${asset.id}" class="text-left cursor-pointer">
                    <div class="${GLASS_WELL} p-gutter-xs flex items-center gap-gutter-sm hover:bg-white/10">
                      <div class="w-10 h-10 rounded-sm overflow-hidden shrink-0 border border-dark-on-surface-variant/30">
                        ${renderSafeImg(asset.imageUrl, asset.title, "w-10 h-10 object-cover", "IMG")}
                      </div>
                      <div class="flex-1 flex flex-col min-w-0">
                        <span class="font-body text-body-md text-dark-on-surface truncate">${escapeHtml(asset.shortTitle)}</span>
                        <span class="font-label text-label-sm text-dark-on-surface tabular-nums truncate">${escapeHtml(asset.dimensions.replace(/\s+/g, ""))} · ${escapeHtml(asset.ageLabel)}</span>
                      </div>
                    </div>
                  </button>`
                )
                .join("")}
            </div>
          </article>
        </div>
      </section>
    </div>
  `;
}

// --- VIEW 2: AI Chat Workspace ---

function renderChatView() {
  const activeThread = getActiveThread();
  const filteredThreads = state.threads.filter((t) =>
    t.title.toLowerCase().includes(ui.chatSearch.toLowerCase())
  );

  return `
    ${renderHeader(
      "AI Chat Workspace",
      "Free Wikipedia Knowledge Engine · Zero API Key Required",
      `<button data-action="new-thread" class="bg-dark-primary text-dark-on-primary font-label text-label-sm font-medium px-gutter-md py-gutter-sm rounded-md flex items-center gap-1.5 hover:opacity-90 transition">${ICONS.plus} New Thread</button>`
    )}

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
      <!-- Left 3 cols: Thread History & Presets (shown below chat on mobile) -->
      <aside class="order-2 lg:order-1 lg:col-span-3 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm max-h-[700px]">
        <div class="flex items-center justify-between">
          <h2 class="font-title text-title-md font-semibold">Thread History</h2>
          <span class="font-label text-[11px] text-dark-on-surface-variant tabular-nums">${state.threads.length}</span>
        </div>
        <input id="chat-search-input" type="text" value="${escapeHtml(ui.chatSearch)}" placeholder="Filter threads..." class="bg-dark-surface-container-high/80 rounded-sm px-gutter-sm py-1.5 text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/70 focus:outline-none focus:ring-1 focus:ring-dark-primary" />
        <div class="flex-1 overflow-y-auto flex flex-col gap-gutter-xs pr-1">
          ${filteredThreads
            .map((t) => {
              const active = t.id === activeThread?.id;
              return `<div class="group flex items-center gap-1 rounded-sm p-gutter-sm transition cursor-pointer ${
                active ? "bg-dark-primary/20 border border-dark-primary/40" : "bg-dark-surface-container-high/40 hover:bg-dark-surface-container-high"
              }" data-select-thread="${t.id}">
                <div class="min-w-0 flex-1">
                  <div class="text-body-md font-medium truncate">${escapeHtml(t.title)}</div>
                  <div class="font-label text-[10px] text-dark-on-surface-variant truncate">${escapeHtml(t.preview)}</div>
                </div>
                <span class="font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(t.updatedLabel)}</span>
                ${
                  state.threads.length > 1
                    ? `<button data-delete-thread="${t.id}" title="Delete thread" class="opacity-70 lg:opacity-0 lg:group-hover:opacity-100 text-dark-on-surface-variant hover:text-red-400 p-0.5 transition">${ICONS.trash}</button>`
                    : ""
                }
              </div>`;
            })
            .join("")}
        </div>
        <div class="pt-gutter-sm border-t border-white/10">
          <div class="font-label text-[10px] uppercase tracking-wider text-dark-on-surface-variant mb-2">Prompt Presets</div>
          <div class="flex gap-gutter-xs">
            <button data-preset="Explain quantum computing" class="flex-1 font-label text-[11px] py-1.5 rounded-sm bg-dark-surface-container-high text-dark-secondary hover:bg-dark-primary/25 transition">QUANTUM</button>
            <button data-preset="What is artificial intelligence?" class="flex-1 font-label text-[11px] py-1.5 rounded-sm bg-dark-surface-container-high text-dark-secondary hover:bg-dark-primary/25 transition">AI TOPIC</button>
          </div>
        </div>
      </aside>

      <!-- Center 6 cols: Active Engine + Stream (first on mobile) -->
      <section class="order-1 lg:order-2 lg:col-span-6 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm min-h-[420px] max-h-[70vh] lg:min-h-[580px] lg:max-h-[700px]">
        <div class="flex items-center justify-between gap-2 pb-gutter-sm border-b border-white/10">
          <div class="min-w-0">
            <div class="font-title text-title-md font-semibold truncate">${escapeHtml(activeThread?.title || "Workspace Thread")}</div>
            <div class="font-label text-[11px] text-dark-secondary truncate">Active Engine: Wikipedia API · FREE</div>
          </div>
          <span class="font-label text-[11px] text-dark-on-surface-variant bg-dark-surface-container-high px-2 py-1 rounded-sm tabular-nums shrink-0">RTT ${wikiLatencyMs}ms</span>
        </div>

        <div id="chat-scroll-area" class="flex-1 overflow-y-auto flex flex-col gap-gutter-sm pr-1">
          ${(activeThread?.messages || []).map((m) => renderMessageBubble(m, false)).join("")}
        </div>

        <form data-form="send-prompt" class="flex items-center gap-gutter-xs bg-dark-surface-container-high/80 rounded-md p-2 border border-white/10">
          <input id="prompt-input" type="text" value="${escapeHtml(ui.promptDraft)}" placeholder="Ask Wikipedia anything..." class="flex-1 min-w-0 bg-transparent px-gutter-sm py-1 text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/70 focus:outline-none" />
          <button type="submit" ${isSending ? "disabled" : ""} class="bg-dark-primary text-dark-on-primary px-gutter-md py-1.5 rounded-sm font-label text-label-sm font-medium flex items-center gap-1 hover:opacity-90 disabled:opacity-50 transition shrink-0">
            ${ICONS.send} ${isSending ? "WAIT" : "SEND"}
          </button>
        </form>
      </section>

      <!-- Right 3 cols: Context Sources, Parameters, Output Target -->
      <aside class="order-3 lg:col-span-3 flex flex-col gap-gutter-md">
        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between">
            <h2 class="font-title text-title-md font-semibold">Context Sources</h2>
            <button data-action="toggle-add-ctx" class="font-label text-[11px] text-dark-secondary hover:text-dark-on-surface">${ui.showAddContextForm ? "CLOSE" : "+ ADD"}</button>
          </div>
          ${
            ui.showAddContextForm
              ? `<form data-form="add-context" class="flex flex-col gap-gutter-xs bg-dark-surface-container-high/60 p-gutter-sm rounded-sm">
                  <input id="ctx-name" type="text" placeholder="Filename (e.g. notes.md)" value="${escapeHtml(ui.newCtxName)}" class="bg-dark-surface/70 rounded-sm px-2 py-1 text-body-md focus:outline-none" />
                  <input id="ctx-content" type="text" placeholder="Short summary note..." value="${escapeHtml(ui.newCtxContent)}" class="bg-dark-surface/70 rounded-sm px-2 py-1 text-body-md focus:outline-none" />
                  <button type="submit" class="bg-dark-primary text-dark-on-primary font-label text-[11px] py-1 rounded-sm">ATTACH</button>
                </form>`
              : ""
          }
          <div class="flex flex-col gap-gutter-xs">
            ${state.contextSources
              .map(
                (ctx) => `<div class="bg-dark-surface-container-high/50 rounded-sm p-gutter-sm flex items-start gap-2">
                  <div class="text-dark-secondary mt-0.5">${ICONS.paperclip}</div>
                  <div class="min-w-0 flex-1">
                    <div class="text-body-md font-medium truncate">${escapeHtml(ctx.name)}</div>
                    <div class="font-label text-[10px] text-dark-on-surface-variant truncate">${escapeHtml(ctx.status)}</div>
                  </div>
                  <button data-remove-ctx="${ctx.id}" class="text-dark-on-surface-variant hover:text-red-400">${ICONS.x}</button>
                </div>`
              )
              .join("")}
          </div>
        </section>

        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Model Parameters</h2>
          <label class="flex flex-col gap-1">
            <div class="flex justify-between font-label text-[11px]">
              <span class="text-dark-on-surface-variant">Temperature</span>
              <span class="tabular-nums text-dark-secondary">${state.chatControls.temperature.toFixed(1)}</span>
            </div>
            <input id="param-temp" type="range" min="0" max="1" step="0.1" value="${state.chatControls.temperature}" class="nexus-range w-full" />
          </label>
          <label class="flex flex-col gap-1">
            <div class="flex justify-between font-label text-[11px]">
              <span class="text-dark-on-surface-variant">Max Length</span>
              <span class="tabular-nums text-dark-secondary">${state.chatControls.maxTokens}</span>
            </div>
            <input id="param-tokens" type="range" min="512" max="4096" step="256" value="${state.chatControls.maxTokens}" class="nexus-range w-full" />
          </label>
          <div class="flex items-center justify-between pt-1">
            <span class="font-label text-[11px] text-dark-on-surface-variant">Word Streaming</span>
            <button data-toggle="streaming" class="font-label text-[11px] px-2.5 py-1 rounded-sm ${
              state.settings.streamingEnabled
                ? "bg-dark-primary text-dark-on-primary"
                : "bg-dark-surface-container-high text-dark-on-surface-variant"
            }">${state.settings.streamingEnabled ? "ON" : "OFF"}</button>
          </div>
        </section>

        <section class="${GLASS_CARD} p-gutter-md">
          <div class="font-label text-[10px] uppercase tracking-wider text-dark-on-surface-variant mb-2">Output Target</div>
          <div class="grid grid-cols-3 gap-gutter-xs">
            ${["HTML", "TSX", "JSON"]
              .map(
                (fmt) => `<button data-target="${fmt}" class="font-label text-[11px] py-1.5 rounded-sm transition ${
                  state.chatControls.outputTarget === fmt
                    ? "bg-dark-primary text-dark-on-primary"
                    : "bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface"
                }">${fmt}</button>`
              )
              .join("")}
          </div>
        </section>
      </aside>
    </div>
  `;
}

// --- VIEW 3: Task Queue & Automations ---

function renderTasksView() {
  const counts = {
    running: state.tasks.filter((t) => t.status === "RUNNING").length,
    queued: state.tasks.filter((t) => t.status === "QUEUED").length,
    done: state.tasks.filter((t) => t.status === "DONE").length,
  };

  const filtered = state.tasks.filter((t) => {
    const matchesStatus = ui.taskFilter === "ALL" || t.status === ui.taskFilter;
    const matchesQuery =
      !ui.taskSearch ||
      t.title.toLowerCase().includes(ui.taskSearch.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const selected =
    state.tasks.find((t) => t.id === state.selectedTaskId) || state.tasks[0];

  return `
    ${renderHeader(
      "Task Queue",
      "Background Automation & Local Workflow Tracker",
      `<button data-action="toggle-new-task" class="bg-dark-primary text-dark-on-primary font-label text-label-sm font-medium px-gutter-md py-gutter-sm rounded-md flex items-center gap-1.5 hover:opacity-90 transition">${ICONS.plus} NEW</button>`
    )}

    <div class="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-md mb-gutter-md">
      <div class="${GLASS_CARD} p-3 sm:p-gutter-md"><div class="font-label text-[10px] sm:text-[11px] text-dark-on-surface-variant truncate">RUNNING</div><div class="font-headline text-headline-md sm:text-headline-lg font-bold tabular-nums mt-1 text-dark-secondary">${counts.running}</div></div>
      <div class="${GLASS_CARD} p-3 sm:p-gutter-md"><div class="font-label text-[10px] sm:text-[11px] text-dark-on-surface-variant truncate">QUEUED</div><div class="font-headline text-headline-md sm:text-headline-lg font-bold tabular-nums mt-1">${counts.queued}</div></div>
      <div class="${GLASS_CARD} p-3 sm:p-gutter-md"><div class="font-label text-[10px] sm:text-[11px] text-dark-on-surface-variant truncate">DONE</div><div class="font-headline text-headline-md sm:text-headline-lg font-bold tabular-nums mt-1">${counts.done}</div></div>
    </div>

    ${
      ui.showNewTaskForm
        ? `<form data-form="new-task" class="${GLASS_CARD} p-gutter-md mb-gutter-md flex flex-wrap items-center gap-gutter-sm">
            <input id="new-task-title" type="text" placeholder="Task title..." value="${escapeHtml(ui.newTaskTitle)}" class="flex-1 min-w-[220px] bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 text-body-md focus:outline-none focus:ring-1 focus:ring-dark-primary" />
            <select id="new-task-priority" class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 font-label text-[11px] focus:outline-none">
              <option value="HIGH" ${ui.newTaskPriority === "HIGH" ? "selected" : ""}>HIGH</option>
              <option value="MEDIUM" ${ui.newTaskPriority === "MEDIUM" ? "selected" : ""}>MEDIUM</option>
              <option value="LOW" ${ui.newTaskPriority === "LOW" ? "selected" : ""}>LOW</option>
            </select>
            <button type="submit" class="bg-dark-primary text-dark-on-primary font-label text-label-sm font-medium px-gutter-md py-2 rounded-sm">CREATE TASK</button>
            <button type="button" data-action="toggle-new-task" class="font-label text-label-sm text-dark-on-surface-variant px-2 py-2">CANCEL</button>
          </form>`
        : ""
    }

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
      <!-- Active Task Queue -->
      <section class="lg:col-span-7 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-xs">
            ${["ALL", "RUNNING", "QUEUED", "DONE"]
              .map(
                (f) => `<button data-task-filter="${f}" class="font-label text-[11px] px-2.5 py-1 rounded-sm transition ${
                  ui.taskFilter === f
                    ? "bg-dark-primary text-dark-on-primary"
                    : "bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface"
                }">${f}</button>`
              )
              .join("")}
          </div>
          <input id="task-search-input" type="text" value="${escapeHtml(ui.taskSearch)}" placeholder="Search tasks..." class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-1 text-body-md focus:outline-none focus:ring-1 focus:ring-dark-primary" />
        </div>
        <div class="flex flex-col gap-gutter-xs">
          ${filtered
            .map((t) => {
              const active = t.id === selected?.id;
              const done = t.status === "DONE";
              return `<div class="flex items-center gap-gutter-sm rounded-sm p-gutter-sm transition cursor-pointer ${
                active ? "bg-dark-primary/20 border border-dark-primary/40" : "bg-dark-surface-container-high/50 hover:bg-dark-surface-container-high"
              }" data-select-task="${t.id}">
                <button data-toggle-task="${t.id}" class="w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                  done
                    ? "bg-dark-primary border-dark-primary text-dark-on-primary"
                    : "border-dark-outline-variant"
                }">${done ? ICONS.check : ""}</button>
                <div class="min-w-0 flex-1">
                  <div class="text-body-md font-medium truncate ${done ? "line-through text-dark-on-surface-variant" : ""}">${escapeHtml(t.title)}</div>
                  <div class="font-label text-[10px] text-dark-on-surface-variant truncate">${escapeHtml(t.subtitle)}</div>
                </div>
                <span class="font-label text-[10px] px-2 py-0.5 rounded-sm bg-dark-surface/60 text-dark-secondary">${escapeHtml(t.priority)}</span>
                <button data-delete-task="${t.id}" title="Delete task" class="text-dark-on-surface-variant hover:text-red-400 p-1">${ICONS.trash}</button>
              </div>`;
            })
            .join("")}
        </div>
      </section>

      <!-- Inspector + Automations -->
      <aside class="lg:col-span-5 flex flex-col gap-gutter-md">
        ${
          selected
            ? `<section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="font-label text-[10px] uppercase text-dark-secondary">Task Inspector · ${escapeHtml(selected.status)}</div>
                    <h2 class="font-title text-title-md font-semibold mt-0.5">${escapeHtml(selected.title)}</h2>
                  </div>
                  <span class="font-label text-[11px] tabular-nums text-dark-tertiary">${selected.progress}%</span>
                </div>
                <div class="h-2 rounded-full bg-dark-surface-container-high overflow-hidden">
                  <div class="h-full bg-dark-primary transition-all duration-300" style="width:${selected.progress}%"></div>
                </div>
                <div class="flex items-center justify-between font-label text-[11px] text-dark-on-surface-variant">
                  <span>${escapeHtml(selected.framesLabel)}</span>
                  <span>${escapeHtml(selected.durationLabel)}</span>
                </div>
                <pre class="bg-dark-surface/80 rounded-sm p-gutter-sm font-label text-[11px] text-dark-tertiary overflow-x-auto leading-relaxed">${escapeHtml(selected.logs.join("\n"))}</pre>
                <div class="flex gap-gutter-xs">
                  <button data-toggle-pause="${selected.id}" class="flex-1 bg-dark-surface-container-high hover:bg-dark-surface-bright text-dark-on-surface font-label text-[11px] py-2 rounded-sm flex items-center justify-center gap-1.5 transition">
                    ${selected.status === "RUNNING" ? ICONS.pause : ICONS.play}
                    ${selected.status === "RUNNING" ? "PAUSE" : "RESUME"}
                  </button>
                  <button data-rerun-task="${selected.id}" class="flex-1 bg-dark-primary text-dark-on-primary font-label text-[11px] py-2 rounded-sm flex items-center justify-center gap-1.5 hover:opacity-90 transition">
                    ${ICONS.refresh} RE-RUN
                  </button>
                </div>
              </section>`
            : ""
        }

        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Scheduled Automations</h2>
          ${state.automations
            .map(
              (auto) => `<div class="flex items-center justify-between bg-dark-surface-container-high/50 rounded-sm p-gutter-sm">
                <div>
                  <div class="text-body-md font-medium">${escapeHtml(auto.name)}</div>
                  <div class="font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(auto.schedule)} · Last: ${escapeHtml(auto.lastRun)}</div>
                </div>
                <button data-toggle-auto="${auto.id}" class="font-label text-[11px] px-2.5 py-1 rounded-sm transition ${
                  auto.enabled
                    ? "bg-dark-primary text-dark-on-primary"
                    : "bg-dark-surface-bright/40 text-dark-on-surface-variant"
                }">${auto.enabled ? "ON" : "OFF"}</button>
              </div>`
            )
            .join("")}
        </section>
      </aside>
    </div>
  `;
}

// --- VIEW 4: Asset Library ---

function renderAssetsView() {
  const tags = ["ALL", "#glassmorphism", "#dark-studio", "#3d-render"];
  const filtered = state.assets.filter((a) => {
    const matchCat = ui.assetFilter === "ALL" || a.category === ui.assetFilter;
    const matchTag = ui.assetTag === "ALL" || a.tags.includes(ui.assetTag);
    const matchSearch =
      !ui.assetSearch ||
      a.title.toLowerCase().includes(ui.assetSearch.toLowerCase()) ||
      a.prompt.toLowerCase().includes(ui.assetSearch.toLowerCase());
    return matchCat && matchTag && matchSearch;
  });

  const selected =
    state.assets.find((a) => a.id === state.selectedAssetId) || state.assets[0];

  return `
    ${renderHeader(
      "Asset Library",
      `${state.assets.length} Studio Renders & UI Artifacts`,
      `<label class="cursor-pointer bg-dark-primary text-dark-on-primary font-label text-label-sm font-medium px-gutter-md py-gutter-sm rounded-md flex items-center gap-1.5 hover:opacity-90 transition">
        ${ICONS.upload} UPLOAD
        <input id="asset-upload-input" type="file" accept="image/*" class="hidden" />
      </label>`
    )}

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
      <div class="lg:col-span-8 flex flex-col gap-gutter-md">
        <div class="${GLASS_SUBTLE} p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <div class="flex flex-wrap items-center gap-gutter-xs">
            ${[
              ["ALL", "ALL"],
              ["3D_RENDER", "3D RENDERS"],
              ["UI_ARTIFACT", "UI ARTIFACTS"],
            ]
              .map(
                ([val, label]) => `<button data-asset-filter="${val}" class="font-label text-[11px] px-2.5 py-1 rounded-sm transition ${
                  ui.assetFilter === val
                    ? "bg-dark-primary text-dark-on-primary"
                    : "bg-dark-surface-container-high text-dark-on-surface-variant"
                }">${label}</button>`
              )
              .join("")}
            ${tags
              .map(
                (tag) => `<button data-asset-tag="${tag}" class="font-label text-[10px] px-2 py-1 rounded-sm transition ${
                  ui.assetTag === tag
                    ? "bg-dark-secondary/20 text-dark-tertiary"
                    : "text-dark-on-surface-variant hover:text-dark-on-surface"
                }">${tag}</button>`
              )
              .join("")}
          </div>
          <input id="asset-search-input" type="text" value="${escapeHtml(ui.assetSearch)}" placeholder="Search assets..." class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-1 text-body-md focus:outline-none focus:ring-1 focus:ring-dark-primary" />
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
          ${filtered
            .map((a) => {
              const active = a.id === selected?.id;
              return `<button data-select-asset="${a.id}" class="${GLASS_CARD} overflow-hidden text-left transition ${
                active ? "ring-2 ring-dark-primary" : "hover:ring-1 hover:ring-dark-outline"
              }">
                <div class="aspect-square overflow-hidden">${renderSafeImg(a.imageUrl, a.title, "w-full h-full object-cover", "IMG")}</div>
                <div class="p-gutter-sm">
                  <div class="font-title text-body-md font-semibold truncate">${escapeHtml(a.title)}</div>
                  <div class="font-label text-[10px] text-dark-on-surface-variant mt-0.5">${escapeHtml(a.format)} · ${a.sizeMb} MB · ${escapeHtml(a.ageLabel)}</div>
                </div>
              </button>`;
            })
            .join("")}
        </div>
      </div>

      <!-- Asset Inspector -->
      <aside class="lg:col-span-4 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm h-fit sticky top-page-margin">
        ${
          selected
            ? `<div class="aspect-square rounded-sm overflow-hidden bg-dark-surface-container-high">${renderSafeImg(selected.imageUrl, selected.title, "w-full h-full object-cover", "ASSET")}</div>
               <div>
                 <h2 class="font-title text-headline-md font-semibold">${escapeHtml(selected.title)}</h2>
                 <div class="font-label text-[11px] text-dark-on-surface-variant">${escapeHtml(selected.filename)}</div>
               </div>
               <div class="grid grid-cols-2 gap-gutter-xs font-label text-[11px]">
                 <div class="bg-dark-surface-container-high/60 p-2 rounded-sm"><span class="text-dark-on-surface-variant block text-[10px]">DIMENSIONS</span>${escapeHtml(selected.dimensions)}</div>
                 <div class="bg-dark-surface-container-high/60 p-2 rounded-sm"><span class="text-dark-on-surface-variant block text-[10px]">ENGINE / SEED</span>${escapeHtml(selected.engine)} · ${escapeHtml(selected.seed)}</div>
               </div>
               <div>
                 <div class="font-label text-[10px] text-dark-on-surface-variant mb-1.5">PALETTE</div>
                 <div class="flex gap-2">
                   ${selected.palette
                     .map(
                       (hex) => `<div class="flex items-center gap-1.5 bg-dark-surface-container-high/60 px-2 py-1 rounded-sm">
                         <span class="w-3 h-3 rounded-full border border-white/20" style="background:${escapeHtml(hex)}"></span>
                         <span class="font-label text-[10px]">${escapeHtml(hex)}</span>
                       </div>`
                     )
                     .join("")}
                 </div>
               </div>
               <div>
                 <div class="font-label text-[10px] text-dark-on-surface-variant mb-1">PROMPT</div>
                 <p class="text-body-md text-dark-on-surface-variant leading-relaxed">${escapeHtml(selected.prompt)}</p>
               </div>
               <div class="flex gap-gutter-xs pt-1">
                 <button data-reuse-prompt="${escapeHtml(selected.title)}" class="flex-1 bg-dark-primary text-dark-on-primary font-label text-[11px] py-2 rounded-sm hover:opacity-90 transition">REUSE PROMPT</button>
                 <button data-use-asset="${selected.id}" class="flex-1 bg-dark-surface-container-high text-dark-on-surface font-label text-[11px] py-2 rounded-sm hover:bg-dark-surface-bright transition">USE ASSET</button>
               </div>`
            : `<p class="text-body-md text-dark-on-surface-variant">Select an asset to inspect details.</p>`
        }
      </aside>
    </div>
  `;
}

// --- VIEW 5: Analytics & Metrics ---

function renderAnalyticsView() {
  const series =
    ui.analyticsRange === "7D" ? seedData.analytics7d : seedData.analytics30d;
  const maxVal = Math.max(...series.map((d) => d.value), 1);
  const activeBar = series[ui.selectedBarIdx] || series[0];

  return `
    ${renderHeader(
      "Analytics & Metrics",
      "Throughput, Cache Efficiency & Live Wikipedia Latency",
      `<div class="flex items-center gap-1 bg-dark-surface-container-high p-1 rounded-sm">
        <button data-range="7D" class="font-label text-[11px] px-2.5 py-1 rounded-sm ${ui.analyticsRange === "7D" ? "bg-dark-primary text-dark-on-primary" : "text-dark-on-surface-variant"}">7D</button>
        <button data-range="30D" class="font-label text-[11px] px-2.5 py-1 rounded-sm ${ui.analyticsRange === "30D" ? "bg-dark-primary text-dark-on-primary" : "text-dark-on-surface-variant"}">30D</button>
      </div>`
    )}

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md mb-gutter-md">
      <div class="${GLASS_CARD} p-gutter-md"><div class="font-label text-[10px] text-dark-on-surface-variant">TOTAL LOOKUPS</div><div class="font-headline text-headline-lg font-bold tabular-nums mt-1">${ui.analyticsRange === "7D" ? "142.9K" : "976.2K"}</div></div>
      <div class="${GLASS_CARD} p-gutter-md"><div class="font-label text-[10px] text-dark-on-surface-variant">AVG THROUGHPUT</div><div class="font-headline text-headline-lg font-bold tabular-nums mt-1 text-dark-secondary">${activeBar.throughput}/m</div></div>
      <div class="${GLASS_CARD} p-gutter-md"><div class="font-label text-[10px] text-dark-on-surface-variant">CACHE HIT</div><div class="font-headline text-headline-lg font-bold tabular-nums mt-1">${activeBar.cacheHit}%</div></div>
      <div class="${GLASS_CARD} p-gutter-md"><div class="font-label text-[10px] text-dark-on-surface-variant">WIKIPEDIA RTT</div><div class="font-headline text-headline-lg font-bold tabular-nums mt-1">${wikiLatencyMs}ms</div></div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
      <section class="lg:col-span-8 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="font-title text-title-md font-semibold">Lookup Volume (${ui.analyticsRange})</h2>
            <p class="font-label text-[11px] text-dark-secondary">Selected: ${escapeHtml(activeBar.label)} · ${activeBar.value.toLocaleString()} requests · ${activeBar.cacheHit}% cache hit</p>
          </div>
        </div>
        <div class="h-60 flex items-end gap-gutter-sm pt-gutter-sm">
          ${series
            .map((d, idx) => {
              const pct = Math.max(16, Math.round((d.value / maxVal) * 100));
              const isSelected = idx === ui.selectedBarIdx;
              return `<button data-bar-idx="${idx}" class="flex-1 h-full flex flex-col items-center justify-end gap-2 group">
                <span class="font-label text-[10px] ${isSelected ? "text-dark-on-surface" : "text-transparent group-hover:text-dark-on-surface-variant"} tabular-nums">${(d.value / 1000).toFixed(1)}K</span>
                <div class="w-full rounded-t-sm transition ${isSelected ? "bg-dark-primary shadow-glass-subtle" : "bg-dark-primary/40 hover:bg-dark-primary/70"}" style="height:${pct}%"></div>
                <span class="font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(d.label)}</span>
              </button>`;
            })
            .join("")}
        </div>
      </section>

      <aside class="lg:col-span-4 flex flex-col gap-gutter-md">
        <section class="${GLASS_CARD} p-gutter-md flex items-center gap-gutter-md">
          <svg viewBox="0 0 64 64" class="w-16 h-16 shrink-0">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="6" />
            <circle cx="32" cy="32" r="26" fill="none" stroke="#8FBAFF" stroke-width="6" stroke-linecap="round" stroke-dasharray="150 164" transform="rotate(-90 32 32)" />
            <text x="32" y="36" text-anchor="middle" fill="#FFFFFF" font-family="DM Mono, monospace" font-size="11">92%</text>
          </svg>
          <div>
            <h2 class="font-title text-title-md font-semibold">System Health</h2>
            <p class="font-label text-[11px] text-dark-on-surface-variant mt-0.5">Browser-only mode · 0 token spend</p>
          </div>
        </section>

        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between">
            <h2 class="font-title text-title-md font-semibold">Node Latency</h2>
            <button data-action="ping-wiki" class="font-label text-[11px] text-dark-secondary hover:text-dark-on-surface flex items-center gap-1">${ICONS.refresh} PING</button>
          </div>
          <div class="flex flex-col gap-gutter-xs font-label text-[11px]">
            <div class="flex justify-between bg-dark-surface-container-high/50 p-2 rounded-sm"><span>en.wikipedia.org</span><span class="text-dark-secondary tabular-nums">${wikiLatencyMs}ms</span></div>
            <div class="flex justify-between bg-dark-surface-container-high/50 p-2 rounded-sm"><span>us-west-2 (edge)</span><span class="tabular-nums">38ms</span></div>
            <div class="flex justify-between bg-dark-surface-container-high/50 p-2 rounded-sm"><span>eu-central-1</span><span class="tabular-nums">54ms</span></div>
          </div>
        </section>
      </aside>
    </div>
  `;
}

// --- VIEW 6: Workspace Settings ---

function renderSettingsView() {
  const s = state.settings;
  return `
    ${renderHeader("Workspace Settings", "Theme Shader, Integrations & Local Storage Controls")}

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
      <div class="lg:col-span-7 flex flex-col gap-gutter-md">
        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
          <h2 class="font-title text-title-md font-semibold">General & Visuals</h2>
          <label class="flex flex-col gap-1">
            <span class="font-label text-[11px] text-dark-on-surface-variant">WORKSPACE NAME</span>
            <input id="workspace-name-input" type="text" value="${escapeHtml(s.workspaceName)}" class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 text-body-md focus:outline-none focus:ring-1 focus:ring-dark-primary" />
          </label>
          <div class="flex items-center justify-between py-2 border-t border-white/10">
            <div>
              <div class="text-body-md font-medium">Liquid Glass Frost & Rim Shader</div>
              <div class="font-label text-[11px] text-dark-on-surface-variant">Toggle backdrop blur and specular bevel highlights</div>
            </div>
            <button data-setting-toggle="glassShaderEnabled" class="font-label text-[11px] px-3 py-1 rounded-sm ${s.glassShaderEnabled ? "bg-dark-primary text-dark-on-primary" : "bg-dark-surface-container-high text-dark-on-surface-variant"}">${s.glassShaderEnabled ? "ON" : "OFF"}</button>
          </div>
          <div class="flex items-center justify-between py-2 border-t border-white/10">
            <div>
              <div class="text-body-md font-medium">Auto-Sync Figma Design Tokens</div>
              <div class="font-label text-[11px] text-dark-on-surface-variant">Keep spacing and glass palette tokens aligned</div>
            </div>
            <button data-setting-toggle="autoSyncFigmaTokens" class="font-label text-[11px] px-3 py-1 rounded-sm ${s.autoSyncFigmaTokens ? "bg-dark-primary text-dark-on-primary" : "bg-dark-surface-container-high text-dark-on-surface-variant"}">${s.autoSyncFigmaTokens ? "ON" : "OFF"}</button>
          </div>
        </section>

        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Connected Endpoints</h2>
          ${seedData.integrations
            .map(
              (intg) => `<div class="flex items-center justify-between bg-dark-surface-container-high/50 rounded-sm p-gutter-sm">
                <div>
                  <div class="text-body-md font-medium">${escapeHtml(intg.label)}</div>
                  <div class="font-label text-[11px] text-dark-on-surface-variant">${escapeHtml(intg.value)}</div>
                </div>
                <span class="font-label text-[10px] px-2 py-0.5 rounded-sm bg-dark-primary/20 text-dark-secondary">${escapeHtml(intg.status)}</span>
              </div>`
            )
            .join("")}
        </section>

        <section class="${GLASS_CARD} p-gutter-md border border-red-400/20 flex items-center justify-between gap-gutter-md">
          <div>
            <h2 class="font-title text-title-md font-semibold text-red-300">Danger Zone</h2>
            <p class="font-label text-[11px] text-dark-on-surface-variant mt-0.5">Clear local browser edits and restore data.json defaults.</p>
          </div>
          <button data-action="open-purge" class="bg-red-500/20 hover:bg-red-500/30 text-red-200 font-label text-[11px] px-gutter-md py-2 rounded-sm transition">PURGE CACHE</button>
        </section>
      </div>

      <div class="lg:col-span-5 flex flex-col gap-gutter-md">
        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Plan & Quota</h2>
          <div class="bg-dark-surface-container-high/60 rounded-sm p-gutter-md">
            <div class="font-label text-[10px] text-dark-secondary">CURRENT ENGINE</div>
            <div class="font-title text-title-md font-semibold mt-1">${escapeHtml(s.defaultEngine)}</div>
            <p class="text-body-md text-dark-on-surface-variant mt-1">Unlimited public encyclopedia summaries with zero API billing.</p>
          </div>
          <button data-action="open-billing" class="bg-dark-primary text-dark-on-primary font-label text-[11px] py-2 rounded-sm hover:opacity-90 transition">MANAGE BILLING</button>
        </section>

        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Notifications</h2>
          ${[
            ["queueCompletion", "Queue Completion Alerts"],
            ["latencySpike", "Latency Spike Warnings"],
            ["weeklyDigest", "Weekly Summary Digest"],
          ]
            .map(
              ([key, label]) => `<div class="flex items-center justify-between py-1.5 border-b border-white/10 last:border-0">
                <span class="text-body-md">${label}</span>
                <button data-notif-toggle="${key}" class="font-label text-[11px] px-2.5 py-1 rounded-sm ${s.notifications[key] ? "bg-dark-primary text-dark-on-primary" : "bg-dark-surface-container-high text-dark-on-surface-variant"}">${s.notifications[key] ? "ON" : "OFF"}</button>
              </div>`
            )
            .join("")}
        </section>
      </div>
    </div>
  `;
}

// --- VIEW 7: User Profile & Account ---

function renderProfileView() {
  const p = state.profile;
  return `
    ${renderHeader(
      "User Profile & Account",
      `${p.org} · ${p.accessLevel}`,
      `<button data-action="sign-out" class="${GLASS_SUBTLE} px-gutter-md py-gutter-sm font-label text-label-sm text-dark-on-surface flex items-center gap-1.5 hover:bg-red-500/20 transition">${ICONS.logOut} Sign Out</button>`
    )}

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
      <section class="lg:col-span-5 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
        <div class="flex items-center gap-gutter-md">
          <div class="w-16 h-16 rounded-full overflow-hidden ring-2 ring-dark-primary shrink-0">${renderSafeImg(p.avatarUrl, p.name, "w-16 h-16 object-cover", "AC")}</div>
          <div>
            <h2 class="font-title text-headline-md font-semibold">${escapeHtml(p.name)}</h2>
            <div class="font-label text-[11px] text-dark-secondary">${escapeHtml(p.role)}</div>
            <div class="font-label text-[11px] text-dark-on-surface-variant">${escapeHtml(p.handle)} · ${escapeHtml(p.timezone)}</div>
          </div>
        </div>

        ${
          ui.editingProfile
            ? `<form data-form="save-profile" class="flex flex-col gap-gutter-sm border-t border-white/10 pt-gutter-sm">
                <input id="prof-name" type="text" value="${escapeHtml(p.name)}" class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 text-body-md focus:outline-none" placeholder="Full Name" />
                <input id="prof-role" type="text" value="${escapeHtml(p.role)}" class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 text-body-md focus:outline-none" placeholder="Role" />
                <input id="prof-email" type="email" value="${escapeHtml(p.email)}" class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 text-body-md focus:outline-none" placeholder="Email" />
                <div class="flex gap-gutter-xs">
                  <button type="submit" class="flex-1 bg-dark-primary text-dark-on-primary font-label text-[11px] py-2 rounded-sm">SAVE</button>
                  <button type="button" data-action="toggle-edit-profile" class="flex-1 bg-dark-surface-container-high font-label text-[11px] py-2 rounded-sm">CANCEL</button>
                </div>
              </form>`
            : `<div class="border-t border-white/10 pt-gutter-sm flex flex-col gap-2 text-body-md">
                <div class="flex justify-between"><span class="text-dark-on-surface-variant">Email</span><span>${escapeHtml(p.email)}</span></div>
                <div class="flex justify-between"><span class="text-dark-on-surface-variant">Workspace Team</span><span>${p.teamCount} Active Members</span></div>
                <button data-action="toggle-edit-profile" class="mt-2 bg-dark-primary text-dark-on-primary font-label text-[11px] py-2 rounded-sm hover:opacity-90 transition">EDIT PROFILE</button>
              </div>`
        }

        <div class="border-t border-white/10 pt-gutter-sm flex items-center justify-between">
          <div class="flex items-center gap-2">${ICONS.shield}<span class="text-body-md font-medium">Two-Factor Auth (2FA)</span></div>
          <button data-setting-toggle="twoFactorEnabled" class="font-label text-[11px] px-2.5 py-1 rounded-sm ${state.settings.twoFactorEnabled ? "bg-dark-primary text-dark-on-primary" : "bg-dark-surface-container-high text-dark-on-surface-variant"}">${state.settings.twoFactorEnabled ? "ON" : "OFF"}</button>
        </div>
      </section>

      <div class="lg:col-span-7 flex flex-col gap-gutter-md">
        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Active Sessions</h2>
          ${state.sessions
            .map(
              (sess) => `<div class="flex items-center justify-between bg-dark-surface-container-high/50 rounded-sm p-gutter-sm">
                <div>
                  <div class="text-body-md font-medium">${escapeHtml(sess.device)}</div>
                  <div class="font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(sess.meta)}</div>
                </div>
                ${
                  sess.status === "CURRENT"
                    ? `<span class="font-label text-[10px] text-dark-secondary px-2 py-1 rounded-sm bg-dark-primary/20">CURRENT</span>`
                    : `<button data-revoke-session="${sess.id}" class="font-label text-[10px] text-red-300 hover:text-red-200 px-2 py-1 rounded-sm bg-red-500/15">REVOKE</button>`
                }
              </div>`
            )
            .join("")}
        </section>

        <section class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md font-semibold">Recent Account Activity</h2>
          <div class="flex flex-col gap-gutter-xs">
            ${state.auditLog
              .map(
                (entry) => `<div class="flex items-center justify-between bg-dark-surface-container-high/40 rounded-sm px-gutter-sm py-2">
                  <span class="text-body-md">${escapeHtml(entry.action)}</span>
                  <span class="font-label text-[10px] text-dark-on-surface-variant">${escapeHtml(entry.timeLabel)}</span>
                </div>`
              )
              .join("")}
          </div>
        </section>
      </div>
    </div>
  `;
}

// --- VIEW 8: Sign In ---

function renderSignInView() {
  return `
    <div class="min-h-screen flex items-center justify-center p-page-margin bg-dark-surface">
      <div class="${GLASS_CARD} w-full max-w-md p-gutter-xl flex flex-col gap-gutter-lg">
        <div class="flex items-center gap-gutter-sm">
          <div class="w-10 h-10 rounded-md bg-dark-primary text-dark-on-primary flex items-center justify-center font-headline font-bold">AN</div>
          <div>
            <h1 class="font-headline text-headline-md font-semibold">Sign In · AI Nexus</h1>
            <p class="font-label text-[11px] text-dark-on-surface-variant">Local Demo Workspace (No Cloud Auth Required)</p>
          </div>
        </div>
        <form data-form="sign-in" class="flex flex-col gap-gutter-md">
          <label class="flex flex-col gap-1">
            <span class="font-label text-[11px] text-dark-on-surface-variant">EMAIL ADDRESS</span>
            <input id="signin-email" type="email" value="${escapeHtml(ui.signInEmail)}" class="bg-dark-surface-container-high rounded-sm px-gutter-sm py-2 text-body-md focus:outline-none focus:ring-1 focus:ring-dark-primary" required />
          </label>
          <label class="flex flex-col gap-1">
            <span class="font-label text-[11px] text-dark-on-surface-variant">PASSWORD</span>
            <div class="relative flex items-center bg-dark-surface-container-high rounded-sm">
              <input id="signin-password" type="${ui.showPassword ? "text" : "password"}" value="${escapeHtml(ui.signInPassword)}" class="flex-1 bg-transparent px-gutter-sm py-2 text-body-md focus:outline-none" required />
              <button type="button" data-action="toggle-password" class="px-gutter-sm text-dark-on-surface-variant hover:text-dark-on-surface">${ui.showPassword ? ICONS.eyeOff : ICONS.eye}</button>
            </div>
          </label>
          <button type="submit" class="bg-dark-primary text-dark-on-primary font-label text-label-sm font-medium py-2.5 rounded-sm hover:opacity-90 transition">Sign In to Workspace</button>
        </form>
        <button data-action="passkey-signin" class="bg-dark-surface-container-high hover:bg-dark-surface-bright text-dark-on-surface font-label text-label-sm py-2.5 rounded-sm flex items-center justify-center gap-2 transition">
          ${ICONS.key} Continue with Hardware Passkey
        </button>
      </div>
    </div>
  `;
}

// --- Command Palette & Dialog Modals ---

function renderCommandModal() {
  const el = document.getElementById("command-modal");
  if (!el) return;
  if (!ui.commandOpen) {
    el.className = "hidden";
    el.innerHTML = "";
    return;
  }

  const actions = [
    { label: "Go to Dashboard", hint: "VIEW", run: "nav:dashboard" },
    { label: "Go to AI Chat Workspace", hint: "VIEW", run: "nav:chat" },
    { label: "Go to Task Queue", hint: "VIEW", run: "nav:tasks" },
    { label: "Go to Asset Library", hint: "VIEW", run: "nav:assets" },
    { label: "Go to Analytics & Metrics", hint: "VIEW", run: "nav:analytics" },
    { label: "Go to Workspace Settings", hint: "VIEW", run: "nav:settings" },
    { label: "Go to User Profile", hint: "VIEW", run: "nav:profile" },
    { label: "Ask Wikipedia: Quantum computing", hint: "WIKI", run: "preset:What is quantum computing?" },
    { label: "Toggle Liquid Glass Shader", hint: "THEME", run: "toggle:shader" },
  ].filter((a) =>
    a.label.toLowerCase().includes(ui.commandQuery.toLowerCase())
  );

  el.className =
    "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 p-4";
  el.innerHTML = `
    <div class="${GLASS_CARD} w-full max-w-lg overflow-hidden">
      <div class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm border-b border-white/10">
        ${ICONS.search}
        <input id="cmd-input" type="text" value="${escapeHtml(ui.commandQuery)}" placeholder="Jump to a view or action..." class="flex-1 bg-transparent text-body-md text-dark-on-surface focus:outline-none" />
        <button data-action="close-command" class="text-dark-on-surface-variant hover:text-dark-on-surface">${ICONS.x}</button>
      </div>
      <div class="max-h-72 overflow-y-auto p-gutter-xs flex flex-col gap-0.5">
        ${actions
          .map(
            (a) => `<button data-cmd="${escapeHtml(a.run)}" class="w-full flex items-center justify-between px-gutter-md py-2.5 rounded-sm text-left text-body-md hover:bg-dark-primary/20 transition">
              <span>${escapeHtml(a.label)}</span>
              <span class="font-label text-[10px] text-dark-secondary">${a.hint}</span>
            </button>`
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderDialogModal() {
  const el = document.getElementById("dialog-modal");
  if (!el) return;
  if (!ui.dialog) {
    el.className = "hidden";
    el.innerHTML = "";
    return;
  }

  const isPurge = ui.dialog.type === "purge";
  el.className =
    "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4";
  el.innerHTML = `
    <div class="${GLASS_CARD} w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md">
      <div class="flex items-center justify-between">
        <h2 class="font-title text-headline-md font-semibold">${isPurge ? "Purge Local Cache?" : "Plan & Billing Details"}</h2>
        <button data-action="close-dialog" class="text-dark-on-surface-variant hover:text-dark-on-surface">${ICONS.x}</button>
      </div>
      <p class="text-body-md text-dark-on-surface-variant leading-relaxed">
        ${
          isPurge
            ? "This resets your threads, tasks, profile edits, and settings back to the original data.json defaults."
            : "This standalone demo uses the free public Wikipedia Summary API directly from your browser. There are no API keys, subscriptions, or token charges."
        }
      </p>
      <div class="flex justify-end gap-gutter-xs">
        <button data-action="close-dialog" class="bg-dark-surface-container-high px-gutter-md py-2 rounded-sm font-label text-[11px]">CLOSE</button>
        ${
          isPurge
            ? `<button data-action="confirm-purge" class="bg-red-500/80 hover:bg-red-500 text-white px-gutter-md py-2 rounded-sm font-label text-[11px]">RESET WORKSPACE</button>`
            : ""
        }
      </div>
    </div>
  `;
}

// --- Main Render Function ---

function render() {
  const app = document.getElementById("app");
  if (!app || !state) return;

  // Remember focus/cursor so typing in search inputs never loses focus
  const activeId = document.activeElement?.id;
  const selStart = document.activeElement?.selectionStart;

  if (!state.signedIn || state.route === "signin") {
    app.innerHTML = renderSignInView();
  } else {
    let viewHtml = "";
    switch (state.route) {
      case "chat":
        viewHtml = renderChatView();
        break;
      case "tasks":
        viewHtml = renderTasksView();
        break;
      case "assets":
        viewHtml = renderAssetsView();
        break;
      case "analytics":
        viewHtml = renderAnalyticsView();
        break;
      case "settings":
        viewHtml = renderSettingsView();
        break;
      case "profile":
        viewHtml = renderProfileView();
        break;
      default:
        viewHtml = renderDashboardView();
    }

    app.innerHTML = `
      <div class="min-h-screen flex flex-col md:flex-row bg-gradient-to-tr from-dark-background via-dark-surface-container to-dark-surface-bright text-dark-on-surface overflow-x-hidden">
        ${renderNavRail()}
        <main class="flex-1 min-w-0 p-3.5 sm:p-5 md:p-page-margin pb-24 md:pb-page-margin flex flex-col">${viewHtml}</main>
      </div>
    `;
  }

  applyGlassShaderClass();

  // Restore focus after re-render
  if (activeId) {
    const el = document.getElementById(activeId);
    if (el && typeof el.focus === "function") {
      el.focus();
      if (typeof selStart === "number" && typeof el.setSelectionRange === "function") {
        try {
          el.setSelectionRange(selStart, selStart);
        } catch {
          // Ignore for input types that do not support selectionRange
        }
      }
    }
  }
}

// --- Event Delegation (Single clean listener for clicks, inputs, submits) ---

document.addEventListener("click", (e) => {
  const target = e.target.closest(
    "[data-nav],[data-action],[data-toggle],[data-preset],[data-copy],[data-select-thread],[data-delete-thread],[data-remove-ctx],[data-target],[data-toggle-task],[data-open-task],[data-select-task],[data-delete-task],[data-task-filter],[data-toggle-pause],[data-rerun-task],[data-toggle-auto],[data-open-asset],[data-select-asset],[data-asset-filter],[data-asset-tag],[data-reuse-prompt],[data-use-asset],[data-range],[data-bar-idx],[data-setting-toggle],[data-notif-toggle],[data-revoke-session],[data-cmd]"
  );

  // Close command palette / dialog if clicking outside backdrop
  if (e.target.id === "command-modal") {
    toggleCommandPalette(false);
    return;
  }
  if (e.target.id === "dialog-modal") {
    closeDialog();
    return;
  }

  if (!target || !state) return;

  if (target.dataset.nav) {
    if (target.dataset.selectAsset) state.selectedAssetId = target.dataset.selectAsset;
    navigate(target.dataset.nav);
    return;
  }

  if (target.dataset.cmd) {
    const cmd = target.dataset.cmd;
    if (cmd.startsWith("nav:")) navigate(cmd.slice(4));
    else if (cmd.startsWith("preset:")) {
      toggleCommandPalette(false);
      navigate("chat");
      sendPrompt(cmd.slice(7));
    } else if (cmd === "toggle:shader") {
      state.settings.glassShaderEnabled = !state.settings.glassShaderEnabled;
      saveState();
      toggleCommandPalette(false);
      render();
      showToast(`Glass shader ${state.settings.glassShaderEnabled ? "enabled" : "disabled"}`);
    }
    return;
  }

  if (target.dataset.preset) {
    sendPrompt(target.dataset.preset);
    return;
  }

  if (target.dataset.copy) {
    navigator.clipboard?.writeText(target.dataset.copy).then(() => {
      showToast("Copied snippet to clipboard", "success");
    });
    return;
  }

  if (target.dataset.toggle) {
    const key = target.dataset.toggle;
    if (key === "ctx") state.chatControls.ctxAttached = !state.chatControls.ctxAttached;
    if (key === "memory") state.chatControls.memory = !state.chatControls.memory;
    if (key === "streaming") state.settings.streamingEnabled = !state.settings.streamingEnabled;
    if (key === "mode") {
      const order = ["SYNTHESIS", "REFACTOR", "PLAN", "ANALYZE"];
      const current = state.chatControls.mode === "PRO" ? "SYNTHESIS" : state.chatControls.mode;
      const next = order[(order.indexOf(current) + 1) % order.length];
      state.chatControls.mode = next;
    }
    saveState();
    render();
    return;
  }

  if (target.dataset.deleteThread) {
    e.stopPropagation();
    const id = target.dataset.deleteThread;
    if (state.threads.length <= 1) return;
    state.threads = state.threads.filter((t) => t.id !== id);
    if (state.activeThreadId === id) state.activeThreadId = state.threads[0].id;
    saveState();
    render();
    showToast("Thread deleted");
    return;
  }

  if (target.dataset.selectThread) {
    state.activeThreadId = target.dataset.selectThread;
    saveState();
    render();
    return;
  }

  if (target.dataset.removeCtx) {
    state.contextSources = state.contextSources.filter((c) => c.id !== target.dataset.removeCtx);
    saveState();
    render();
    return;
  }

  if (target.dataset.target) {
    state.chatControls.outputTarget = target.dataset.target;
    saveState();
    render();
    showToast(`Output target set to ${target.dataset.target}`);
    return;
  }

  if (target.dataset.toggleTask) {
    e.stopPropagation();
    const task = state.tasks.find((t) => t.id === target.dataset.toggleTask);
    if (!task) return;
    if (task.status === "DONE") {
      task.status = "QUEUED";
      task.progress = 50;
    } else {
      task.status = "DONE";
      task.progress = 100;
    }
    saveState();
    render();
    return;
  }

  if (target.dataset.openTask) {
    state.selectedTaskId = target.dataset.openTask;
    navigate("tasks");
    return;
  }

  if (target.dataset.deleteTask) {
    e.stopPropagation();
    state.tasks = state.tasks.filter((t) => t.id !== target.dataset.deleteTask);
    if (state.selectedTaskId === target.dataset.deleteTask) {
      state.selectedTaskId = state.tasks[0]?.id || "";
    }
    saveState();
    render();
    showToast("Task removed");
    return;
  }

  if (target.dataset.selectTask) {
    state.selectedTaskId = target.dataset.selectTask;
    render();
    return;
  }

  if (target.dataset.taskFilter) {
    ui.taskFilter = target.dataset.taskFilter;
    render();
    return;
  }

  if (target.dataset.togglePause) {
    const task = state.tasks.find((t) => t.id === target.dataset.togglePause);
    if (!task) return;
    task.status = task.status === "RUNNING" ? "QUEUED" : "RUNNING";
    task.logs.push(`[${nowLogStamp()}] Task ${task.status === "RUNNING" ? "resumed" : "paused"}`);
    saveState();
    render();
    return;
  }

  if (target.dataset.rerunTask) {
    const task = state.tasks.find((t) => t.id === target.dataset.rerunTask);
    if (!task) return;
    task.status = "RUNNING";
    task.progress = 15;
    task.logs.push(`[${nowLogStamp()}] Re-run started`);
    saveState();
    render();
    const tick = setInterval(() => {
      const current = state.tasks.find((t) => t.id === task.id);
      if (!current) {
        clearInterval(tick);
        return;
      }
      current.progress = Math.min(100, current.progress + 25);
      if (current.progress >= 100) {
        current.status = "DONE";
        current.logs.push(`[${nowLogStamp()}] Completed cleanly`);
        clearInterval(tick);
        showToast(`Completed: ${current.title}`, "success");
      }
      saveState();
      render();
    }, 350);
    return;
  }

  if (target.dataset.toggleAuto) {
    const auto = state.automations.find((a) => a.id === target.dataset.toggleAuto);
    if (!auto) return;
    auto.enabled = !auto.enabled;
    saveState();
    render();
    showToast(`${auto.name} ${auto.enabled ? "enabled" : "paused"}`);
    return;
  }

  if (target.dataset.openAsset) {
    state.selectedAssetId = target.dataset.openAsset;
    navigate("assets");
    return;
  }

  if (target.dataset.selectAsset) {
    state.selectedAssetId = target.dataset.selectAsset;
    render();
    return;
  }

  if (target.dataset.assetFilter) {
    ui.assetFilter = target.dataset.assetFilter;
    render();
    return;
  }

  if (target.dataset.assetTag) {
    ui.assetTag = target.dataset.assetTag;
    render();
    return;
  }

  if (target.dataset.reusePrompt) {
    ui.promptDraft = target.dataset.reusePrompt;
    navigate("chat");
    return;
  }

  if (target.dataset.useAsset) {
    const asset = state.assets.find((a) => a.id === target.dataset.useAsset);
    if (asset) {
      state.contextSources.unshift({
        id: uid("ctx"),
        name: asset.filename,
        status: "LINKED",
        content: asset.prompt,
      });
      saveState();
      showToast(`Attached ${asset.filename} to Chat context`, "success");
    }
    return;
  }

  if (target.dataset.range) {
    ui.analyticsRange = target.dataset.range;
    ui.selectedBarIdx = 3;
    render();
    return;
  }

  if (target.dataset.barIdx) {
    ui.selectedBarIdx = Number(target.dataset.barIdx);
    render();
    return;
  }

  if (target.dataset.settingToggle) {
    const key = target.dataset.settingToggle;
    state.settings[key] = !state.settings[key];
    saveState();
    render();
    showToast("Setting updated");
    return;
  }

  if (target.dataset.notifToggle) {
    const key = target.dataset.notifToggle;
    state.settings.notifications[key] = !state.settings.notifications[key];
    saveState();
    render();
    return;
  }

  if (target.dataset.revokeSession) {
    state.sessions = state.sessions.filter((s) => s.id !== target.dataset.revokeSession);
    addAudit("Revoked an active device session");
    saveState();
    render();
    showToast("Session revoked");
    return;
  }

  // Named button actions
  switch (target.dataset.action) {
    case "open-command":
      toggleCommandPalette(true);
      break;
    case "close-command":
      toggleCommandPalette(false);
      break;
    case "open-purge":
      openDialog("purge");
      break;
    case "open-billing":
      openDialog("billing");
      break;
    case "close-dialog":
      closeDialog();
      break;
    case "confirm-purge":
      localStorage.removeItem(STORAGE_KEY);
      state = buildInitialState(seedData);
      saveState();
      closeDialog();
      render();
      showToast("Workspace restored to data.json defaults", "success");
      break;
    case "new-thread": {
      const id = uid("thread");
      state.threads.unshift({
        id,
        title: `Topic Research #${state.threads.length + 1}`,
        preview: "Ask Wikipedia anything",
        updatedLabel: "NOW",
        sessionNumber: 42 + state.threads.length,
        messages: [
          {
            id: uid("msg"),
            role: "assistant",
            tag: "WIKIPEDIA · READY",
            text: "Type any topic below and I will fetch a live summary from Wikipedia (free, zero API keys).",
            timestamp: nowTime(),
          },
        ],
      });
      state.activeThreadId = id;
      saveState();
      render();
      break;
    }
    case "toggle-add-ctx":
      ui.showAddContextForm = !ui.showAddContextForm;
      render();
      break;
    case "toggle-new-task":
      ui.showNewTaskForm = !ui.showNewTaskForm;
      render();
      break;
    case "toggle-edit-profile":
      ui.editingProfile = !ui.editingProfile;
      render();
      break;
    case "toggle-password":
      ui.showPassword = !ui.showPassword;
      render();
      break;
    case "sign-out":
      state.signedIn = false;
      state.route = "signin";
      saveState();
      render();
      break;
    case "passkey-signin":
      state.signedIn = true;
      state.route = "dashboard";
      addAudit("Signed in with Hardware Passkey");
      saveState();
      render();
      showToast("Signed in as " + state.profile.name, "success");
      break;
    case "ping-wiki": {
      const t0 = performance.now();
      fetch("https://en.wikipedia.org/api/rest_v1/page/summary/Wikipedia")
        .then(() => {
          wikiLatencyMs = Math.round(performance.now() - t0);
          render();
          showToast(`Wikipedia responded in ${wikiLatencyMs}ms`, "success");
        })
        .catch(() => {
          showToast("Wikipedia ping failed (check network)", "error");
        });
      break;
    }
  }
});

document.addEventListener("input", (e) => {
  const id = e.target.id;
  if (id === "prompt-input") ui.promptDraft = e.target.value;
  else if (id === "chat-search-input") {
    ui.chatSearch = e.target.value;
    render();
  } else if (id === "task-search-input") {
    ui.taskSearch = e.target.value;
    render();
  } else if (id === "asset-search-input") {
    ui.assetSearch = e.target.value;
    render();
  } else if (id === "new-task-title") ui.newTaskTitle = e.target.value;
  else if (id === "ctx-name") ui.newCtxName = e.target.value;
  else if (id === "ctx-content") ui.newCtxContent = e.target.value;
  else if (id === "signin-email") ui.signInEmail = e.target.value;
  else if (id === "signin-password") ui.signInPassword = e.target.value;
  else if (id === "cmd-input") {
    ui.commandQuery = e.target.value;
    renderCommandModal();
    const cmdInput = document.getElementById("cmd-input");
    if (cmdInput) {
      cmdInput.focus();
      cmdInput.setSelectionRange(ui.commandQuery.length, ui.commandQuery.length);
    }
  } else if (id === "workspace-name-input") {
    state.settings.workspaceName = e.target.value;
    saveState();
  } else if (id === "param-temp") {
    state.chatControls.temperature = Number(e.target.value);
    saveState();
    render();
  } else if (id === "param-tokens") {
    state.chatControls.maxTokens = Number(e.target.value);
    saveState();
    render();
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "new-task-priority") {
    ui.newTaskPriority = e.target.value;
  }
  if (e.target.id === "asset-upload-input") {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newAsset = {
        id: uid("asset"),
        title: file.name.replace(/\.[^.]+$/, ""),
        shortTitle: file.name.slice(0, 14),
        filename: file.name,
        category: "UI_ARTIFACT",
        tags: ["#dark-studio"],
        imageUrl: String(reader.result),
        dimensions: "LOCAL",
        format: (file.type.split("/")[1] || "IMG").toUpperCase(),
        sizeMb: Number((file.size / 1024 / 1024).toFixed(2)) || 0.1,
        ageLabel: "Just now",
        seed: String(Math.floor(1000000 + Math.random() * 8999999)),
        engine: "UPLOAD",
        palette: ["#0E181E", "#1F74FF", "#8FBAFF", "#FFFFFF"],
        prompt: "Uploaded directly from your computer (stored in browser).",
      };
      state.assets.unshift(newAsset);
      state.selectedAssetId = newAsset.id;
      saveState();
      render();
      showToast(`Uploaded ${file.name}`, "success");
    };
    reader.readAsDataURL(file);
  }
});

document.addEventListener("submit", (e) => {
  const formType = e.target.dataset.form;
  if (!formType) return;
  e.preventDefault();

  if (formType === "send-prompt") {
    sendPrompt();
  } else if (formType === "add-context") {
    if (!ui.newCtxName.trim()) return;
    state.contextSources.unshift({
      id: uid("ctx"),
      name: ui.newCtxName.trim(),
      status: "LINKED",
      content: ui.newCtxContent.trim() || "Attached workspace reference",
    });
    ui.newCtxName = "";
    ui.newCtxContent = "";
    ui.showAddContextForm = false;
    saveState();
    render();
    showToast("Context source attached", "success");
  } else if (formType === "new-task") {
    if (!ui.newTaskTitle.trim()) return;
    const task = {
      id: uid("task"),
      title: ui.newTaskTitle.trim(),
      subtitle: "Queued locally · Waiting to start",
      status: "QUEUED",
      priority: ui.newTaskPriority,
      progress: 10,
      durationLabel: "00m",
      completedMetric: "10%",
      framesLabel: "0 / 1 STEPS",
      logs: [`[${nowLogStamp()}] Task created in local queue`],
    };
    state.tasks.unshift(task);
    state.selectedTaskId = task.id;
    ui.newTaskTitle = "";
    ui.showNewTaskForm = false;
    saveState();
    render();
    showToast("New task added", "success");
  } else if (formType === "save-profile") {
    state.profile.name = document.getElementById("prof-name")?.value.trim() || state.profile.name;
    state.profile.role = document.getElementById("prof-role")?.value.trim() || state.profile.role;
    state.profile.email = document.getElementById("prof-email")?.value.trim() || state.profile.email;
    ui.editingProfile = false;
    addAudit("Updated profile details");
    saveState();
    render();
    showToast("Profile saved", "success");
  } else if (formType === "sign-in") {
    state.signedIn = true;
    state.route = "dashboard";
    addAudit(`Signed in as ${ui.signInEmail}`);
    saveState();
    render();
    showToast("Welcome back to " + state.settings.workspaceName, "success");
  }
});

// Keyboard shortcuts: Cmd/Ctrl + K opens Command Palette, Escape closes modals
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    toggleCommandPalette();
  } else if (e.key === "Escape") {
    if (ui.commandOpen) toggleCommandPalette(false);
    if (ui.dialog) closeDialog();
  }
});

// --- Boot the App ---

async function boot() {
  try {
    const res = await fetch("./data.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    seedData = await res.json();
    state = loadSavedState(seedData);
    render();
  } catch (err) {
    const app = document.getElementById("app");
    if (app) {
      app.innerHTML = `
        <div class="min-h-screen flex items-center justify-center p-6">
          <div class="${GLASS_CARD} max-w-md p-6 flex flex-col gap-3">
            <h1 class="font-headline text-headline-md font-semibold">Open with a local server</h1>
            <p class="text-body-md text-dark-on-surface-variant leading-relaxed">
              Your browser blocked loading <span class="font-label text-dark-secondary">data.json</span> directly from disk.
              Open this folder using VS Code <strong>Live Server</strong> or run
              <span class="font-label text-dark-secondary">npx serve html-version</span>.
            </p>
            <p class="font-label text-[11px] text-red-300">${escapeHtml(err?.message || "Failed to load data.json")}</p>
          </div>
        </div>
      `;
    }
  }
}

boot();
