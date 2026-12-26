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
  slidersSm: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>',
  activity: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>',
  activitySm: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>',
  listChecks: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>',
  listChecksSm: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>',
  square: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>',
  checkCircle: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
  monitor: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>',
  arrowRight: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  keyRound: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></svg>',
};

// Reusable Glass Card & Well classes (matches live preview GlassUI.tsx tokens 1:1)
const GLASS_CARD =
  "glass-surface bg-dark-on-surface/5 border border-dark-on-surface-variant/30 rounded-md shadow-glass-card backdrop-blur-2xl";
const GLASS_WELL =
  "glass-surface bg-dark-on-surface/5 border border-dark-on-surface-variant/30 rounded p-gutter-sm shadow-glass-subtle transition-colors duration-150";
const GLASS_WELL_ACTIVE =
  "glass-surface bg-dark-primary/20 border border-dark-primary/50 rounded p-gutter-sm shadow-glass-subtle transition-colors duration-150";
const GLASS_SUBTLE =
  "glass-surface bg-dark-background/50 border border-dark-on-surface-variant/40 backdrop-blur-md rounded shadow-glass-subtle";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-dark-primary text-dark-on-primary font-body text-label-lg font-medium border border-dark-primary hover:bg-dark-primary-container transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-dark-surface-container-high/80 text-dark-on-surface font-body text-label-lg font-medium border border-dark-outline-variant hover:border-dark-outline transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0";

function renderSectionHeader(title, iconHtml = "", rightHtml = "") {
  return `
    <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
      <div class="flex items-center gap-gutter-sm min-w-0">
        ${iconHtml}
        <h2 class="font-title text-title-md font-semibold text-dark-on-surface truncate">${escapeHtml(title)}</h2>
      </div>
      ${rightHtml ? `<div class="flex items-center gap-gutter-xs shrink-0">${rightHtml}</div>` : ""}
    </header>
  `;
}

function renderLabelBadge(text, active = false, extraClass = "") {
  return `<span class="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm whitespace-nowrap shrink-0 ${
    active
      ? "text-dark-on-surface bg-dark-primary/20 border border-dark-primary/50"
      : "text-dark-on-surface-variant bg-dark-on-surface/5 border border-dark-on-surface-variant/30"
  } ${extraClass}">${escapeHtml(text)}</span>`;
}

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
  assetTag: null,
  assetSearch: "",
  settingsSearch: "",
  profileSearch: "",
  editingWorkspaceName: false,
  draftWorkspaceName: "",
  analyticsRange: "7D",
  selectedBarIdx: 3,
  usWestMs: 38,
  euCentralMs: 54,
  pinging: false,
  showAddContextForm: false,
  newCtxName: "",
  newCtxContent: "",
  editingProfile: false,
  showPassword: false,
  signInEmail: "alex@ainexus.studio",
  signInPassword: "nexus-studio-demo",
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
      mode: "SYNTHESIS",
      memory: true,
      temperature: 0.75,
      maxTokens: 4096,
      outputTarget: "TSX",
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

function isStaleImageUrl(url) {
  return typeof url === "string" && url.includes("lh3.googleusercontent.com/aida/");
}

function loadSavedState(seed) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState(seed);
    const parsed = JSON.parse(raw);

    const seedAssetUrlById = new Map((seed.assets || []).map((a) => [a.id, a.imageUrl]));
    const seedMsgUrlById = new Map();
    for (const t of seed.threads || []) {
      for (const m of t.messages || []) {
        if (m.artifact?.imageUrl) {
          seedMsgUrlById.set(m.id, m.artifact.imageUrl);
        }
      }
    }

    const base = buildInitialState(seed);
    const rawAssets = Array.isArray(parsed.assets) ? parsed.assets : base.assets;
    const migratedAssets = rawAssets.map((asset) =>
      isStaleImageUrl(asset?.imageUrl)
        ? { ...asset, imageUrl: seedAssetUrlById.get(asset.id) || "" }
        : asset
    );

    const rawThreads = Array.isArray(parsed.threads) ? parsed.threads : base.threads;
    const migratedThreads = rawThreads.map((thread) => ({
      ...thread,
      messages: (thread.messages || []).map((msg) => {
        if (msg?.artifact && isStaleImageUrl(msg.artifact.imageUrl)) {
          const replacement =
            seedMsgUrlById.get(msg.id) ||
            (msg.artifact.assetId ? seedAssetUrlById.get(msg.artifact.assetId) : undefined);
          return { ...msg, artifact: { ...msg.artifact, imageUrl: replacement } };
        }
        return msg;
      }),
    }));

    const mergedProfile = { ...seed.profile, ...(parsed.profile || {}) };
    if (isStaleImageUrl(mergedProfile.avatarUrl)) {
      mergedProfile.avatarUrl = seed.profile.avatarUrl;
    }

    return {
      ...base,
      ...parsed,
      assets: migratedAssets,
      threads: migratedThreads,
      settings: { ...seed.settings, ...(parsed.settings || {}) },
      profile: mergedProfile,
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
    { id: "tasks", label: "Task Queue", shortLabel: "Tasks", icon: "listChecks" },
    { id: "assets", label: "Asset Library", shortLabel: "Assets", icon: "images" },
    { id: "analytics", label: "Analytics", shortLabel: "Metrics", icon: "activity" },
  ];

  return `
    <!-- Desktop Fixed Left Navigation Rail (lg+) -->
    <aside aria-label="Primary Navigation" class="hidden lg:flex fixed inset-y-0 left-0 w-16 h-[100dvh] overflow-y-auto bg-dark-background/80 backdrop-blur-md border-r border-dark-on-surface-variant/30 flex-col items-center justify-between gap-gutter-md py-gutter-lg z-30">
      <div class="flex flex-col items-center gap-gutter-lg shrink-0">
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

      <div class="flex flex-col items-center gap-gutter-sm shrink-0">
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

    <!-- Mobile & Tablet Fixed Bottom Navigation Bar (< lg) -->
    <nav aria-label="Mobile and Tablet Navigation" class="mobile-bottom-nav lg:hidden fixed bottom-0 inset-x-0 z-40 bg-dark-background/95 backdrop-blur-xl border-t border-dark-on-surface-variant/30 px-2 pt-1.5 shadow-[0_-4px_24px_rgba(0,0,0,0.45)]">
      <div class="max-w-xl mx-auto grid grid-cols-5 gap-1">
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
      </div>
    </nav>
  `;
}

function renderHeader(title, searchPlaceholder = "Command slot...", searchOpts = null) {
  const hasSearch = Boolean(searchOpts && searchOpts.id);
  return `
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm md:gap-gutter-md pb-gutter-sm md:pb-gutter-md mb-gutter-md md:mb-gutter-lg border-b border-dark-on-surface-variant/30">
      <div class="flex items-center justify-between gap-gutter-sm min-w-0 flex-1">
        <div class="flex items-center gap-gutter-sm min-w-0">
          <button data-nav="dashboard" aria-label="AI Nexus Studio Home" class="lg:hidden w-8 h-8 rounded bg-dark-primary/20 border border-dark-primary/50 text-dark-secondary flex items-center justify-center shrink-0">${ICONS.box}</button>
          <h1 class="font-headline text-[19px] leading-tight sm:text-headline-lg font-semibold text-dark-on-surface truncate">${escapeHtml(title)}</h1>
        </div>
        <div class="flex md:hidden items-center gap-1.5 shrink-0">
          ${
            !hasSearch
              ? `<button data-action="open-command" aria-label="Open search" class="w-9 h-9 rounded bg-dark-background/60 border border-dark-on-surface-variant/30 text-dark-on-surface flex items-center justify-center active:scale-95">${ICONS.search}</button>`
              : ""
          }
          <button data-nav="settings" aria-label="Settings" class="w-9 h-9 rounded border flex items-center justify-center active:scale-95 ${state.route === "settings" ? "bg-dark-primary border-dark-secondary text-dark-on-primary" : "bg-dark-background/60 border-dark-on-surface-variant/30 text-dark-on-surface-variant"}">${ICONS.sliders}</button>
          <button data-nav="profile" aria-label="User Profile" class="w-9 h-9 rounded-full border flex items-center justify-center active:scale-95 ${state.route === "profile" ? "bg-dark-primary border-dark-secondary text-dark-on-primary" : "bg-dark-on-surface/15 border-dark-on-surface-variant/30 text-dark-on-surface-variant"}">${ICONS.user}</button>
        </div>
      </div>

      <div class="${hasSearch ? "flex" : "hidden md:flex"} items-center gap-gutter-sm w-full md:w-auto shrink-0">
        ${
          hasSearch
            ? `<div class="w-full md:w-60 px-gutter-md py-2 md:py-gutter-sm rounded bg-dark-background/50 backdrop-blur-md border border-dark-on-surface-variant/40 focus-within:border-dark-outline flex items-center justify-between gap-gutter-sm shadow-glass-subtle transition-colors">
                <div class="flex items-center gap-gutter-sm flex-1 min-w-0">
                  <span class="text-dark-on-surface shrink-0">${ICONS.search}</span>
                  <input
                    id="${escapeHtml(searchOpts.id)}"
                    type="text"
                    value="${escapeHtml(searchOpts.value || "")}"
                    placeholder="${escapeHtml(searchPlaceholder)}"
                    aria-label="${escapeHtml(searchPlaceholder)}"
                    class="w-full bg-transparent font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none"
                  />
                </div>
                <button data-action="open-command" aria-label="Open command palette" class="hidden sm:inline-flex font-label text-label-sm text-dark-on-surface px-gutter-xs rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer shrink-0">⌘K</button>
              </div>`
            : `<button data-action="open-command" class="w-56 px-gutter-md py-gutter-sm rounded bg-dark-background/50 backdrop-blur-md border border-dark-on-surface-variant/40 hover:border-dark-outline flex items-center justify-between gap-gutter-sm shadow-glass-subtle cursor-pointer transition-colors">
                <span class="flex items-center gap-gutter-sm min-w-0">
                  <span class="text-dark-on-surface shrink-0">${ICONS.search}</span>
                  <span class="font-body text-body-md text-dark-on-surface truncate">${escapeHtml(searchPlaceholder)}</span>
                </span>
                <span class="font-label text-label-sm text-dark-on-surface px-gutter-xs rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 shrink-0">⌘K</span>
              </button>`
        }
        <div class="hidden md:flex lg:hidden items-center gap-1.5 shrink-0">
          <button data-nav="settings" aria-label="Settings" title="Settings" class="w-9 h-9 rounded border flex items-center justify-center active:scale-95 transition-colors ${state.route === "settings" ? "bg-dark-primary border-dark-secondary text-dark-on-primary" : "bg-dark-background/60 border-dark-on-surface-variant/30 text-dark-on-surface-variant hover:border-dark-outline hover:text-dark-on-surface"}">${ICONS.sliders}</button>
          <button data-nav="profile" aria-label="User Profile" title="User Profile" class="w-9 h-9 rounded-full border flex items-center justify-center active:scale-95 transition-colors ${state.route === "profile" ? "bg-dark-primary border-dark-secondary text-dark-on-primary" : "bg-dark-on-surface/15 border-dark-on-surface-variant/30 text-dark-on-surface-variant hover:border-dark-outline hover:text-dark-on-surface"}">${ICONS.user}</button>
        </div>
      </div>
    </header>
  `;
}

// --- Shared Message / Artifact Renderer ---

function renderMessageBubble(msg, expanded = false) {
  const modeLabel =
    state.chatControls.mode === "PRO" ? "SYNTHESIS" : state.chatControls.mode;

  if (msg.role === "user") {
    return `
      <div class="p-3 sm:p-gutter-md rounded bg-dark-primary/20 border border-dark-primary/50 flex flex-col gap-gutter-xs self-end ${expanded ? "w-[92%] sm:w-4/5" : "w-[92%] sm:w-11/12 lg:w-4/5"} shadow-glass-subtle backdrop-blur-xl">
        <span class="font-label text-label-sm text-dark-on-surface-variant">YOU · ${escapeHtml(msg.timestamp)}</span>
        <p class="font-body text-body-md text-dark-on-surface whitespace-pre-wrap">${escapeHtml(msg.text)}</p>
      </div>
    `;
  }

  let artifactHtml = "";
  if (msg.artifact) {
    const a = msg.artifact;
    const isWiki = a.type === "wiki";
    const isCode = a.type === "code";
    if (isWiki && a.externalUrl) {
      artifactHtml = `
        <div class="p-gutter-sm rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-md min-w-0">
            ${
              a.imageUrl
                ? renderSafeImg(a.imageUrl, a.title, "w-14 h-14 rounded-sm object-cover shrink-0 border border-dark-on-surface-variant/30", "WIKI")
                : ""
            }
            <div class="flex flex-col gap-gutter-xs min-w-0">
              <span class="font-body text-label-lg font-medium text-dark-on-surface truncate">${escapeHtml(a.title)}</span>
              <span class="font-label text-label-sm text-dark-on-surface-variant truncate">${escapeHtml(a.subtitle || "")}</span>
            </div>
          </div>
          <a href="${escapeHtml(a.externalUrl)}" target="_blank" rel="noopener noreferrer" class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm shrink-0 transition-colors bg-dark-primary text-dark-on-primary hover:bg-dark-primary-container text-center">${escapeHtml(a.actionLabel || "READ WIKI")}</a>
        </div>
      `;
    } else if (isCode) {
      artifactHtml = `
        <button data-nav="assets" ${a.assetId ? `data-select-asset="${escapeHtml(a.assetId)}"` : ""} class="p-gutter-sm rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 flex items-center gap-gutter-md text-left hover:border-dark-outline cursor-pointer transition-colors w-full">
          ${renderSafeImg(a.imageUrl || "", a.title, "w-16 h-16 rounded-sm object-cover shrink-0 border border-dark-on-surface-variant/30", "CODE")}
          <div class="flex flex-col gap-gutter-xs min-w-0">
            <span class="font-body text-label-lg font-medium text-dark-on-surface truncate">${escapeHtml(a.title)}</span>
            <span class="font-label text-label-sm text-dark-on-surface-variant">${escapeHtml(a.subtitle || "")}</span>
          </div>
        </button>
      `;
    } else {
      const actionBtn = a.targetRoute
        ? `<button data-nav="${escapeHtml(a.targetRoute)}" ${a.assetId ? `data-select-asset="${escapeHtml(a.assetId)}"` : ""} class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm shrink-0 transition-colors cursor-pointer bg-dark-on-surface/15 border border-dark-on-surface-variant/30 text-dark-on-surface hover:bg-dark-on-surface/25">${escapeHtml(a.actionLabel || "OPEN")}</button>`
        : "";
      artifactHtml = `
        <div class="p-gutter-sm rounded-sm bg-dark-background/60 border border-dark-on-surface-variant/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm min-w-0">
            ${
              a.imageUrl
                ? `<div class="w-10 h-10 rounded-sm overflow-hidden shrink-0 border border-dark-on-surface-variant/30">${renderSafeImg(a.imageUrl, a.title, "w-10 h-10 object-cover", "ORB")}</div>`
                : `<div class="w-10 h-10 rounded-sm bg-dark-primary/15 text-dark-secondary flex items-center justify-center shrink-0">${ICONS.sparkles}</div>`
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
  }

  const snippetHtml =
    expanded && msg.artifact?.snippetLines?.length
      ? `<div class="p-gutter-sm rounded-sm bg-dark-background/70 border border-dark-on-surface-variant/30 flex flex-col gap-gutter-xs">
          ${msg.artifact.snippetLines
            .map(
              (line, i) =>
                `<span class="font-label text-label-sm ${i === 0 ? "text-dark-tertiary" : "text-dark-on-surface-variant"}">${escapeHtml(line)}</span>`
            )
            .join("")}
        </div>`
      : "";

  const copyPayload = msg.artifact?.snippetLines?.join("\n") || msg.text || "";
  const actionsHtml =
    expanded && !msg.error && msg.text
      ? `<div class="flex flex-wrap items-center gap-gutter-xs">
          <button data-copy="${escapeHtml(copyPayload)}" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-sm bg-dark-on-surface/10 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer transition-colors">COPY SNIPPET</button>
          <button data-action="sync-workspace" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-sm bg-dark-primary/20 border border-dark-primary/50 hover:bg-dark-primary/30 cursor-pointer transition-colors">SYNC TO WORKSPACE</button>
        </div>`
      : "";

  return `
    <div class="p-3 sm:p-gutter-md rounded border flex flex-col gap-gutter-sm w-full sm:w-11/12 shadow-glass-subtle backdrop-blur-xl ${
      msg.error
        ? "bg-red-950/30 border-red-400/50"
        : "bg-dark-on-surface/5 border-dark-on-surface-variant/30"
    }">
      <div class="flex items-center justify-between gap-2">
        <span class="font-label text-label-sm text-dark-on-surface-variant truncate">${escapeHtml(msg.tag || `AI NEXUS · ${modeLabel}`)}</span>
        <span class="font-label text-label-sm text-dark-secondary tabular-nums shrink-0">${msg.latencyMs ? `${msg.latencyMs}ms` : isSending ? "STREAMING" : "APPLIED"}</span>
      </div>
      <p class="font-body text-body-md text-dark-on-surface leading-relaxed whitespace-pre-wrap">${escapeHtml(msg.text)}</p>
      ${artifactHtml}
      ${snippetHtml}
      ${actionsHtml}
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
              <button data-nav="chat" title="Open AI Chat Workspace" class="group inline-flex items-center gap-1.5 min-w-0 text-left font-title text-title-md font-semibold text-dark-on-surface hover:text-dark-secondary transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary">
                <span class="truncate">Main AI Chat / Prompt Interface</span>
                <span class="text-[12px] text-dark-on-surface-variant opacity-60 group-hover:opacity-100 group-hover:text-dark-secondary group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true">↗</span>
              </button>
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
        <div class="col-span-12 md:col-span-6 lg:col-span-3 flex flex-col gap-gutter-md">
          <!-- Recent Activity / Task List -->
          <article class="${GLASS_CARD} p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <button data-nav="tasks" title="Open Task Queue" class="group inline-flex items-center gap-1.5 min-w-0 text-left font-title text-title-md font-semibold text-dark-on-surface hover:text-dark-secondary transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary">
                <span class="truncate">Recent Activity / Task List</span>
                <span class="text-[12px] text-dark-on-surface-variant opacity-60 group-hover:opacity-100 group-hover:text-dark-secondary group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true">↗</span>
              </button>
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
              <button data-nav="analytics" title="Open Analytics & Metrics" class="group inline-flex items-center gap-1.5 min-w-0 text-left font-title text-title-md font-semibold text-dark-on-surface hover:text-dark-secondary transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary">
                <span class="truncate">User Metrics</span>
                <span class="text-[12px] text-dark-on-surface-variant opacity-60 group-hover:opacity-100 group-hover:text-dark-secondary group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true">↗</span>
              </button>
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
        <div class="col-span-12 md:col-span-6 lg:col-span-3 flex flex-col gap-gutter-md">
          <!-- System Status -->
          <article class="${GLASS_CARD} p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header class="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <button data-nav="analytics" title="Open System Health & Latency" class="group inline-flex items-center gap-1.5 min-w-0 text-left font-title text-title-md font-semibold text-dark-on-surface hover:text-dark-secondary transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary">
                <span class="truncate">System Status</span>
                <span class="text-[12px] text-dark-on-surface-variant opacity-60 group-hover:opacity-100 group-hover:text-dark-secondary group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true">↗</span>
              </button>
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
              <button data-nav="assets" title="Open Asset Library" class="group inline-flex items-center gap-1.5 min-w-0 text-left font-title text-title-md font-semibold text-dark-on-surface hover:text-dark-secondary transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary">
                <span class="truncate">Generated Asset Gallery</span>
                <span class="text-[12px] text-dark-on-surface-variant opacity-60 group-hover:opacity-100 group-hover:text-dark-secondary group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true">↗</span>
              </button>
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
  const modeLabel =
    state.chatControls.mode === "PRO" ? "SYNTHESIS" : state.chatControls.mode;

  return `
    <div class="flex flex-col">
      ${renderHeader("AI Chat Workspace", "Command slot...")}

      <!-- 12-Column Chat Bento Grid (3 / 6 / 3) — Chat shown first on mobile -->
      <section aria-label="Chat Bento Grid Modules" class="grid grid-cols-12 gap-gutter-md items-start">
        <!-- LEFT RAIL STACK (3 cols): Thread History + Prompt Presets + Active Engine -->
        <div class="order-2 lg:order-1 col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader("Thread History")}
            <div class="flex flex-col gap-gutter-sm max-h-80 overflow-y-auto pr-0.5">
              ${state.threads
                .map((thread) => {
                  const isActive = thread.id === activeThread?.id;
                  return `<div class="${isActive ? GLASS_WELL_ACTIVE : GLASS_WELL} flex items-center justify-between gap-2 hover:border-dark-outline">
                    <button data-select-thread="${thread.id}" class="flex-1 min-w-0 text-left flex flex-col gap-gutter-xs cursor-pointer">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-body text-label-lg font-medium text-dark-on-surface truncate">${escapeHtml(thread.title)}</span>
                        <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums shrink-0">${escapeHtml(thread.updatedLabel)}</span>
                      </div>
                      <span class="font-body text-body-md text-dark-on-surface-variant truncate">${escapeHtml(thread.preview)}</span>
                    </button>
                    ${
                      state.threads.length > 1
                        ? `<button data-delete-thread="${thread.id}" aria-label="Delete ${escapeHtml(thread.title)}" class="shrink-0 p-1.5 rounded bg-dark-background/70 text-dark-on-surface-variant hover:text-red-300 border border-dark-on-surface-variant/20 transition-colors cursor-pointer">${ICONS.trash}</button>`
                        : ""
                    }
                  </div>`;
                })
                .join("")}
            </div>
            <button data-action="new-thread" class="${BTN_SECONDARY} w-full">
              ${ICONS.plus}
              <span>New Thread</span>
            </button>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader("Prompt Presets")}
            <div class="grid grid-cols-2 gap-gutter-sm">
              <button data-preset-mode="SYNTHESIS" data-preset-text="What is quantum computing?" class="text-left cursor-pointer">
                <div class="${modeLabel === "SYNTHESIS" ? GLASS_WELL_ACTIVE : GLASS_WELL} flex flex-col gap-gutter-xs hover:border-dark-outline">
                  <span class="text-dark-on-surface">${ICONS.fileText}</span>
                  <span class="font-label text-label-sm text-dark-on-surface-variant">QUANTUM</span>
                </div>
              </button>
              <button data-preset-mode="REFACTOR" data-preset-text="Explain artificial intelligence" class="text-left cursor-pointer">
                <div class="${modeLabel === "REFACTOR" ? GLASS_WELL_ACTIVE : GLASS_WELL} flex flex-col gap-gutter-xs hover:border-dark-outline">
                  <span class="text-dark-on-surface">${ICONS.code2}</span>
                  <span class="font-label text-label-sm text-dark-on-surface-variant">AI TOPIC</span>
                </div>
              </button>
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader(
              "Active Engine",
              "",
              `<span class="font-label text-label-sm text-dark-secondary">FREE</span>`
            )}
            <div class="${GLASS_WELL} flex items-center justify-between">
              <span class="font-body text-label-lg text-dark-on-surface">Wikipedia API</span>
              <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">LIVE</span>
            </div>
          </article>
        </div>

        <!-- CENTER FOCAL STREAM (6 cols): Main AI Chat / Prompt Interface -->
        <article class="order-1 lg:order-2 col-span-12 lg:col-span-6 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
          ${renderSectionHeader(
            "Main AI Chat / Prompt Interface",
            `<span class="text-dark-on-surface shrink-0">${ICONS.terminal}</span>`,
            renderLabelBadge(`SESSION #${activeThread?.sessionNumber || 42}`, true)
          )}

          <div class="flex flex-wrap items-center gap-gutter-xs">
            <span class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-full bg-dark-on-surface/15 border border-dark-on-surface-variant/30">
              CTX: WORKSPACE (${state.contextSources.length})
            </span>
            <button data-toggle="mode" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-full bg-dark-on-surface/15 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer transition-colors">
              MODE: ${escapeHtml(modeLabel)}
            </button>
            <button data-toggle="memory" class="font-label text-label-sm text-dark-on-surface px-gutter-sm py-gutter-xs rounded-full bg-dark-on-surface/15 border border-dark-on-surface-variant/30 hover:border-dark-outline cursor-pointer transition-colors">
              MEMORY: ${state.chatControls.memory ? "ON" : "OFF"}
            </button>
          </div>

          <div id="chat-scroll-area" class="flex flex-col gap-gutter-sm min-h-[280px] max-h-[55vh] lg:min-h-[420px] lg:max-h-[540px] overflow-y-auto pr-0.5 sm:pr-1">
            ${
              !activeThread?.messages?.length
                ? `<div class="flex-1 flex flex-col items-center justify-center text-center gap-gutter-sm py-12 text-dark-on-surface-variant">
                    <span class="text-dark-secondary">${ICONS.terminal}</span>
                    <p class="font-title text-title-md text-dark-on-surface">Start a new synthesis session</p>
                    <p class="font-body text-body-md max-w-sm">Ask AI Nexus to draft ${escapeHtml(state.chatControls.outputTarget)} components, audit latency, or organize design tokens using your linked context.</p>
                  </div>`
                : activeThread.messages.map((m) => renderMessageBubble(m, true)).join("")
            }
          </div>

          <form data-form="send-prompt" class="p-gutter-sm rounded bg-dark-on-surface/5 border border-dark-on-surface-variant/30 flex items-center justify-between gap-gutter-sm shadow-glass-subtle">
            <div class="flex items-center gap-gutter-sm pl-gutter-xs flex-1 min-w-0">
              <button type="button" data-action="open-add-ctx" aria-label="Add context source" class="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer shrink-0">${ICONS.paperclip}</button>
              <input
                id="prompt-input"
                type="text"
                value="${escapeHtml(ui.promptDraft)}"
                placeholder="Ask about any topic (e.g. Quantum computing)..."
                aria-label="Chat prompt input"
                class="w-full bg-transparent font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none"
              />
            </div>
            <button type="submit" ${isSending || !ui.promptDraft.trim() ? "disabled" : ""} id="chat-run-btn" class="${BTN_PRIMARY}">
              ${isSending ? "Running" : "Run"}
            </button>
          </form>
        </article>

        <!-- RIGHT INSPECTOR STACK (3 cols): Context Sources + Model Parameters + Output Target -->
        <div class="order-3 col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader("Context Sources")}
            <div class="flex flex-col gap-gutter-sm">
              ${state.contextSources
                .map(
                  (src) => `<div class="${GLASS_WELL} flex items-center justify-between gap-2">
                    <span class="font-body text-body-md text-dark-on-surface truncate">${escapeHtml(src.name)}</span>
                    <div class="flex items-center gap-1 shrink-0">
                      <span class="font-label text-label-sm text-dark-on-surface">${escapeHtml(src.status)}</span>
                      <button data-remove-ctx="${src.id}" aria-label="Remove ${escapeHtml(src.name)}" class="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">${ICONS.x}</button>
                    </div>
                  </div>`
                )
                .join("")}

              ${
                ui.showAddContextForm
                  ? `<form data-form="add-context" class="p-gutter-sm rounded bg-dark-background/70 border border-dark-outline/60 flex flex-col gap-gutter-xs">
                      <input id="ctx-name" type="text" value="${escapeHtml(ui.newCtxName)}" placeholder="Filename (e.g. specs.md)" class="w-full px-2 py-1 rounded-sm bg-dark-surface-container border border-dark-on-surface-variant/30 font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-outline" />
                      <input id="ctx-content" type="text" value="${escapeHtml(ui.newCtxContent)}" placeholder="Optional note or snippet" class="w-full px-2 py-1 rounded-sm bg-dark-surface-container border border-dark-on-surface-variant/30 font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-outline" />
                      <div class="flex items-center justify-end gap-gutter-xs pt-1">
                        <button type="button" data-action="toggle-add-ctx" class="font-label text-label-sm text-dark-on-surface-variant px-2 py-1 cursor-pointer">Cancel</button>
                        <button type="submit" class="font-label text-label-sm text-dark-on-primary bg-dark-primary px-2 py-1 rounded-sm cursor-pointer">Add</button>
                      </div>
                    </form>`
                  : `<button data-action="toggle-add-ctx" class="p-gutter-sm rounded border-2 border-dashed border-dark-outline/60 bg-dark-on-surface/5 hover:bg-dark-on-surface/10 h-12 flex items-center justify-center cursor-pointer transition-colors">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">+ DROP CONTEXT SLOT</span>
                    </button>`
              }
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader("Model Parameters")}
            <div class="flex flex-col gap-gutter-md">
              <div class="flex flex-col gap-gutter-xs">
                <div class="flex items-center justify-between">
                  <label for="param-temp" class="font-label text-label-sm text-dark-on-surface-variant">REASONING DEPTH</label>
                  <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${Number(state.chatControls.temperature).toFixed(2)}</span>
                </div>
                <input id="param-temp" type="range" min="0" max="1" step="0.05" value="${state.chatControls.temperature}" class="nexus-range w-full" />
              </div>

              <div class="flex flex-col gap-gutter-xs">
                <div class="flex items-center justify-between">
                  <label for="param-tokens" class="font-label text-label-sm text-dark-on-surface-variant">MAX TOKENS</label>
                  <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${Number(state.chatControls.maxTokens).toLocaleString()}</span>
                </div>
                <input id="param-tokens" type="range" min="512" max="8192" step="512" value="${state.chatControls.maxTokens}" class="nexus-range w-full" />
              </div>

              <button data-toggle="streaming" class="w-full cursor-pointer text-left">
                <div class="${GLASS_WELL} flex items-center justify-between hover:border-dark-outline">
                  <span class="font-label text-label-sm text-dark-on-surface-variant">STREAMING</span>
                  <span class="font-label text-label-sm ${state.settings.streamingEnabled ? "text-dark-secondary" : "text-dark-on-surface-variant"}">${state.settings.streamingEnabled ? "ENABLED" : "OFF"}</span>
                </div>
              </button>
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader("Output Target")}
            <div class="grid grid-cols-3 gap-gutter-xs text-center">
              ${["TSX", "HTML", "JSON"]
                .map((fmt) => {
                  const active = state.chatControls.outputTarget === fmt;
                  return `<button data-target="${fmt}" class="font-label text-label-sm py-gutter-xs rounded-sm border cursor-pointer transition-colors ${
                    active
                      ? "text-dark-on-surface bg-dark-primary/20 border-dark-primary/50"
                      : "text-dark-on-surface-variant bg-dark-on-surface/5 border-dark-on-surface-variant/30 hover:border-dark-outline"
                  }">${fmt}</button>`;
                })
                .join("")}
            </div>
          </article>
        </div>
      </section>
    </div>
  `;
}

// --- VIEW 3: Task Queue & Activity ---

function renderTasksView() {
  const q = ui.taskSearch.trim().toLowerCase();
  const filteredTasks = state.tasks.filter((t) => {
    if (ui.taskFilter === "RUNNING" && t.status !== "RUNNING") return false;
    if (ui.taskFilter === "QUEUED" && t.status !== "QUEUED" && t.status !== "PAUSED") return false;
    if (ui.taskFilter === "DONE" && t.status !== "DONE") return false;
    if (
      q &&
      !t.title.toLowerCase().includes(q) &&
      !t.subtitle.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const selectedTask =
    state.tasks.find((t) => t.id === state.selectedTaskId) || state.tasks[0];

  const queuedCount = state.tasks.filter(
    (t) => t.status === "QUEUED" || t.status === "PAUSED"
  ).length;
  const highCount = state.tasks.filter(
    (t) => t.priority === "HIGH" && t.status !== "DONE"
  ).length;
  const runningCount = state.tasks.filter((t) => t.status === "RUNNING").length;
  const doneCount = state.tasks.filter((t) => t.status === "DONE").length;

  return `
    <div class="flex flex-col">
      ${renderHeader("Task Queue & Activity", "Search tasks...", {
        id: "task-search-input",
        value: ui.taskSearch,
      })}

      <section aria-label="Task Queue Bento Grid Modules" class="grid grid-cols-12 gap-gutter-md items-start">
        <!-- TOP SUMMARY STRIP (compact 3-col row on mobile) -->
        <article class="col-span-4 ${GLASS_CARD} p-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-gutter-md">
          <div class="flex flex-col gap-0.5 sm:gap-gutter-xs min-w-0">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">QUEUED</span>
            <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-on-surface tabular-nums">${String(queuedCount).padStart(2, "0")}</span>
          </div>
          <div class="hidden sm:block">${renderLabelBadge(`${highCount} HIGH`)}</div>
        </article>

        <article class="col-span-4 ${GLASS_CARD} p-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-gutter-md">
          <div class="flex flex-col gap-0.5 sm:gap-gutter-xs min-w-0">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">RUNNING</span>
            <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-secondary tabular-nums">${String(runningCount).padStart(2, "0")}</span>
          </div>
          <div class="hidden sm:block">${renderLabelBadge("ACTIVE", true)}</div>
        </article>

        <article class="col-span-4 ${GLASS_CARD} p-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-gutter-md">
          <div class="flex flex-col gap-0.5 sm:gap-gutter-xs min-w-0">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">DONE</span>
            <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-on-surface tabular-nums">${String(doneCount + 35).padStart(2, "0")}</span>
          </div>
          <div class="hidden sm:block">${renderLabelBadge("99.2% OK")}</div>
        </article>

        <!-- LEFT MAIN TASK LIST (8 cols) -->
        <article class="col-span-12 lg:col-span-8 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
          <header class="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
            <div class="flex items-center gap-gutter-sm">
              <span class="text-dark-on-surface shrink-0">${ICONS.listChecksSm}</span>
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface">Active Task Queue</h2>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-xs">
              ${["ALL", "RUNNING", "QUEUED", "DONE"]
                .map(
                  (f) => `<button data-task-filter="${f}" class="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border cursor-pointer transition-colors ${
                    ui.taskFilter === f
                      ? "text-dark-on-surface bg-dark-primary/20 border-dark-primary/50"
                      : "text-dark-on-surface-variant bg-dark-on-surface/5 border-dark-on-surface-variant/30 hover:border-dark-outline"
                  }">${f === "ALL" ? `ALL (${state.tasks.length})` : f}</button>`
                )
                .join("")}
              <button data-action="toggle-new-task" class="inline-flex items-center gap-1 font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-dark-primary text-dark-on-primary cursor-pointer hover:bg-dark-primary-container transition-colors">
                ${ICONS.plus}
                <span>NEW</span>
              </button>
            </div>
          </header>

          ${
            ui.showNewTaskForm
              ? `<form data-form="new-task" class="p-gutter-sm rounded bg-dark-background/70 border border-dark-outline/50 flex flex-wrap items-center gap-gutter-sm">
                  <input id="new-task-title" type="text" value="${escapeHtml(ui.newTaskTitle)}" placeholder="Describe the pipeline task..." class="flex-1 min-w-[200px] px-gutter-sm py-1.5 rounded-sm bg-dark-surface-container border border-dark-on-surface-variant/30 font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-outline" />
                  <select id="new-task-priority" aria-label="Task priority" class="px-gutter-sm py-1.5 rounded-sm bg-dark-surface-container border border-dark-on-surface-variant/30 font-label text-label-sm text-dark-on-surface focus:outline-none">
                    <option value="HIGH" ${ui.newTaskPriority === "HIGH" ? "selected" : ""}>HIGH</option>
                    <option value="MEDIUM" ${ui.newTaskPriority === "MEDIUM" ? "selected" : ""}>MEDIUM</option>
                    <option value="LOW" ${ui.newTaskPriority === "LOW" ? "selected" : ""}>LOW</option>
                  </select>
                  <button type="submit" class="${BTN_PRIMARY}">Add Task</button>
                </form>`
              : ""
          }

          <div class="flex flex-col gap-gutter-sm">
            ${
              filteredTasks.length === 0
                ? `<div class="py-10 text-center font-body text-body-md text-dark-on-surface-variant">No tasks match the current filter.</div>`
                : filteredTasks
                    .map((task) => {
                      const isSelected = selectedTask?.id === task.id;
                      const isDone = task.status === "DONE";
                      const iconHtml = isDone
                        ? `<span class="text-dark-secondary">${ICONS.checkCircle}</span>`
                        : isSelected
                        ? `<span class="text-dark-primary">${ICONS.checkSquare}</span>`
                        : `<span class="text-dark-on-surface-variant">${ICONS.square}</span>`;
                      return `<div data-select-task="${task.id}" class="${isSelected ? GLASS_WELL_ACTIVE : GLASS_WELL} flex items-center justify-between gap-gutter-md cursor-pointer hover:border-dark-outline group">
                        <div class="flex items-center gap-gutter-md flex-1 min-w-0">
                          <button data-toggle-task="${task.id}" aria-label="Toggle ${escapeHtml(task.title)} complete" class="shrink-0 cursor-pointer flex items-center">${iconHtml}</button>
                          <div class="flex flex-col gap-gutter-xs flex-1 min-w-0">
                            <div class="flex items-center gap-gutter-sm min-w-0">
                              <span class="font-body text-label-lg font-medium truncate ${isDone ? "text-dark-on-surface-variant line-through" : "text-dark-on-surface"}">${escapeHtml(task.title)}</span>
                              ${
                                task.priority === "HIGH"
                                  ? `<span class="font-label text-label-sm text-dark-on-surface-variant px-gutter-xs rounded-sm bg-dark-surface-container-high shrink-0">HIGH</span>`
                                  : ""
                              }
                            </div>
                            <span class="font-body text-body-md text-dark-on-surface-variant truncate">${escapeHtml(task.subtitle)}</span>
                          </div>
                        </div>
                        <div class="flex items-center gap-gutter-sm shrink-0">
                          <button data-delete-task="${task.id}" aria-label="Delete ${escapeHtml(task.title)}" class="opacity-70 lg:opacity-0 lg:group-hover:opacity-100 text-dark-on-surface-variant hover:text-red-300 cursor-pointer transition-opacity">${ICONS.trash}</button>
                          <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">${escapeHtml(task.durationLabel)}</span>
                        </div>
                      </div>`;
                    })
                    .join("")
            }
          </div>

          <footer class="pt-gutter-sm border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-dark-on-surface-variant">AVG WAIT: 14s · 2/2 GPU CLUSTERS ACTIVE</span>
            <span class="font-label text-label-sm text-dark-secondary">QUEUE HEALTHY</span>
          </footer>
        </article>

        <!-- RIGHT INSPECTOR STACK (4 cols): Task Inspector + Scheduled Automations -->
        <div class="col-span-12 lg:col-span-4 flex flex-col gap-gutter-md">
          ${
            selectedTask
              ? `<article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
                  ${renderSectionHeader("Task Inspector", "", renderLabelBadge(`${selectedTask.progress}%`, true))}

                  <div class="flex flex-col gap-gutter-sm">
                    <div class="font-body text-label-lg font-medium text-dark-on-surface">${escapeHtml(selectedTask.title)}</div>

                    <div class="${GLASS_WELL} flex flex-col gap-gutter-xs">
                      <div class="flex items-center justify-between">
                        <span class="font-label text-label-sm text-dark-on-surface-variant">EXECUTION PROGRESS</span>
                        <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${escapeHtml(selectedTask.framesLabel || `${selectedTask.progress}%`)}</span>
                      </div>
                      <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
                        <div class="h-full bg-dark-primary rounded-full transition-all duration-300" style="width:${selectedTask.progress}%"></div>
                      </div>
                    </div>

                    <div class="p-gutter-sm rounded bg-dark-background/60 border border-dark-on-surface-variant/30 flex flex-col gap-gutter-xs shadow-glass-subtle max-h-48 overflow-y-auto">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">LIVE LOG STREAM</span>
                      ${selectedTask.logs
                        .map(
                          (line, i) =>
                            `<span class="font-label text-label-sm ${
                              i === selectedTask.logs.length - 1
                                ? "text-dark-secondary"
                                : i === 0
                                ? "text-dark-on-surface"
                                : "text-dark-on-surface-variant"
                            }">${escapeHtml(line)}</span>`
                        )
                        .join("")}
                    </div>
                  </div>

                  <footer class="pt-gutter-sm border-t border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                    <button data-toggle-pause="${selectedTask.id}" class="${BTN_SECONDARY}">${selectedTask.status === "PAUSED" ? "Resume" : "Pause"}</button>
                    <button data-rerun-task="${selectedTask.id}" class="${BTN_PRIMARY}">Re-run Task</button>
                  </footer>
                </article>`
              : ""
          }

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader(
              "Scheduled Automations",
              "",
              `<span class="font-label text-label-sm text-dark-on-surface-variant">CRON</span>`
            )}
            <div class="flex flex-col gap-gutter-xs">
              ${state.automations
                .map(
                  (auto) => `<button data-toggle-auto="${auto.id}" class="w-full text-left cursor-pointer">
                    <div class="${GLASS_WELL} flex items-center justify-between hover:border-dark-outline">
                      <div class="flex flex-col min-w-0">
                        <span class="font-body text-body-md truncate ${auto.enabled ? "text-dark-on-surface" : "text-dark-on-surface-variant line-through"}">${escapeHtml(auto.name)}</span>
                        <span class="font-label text-[11px] text-dark-on-surface-variant">${auto.enabled ? `Last: ${escapeHtml(auto.lastRun)}` : "PAUSED"}</span>
                      </div>
                      <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums shrink-0">${escapeHtml(auto.schedule)}</span>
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

// --- VIEW 4: Generated Asset Library ---

function renderAssetsView() {
  const allTags = ["#glassmorphism", "#dark-studio", "#3d-render"];
  const q = ui.assetSearch.trim().toLowerCase();
  const filteredAssets = state.assets.filter((a) => {
    if (ui.assetFilter !== "ALL" && a.category !== ui.assetFilter) return false;
    if (ui.assetTag && !a.tags.includes(ui.assetTag)) return false;
    if (
      q &&
      !a.title.toLowerCase().includes(q) &&
      !a.prompt.toLowerCase().includes(q) &&
      !a.filename.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const selectedAsset =
    state.assets.find((a) => a.id === state.selectedAssetId) ||
    filteredAssets[0] ||
    state.assets[0];
  const totalSizeMb = state.assets.reduce((sum, a) => sum + a.sizeMb, 0).toFixed(1);

  return `
    <div class="flex flex-col">
      ${renderHeader("Generated Asset Library", "Search assets...", {
        id: "asset-search-input",
        value: ui.assetSearch,
      })}

      <section aria-label="Asset Library Bento Grid Modules" class="grid grid-cols-12 gap-gutter-md items-start">
        <!-- LEFT ASSET GRID (8 cols) -->
        <article class="col-span-12 lg:col-span-8 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
          <header class="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
            <div class="flex items-center gap-gutter-sm">
              <span class="text-dark-on-surface shrink-0">${ICONS.images}</span>
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface">Asset Collection</h2>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-xs">
              ${[
                ["ALL", `ALL (${state.assets.length})`],
                ["3D_RENDER", "3D RENDERS"],
                ["UI_ARTIFACT", "UI ARTIFACTS"],
              ]
                .map(
                  ([id, label]) => `<button data-asset-filter="${id}" class="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border cursor-pointer transition-colors ${
                    ui.assetFilter === id
                      ? "text-dark-on-surface bg-dark-primary/20 border-dark-primary/50"
                      : "text-dark-on-surface-variant bg-dark-on-surface/5 border-dark-on-surface-variant/30 hover:border-dark-outline"
                  }">${label}</button>`
                )
                .join("")}
              <label class="inline-flex items-center gap-1 font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm bg-dark-on-surface/10 border border-dark-on-surface-variant/30 text-dark-on-surface hover:border-dark-outline cursor-pointer transition-colors">
                ${ICONS.upload}
                <span>UPLOAD</span>
                <input id="asset-upload-input" type="file" accept="image/*" class="hidden" />
              </label>
            </div>
          </header>

          ${
            filteredAssets.length === 0
              ? `<div class="py-12 text-center font-body text-body-md text-dark-on-surface-variant">No assets match your search or tag filter.</div>`
              : `<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-gutter-sm">
                  ${filteredAssets
                    .map((asset) => {
                      const isSelected = selectedAsset?.id === asset.id;
                      return `<button data-select-asset="${asset.id}" title="${escapeHtml(asset.title)}" class="text-left p-1.5 sm:p-2 rounded flex flex-col gap-1.5 shadow-glass-subtle cursor-pointer transition-colors min-w-0 ${
                        isSelected
                          ? "border-2 border-dark-primary bg-dark-primary/15"
                          : "border border-dark-on-surface-variant/30 bg-dark-on-surface/5 hover:border-dark-outline"
                      }">
                        <div class="aspect-square w-full overflow-hidden rounded-sm bg-dark-background/60">
                          ${renderSafeImg(asset.imageUrl, asset.title, "w-full h-full object-cover", asset.shortTitle)}
                        </div>
                        <div class="flex flex-col gap-0.5 min-w-0">
                          <span class="font-body text-xs font-medium text-dark-on-surface truncate">${escapeHtml(asset.title)}</span>
                          <span class="font-label text-[10px] text-dark-on-surface-variant tabular-nums truncate">${escapeHtml(asset.ageLabel)}</span>
                        </div>
                      </button>`;
                    })
                    .join("")}
                </div>`
          }

          <footer class="pt-gutter-sm border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div class="flex flex-wrap items-center gap-gutter-xs">
              ${allTags
                .map((tag) => {
                  const active = ui.assetTag === tag;
                  return `<button data-asset-tag="${tag}" class="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full border cursor-pointer transition-colors ${
                    active
                      ? "text-dark-on-surface bg-dark-primary/20 border-dark-primary/50"
                      : "text-dark-on-surface-variant bg-dark-on-surface/5 border-dark-on-surface-variant/30 hover:border-dark-outline"
                  }">${tag}</button>`;
                })
                .join("")}
            </div>
            <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">${state.assets.length} ASSETS · ${totalSizeMb} MB USED</span>
          </footer>
        </article>

        <!-- RIGHT ASSET INSPECTOR (4 cols) -->
        ${
          selectedAsset
            ? `<article class="col-span-12 lg:col-span-4 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
                ${renderSectionHeader("Asset Inspector", "", renderLabelBadge("SELECTED", true))}

                <div class="flex flex-col gap-gutter-sm">
                  <div class="aspect-square w-full overflow-hidden rounded border border-dark-on-surface-variant/30 bg-dark-background/60">
                    ${renderSafeImg(selectedAsset.imageUrl, selectedAsset.title, "w-full h-full object-cover", selectedAsset.title)}
                  </div>

                  <div class="flex flex-col gap-gutter-sm">
                    <div class="${GLASS_WELL} flex items-center justify-between gap-2">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">DIMENSIONS</span>
                      <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${escapeHtml(selectedAsset.dimensions)} · ${escapeHtml(selectedAsset.format)}</span>
                    </div>

                    <div class="${GLASS_WELL} flex items-center justify-between gap-2">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">SEED / ENGINE</span>
                      <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${escapeHtml(selectedAsset.seed)} · ${escapeHtml(selectedAsset.engine)}</span>
                    </div>

                    <div class="${GLASS_WELL} flex items-center justify-between gap-2">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">PALETTE</span>
                      <div class="flex items-center gap-gutter-xs" aria-label="Color palette swatches">
                        ${selectedAsset.palette
                          .map(
                            (hex) =>
                              `<span title="${escapeHtml(hex)}" class="w-4 h-4 rounded-sm border border-dark-on-surface-variant/40" style="background-color:${escapeHtml(hex)}"></span>`
                          )
                          .join("")}
                      </div>
                    </div>

                    <div class="${GLASS_WELL} flex flex-col gap-gutter-xs">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">PROMPT</span>
                      <p class="font-body text-body-md text-dark-on-surface leading-relaxed">${escapeHtml(selectedAsset.prompt)}</p>
                    </div>
                  </div>
                </div>

                <footer class="pt-gutter-sm border-t border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                  <button data-reuse-prompt="${escapeHtml(selectedAsset.prompt)}" class="${BTN_SECONDARY}">Reuse Prompt</button>
                  <button data-use-asset="${selectedAsset.id}" class="${BTN_PRIMARY}">Use Asset</button>
                </footer>
              </article>`
            : ""
        }
      </section>
    </div>
  `;
}

// --- VIEW 5: Analytics & System Metrics ---

function renderAnalyticsView() {
  const series =
    ui.analyticsRange === "7D" ? seedData.analytics7d : seedData.analytics30d;
  const maxVal = Math.max(...series.map((d) => d.value), 1);
  const peakPoint = series.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    series[0]
  );
  const avgVal = Math.round(
    series.reduce((sum, d) => sum + d.value, 0) / series.length
  );
  const avgThroughput = Math.round(
    series.reduce((sum, d) => sum + d.throughput, 0) / series.length
  );
  const avgCacheHit = (
    series.reduce((sum, d) => sum + d.cacheHit, 0) / series.length
  ).toFixed(1);
  const activePoint =
    ui.selectedBarIdx !== null && series[ui.selectedBarIdx]
      ? series[ui.selectedBarIdx]
      : peakPoint;
  const avgNodeMs = Math.round((ui.usWestMs + ui.euCentralMs) / 2);
  const displayTotalTokens = 143554;

  return `
    <div class="flex flex-col">
      ${renderHeader("Analytics & System Metrics", "Filter metrics...")}

      <section aria-label="Analytics Bento Grid Modules" class="grid grid-cols-12 gap-gutter-md items-start">
        <!-- TOP 4 KPI CARDS (2x2 on mobile) -->
        <article class="col-span-6 lg:col-span-3 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-xs">
          <div class="flex items-center justify-between gap-1">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">TOKENS / ${ui.analyticsRange}</span>
            <span class="font-label text-[10px] sm:text-label-sm text-dark-secondary shrink-0">+12.4%</span>
          </div>
          <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-on-surface tabular-nums truncate">${ui.analyticsRange === "7D" ? displayTotalTokens.toLocaleString() : "976,200"}</span>
          <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
            <div class="h-full w-4/5 bg-dark-primary rounded-full"></div>
          </div>
        </article>

        <article class="col-span-6 lg:col-span-3 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-xs">
          <div class="flex items-center justify-between gap-1">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">VELOCITY</span>
            <span class="font-label text-[10px] sm:text-label-sm text-dark-secondary shrink-0">+4.2%</span>
          </div>
          <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-on-surface tabular-nums">84.5%</span>
          <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
            <div class="h-full w-5/6 bg-dark-secondary rounded-full"></div>
          </div>
        </article>

        <article class="col-span-6 lg:col-span-3 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-xs">
          <div class="flex items-center justify-between gap-1">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">LATENCY</span>
            <span class="font-label text-[10px] sm:text-label-sm text-dark-secondary shrink-0">-8ms</span>
          </div>
          <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-on-surface tabular-nums">${wikiLatencyMs || avgNodeMs} ms</span>
          <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
            <div class="h-full w-1/3 bg-dark-tertiary rounded-full"></div>
          </div>
        </article>

        <article class="col-span-6 lg:col-span-3 ${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-xs">
          <div class="flex items-center justify-between gap-1">
            <span class="font-label text-[10px] sm:text-label-sm text-dark-on-surface-variant truncate">UPTIME</span>
            <span class="hidden sm:inline font-label text-label-sm text-dark-on-surface-variant">0 INCIDENTS</span>
          </div>
          <span class="font-headline text-headline-md sm:text-headline-lg font-semibold text-dark-on-surface tabular-nums">99.9%</span>
          <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
            <div class="h-full w-11/12 bg-dark-primary rounded-full"></div>
          </div>
        </article>

        <!-- LARGE CHART MODULE (8 cols) -->
        <article class="col-span-12 lg:col-span-8 ${GLASS_CARD} p-gutter-md flex flex-col justify-between gap-gutter-md">
          ${renderSectionHeader(
            "Usage & Token Velocity",
            `<span class="text-dark-on-surface shrink-0">${ICONS.activitySm}</span>`,
            `<div class="flex items-center gap-gutter-xs">
              <span class="font-label text-label-sm text-dark-on-surface-variant mr-gutter-sm hidden sm:inline tabular-nums">${escapeHtml(activePoint.label)}: ${(activePoint.value / 1000).toFixed(1)}K TOK</span>
              ${["7D", "30D"]
                .map(
                  (r) => `<button data-range="${r}" class="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border cursor-pointer transition-colors ${
                    ui.analyticsRange === r
                      ? "text-dark-on-surface bg-dark-primary/20 border-dark-primary/50"
                      : "text-dark-on-surface-variant bg-dark-on-surface/5 border-dark-on-surface-variant/30 hover:border-dark-outline"
                  }">${r}</button>`
                )
                .join("")}
            </div>`
          )}

          <div class="flex-1 p-3 sm:p-gutter-md rounded bg-dark-surface-container-high/40 border border-dark-outline-variant flex flex-col justify-end gap-gutter-sm">
            <div class="h-48 sm:h-60 flex items-end justify-between gap-1.5 sm:gap-gutter-sm pt-gutter-sm">
              ${series
                .map((point, idx) => {
                  const heightPct = Math.max(18, Math.round((point.value / maxVal) * 100));
                  const isPeak = point.label === peakPoint.label;
                  const isHovered = ui.selectedBarIdx === idx;
                  const barColor =
                    isPeak || isHovered
                      ? "bg-dark-primary"
                      : idx % 2 === 1
                      ? "bg-dark-secondary"
                      : "bg-dark-tertiary";
                  return `<button data-bar-idx="${idx}" aria-label="${escapeHtml(point.label)}: ${point.value.toLocaleString()} tokens" class="flex-1 h-full flex flex-col justify-end group cursor-pointer focus:outline-none">
                    <div class="w-full rounded-sm transition-all duration-200 ${barColor} ${isHovered ? "opacity-100 ring-1 ring-dark-tertiary" : "opacity-90 hover:opacity-100"}" style="height:${heightPct}%"></div>
                  </button>`;
                })
                .join("")}
            </div>

            <div class="grid grid-cols-7 gap-1.5 sm:gap-gutter-sm text-center pt-gutter-sm border-t border-dark-outline-variant">
              ${series
                .map(
                  (point, idx) =>
                    `<span class="font-label text-[10px] sm:text-label-sm ${
                      ui.selectedBarIdx === idx || point.label === peakPoint.label
                        ? "text-dark-on-surface"
                        : "text-dark-on-surface-variant"
                    }">${escapeHtml(point.label)}</span>`
                )
                .join("")}
            </div>
          </div>

          <footer class="pt-gutter-sm border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">DAILY AVG: ${(avgVal / 1000).toFixed(1)}K TOKENS</span>
            <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">THROUGHPUT: ${avgThroughput} TOK/S</span>
            <span class="font-label text-label-sm text-dark-secondary tabular-nums">CACHE HIT: ${avgCacheHit}%</span>
          </footer>
        </article>

        <!-- RIGHT COLUMN (4 cols): System Health + Node Latency -->
        <div class="col-span-12 lg:col-span-4 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader("System Health", "", renderLabelBadge("NOMINAL", true))}

            <div class="flex flex-col items-center justify-center gap-gutter-xs py-gutter-sm">
              <div class="w-24 h-24 rounded-full border-4 border-dark-primary flex items-center justify-center bg-dark-inverse-surface">
                <span class="font-headline text-headline-md font-semibold text-dark-inverse-on-surface tabular-nums">99%</span>
              </div>
              <span class="font-label text-label-sm text-dark-on-surface-variant">CLUSTER CAPACITY</span>
            </div>

            <div class="flex flex-col gap-gutter-sm">
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">INFERENCE</span>
                <span class="font-label text-label-sm text-dark-on-surface">READY</span>
              </div>
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">VECTOR DB</span>
                <span class="font-label text-label-sm text-dark-on-surface tabular-nums">64% USED</span>
              </div>
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">WORKERS</span>
                <span class="font-label text-label-sm text-dark-on-surface tabular-nums">8 / 8 ONLINE</span>
              </div>
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader(
              "Node Latency",
              "",
              `<button data-action="ping-wiki" ${ui.pinging ? "disabled" : ""} class="inline-flex items-center gap-1 font-label text-label-sm text-dark-secondary hover:text-dark-on-surface tabular-nums cursor-pointer">
                <span>${avgNodeMs} MS AVG</span>
                <span class="${ui.pinging ? "animate-spin" : ""}">${ICONS.refresh}</span>
              </button>`
            )}
            <div class="flex flex-col gap-gutter-xs">
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">US-WEST-2</span>
                <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${ui.usWestMs} ms</span>
              </div>
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">EU-CENTRAL-1</span>
                <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${ui.euCentralMs} ms</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  `;
}

// --- VIEW 6: Workspace Settings ---

function renderSettingsView() {
  const s = state.settings;
  const storageMb = state.assets.reduce((sum, a) => sum + a.sizeMb, 0).toFixed(1);
  const monthlyTokenTotal = 141380;
  const monthlyPct = Math.min(100, Math.round((monthlyTokenTotal / 500000) * 100));
  const sq = ui.settingsSearch.trim().toLowerCase();
  const filteredIntegrations = seedData.integrations.filter((i) =>
    sq
      ? i.label.toLowerCase().includes(sq) || i.value.toLowerCase().includes(sq)
      : true
  );

  return `
    <div class="flex flex-col">
      ${renderHeader("Workspace Settings", "Search settings...", {
        id: "settings-search-input",
        value: ui.settingsSearch,
      })}

      <section aria-label="Workspace Settings Modules" class="grid grid-cols-12 gap-gutter-md items-start">
        <!-- LEFT COLUMN (8 cols) -->
        <div class="col-span-12 lg:col-span-8 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader(
              "Workspace & Engine Preferences",
              `<span class="text-dark-on-surface shrink-0">${ICONS.slidersSm}</span>`,
              `<span class="font-label text-label-sm text-dark-secondary">AUTO-SAVED</span>`
            )}

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div class="${GLASS_WELL} flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-dark-on-surface-variant">WORKSPACE NAME</span>
                ${
                  ui.editingWorkspaceName
                    ? `<form data-form="save-workspace-name" class="flex items-center gap-gutter-xs">
                        <input id="workspace-name-input" type="text" value="${escapeHtml(ui.draftWorkspaceName)}" class="flex-1 min-w-0 px-2 py-0.5 rounded-sm bg-dark-background/70 border border-dark-outline text-dark-on-surface font-body text-label-lg focus:outline-none" />
                        <button type="submit" class="font-label text-label-sm px-2 py-0.5 rounded-sm bg-dark-primary text-dark-on-primary cursor-pointer">Save</button>
                      </form>`
                    : `<button data-action="edit-workspace-name" class="text-left font-body text-label-lg font-medium text-dark-on-surface hover:text-dark-secondary cursor-pointer">${escapeHtml(s.workspaceName)}</button>`
                }
              </div>

              <div class="${GLASS_WELL} flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-dark-on-surface-variant">DEFAULT SYNTHESIS ENGINE</span>
                <span class="font-body text-label-lg font-medium text-dark-on-surface">${escapeHtml(s.defaultEngine)}</span>
              </div>
            </div>

            <div class="flex flex-col gap-gutter-sm">
              <button data-setting-toggle="glassShaderEnabled" class="w-full text-left cursor-pointer">
                <div class="${GLASS_WELL} flex items-center justify-between gap-gutter-md hover:border-dark-outline">
                  <div class="flex flex-col gap-gutter-xs">
                    <span class="font-body text-label-lg font-medium text-dark-on-surface">Liquid Glass Frost &amp; Rim Shader</span>
                    <span class="font-body text-body-md text-dark-on-surface-variant">48px backdrop blur with -60° specular rim highlight</span>
                  </div>
                  ${renderLabelBadge(s.glassShaderEnabled ? "ENABLED" : "OFF", s.glassShaderEnabled)}
                </div>
              </button>

              <button data-setting-toggle="autoSyncFigmaTokens" class="w-full text-left cursor-pointer">
                <div class="${GLASS_WELL} flex items-center justify-between gap-gutter-md hover:border-dark-outline">
                  <div class="flex flex-col gap-gutter-xs">
                    <span class="font-body text-label-lg font-medium text-dark-on-surface">Auto-Sync Figma Design Tokens</span>
                    <span class="font-body text-body-md text-dark-on-surface-variant">Mirror color and shadow updates to tailwind.config.js</span>
                  </div>
                  ${renderLabelBadge(s.autoSyncFigmaTokens ? "ENABLED" : "OFF", s.autoSyncFigmaTokens)}
                </div>
              </button>
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader(
              "API Keys & Integrations",
              `<span class="text-dark-on-surface shrink-0">${ICONS.keyRound}</span>`,
              `<span class="font-label text-label-sm text-dark-on-surface-variant">${seedData.integrations.length} CONNECTED</span>`
            )}
            <div class="flex flex-col gap-gutter-sm">
              ${filteredIntegrations
                .map(
                  (item) => `<div class="${GLASS_WELL} flex items-center justify-between gap-gutter-md">
                    <div class="flex flex-col gap-gutter-xs min-w-0">
                      <span class="font-body text-label-lg font-medium text-dark-on-surface">${escapeHtml(item.label)}</span>
                      <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums truncate">${escapeHtml(item.value)}</span>
                    </div>
                    <span class="font-label text-label-sm text-dark-secondary px-gutter-sm py-gutter-xs rounded-sm bg-dark-on-surface/5 border border-dark-on-surface-variant/30 shrink-0">${escapeHtml(item.status)}</span>
                  </div>`
                )
                .join("")}
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <h2 class="font-title text-title-md font-semibold text-dark-on-surface">Purge Workspace Vector Cache</h2>
              <p class="font-body text-body-md text-dark-on-surface-variant">Clears 1.2M cached embeddings and forces a fresh re-index across all files.</p>
            </div>
            <button data-action="open-purge" class="${BTN_SECONDARY}">Purge Cache</button>
          </article>
        </div>

        <!-- RIGHT COLUMN (4 cols) -->
        <div class="col-span-12 lg:col-span-4 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader("Plan & Quota", "", renderLabelBadge("PRO STUDIO", true))}

            <div class="flex flex-col gap-gutter-sm">
              <div class="${GLASS_WELL} flex flex-col gap-gutter-xs">
                <div class="flex items-center justify-between">
                  <span class="font-label text-label-sm text-dark-on-surface-variant">MONTHLY TOKENS</span>
                  <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${(monthlyTokenTotal / 1000).toFixed(1)}K / 500K</span>
                </div>
                <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
                  <div class="h-full bg-dark-primary rounded-full transition-all duration-300" style="width:${monthlyPct}%"></div>
                </div>
              </div>

              <div class="${GLASS_WELL} flex flex-col gap-gutter-xs">
                <div class="flex items-center justify-between">
                  <span class="font-label text-label-sm text-dark-on-surface-variant">ASSET STORAGE</span>
                  <span class="font-label text-label-sm text-dark-on-surface tabular-nums">${storageMb} MB / 10 GB</span>
                </div>
                <div class="h-2 w-full rounded-full bg-dark-inverse-surface overflow-hidden">
                  <div class="h-full w-1/12 bg-dark-secondary rounded-full"></div>
                </div>
              </div>

              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">RENEWAL DATE</span>
                <span class="font-label text-label-sm text-dark-on-surface tabular-nums">JAN 01, 2027</span>
              </div>
            </div>

            <footer class="pt-gutter-sm border-t border-dark-outline-variant">
              <button data-action="open-billing" class="${BTN_PRIMARY} w-full">Manage Billing</button>
            </footer>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader(
              "Notifications",
              "",
              `<span class="font-label text-label-sm text-dark-on-surface-variant">RULES</span>`
            )}
            <div class="flex flex-col gap-gutter-xs">
              ${[
                ["queueCompletion", "QUEUE COMPLETION"],
                ["latencySpike", "LATENCY SPIKE > 120MS"],
                ["weeklyDigest", "WEEKLY DIGEST"],
              ]
                .map(([key, label]) => {
                  const enabled = s.notifications[key];
                  return `<button data-notif-toggle="${key}" class="w-full text-left cursor-pointer">
                    <div class="${GLASS_WELL} flex items-center justify-between hover:border-dark-outline">
                      <span class="font-label text-label-sm ${enabled ? "text-dark-on-surface" : "text-dark-on-surface-variant"}">${label}</span>
                      <span class="font-label text-label-sm ${enabled ? "text-dark-secondary" : "text-dark-on-surface-variant"}">${enabled ? "ON" : "OFF"}</span>
                    </div>
                  </button>`;
                })
                .join("")}
            </div>
          </article>
        </div>
      </section>
    </div>
  `;
}

// --- VIEW 7: User Profile & Account ---

function renderProfileView() {
  const p = state.profile;
  const pq = ui.profileSearch.trim().toLowerCase();
  const filteredLog = state.auditLog
    .filter((a) => (pq ? a.action.toLowerCase().includes(pq) : true))
    .slice(0, 6);

  return `
    <div class="flex flex-col">
      ${renderHeader("User Profile & Account", "Search account...", {
        id: "profile-search-input",
        value: ui.profileSearch,
      })}

      <section aria-label="User Profile Bento Modules" class="grid grid-cols-12 gap-gutter-md items-start">
        <!-- LEFT COLUMN (4 cols): Identity Card + Workspace Team -->
        <div class="col-span-12 lg:col-span-4 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader("Identity", "", renderLabelBadge("OWNER", true))}

            <div class="flex flex-col items-center text-center gap-gutter-sm py-gutter-xs">
              ${renderSafeImg(p.avatarUrl, `${p.name} studio portrait`, "w-24 h-24 rounded-full object-cover border-2 border-dark-primary shadow-glass-subtle", p.name)}
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-headline text-headline-md font-semibold text-dark-on-surface">${escapeHtml(p.name)}</span>
                <span class="font-label text-label-sm text-dark-on-surface-variant">${escapeHtml(p.role)} · ${escapeHtml(p.handle)}</span>
              </div>
            </div>

            ${
              ui.editingProfile
                ? `<form data-form="save-profile" class="flex flex-col gap-gutter-xs">
                    <label class="font-label text-label-sm text-dark-on-surface-variant">FULL NAME</label>
                    <input id="prof-name" type="text" value="${escapeHtml(p.name)}" class="px-gutter-sm py-1.5 rounded bg-dark-background/70 border border-dark-outline text-dark-on-surface font-body text-body-md focus:outline-none" />
                    <label class="font-label text-label-sm text-dark-on-surface-variant mt-1">EMAIL</label>
                    <input id="prof-email" type="email" value="${escapeHtml(p.email)}" class="px-gutter-sm py-1.5 rounded bg-dark-background/70 border border-dark-outline text-dark-on-surface font-body text-body-md focus:outline-none" />
                    <label class="font-label text-label-sm text-dark-on-surface-variant mt-1">TIMEZONE</label>
                    <input id="prof-timezone" type="text" value="${escapeHtml(p.timezone)}" class="px-gutter-sm py-1.5 rounded bg-dark-background/70 border border-dark-outline text-dark-on-surface font-body text-body-md focus:outline-none" />
                    <div class="flex items-center justify-end gap-gutter-xs pt-gutter-sm">
                      <button type="button" data-action="toggle-edit-profile" class="${BTN_SECONDARY}">Cancel</button>
                      <button type="submit" class="${BTN_PRIMARY}">Save Profile</button>
                    </div>
                  </form>`
                : `<div class="flex flex-col gap-gutter-xs">
                    <div class="${GLASS_WELL} flex items-center justify-between gap-2">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">EMAIL</span>
                      <span class="font-label text-label-sm text-dark-on-surface truncate">${escapeHtml(p.email)}</span>
                    </div>
                    <div class="${GLASS_WELL} flex items-center justify-between gap-2">
                      <span class="font-label text-label-sm text-dark-on-surface-variant">TIMEZONE</span>
                      <span class="font-label text-label-sm text-dark-on-surface">${escapeHtml(p.timezone)}</span>
                    </div>
                  </div>

                  <footer class="pt-gutter-sm border-t border-dark-outline-variant flex flex-col gap-gutter-xs">
                    <button data-action="toggle-edit-profile" class="${BTN_PRIMARY} w-full">Edit Profile</button>
                    <button data-action="sign-out" class="${BTN_SECONDARY} w-full">
                      ${ICONS.logOut}
                      <span>Sign Out</span>
                    </button>
                  </footer>`
            }
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader(
              "Workspace Team",
              "",
              `<span class="font-label text-label-sm text-dark-secondary">${p.teamCount} MEMBERS</span>`
            )}
            <div class="flex flex-col gap-gutter-xs">
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">ORG</span>
                <span class="font-label text-label-sm text-dark-on-surface">${escapeHtml(p.org)}</span>
              </div>
              <div class="${GLASS_WELL} flex items-center justify-between">
                <span class="font-label text-label-sm text-dark-on-surface-variant">ACCESS LEVEL</span>
                <span class="font-label text-label-sm text-dark-on-surface">${escapeHtml(p.accessLevel)}</span>
              </div>
            </div>
          </article>
        </div>

        <!-- RIGHT COLUMN (8 cols): Active Sessions + Security + Recent Activity -->
        <div class="col-span-12 lg:col-span-8 flex flex-col gap-gutter-md">
          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader(
              "Active Sessions",
              `<span class="text-dark-on-surface shrink-0">${ICONS.monitor}</span>`,
              `<span class="font-label text-label-sm text-dark-on-surface tabular-nums">${state.sessions.length} DEVICES</span>`
            )}

            <div class="flex flex-col gap-gutter-sm">
              ${state.sessions
                .map((sess) => {
                  const isCurrent = sess.status === "CURRENT";
                  return `<div class="${isCurrent ? GLASS_WELL_ACTIVE : GLASS_WELL} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm sm:gap-gutter-md">
                    <div class="flex flex-col gap-gutter-xs min-w-0">
                      <span class="font-body text-label-lg font-medium text-dark-on-surface truncate">${escapeHtml(sess.device)}</span>
                      <span class="font-label text-label-sm text-dark-on-surface-variant truncate">${escapeHtml(sess.meta)}</span>
                    </div>
                    <div class="flex items-center gap-gutter-xs shrink-0">
                      ${renderLabelBadge(sess.status, isCurrent)}
                      ${
                        !isCurrent
                          ? `<button data-revoke-session="${sess.id}" class="font-label text-label-sm text-dark-on-surface-variant hover:text-red-300 px-gutter-xs cursor-pointer">Revoke</button>`
                          : ""
                      }
                    </div>
                  </div>`;
                })
                .join("")}
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-md">
            ${renderSectionHeader(
              "Security & Authentication",
              `<span class="text-dark-on-surface shrink-0">${ICONS.shield}</span>`,
              `<span class="font-label text-label-sm text-dark-secondary">PROTECTED</span>`
            )}

            <div class="flex flex-col gap-gutter-sm">
              <button data-setting-toggle="twoFactorEnabled" class="w-full text-left cursor-pointer">
                <div class="${GLASS_WELL} flex items-center justify-between gap-gutter-md hover:border-dark-outline">
                  <div class="flex flex-col gap-gutter-xs">
                    <span class="font-body text-label-lg font-medium text-dark-on-surface">Two-Factor Authentication (2FA)</span>
                    <span class="font-label text-label-sm text-dark-on-surface-variant">Hardware Passkey + TOTP Authenticator</span>
                  </div>
                  ${renderLabelBadge(state.settings.twoFactorEnabled ? "ENABLED" : "DISABLED", state.settings.twoFactorEnabled)}
                </div>
              </button>

              <div class="${GLASS_WELL} flex items-center justify-between gap-gutter-md">
                <div class="flex flex-col gap-gutter-xs">
                  <span class="font-body text-label-lg font-medium text-dark-on-surface">SSH &amp; CLI Signing Key</span>
                  <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums">ED25519 · ••••••••••94f1</span>
                </div>
                ${renderLabelBadge("VERIFIED")}
              </div>
            </div>
          </article>

          <article class="${GLASS_CARD} p-gutter-md flex flex-col gap-gutter-sm">
            ${renderSectionHeader(
              "Recent Account Activity",
              "",
              `<span class="font-label text-label-sm text-dark-on-surface-variant">AUDIT LOG</span>`
            )}
            <div class="flex flex-col gap-gutter-xs">
              ${filteredLog
                .map(
                  (entry) => `<div class="${GLASS_WELL} flex items-center justify-between gap-gutter-md">
                    <span class="font-body text-body-md text-dark-on-surface truncate">${escapeHtml(entry.action)}</span>
                    <span class="font-label text-label-sm text-dark-on-surface-variant tabular-nums shrink-0">${escapeHtml(entry.timeLabel)}</span>
                  </div>`
                )
                .join("")}
            </div>
          </article>
        </div>
      </section>
    </div>
  `;
}

// --- VIEW 8: Sign In ---

function renderSignInView() {
  return `
    <div class="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-page-margin bg-gradient-to-tr from-dark-background via-dark-surface-container to-dark-surface-bright">
      <main class="w-full max-w-md flex flex-col gap-gutter-lg">
        <article class="${GLASS_CARD} p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md sm:gap-gutter-lg">
          <header class="flex flex-col items-center text-center gap-gutter-sm">
            <div class="w-12 h-12 rounded bg-dark-primary text-dark-on-primary border-2 border-dark-secondary flex items-center justify-center shadow-glass-subtle" aria-label="AI Nexus Logo">
              ${ICONS.box}
            </div>
            <div class="flex flex-col gap-gutter-xs">
              <h1 class="font-headline text-headline-lg font-semibold text-dark-on-surface">AI Nexus Studio</h1>
              <p class="font-body text-body-md text-dark-on-surface-variant">Sign in to access your synthesis workspace</p>
            </div>
          </header>

          <form data-form="sign-in" class="flex flex-col gap-gutter-md" novalidate>
            <div class="flex flex-col gap-gutter-xs">
              <label for="signin-email" class="font-label text-label-sm text-dark-on-surface-variant">WORKSPACE EMAIL</label>
              <input id="signin-email" type="email" value="${escapeHtml(ui.signInEmail)}" class="w-full px-gutter-md py-gutter-sm rounded bg-dark-background/50 border border-dark-on-surface-variant/40 text-dark-on-surface font-body text-body-md focus:border-dark-outline focus:outline-none shadow-glass-subtle" />
            </div>

            <div class="flex flex-col gap-gutter-xs">
              <div class="flex items-center justify-between">
                <label for="signin-password" class="font-label text-label-sm text-dark-on-surface-variant">PASSWORD</label>
                <button type="button" data-action="forgot-password" class="font-label text-label-sm text-dark-secondary hover:text-dark-on-surface transition-colors cursor-pointer">Forgot password?</button>
              </div>
              <div class="relative flex items-center">
                <input id="signin-password" type="${ui.showPassword ? "text" : "password"}" value="${escapeHtml(ui.signInPassword)}" class="w-full px-gutter-md py-gutter-sm pr-10 rounded bg-dark-background/50 border border-dark-on-surface-variant/40 text-dark-on-surface font-body text-body-md focus:border-dark-outline focus:outline-none shadow-glass-subtle" />
                <button type="button" data-action="toggle-password" aria-label="Toggle password visibility" class="absolute right-3 text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer">${ui.showPassword ? ICONS.eyeOff : ICONS.eye}</button>
              </div>
            </div>

            <button type="submit" class="${BTN_PRIMARY} w-full">
              <span>Sign In to Workspace</span>
              ${ICONS.arrowRight}
            </button>
          </form>

          <div class="flex items-center gap-gutter-sm">
            <div class="flex-1 h-px bg-dark-outline-variant" aria-hidden="true"></div>
            <span class="font-label text-label-sm text-dark-on-surface-variant">OR</span>
            <div class="flex-1 h-px bg-dark-outline-variant" aria-hidden="true"></div>
          </div>

          <button data-action="passkey-signin" class="${BTN_SECONDARY} w-full">
            ${ICONS.keyRound}
            <span>Continue with Hardware Passkey</span>
          </button>

          <footer class="pt-gutter-sm border-t border-dark-outline-variant flex items-center justify-between">
            <span class="font-label text-label-sm text-dark-on-surface-variant">REGION: US-WEST-2</span>
            <span class="font-label text-label-sm text-dark-secondary">SSO ENFORCED</span>
          </footer>
        </article>
      </main>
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
      <div class="min-h-screen flex flex-col lg:flex-row bg-gradient-to-tr from-dark-background via-dark-surface-container to-dark-surface-bright text-dark-on-surface overflow-x-clip">
        ${renderNavRail()}
        <main class="flex-1 min-w-0 px-3.5 pt-3.5 sm:px-5 sm:pt-5 md:px-page-margin md:pt-page-margin pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-page-margin lg:pl-[calc(4rem+24px)] flex flex-col">${viewHtml}</main>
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
    "[data-nav],[data-action],[data-toggle],[data-preset],[data-preset-mode],[data-copy],[data-select-thread],[data-delete-thread],[data-remove-ctx],[data-target],[data-toggle-task],[data-open-task],[data-select-task],[data-delete-task],[data-task-filter],[data-toggle-pause],[data-rerun-task],[data-toggle-auto],[data-open-asset],[data-select-asset],[data-asset-filter],[data-asset-tag],[data-reuse-prompt],[data-use-asset],[data-range],[data-bar-idx],[data-setting-toggle],[data-notif-toggle],[data-revoke-session],[data-cmd]"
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

  if (target.dataset.presetMode) {
    state.chatControls.mode = target.dataset.presetMode;
    ui.promptDraft = target.dataset.presetText || "";
    saveState();
    render();
    showToast(`${target.dataset.presetMode} preset loaded`);
    return;
  }

  if (target.dataset.preset) {
    sendPrompt(target.dataset.preset);
    return;
  }

  if (target.dataset.copy) {
    navigator.clipboard?.writeText(target.dataset.copy).then(
      () => showToast("Snippet copied to clipboard", "success"),
      () => showToast("Clipboard unavailable in this context", "info")
    );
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
    task.status = task.status === "PAUSED" ? "RUNNING" : "PAUSED";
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
    ui.assetTag = ui.assetTag === target.dataset.assetTag ? null : target.dataset.assetTag;
    render();
    return;
  }

  if (target.dataset.reusePrompt) {
    ui.promptDraft = target.dataset.reusePrompt;
    navigate("chat");
    showToast("Prompt loaded in AI Chat");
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
      navigate("chat");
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
    case "sync-workspace":
      showToast("Synced artifact to workspace context", "success");
      break;
    case "open-add-ctx":
      ui.showAddContextForm = true;
      render();
      setTimeout(() => document.getElementById("ctx-name")?.focus(), 20);
      break;
    case "toggle-add-ctx":
      ui.showAddContextForm = !ui.showAddContextForm;
      render();
      break;
    case "toggle-new-task":
      ui.showNewTaskForm = !ui.showNewTaskForm;
      render();
      break;
    case "edit-workspace-name":
      ui.draftWorkspaceName = state.settings.workspaceName;
      ui.editingWorkspaceName = true;
      render();
      setTimeout(() => document.getElementById("workspace-name-input")?.focus(), 20);
      break;
    case "toggle-edit-profile":
      ui.editingProfile = !ui.editingProfile;
      render();
      break;
    case "toggle-password":
      ui.showPassword = !ui.showPassword;
      render();
      break;
    case "forgot-password":
      showToast("Password reset link sent via SSO provider");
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
      showToast("Verified hardware passkey session", "success");
      break;
    case "ping-wiki": {
      ui.pinging = true;
      render();
      const t0 = performance.now();
      fetch("https://en.wikipedia.org/api/rest_v1/page/summary/Wikipedia")
        .then(() => {
          const rtt = Math.max(12, Math.round(performance.now() - t0));
          wikiLatencyMs = rtt;
          ui.usWestMs = Math.min(95, Math.round(rtt * 0.4) + 22);
          ui.euCentralMs = Math.min(120, Math.round(rtt * 0.4) + 38);
          ui.pinging = false;
          render();
          showToast(`Node latency sampled (${rtt}ms API roundtrip)`, "success");
        })
        .catch(() => {
          ui.pinging = false;
          render();
          showToast("Unable to sample live latency right now", "error");
        });
      break;
    }
  }
});

document.addEventListener("input", (e) => {
  const id = e.target.id;
  if (id === "prompt-input") {
    ui.promptDraft = e.target.value;
    const runBtn = document.getElementById("chat-run-btn");
    if (runBtn) runBtn.disabled = isSending || !ui.promptDraft.trim();
  } else if (id === "chat-search-input") {
    ui.chatSearch = e.target.value;
    render();
  } else if (id === "task-search-input") {
    ui.taskSearch = e.target.value;
    render();
  } else if (id === "asset-search-input") {
    ui.assetSearch = e.target.value;
    render();
  } else if (id === "settings-search-input") {
    ui.settingsSearch = e.target.value;
    render();
  } else if (id === "profile-search-input") {
    ui.profileSearch = e.target.value;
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
    ui.draftWorkspaceName = e.target.value;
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
  } else if (formType === "save-workspace-name") {
    if (ui.draftWorkspaceName.trim()) {
      state.settings.workspaceName = ui.draftWorkspaceName.trim();
      saveState();
      showToast("Workspace name updated", "success");
    }
    ui.editingWorkspaceName = false;
    render();
  } else if (formType === "save-profile") {
    state.profile.name = document.getElementById("prof-name")?.value.trim() || state.profile.name;
    state.profile.email = document.getElementById("prof-email")?.value.trim() || state.profile.email;
    state.profile.timezone = document.getElementById("prof-timezone")?.value.trim() || state.profile.timezone;
    ui.editingProfile = false;
    addAudit("Updated profile details");
    saveState();
    render();
    showToast("Profile saved", "success");
  } else if (formType === "sign-in") {
    if (!ui.signInEmail.trim()) {
      showToast("Enter your workspace email to continue", "error");
      return;
    }
    state.signedIn = true;
    state.route = "dashboard";
    addAudit(`Signed in as ${ui.signInEmail}`);
    saveState();
    render();
    showToast(`Signed in as ${ui.signInEmail.trim()}`, "success");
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
