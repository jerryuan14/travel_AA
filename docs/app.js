"use strict";

const STORAGE_KEY = "travel_aa_state_v1";
const STORAGE_BACKUP_KEY = "travel_aa_state_backup_v1";
const STORAGE_CORRUPT_KEY = "travel_aa_state_corrupt_v1";
const DRAFT_KEY = "travel_aa_draft_v1";
const SHORTCUT_PREFS_KEY = "travel_aa_shortcut_preferences_v1";
const CURRENT_SCHEMA_VERSION = 3;
const BACKUP_FORMAT = "travel-aa-backup";
const BACKUP_VERSION = 2;
const IMAGE_EXPORT_WIDTH = 1080;
const IMAGE_EXPORT_MAX_HEIGHT = 2400;
const CORE_WASM_URL = "./core.wasm?v=31";

const CATEGORIES = [
  { id: "play", name: "游玩", color: "#738fbd", icon: "category-play", presets: ["景点", "乐园", "演唱会", "展会", "KTV", "电影", "桌游", "电玩", "手工", "团建", "运动"], subPresets: ["门票", "观光车", "索道", "景区项目", "旅拍", "导览", "装备租赁", "停车"] },
  { id: "transport", name: "交通", color: "#2563eb", icon: "category-transport", presets: ["高铁", "飞机", "打车", "地铁", "公交", "自驾", "骑行", "轮渡"], subPresets: [] },
  { id: "food", name: "餐饮", color: "#d97706", icon: "category-food", presets: ["早餐", "午餐", "晚餐", "奶茶", "咖啡", "小吃", "夜宵", "下午茶"], subPresets: [] },
  { id: "shopping", name: "购物", color: "#db2777", icon: "category-shopping", presets: ["饮料", "零食", "纪念品", "特产", "日用品", "服饰", "美妆", "彩票"], subPresets: [] },
  { id: "hotel", name: "住宿", color: "#7c3aed", icon: "category-hotel", presets: ["酒店", "民宿", "青旅", "露营"], subPresets: [] },
  { id: "other", name: "其他", color: "#64748b", icon: "category-other", presets: [], subPresets: [] }
];

const SHORTCUT_ICON_MAPS = {
  play: {
    presets: {
      景点: "mountain",
      乐园: "ferris-wheel",
      演唱会: "microphone",
      展会: "booth",
      KTV: "microphone",
      电影: "clapperboard",
      桌游: "dice",
      电玩: "gamepad",
      手工: "scissors",
      团建: "users",
      运动: "dumbbell"
    },
    subPresets: {
      门票: "ticket",
      观光车: "sightseeing-car",
      索道: "cable-car",
      景区项目: "map",
      旅拍: "camera",
      导览: "flag",
      装备租赁: "backpack",
      停车: "parking"
    }
  },
  transport: {
    presets: {
      高铁: "train",
      飞机: "plane",
      打车: "taxi",
      地铁: "subway",
      公交: "bus",
      自驾: "car",
      骑行: "bicycle",
      轮渡: "ferry"
    },
    subPresets: {}
  },
  food: {
    presets: {
      早餐: "food",
      午餐: "food",
      晚餐: "food",
      奶茶: "cup-straw",
      咖啡: "coffee",
      小吃: "skewer",
      夜宵: "skewer",
      下午茶: "cake-square"
    },
    subPresets: {}
  },
  shopping: {
    presets: {
      饮料: "water-bottle",
      零食: "snack",
      纪念品: "gift",
      特产: "package",
      日用品: "water-bottle",
      服饰: "shirt",
      美妆: "cosmetics",
      彩票: "lottery"
    },
    subPresets: {}
  },
  hotel: {
    presets: {
      酒店: "house",
      民宿: "house",
      青旅: "house",
      露营: "tent"
    },
    subPresets: {}
  },
  other: {
    presets: {},
    subPresets: {}
  }
};

const MEMBER_COLORS = ["#738fbd", "#738fbd", "#738fbd", "#738fbd", "#738fbd", "#738fbd"];

const ICONS = {
  back: '<path d="m15 18-6-6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  "category-play": '<path d="M3 19 9 8l3 5 2.5-4L21 19Z"/><path d="m8 13 1 1 1-1"/>',
  "category-transport": '<rect x="4.5" y="3" width="15" height="15" rx="2.2"/><path d="M4.5 5.4h15M4.5 12.4h15"/><circle cx="8" cy="15.2" r="1"/><circle cx="16" cy="15.2" r="1"/><path d="M5.7 18v1.1a1.7 1.7 0 0 0 3.4 0V18M14.9 18v1.1a1.7 1.7 0 0 0 3.4 0V18"/>',
  "category-food": '<path d="M4 3v5a2.5 2.5 0 0 0 5 0V3M6.5 3v5.5M6.5 10.5V21"/><path d="M19.5 15V3a5 5 0 0 0-5 5v5.5c0 .8.7 1.5 1.5 1.5h4M19.5 15v6"/>',
  "category-shopping": '<path d="M4.8 8h14.4l1 12.4H3.8L4.8 8Z"/><path d="M8 12V6.8a4 4 0 0 1 8 0V12"/><circle cx="8" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r=".9" fill="currentColor" stroke="none"/>',
  "category-hotel": '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
  "category-other": '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  car: '<path d="M5 11 6.5 6.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><path d="M4 11h16a1 1 0 0 1 1 1v4h-2v2H5v-2H3v-4a1 1 0 0 1 1-1z"/><path d="M7 15h.01M17 15h.01"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="2"/><path d="M4 10h16M7 7h10M8 18v2M16 18v2"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>',
  food: '<path d="M7 3v6a2 2 0 0 0 2 2h1V3M8 11v10"/><path d="M16 3c-2 0-3 2-3 5s1 5 3 5v8M16 3v18"/>',
  bag: '<path d="M6 7h12l1 14H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  bed: '<path d="M3 7v11M3 13h18v5M7 11V7h10v4M7 11h10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  "ferris-wheel": '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="2"/><path d="M12 3v3M12 14v3M5 10h3M16 10h3M7 5l2 2M17 5l-2 2M7 15l2-2M17 15l-2-2M12 17v4M8 21h8"/>',
  microphone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
  booth: '<path d="M4 10 5 4h14l1 6M5 10v10h14V10M9 20v-6h6v6M4 10h16"/>',
  clapperboard: '<path d="M4 8h16v11H4zM4 8l2-4h14l-2 4M8 4 6 8M12 4l-2 4M16 4l-2 4"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/>',
  gamepad: '<path d="M7 8h10a4 4 0 0 1 4 4l-1 5a2 2 0 0 1-3 1l-2-2H9l-2 2a2 2 0 0 1-3-1l-1-5a4 4 0 0 1 4-4Z"/><path d="M8 11v4M6 13h4M15 12h.01M17 14h.01"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.5 8.5 11 11M8.5 15.5 19.5 4.5"/>',
  dumbbell: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
  ticket: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4Z"/><path d="M14 5v14M9 10h2M9 14h2"/>',
  "sightseeing-car": '<path d="M4 13V9l2-3h12l2 3v4M4 13h16v4H4z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M7 9h10M8 13v2M16 13v2"/>',
  "cable-car": '<path d="M3 5h18M7 5v4M17 5v4"/><rect x="6" y="9" width="5" height="7" rx="1"/><rect x="13" y="9" width="5" height="7" rx="1"/><path d="M8.5 16v3M15.5 16v3"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/>',
  camera: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3"/>',
  flag: '<path d="M6 21V4M6 4l12 5-12 5"/>',
  backpack: '<path d="M7 9a5 5 0 0 1 10 0v11H7z"/><path d="M9 9V6a3 3 0 0 1 6 0v3M5 11h14M10 16h4"/>',
  parking: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 10h12M9 21l2-4M15 21l-2-4M9 7h6"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
  plane: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  taxi: '<path d="M5 11 6.5 7h11L19 11"/><path d="M4 11h16v6h-2v2H6v-2H4z"/><path d="M9 7V5h6v2M7 14h.01M17 14h.01"/>',
  subway: '<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M8 11h8M8 7h8M8 21l2-3M16 21l-2-3"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
  bicycle: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M5.5 17.5 10 9h4l4.5 8.5M10 9l3 8.5M14 9l-1-3h3"/>',
  ferry: '<path d="M4 15 6 8h12l2 7-3 4H7Z"/><path d="M9 8V5h6v3M3 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0"/>',
  breakfast: '<path d="M5 14a7 7 0 1 1 14 0c0 3-2 6-5 6H9c-2 0-4-3-4-6Z"/><circle cx="12" cy="13" r="2"/>',
  "rice-bowl": '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M7 20h10M8 8c0-3 2-5 4-5s4 2 4 5"/>',
  "cup-straw": '<path d="M7 9h10l-1 11H8Z"/><path d="M6.5 9h11M12.7 9 13.6 4"/><circle cx="10" cy="17" r="1"/><circle cx="13" cy="18" r="1"/><circle cx="14" cy="16" r="1"/>',
  coffee: '<path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M7 4c0 2 1 2 1 4M11 4c0 2 1 2 1 4"/>',
  skewer: '<g transform="rotate(-35 12 12)"><path d="M2.5 12h19"/><rect x="5" y="8" width="4.3" height="8" rx="2"/><rect x="10" y="8" width="4.3" height="8" rx="2"/><rect x="15" y="8" width="4" height="8" rx="2"/></g>',
  "cake-square": '<path d="M3 20h18"/><rect x="5" y="9" width="14" height="8" rx="1"/><path d="M5 12h14M5 15h14"/><path d="M5 9c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 2-.8 2.5-.5"/>',
  "water-bottle": '<path d="M9 3h6M10 3v3l-2 2v12h8V8l-2-2V3M9 11h6"/>',
  snack: '<path d="M5 11h14l-2 8H7Z"/><path d="M7 11a5 5 0 0 1 10 0M9 19v1M12 19v1M15 19v1"/>',
  gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-4-1-5-5-2-5s2 4 2 5ZM12 8c4-1 5-5 2-5s-2 4-2 5Z"/>',
  package: '<path d="m4 7 8-4 8 4-8 4Z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/>',
  shirt: '<path d="m8 4-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
  cosmetics: '<path d="M9 14 16 3l4 2-7 11Z"/><rect x="6" y="14" width="7" height="6" rx="2"/>',
  lottery: '<circle cx="12" cy="12" r="8"/><path d="M8 8c0 2-2 2-2 4M15 9a2 2 0 0 0-4 0c0 2 3 2 3 4a2 2 0 0 1-4 0"/>',
  house: '<path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6"/>',
  "bunk-bed": '<rect x="4" y="4" width="16" height="5" rx="1"/><rect x="4" y="15" width="16" height="5" rx="1"/><path d="M6 9v6M18 9v6M7 6h4M7 17h4"/>',
  tent: '<path d="M3 20 12 4l9 16ZM12 4v16M8 20l4-6 4 6"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4-4-8 8"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  split: '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.2-2.9L3 3"/><path d="m15 9 6-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5-5 5 5"/><path d="M12 3v12"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  text: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>'
};

const RASTER_ICONS = {
  subway: "./icons/expense/subway.png",
  ferry: "./icons/expense/ferry.png",
  "ferris-wheel": "./icons/expense/ferris-wheel.png",
  "sightseeing-car": "./icons/expense/sightseeing-car.png",
  train: "./icons/expense/train.png",
  food: "./icons/expense/food.png",
  microphone: "./icons/expense/microphone.png",
  house: "./icons/expense/house.png",
  plane: "./icons/expense/plane.png"
};

const state = {
  trips: [],
  activeTripId: null,
  view: "list",
  activeDay: 0,
  draft: null,
  statusItemId: null,
  statusModal: null,
  timePicker: null,
  transferDraft: null,
  transferModal: null,
  modeModal: null,
  expandedSettlementMemberId: null,
  expandedSettlementPairKey: null,
  expandedItemId: null,
  imageViewerId: null,
  tripForm: null,
  modeInfoOpen: false,
  memberModal: null,
  expandedExpenseId: null,
  splitModeInfoOpen: false,
  shortcutEditor: null,
  memberDropdown: null,
  dropdownScrollTop: 0,
  amountFlashExpenseId: null,
  pendingDraft: null,
  exportModal: null,
  exportInfoOpen: false,
  exportTripId: null,
  exportIncludeImages: true,
  importPreview: null,
  detailDeleteConfirm: null,
  dayTabsScrollLeft: 0,
  centerActiveDay: false,
  itemInsertContext: null,
  dragging: null,
  dragMoved: false,
  timePickerTimer: null
};

let core = null;
let coreReady = false;
let startupNotice = null;
let pendingConfirm = null;
let pendingUpdateWorker = null;
let reloadingForUpdate = false;
let draftPersistTimer = null;
let shortcutPreferences = null;
let shortcutPress = null;
let shortcutSuppressClickUntil = 0;
let itemDragAutoScrollFrame = null;

const $app = document.getElementById("app");
const $toast = document.getElementById("toast");
const $modalRoot = document.getElementById("global-modal-root");

function icon(name, size = 20) {
  if (RASTER_ICONS[name]) {
    return `<img class="raster-icon" src="${RASTER_ICONS[name]}" width="${size}" height="${size}" alt="" aria-hidden="true" />`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeTripsData(rawTrips) {
  const trips = Array.isArray(rawTrips)
    ? JSON.parse(JSON.stringify(rawTrips))
    : [];
  trips.forEach((trip) => {
    if (!trip || typeof trip !== "object") {
      return;
    }
    trip.id = trip.id || uid();
    trip.shareId = trip.shareId || trip.id;
    trip.mode = trip.mode === "record" ? "record" : "plan";
    trip.members = Array.isArray(trip.members) ? trip.members : [];
    trip.items = Array.isArray(trip.items) ? trip.items : [];
    trip.completedTransfers = Array.isArray(trip.completedTransfers) ? trip.completedTransfers : [];
    const members = trip.members;
    trip.items.forEach((item) => {
      if (!item || typeof item !== "object") {
        return;
      }
      item.id = item.id || uid();
      item.noteImageIds = Array.isArray(item.noteImageIds) ? item.noteImageIds : [];
      item.expenses = Array.isArray(item.expenses) ? item.expenses : [];
      item.anchorBeforeId = item.anchorBeforeId || null;
      item.anchorAfterId = item.anchorAfterId || null;
      item.gapLocked = Boolean(item.gapLocked);
      item.gapStartTime = item.gapStartTime || null;
      item.gapEndTime = item.gapEndTime || null;
      item.expenses.forEach((expense) => {
        if (!expense || typeof expense !== "object") {
          return;
        }
        expense.id = expense.id || uid();
        if (!expense.fixedShares || typeof expense.fixedShares !== "object") {
          expense.fixedShares = {};
        }
        if (!expense.ratios || typeof expense.ratios !== "object") {
          expense.ratios = {};
        }
        if (!Array.isArray(expense.participantIds)) {
          expense.participantIds = [];
        }
        if (expense.splitMode === "separate") {
          const fixedTotal = expenseFixedTotalCents(expense);
          const positiveIds = members
            .filter((member) => Math.max(0, Number(expense.fixedShares[member.id]) || 0) > 0)
            .map((member) => member.id);
          expense.splitMode = "custom";
          expense.customInputMode = "amount";
          expense.amountCents = fixedTotal;
          if (positiveIds.length > 0) {
            expense.participantIds = positiveIds;
          }
        } else if (expense.splitMode === "mixed") {
          const participantSet = new Set(expense.participantIds);
          for (const member of members) {
            if (Math.max(0, Number(expense.fixedShares[member.id]) || 0) > 0) {
              participantSet.add(member.id);
            }
          }
          if (members.length > 0) {
            expense.participantIds = members
              .filter((member) => participantSet.has(member.id))
              .map((member) => member.id);
          }
          expense.splitMode = "custom";
          expense.customInputMode = "amount";
        } else if (expense.splitMode === "custom") {
          if (expense.customInputMode !== "ratio") {
            expense.customInputMode = "amount";
          }
        } else {
          expense.splitMode = "equal";
        }
        if (expense.customInputMode !== "ratio") {
          expense.customInputMode = "amount";
        }
        if (expense.amountMode !== "perPerson") {
          expense.amountMode = "total";
        }
        expense.details = Array.isArray(expense.details) ? expense.details : [];
      });
    });
  });
  return trips.filter((trip) => trip && typeof trip === "object");
}

function parseStoredState(raw) {
  if (!raw) {
    return null;
  }
  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.trips)) {
    throw new Error("Invalid stored state");
  }
  return {
    version: Number(parsed.version) || 1,
    trips: normalizeTripsData(parsed.trips)
  };
}

function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Failed to read saved state", error);
  }
  if (raw) {
    try {
      const parsed = parseStoredState(raw);
      state.trips = parsed.trips;
      if (parsed.version < CURRENT_SCHEMA_VERSION) {
        startupNotice = "数据已自动升级到新版本";
        return { needsSave: true, recovered: false };
      }
      return { needsSave: false, recovered: false };
    } catch (error) {
      console.warn("Failed to parse saved state", error);
      try {
        if (!localStorage.getItem(STORAGE_CORRUPT_KEY)) {
          localStorage.setItem(STORAGE_CORRUPT_KEY, raw);
        }
      } catch {
        // Keep the in-memory warning even if the corrupt copy cannot be stored.
      }
    }
  }

  try {
    const backupRaw = localStorage.getItem(STORAGE_BACKUP_KEY);
    if (backupRaw) {
      const backup = parseStoredState(backupRaw);
      state.trips = backup.trips;
      startupNotice = raw
        ? "主数据读取失败，已从最近备份恢复"
        : "已从最近备份恢复旅行数据";
      return { needsSave: true, recovered: true };
    }
  } catch (error) {
    console.warn("Failed to parse backup state", error);
  }

  state.trips = [];
  if (raw) {
    startupNotice = "数据读取失败，原始数据副本已保留";
  }
  return { needsSave: false, recovered: false };
}

function saveState() {
  const next = JSON.stringify({ version: CURRENT_SCHEMA_VERSION, trips: state.trips });
  try {
    const previous = localStorage.getItem(STORAGE_KEY);
    if (previous) {
      try {
        parseStoredState(previous);
        localStorage.setItem(STORAGE_BACKUP_KEY, previous);
      } catch {
        // Never replace a valid backup with unreadable data.
      }
    }
  } catch {
    // Backup failure should not prevent trying to save the main state.
  }
  try {
    localStorage.setItem(STORAGE_KEY, next);
    return true;
  } catch (error) {
    console.error("Failed to save state", error);
    toast("保存失败，请检查浏览器存储空间");
    return false;
  }
}

function currentTrip() {
  return state.trips.find((trip) => trip.id === state.activeTripId) || null;
}

function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) || CATEGORIES[0];
}

function emptyShortcutPreferences() {
  return {
    version: 1,
    global: { presets: {}, subPresets: {} },
    trips: {}
  };
}

function cleanShortcutList(rawList) {
  if (!Array.isArray(rawList)) {
    return null;
  }
  const seen = new Set();
  const result = [];
  for (const rawName of rawList) {
    const name = String(rawName ?? "").trim().slice(0, 12);
    if (!name || seen.has(name)) {
      continue;
    }
    seen.add(name);
    result.push(name);
  }
  return result;
}

function cleanShortcutBucket(rawBucket) {
  const bucket = { presets: {}, subPresets: {} };
  if (!rawBucket || typeof rawBucket !== "object") {
    return bucket;
  }
  for (const kind of ["presets", "subPresets"]) {
    const source = rawBucket[kind];
    if (!source || typeof source !== "object") {
      continue;
    }
    for (const category of CATEGORIES) {
      if (Array.isArray(source[category.id])) {
        bucket[kind][category.id] = cleanShortcutList(source[category.id]);
      }
    }
  }
  return bucket;
}

function loadShortcutPreferences() {
  try {
    const raw = localStorage.getItem(SHORTCUT_PREFS_KEY);
    if (!raw) {
      return emptyShortcutPreferences();
    }
    const parsed = JSON.parse(raw);
    const preferences = emptyShortcutPreferences();
    preferences.global = cleanShortcutBucket(parsed?.global);
    if (parsed?.trips && typeof parsed.trips === "object") {
      for (const [tripId, bucket] of Object.entries(parsed.trips)) {
        preferences.trips[tripId] = cleanShortcutBucket(bucket);
      }
    }
    return preferences;
  } catch {
    return emptyShortcutPreferences();
  }
}

function ensureShortcutPreferences() {
  if (!shortcutPreferences) {
    shortcutPreferences = loadShortcutPreferences();
  }
  return shortcutPreferences;
}

function saveShortcutPreferences() {
  try {
    localStorage.setItem(
      SHORTCUT_PREFS_KEY,
      JSON.stringify(ensureShortcutPreferences())
    );
    return true;
  } catch (error) {
    console.error("Failed to save shortcut preferences", error);
    toast("快捷设置保存失败");
    return false;
  }
}

function getShortcutListForScope(tripId, categoryId, kind, scope) {
  const category = categoryById(categoryId);
  const defaults = [...(category[kind] || [])];
  const preferences = ensureShortcutPreferences();
  if (scope === "global") {
    const globalList = preferences.global?.[kind]?.[categoryId];
    return Array.isArray(globalList) ? [...globalList] : defaults;
  }
  if (tripId) {
    const tripList = preferences.trips?.[tripId]?.[kind]?.[categoryId];
    if (Array.isArray(tripList)) {
      return [...tripList];
    }
  }
  return getShortcutListForScope(null, categoryId, kind, "global");
}

function getShortcutList(tripId, categoryId, kind) {
  return getShortcutListForScope(tripId, categoryId, kind, "trip");
}

function setShortcutListForScope(tripId, categoryId, kind, scope, rawList) {
  if (!["presets", "subPresets"].includes(kind) || !categoryById(categoryId)) {
    return false;
  }
  const preferences = ensureShortcutPreferences();
  const list = cleanShortcutList(rawList) || [];
  if (scope === "global") {
    preferences.global[kind][categoryId] = list;
    for (const bucket of Object.values(preferences.trips)) {
      if (bucket?.[kind] && Object.prototype.hasOwnProperty.call(bucket[kind], categoryId)) {
        delete bucket[kind][categoryId];
      }
    }
  } else if (tripId) {
    if (!preferences.trips[tripId]) {
      preferences.trips[tripId] = { presets: {}, subPresets: {} };
    }
    preferences.trips[tripId][kind][categoryId] = list;
  } else {
    return false;
  }
  return saveShortcutPreferences();
}

function deleteTripShortcutPreferences(tripId) {
  const preferences = ensureShortcutPreferences();
  if (preferences.trips && Object.prototype.hasOwnProperty.call(preferences.trips, tripId)) {
    delete preferences.trips[tripId];
    saveShortcutPreferences();
  }
}

function shortcutIconForName(categoryId, kind, name) {
  const category = categoryById(categoryId);
  const mapped = SHORTCUT_ICON_MAPS[categoryId]?.[kind]?.[String(name || "").trim()];
  return mapped || category.icon;
}

function memberById(trip, id) {
  return trip.members.find((member) => member.id === id) || null;
}

function memberColor(index) {
  return MEMBER_COLORS[index % MEMBER_COLORS.length];
}

function memberName(trip, id) {
  const member = memberById(trip, id);
  if (!member) {
    return "未设置";
  }
  return member.name;
}

function formatDate(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function localDateStr(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDay(dateStr, index) {
  return `DAY ${index + 1} · ${formatDate(dateStr)}`;
}

function dayDates(trip) {
  const start = new Date(`${trip.startDate}T00:00:00`);
  const end = new Date(`${trip.endDate}T00:00:00`);
  const dates = [];
  for (let current = new Date(start); current <= end; current.setDate(current.getDate() + 1)) {
    dates.push(localDateStr(current));
  }
  return dates;
}

function fmtYuan(cents) {
  const value = typeof cents === "bigint" ? Number(cents) : Number(cents || 0);
  return (Math.round(value) / 100).toFixed(2);
}

function formatTransferTime(timestamp) {
  if (!timestamp) {
    return "";
  }
  const date = new Date(timestamp);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseYuan(text) {
  const value = Number(text);
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.round(value * 100));
}

function expenseSplitMode(expense) {
  return expense?.splitMode === "custom" ? "custom" : "equal";
}

function expenseSplitModeIndex(expense) {
  return expenseSplitMode(expense) === "custom" ? 1 : 0;
}

function expenseCustomInputMode(expense) {
  return expense?.customInputMode === "ratio" ? "ratio" : "amount";
}

function expenseFixedShares(expense) {
  return expense?.fixedShares && typeof expense.fixedShares === "object"
    ? expense.fixedShares
    : {};
}

function expenseRatios(expense) {
  return expense?.ratios && typeof expense.ratios === "object"
    ? expense.ratios
    : {};
}

function expenseFixedTotalCents(expense) {
  return Object.values(expenseFixedShares(expense)).reduce((sum, value) => {
    return sum + Math.max(0, Math.round(Number(value) || 0));
  }, 0);
}

function expenseSelectedFixedTotalCents(trip, expense) {
  const selected = new Set(expense.participantIds || []);
  const shares = expenseFixedShares(expense);
  return trip.members.reduce((sum, member) => {
    if (!selected.has(member.id)) {
      return sum;
    }
    return sum + Math.max(0, Math.round(Number(shares[member.id]) || 0));
  }, 0);
}

function buildCoreExpenseInput(trip, expense, categoryIndex = -1, timelineIndex = -1) {
  const participantVector = new core.IntVector();
  for (const id of expense.participantIds || []) {
    const index = trip.members.findIndex((member) => member.id === id);
    if (index >= 0) {
      participantVector.push_back(index);
    }
  }
  const fixedShares = expenseFixedShares(expense);
  const fixedVector = new core.LongLongVector();
  for (const member of trip.members) {
    fixedVector.push_back(Math.max(0, Math.round(Number(fixedShares[member.id]) || 0)));
  }
  const ratios = expenseRatios(expense);
  const ratioVector = new core.LongLongVector();
  for (const member of trip.members) {
    ratioVector.push_back(Math.max(0, Math.round(Number(ratios[member.id]) || 0)));
  }
  return {
    categoryIndex,
    timelineIndex,
    payerIndex: trip.members.findIndex((member) => member.id === expense.payerId),
    amountCents: Math.max(0, Number(expense.amountCents) || 0),
    amountMode: expense.amountMode === "perPerson" ? 1 : 0,
    participantIndices: participantVector,
    paid: expense.status === "paid",
    splitMode: expenseSplitModeIndex(expense),
    customInputMode: expenseCustomInputMode(expense) === "ratio" ? 1 : 0,
    fixedSharesCents: fixedVector,
    ratioWeights: ratioVector
  };
}

function expenseTotal(expense) {
  if (!coreReady) {
    return 0;
  }
  const fixedTotal = expenseSplitMode(expense) === "custom" && expenseCustomInputMode(expense) === "ratio"
    ? 0
    : expenseFixedTotalCents(expense);
  return Number(core.expenseTotalCentsForSplit(
    Math.max(0, Number(expense.amountCents) || 0),
    expenseSplitModeIndex(expense),
    expense.amountMode === "perPerson" ? 1 : 0,
    (expense.participantIds || []).length,
    fixedTotal
  ));
}

function expensePerPerson(expense) {
  if (!coreReady) {
    return 0;
  }
  const fixedTotal = expenseSplitMode(expense) === "custom" && expenseCustomInputMode(expense) === "ratio"
    ? 0
    : expenseFixedTotalCents(expense);
  return Number(core.expensePerPersonCentsForSplit(
    Math.max(0, Number(expense.amountCents) || 0),
    expenseSplitModeIndex(expense),
    expense.amountMode === "perPerson" ? 1 : 0,
    (expense.participantIds || []).length,
    fixedTotal
  ));
}

function expenseSharesFor(trip, expense) {
  if (!coreReady) {
    return [];
  }
  const vector = core.expenseShares(buildCoreExpenseInput(trip, expense), trip.members.length);
  const shares = [];
  for (let index = 0; index < vector.size(); index++) {
    shares.push(Number(vector.get(index)));
  }
  return shares;
}

function expenseDisplayMemberIds(trip, expense) {
  if (expenseSplitMode(expense) === "equal") {
    return expense.participantIds || [];
  }
  const shares = expenseSharesFor(trip, expense);
  return trip.members.filter((member, index) => index < shares.length && shares[index] > 0).map((member) => member.id);
}

function expensePriceText(expense, status, detailedPerPerson = false) {
  const totalCents = expenseTotal(expense);
  if (totalCents <= 0) {
    return status === "paid" ? "免费" : "0.00元";
  }
  const mode = expenseSplitMode(expense);
  if (mode === "custom") {
    return `${fmtYuan(totalCents)}元（自定义）`;
  }
  if (expense.amountMode === "perPerson") {
    return detailedPerPerson
      ? `${fmtYuan(totalCents)}元（${fmtYuan(expense.amountCents || 0)}元/人）`
      : `${fmtYuan(totalCents)}元（人均）`;
  }
  return detailedPerPerson
    ? `${fmtYuan(totalCents)}元`
    : `${fmtYuan(totalCents)}元（总价）`;
}

function expenseMetaText(trip, expense) {
  const payer = memberName(trip, expense.payerId);
  const mode = expenseSplitMode(expense);
  const payerText = expenseTotal(expense) > 0 ? `${payer}支付 · ` : "";
  if (mode === "custom") {
    return `${payerText}${(expense.participantIds || []).length}人自定义`;
  }
  return `${payerText}${(expense.participantIds || []).length}人分摊`;
}

function expenseSplitSummaryText(trip, expense) {
  const mode = expenseSplitMode(expense);
  if (mode !== "custom") {
    return "";
  }
  if (expenseCustomInputMode(expense) === "ratio") {
    return `合计：${fmtYuan(expenseTotal(expense))}元`;
  }
  const fixedTotal = expenseSelectedFixedTotalCents(trip, expense);
  const remaining = (Number(expense.amountCents) || 0) - fixedTotal;
  if (remaining < 0) {
    return `剩余金额：${fmtYuan(remaining)}元`;
  }
  if (remaining === 0) {
    return "剩余金额：0.00元，已全部各自承担";
  }
  const text = `剩余金额：${fmtYuan(remaining)}元`;
  if (remaining > 0 && !(expense.participantIds || []).length) {
    return `${text}，请选择参与成员`;
  }
  return text;
}

function updateExpenseSplitSummary(trip, index, expense) {
  if (expenseSplitMode(expense) === "custom" && expenseCustomInputMode(expense) === "ratio") {
    updateRatioPreviews(trip, index, expense);
    return;
  }
  if (expenseSplitMode(expense) === "custom") {
    updateAmountPreviews(trip, index, expense);
  }
  const summary = document.getElementById(`split-summary-${index}`);
  if (!summary) {
    return;
  }
  const mode = expenseSplitMode(expense);
  const fixedTotal = expenseSelectedFixedTotalCents(trip, expense);
  const remaining = (Number(expense.amountCents) || 0) - fixedTotal;
  summary.textContent = expenseSplitSummaryText(trip, expense);
  summary.classList.toggle(
    "negative",
    mode === "custom" && (remaining < 0 || (remaining > 0 && !(expense.participantIds || []).length))
  );
}

function updateAmountPreviews(trip, index, expense) {
  const shares = expenseSharesFor(trip, expense);
  for (const member of trip.members) {
    if (!(expense.participantIds || []).includes(member.id)) {
      continue;
    }
    const memberIndex = trip.members.findIndex((entry) => entry.id === member.id);
    const preview = document.getElementById(`fixed-share-total-${index}-${member.id}`);
    if (preview) {
      preview.textContent = `${fmtYuan(memberIndex >= 0 ? shares[memberIndex] || 0 : 0)}元`;
    }
  }
}

function updateRatioPreviews(trip, index, expense) {
  const ratios = expenseRatios(expense);
  const selected = trip.members.filter((member) => (expense.participantIds || []).includes(member.id));
  const totalWeight = selected.reduce((sum, member) => {
    return sum + Math.max(0, Math.round(Number(ratios[member.id]) || 0));
  }, 0);
  const shares = totalWeight > 0 ? expenseSharesFor(trip, expense) : trip.members.map(() => 0);
  for (const member of selected) {
    const memberIndex = trip.members.findIndex((entry) => entry.id === member.id);
    const preview = document.getElementById(`ratio-preview-${index}-${member.id}`);
    if (preview) {
      preview.textContent = `${fmtYuan(memberIndex >= 0 ? shares[memberIndex] || 0 : 0)}元`;
    }
  }
  const summary = document.getElementById(`split-summary-${index}`);
  if (summary) {
    summary.textContent = `合计：${fmtYuan(expenseTotal(expense))}元`;
    summary.classList.remove("negative");
  }
}

function itemPaidState(item) {
  const paidCount = item.expenses.filter((expense) => expense.status === "paid").length;
  if (paidCount === 0) {
    return "unpaid";
  }
  return paidCount === item.expenses.length ? "paid" : "partial";
}

function itemTotal(item) {
  return item.expenses.reduce((sum, expense) => sum + expenseTotal(expense), 0);
}

function toast(message) {
  $toast.textContent = message;
  $toast.classList.add("show");
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(() => $toast.classList.remove("show"), 1800);
}

const IMAGE_DB_NAME = "travel_aa_images";
const IMAGE_STORE = "images";
let imageDbPromise = null;

function openImageDb() {
  if (imageDbPromise) {
    return imageDbPromise;
  }
  imageDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(IMAGE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE)) {
        db.createObjectStore(IMAGE_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return imageDbPromise;
}

async function putImageBlob(id, blob) {
  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(IMAGE_STORE, "readwrite");
    transaction.objectStore(IMAGE_STORE).put(blob, id);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
  return id;
}

async function saveImageBlob(blob) {
  return putImageBlob(uid(), blob);
}

async function loadImageBlob(id) {
  if (!id) {
    return null;
  }
  const db = await openImageDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(IMAGE_STORE, "readonly").objectStore(IMAGE_STORE).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function deleteImageBlob(id) {
  if (!id) {
    return;
  }
  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(IMAGE_STORE, "readwrite");
    transaction.objectStore(IMAGE_STORE).delete(id);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

async function processImageFile(file) {
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1600;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.75));
}

function collectImageIdsFromTrip(trip) {
  const ids = new Set();
  for (const item of trip.items || []) {
    for (const imageId of collectImageIdsFromItem(item)) {
      ids.add(imageId);
    }
  }
  return [...ids];
}

function collectImageIdsFromItem(item) {
  const ids = new Set();
  if (!item) {
    return [];
  }
  for (const imageId of item.noteImageIds || []) {
    ids.add(imageId);
  }
  for (const expense of item.expenses || []) {
    for (const detail of expense.details || []) {
      for (const imageId of detail.imageIds || []) {
        ids.add(imageId);
      }
    }
  }
  return [...ids];
}

function collectImageIdsFromExpense(expense) {
  const ids = new Set();
  for (const detail of expense?.details || []) {
    for (const imageId of detail.imageIds || []) {
      ids.add(imageId);
    }
  }
  return [...ids];
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

function base64ToBlob(data, type) {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: type || "image/jpeg" });
}

function sanitizeFileName(value, fallback = "旅行") {
  const name = String(value || "")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_")
    .trim()
    .slice(0, 40);
  return name || fallback;
}

function exportFileTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function formatExportTime(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "未知时间";
  }
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function buildBackupDocument(
  includeImages = true,
  tripId = null,
  exportedAt = new Date().toISOString()
) {
  const sourceTrip = tripId
    ? state.trips.find((trip) => trip.id === tripId)
    : state.trips.length === 1 ? state.trips[0] : null;
  if (!sourceTrip) {
    throw new Error("请选择一份旅行");
  }
  const trip = normalizeTripsData([JSON.parse(JSON.stringify(sourceTrip))])[0];
  const imageIds = collectImageIdsFromTrip(trip);
  const images = {};
  if (includeImages) {
    for (const imageId of imageIds) {
      const blob = await loadImageBlob(imageId);
      if (!blob) {
        continue;
      }
      images[imageId] = {
        type: blob.type || "image/jpeg",
        data: arrayBufferToBase64(await blob.arrayBuffer())
      };
    }
  }
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt,
    includeImages: Boolean(includeImages),
    sourceTripId: trip.shareId || trip.id,
    trips: [trip],
    images
  };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareFilesOrDownload(files, options = {}) {
  const fileList = Array.from(files || []);
  if (fileList.length === 0) {
    return "unsupported";
  }
  let canShare = false;
  try {
    canShare = typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: fileList });
  } catch {
    canShare = false;
  }
  if (canShare) {
    try {
      await navigator.share({
        files: fileList,
        title: options.title || "同行账本",
        text: options.text || ""
      });
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") {
        return "cancelled";
      }
      console.warn("Failed to share file", error);
    }
  }
  if (fileList.length === 1) {
    downloadBlob(fileList[0], fileList[0].name);
    return "downloaded";
  }
  return "unsupported";
}

async function shareTextContent(title, text) {
  if (typeof navigator.share !== "function") {
    return "unsupported";
  }
  try {
    await navigator.share({ title, text });
    return "shared";
  } catch (error) {
    if (error?.name === "AbortError") {
      return "cancelled";
    }
    console.warn("Failed to share text", error);
    return "failed";
  }
}

function createBackupFile(documentData, tripName) {
  const filename = `${sanitizeFileName(tripName)}-同行账本-${exportFileTimestamp()}.travelaa.json`;
  return new File(
    [JSON.stringify(documentData, null, 2)],
    filename,
    { type: "application/json" }
  );
}

function validateBackupDocument(documentData) {
  if (!documentData || documentData.format !== BACKUP_FORMAT ||
      !Array.isArray(documentData.trips)) {
    throw new Error("不是有效的同行账本备份文件");
  }
  const version = Number(documentData.version) || 1;
  const trips = normalizeTripsData(documentData.trips);
  if (version >= BACKUP_VERSION && trips.length !== 1) {
    throw new Error("新版备份文件应当只包含一份旅行");
  }
  const images = documentData.images &&
    typeof documentData.images === "object" &&
    !Array.isArray(documentData.images)
    ? documentData.images
    : {};
  for (const image of Object.values(images)) {
    if (!image || typeof image.data !== "string" ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(image.data)) {
      throw new Error("备份中的图片数据已损坏");
    }
  }
  const memberCount = trips.reduce((sum, trip) => sum + trip.members.length, 0);
  const itemCount = trips.reduce((sum, trip) => sum + trip.items.length, 0);
  const expenseCount = trips.reduce((sum, trip) => {
    return sum + trip.items.reduce((itemSum, item) => itemSum + item.expenses.length, 0);
  }, 0);
  return {
    backup: {
      format: BACKUP_FORMAT,
      version,
      exportedAt: documentData.exportedAt || null,
      sourceTripId: version >= BACKUP_VERSION
        ? documentData.sourceTripId || trips[0]?.shareId || null
        : null,
      trips,
      images
    },
    summary: {
      trips: trips.length,
      members: memberCount,
      items: itemCount,
      expenses: expenseCount,
      images: Object.keys(images).length
    }
  };
}

function cloneTripForImport(sourceTrip, options = {}) {
  const trip = JSON.parse(JSON.stringify(sourceTrip));
  const memberIdMap = new Map();
  const itemIdMap = new Map();
  const imageIdMap = new Map();
  const freshImageId = (oldId) => {
    if (!oldId) {
      return oldId;
    }
    if (!imageIdMap.has(oldId)) {
      imageIdMap.set(oldId, uid());
    }
    return imageIdMap.get(oldId);
  };

  trip.id = uid();
  trip.shareId = options.shareId ||
    (options.preserveShareId ? sourceTrip.shareId || sourceTrip.id : uid());
  trip.currentMemberId = null;
  trip.members = (trip.members || []).map((member) => {
    const next = { ...member, id: uid(), isSelf: false };
    memberIdMap.set(member.id, next.id);
    return next;
  });
  trip.items = (trip.items || []).map((item) => {
    const next = {
      ...item,
      id: uid(),
      noteImageIds: (item.noteImageIds || []).map(freshImageId)
    };
    itemIdMap.set(item.id, next.id);
    next.expenses = (item.expenses || []).map((expense) => {
      const fixedShares = {};
      for (const [memberId, value] of Object.entries(expense.fixedShares || {})) {
        const nextMemberId = memberIdMap.get(memberId);
        if (nextMemberId) {
          fixedShares[nextMemberId] = value;
        }
      }
      const ratios = {};
      for (const [memberId, value] of Object.entries(expense.ratios || {})) {
        const nextMemberId = memberIdMap.get(memberId);
        if (nextMemberId) {
          ratios[nextMemberId] = value;
        }
      }
      return {
        ...expense,
        id: uid(),
        payerId: memberIdMap.get(expense.payerId) || null,
        participantIds: (expense.participantIds || [])
          .map((memberId) => memberIdMap.get(memberId))
          .filter(Boolean),
        fixedShares,
        ratios,
        details: (expense.details || []).map((detail) => ({
          ...detail,
          id: uid(),
          imageIds: (detail.imageIds || []).map(freshImageId)
        }))
      };
    });
    return next;
  });
  for (const item of trip.items) {
    item.anchorBeforeId = itemIdMap.get(item.anchorBeforeId) || null;
    item.anchorAfterId = itemIdMap.get(item.anchorAfterId) || null;
  }
  trip.completedTransfers = (trip.completedTransfers || []).map((transfer) => ({
    ...transfer,
    id: uid(),
    fromId: memberIdMap.get(transfer.fromId) || null,
    toId: memberIdMap.get(transfer.toId) || null
  }));
  return { trip, imageIdMap };
}

function collectRemappedImages(backupImages, imageIdMap) {
  const images = {};
  for (const [oldImageId, nextImageId] of imageIdMap.entries()) {
    if (backupImages?.[oldImageId]) {
      images[nextImageId] = backupImages[oldImageId];
    }
  }
  return images;
}

function prepareBackupImport(backup, mode) {
  if (mode === "replace") {
    return {
      trips: JSON.parse(JSON.stringify(backup.trips)),
      images: JSON.parse(JSON.stringify(backup.images || {}))
    };
  }
  const trips = [];
  const images = {};
  for (const sourceTrip of backup.trips) {
    const { trip, imageIdMap } = cloneTripForImport(sourceTrip);
    trips.push(trip);
    Object.assign(images, collectRemappedImages(backup.images, imageIdMap));
  }
  return { trips, images };
}

function prepareSingleTripImport(backup, mode, existingTrip = null) {
  const sourceTrip = backup.trips[0];
  if (!sourceTrip) {
    throw new Error("备份中没有可导入的旅行");
  }
  if (mode === "update" && existingTrip) {
    const trip = JSON.parse(JSON.stringify(sourceTrip));
    trip.id = existingTrip.id;
    trip.shareId = backup.sourceTripId || existingTrip.shareId || existingTrip.id;
    return {
      trips: [trip],
      images: JSON.parse(JSON.stringify(backup.images || {}))
    };
  }
  const cloneOptions = mode === "save-copy"
    ? { shareId: uid() }
    : { preserveShareId: true, shareId: backup.sourceTripId || sourceTrip.shareId || sourceTrip.id };
  const { trip, imageIdMap } = cloneTripForImport(sourceTrip, cloneOptions);
  return {
    trips: [trip],
    images: collectRemappedImages(backup.images, imageIdMap)
  };
}

async function restoreBackupImages(images) {
  const changedIds = [];
  const previousBlobs = new Map();
  for (const [imageId, image] of Object.entries(images || {})) {
    if (!image || typeof image.data !== "string") {
      continue;
    }
    try {
      previousBlobs.set(imageId, await loadImageBlob(imageId));
      await putImageBlob(imageId, base64ToBlob(image.data, image.type));
      changedIds.push(imageId);
    } catch (error) {
      console.warn("Failed to restore image", imageId, error);
    }
  }
  return { changedIds, previousBlobs };
}

async function rollbackRestoredImages(snapshot) {
  for (const imageId of snapshot?.changedIds || []) {
    try {
      const previous = snapshot.previousBlobs.get(imageId);
      if (previous) {
        await putImageBlob(imageId, previous);
      } else {
        await deleteImageBlob(imageId);
      }
    } catch (error) {
      console.warn("Failed to roll back restored image", imageId, error);
    }
  }
}

async function deleteImagesByIds(imageIds) {
  for (const imageId of imageIds) {
    try {
      await deleteImageBlob(imageId);
    } catch (error) {
      console.warn("Failed to delete image", imageId, error);
    }
  }
}

function newExpense(trip, category) {
  return {
    id: uid(),
    subName: "",
    subNameRowHidden: false,
    amountCents: 0,
    amountMode: "total",
    splitMode: "equal",
    customInputMode: "amount",
    fixedShares: {},
    ratios: {},
    participantIds: trip.members.map((member) => member.id),
    payerId: trip.members.length === 1 ? trip.members[0].id : null,
    status: trip.mode === "record" ? "paid" : "unpaid",
    details: []
  };
}

function newItem(trip, dayIndex) {
  const category = CATEGORIES[0];
  return {
    id: uid(),
    dayIndex,
    categoryId: category.id,
    title: "",
    note: "",
    noteImageIds: [],
    startTime: "",
    endTime: "",
    anchorBeforeId: null,
    anchorAfterId: null,
    gapLocked: false,
    gapStartTime: null,
    gapEndTime: null,
    expenses: [newExpense(trip, category)]
  };
}

function newDetail() {
  return { id: uid(), text: "", imageIds: [] };
}

function render() {
  if (!coreReady) {
    $app.innerHTML = `<div class="app-shell"><div class="page"><div class="empty">正在加载算账核心…</div></div></div>`;
    return;
  }
  if (state.view === "trip" || state.view === "item" || state.view === "settlement" || state.view === "members") {
    if (!currentTrip()) {
      state.view = "list";
    }
  }
  if (state.view === "list") {
    renderTripList();
  } else if (state.view === "trip") {
    renderTrip();
  } else if (state.view === "item") {
    renderItemForm();
  } else if (state.view === "settlement") {
    renderSettlement();
  } else if (state.view === "members") {
    renderMembers();
  } else if (state.view === "status") {
    renderStatusSheet();
  } else if (state.view === "time") {
    renderTimePicker();
  } else if (state.view === "transfer") {
    renderTransferSheet();
  } else if (state.view === "tripForm") {
    renderTripForm();
  } else if (state.view === "dataTransfer") {
    renderDataTransfer();
  }
  renderGlobalOverlays();
}

function hydrateImages(root = document) {
  root.querySelectorAll("img[data-image-id]").forEach((image) => {
    const id = image.dataset.imageId;
    if (id) {
      loadImageBlob(id).then((blob) => {
        if (blob && image.isConnected) {
          if (image.src && image.src.startsWith("blob:")) {
            URL.revokeObjectURL(image.src);
          }
          image.src = URL.createObjectURL(blob);
        }
      }).catch((error) => {
        console.warn("Failed to load image", id, error);
      });
    }
  });
}

function loadDraftSnapshot() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !["item", "tripForm"].includes(parsed.kind) || !parsed.data) {
      clearDraftSnapshot();
      return null;
    }
    if (parsed.kind === "item" && !state.trips.some((trip) => trip.id === parsed.tripId)) {
      clearDraftSnapshot();
      return null;
    }
    if (parsed.kind === "tripForm" && parsed.data.editingTripId &&
        !state.trips.some((trip) => trip.id === parsed.data.editingTripId)) {
      clearDraftSnapshot();
      return null;
    }
    return parsed;
  } catch {
    clearDraftSnapshot();
    return null;
  }
}

function persistDraftSnapshot() {
  try {
    if (state.view === "item" && state.draft) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        kind: "item",
        tripId: state.activeTripId,
        savedAt: Date.now(),
        data: state.draft
      }));
    } else if (state.view === "tripForm" && state.tripForm) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        kind: "tripForm",
        tripId: state.tripForm.editingTripId || null,
        savedAt: Date.now(),
        data: state.tripForm
      }));
    }
  } catch {
    // Draft persistence is best-effort and must not interrupt editing.
  }
}

function scheduleDraftSnapshot() {
  window.clearTimeout(draftPersistTimer);
  draftPersistTimer = window.setTimeout(persistDraftSnapshot, 250);
}

function clearDraftSnapshot() {
  window.clearTimeout(draftPersistTimer);
  draftPersistTimer = null;
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage cleanup failures.
  }
}

function discardUnsavedDraftImages(draft, sourceItem = null) {
  if (!draft) {
    return;
  }
  const existingIds = new Set(sourceItem ? collectImageIdsFromItem(sourceItem) : []);
  const addedIds = collectImageIdsFromItem(draft).filter((imageId) => !existingIds.has(imageId));
  if (addedIds.length > 0) {
    deleteImagesByIds(addedIds);
  }
}

function deleteImagesRemovedFromItem(previousItem, savedItem) {
  if (!previousItem) {
    return;
  }
  const savedIds = new Set(collectImageIdsFromItem(savedItem));
  const removedIds = collectImageIdsFromItem(previousItem)
    .filter((imageId) => !savedIds.has(imageId));
  if (removedIds.length > 0) {
    deleteImagesByIds(removedIds);
  }
}

function renderDraftRecoveryModal() {
  const draft = state.pendingDraft;
  const title = draft.kind === "item"
    ? (draft.data.title ? `「${escapeHtml(draft.data.title)}」` : "一条未保存的行程")
    : "未保存的旅行设置";
  return `
    <div class="modal-backdrop">
      <div class="modal-card confirm-modal">
        <div class="modal-head"><h2>发现未保存的编辑</h2></div>
        <div class="modal-divider"></div>
        <p class="confirm-message">上次正在编辑${title}，是否恢复？</p>
        <div class="row confirm-actions">
          <button class="btn ghost grow" data-modal-action="discard-draft">丢弃</button>
          <button class="btn primary grow" data-modal-action="restore-draft">恢复</button>
        </div>
      </div>
    </div>`;
}

function renderUpdateModal() {
  return `
    <div class="modal-backdrop">
      <div class="modal-card confirm-modal">
        <div class="modal-head"><h2>发现新版本</h2></div>
        <div class="modal-divider"></div>
        <p class="confirm-message">新版本已经准备好，刷新后即可使用。</p>
        <div class="row confirm-actions">
          <button class="btn ghost grow" data-modal-action="update-later">稍后</button>
          <button class="btn primary grow" data-modal-action="update-now">立即更新</button>
        </div>
      </div>
    </div>`;
}

function renderConfirmModal() {
  if (!pendingConfirm) {
    return "";
  }
  return `
    <div class="modal-backdrop" data-modal-action="cancel-global-confirm">
      <div class="modal-card confirm-modal">
        <div class="modal-head"><h2>${escapeHtml(pendingConfirm.title)}</h2></div>
        <div class="modal-divider"></div>
        <p class="confirm-message">${escapeHtml(pendingConfirm.message)}</p>
        <div class="row confirm-actions">
          <button class="btn ghost grow" data-modal-action="cancel-global-confirm">取消</button>
          <button class="btn danger grow" data-modal-action="confirm-global-confirm">${escapeHtml(pendingConfirm.confirmLabel || "删除")}</button>
        </div>
      </div>
    </div>`;
}

function renderImageViewerModal() {
  if (!state.imageViewerId) {
    return "";
  }
  return `
    <div class="modal-backdrop image-viewer-backdrop" data-modal-action="close-image-viewer" role="dialog" aria-modal="true" aria-label="图片预览">
      <button class="icon-btn image-viewer-close" data-modal-action="close-image-viewer" aria-label="关闭图片预览">${icon("x", 22)}</button>
      <img class="image-viewer-img" data-image-id="${escapeHtml(state.imageViewerId)}" alt="放大图片" />
    </div>`;
}

function renderGlobalOverlays() {
  if (!$modalRoot) {
    return;
  }
  $modalRoot.querySelectorAll("img[data-image-id]").forEach((image) => {
    if (image.src && image.src.startsWith("blob:")) {
      URL.revokeObjectURL(image.src);
    }
  });
  if (state.pendingDraft) {
    $modalRoot.innerHTML = renderDraftRecoveryModal();
  } else if (pendingUpdateWorker) {
    $modalRoot.innerHTML = renderUpdateModal();
  } else if (pendingConfirm) {
    $modalRoot.innerHTML = renderConfirmModal();
  } else if (state.imageViewerId) {
    $modalRoot.innerHTML = renderImageViewerModal();
  } else {
    $modalRoot.innerHTML = "";
  }
  hydrateImages($modalRoot);
}

function openConfirmDialog(options) {
  pendingConfirm = {
    title: options.title || "确认操作",
    message: options.message || "",
    confirmLabel: options.confirmLabel || "删除",
    onConfirm: options.onConfirm
  };
  renderGlobalOverlays();
}

function closeConfirmDialog() {
  pendingConfirm = null;
  renderGlobalOverlays();
}

function restorePendingDraft() {
  const draft = state.pendingDraft;
  if (!draft) {
    return;
  }
  state.pendingDraft = null;
  if (draft.kind === "tripForm") {
    state.tripForm = JSON.parse(JSON.stringify(draft.data));
    state.view = "tripForm";
    render();
    return;
  }
  const trip = state.trips.find((entry) => entry.id === draft.tripId);
  if (!trip) {
    clearDraftSnapshot();
    renderGlobalOverlays();
    return;
  }
  state.activeTripId = trip.id;
  state.activeDay = Math.min(
    Math.max(0, Number(draft.data.dayIndex) || 0),
    Math.max(0, dayDates(trip).length - 1)
  );
  state.draft = JSON.parse(JSON.stringify(draft.data));
  state.itemInsertContext = null;
  state.view = "item";
  render();
}

function renderTripList() {
  const trips = state.trips
    .map((trip) => {
      const dates = dayDates(trip);
      return `
        <article class="item-card" data-action="open-trip" data-trip-id="${trip.id}">
          <div class="item-head">
            <div class="item-main">
              <div class="item-title">${escapeHtml(trip.name)}</div>
              <div class="item-note">${escapeHtml(formatDate(trip.startDate))} - ${escapeHtml(formatDate(trip.endDate))} · ${trip.members.length}人 · ${dates.length}天</div>
            </div>
            <button class="icon-btn" data-action="delete-trip" data-trip-id="${trip.id}" aria-label="删除旅行">${icon("trash", 18)}</button>
          </div>
        </article>`;
    })
    .join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <h1>我的旅行</h1>
        <button class="icon-btn" data-action="open-data-transfer" aria-label="导出与导入">${icon("download", 22)}</button>
      </div>
      <main class="page">
        ${trips || `<div class="empty">还没有旅行计划</div>`}
        <button class="btn primary block" data-action="new-trip">${icon("plus", 18)} 新建旅行</button>
      </main>
    </div>`;
}

function formatBackupTime(value) {
  if (!value) {
    return "未知时间";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "未知时间";
  }
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function renderExportInfoModal() {
  return `
    <div class="modal-backdrop" data-action="close-export-info">
      <div class="modal-card export-info-modal">
        <div class="modal-head">
          <h2>导出与导入说明</h2>
          <button class="icon-btn" data-action="close-export-info" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="export-guide">
          <h3>备份文件</h3>
          <p>备份文件用于把一份旅行发给另一位使用“同行账本”的人。对方导入后，可以查看这份旅行的行程、成员、账单、备注图片和结算结果。</p>
          <h3>如何导出备份文件</h3>
          <ol>
            <li>在“导出与导入”中选择要导出的旅行。</li>
            <li>选择“备份文件”。默认包含图片，不需要图片时可以关闭。</li>
            <li>点击“导出”。如果手机打开系统分享面板，可以直接发给微信、QQ等；如果没有打开，文件会保存到手机。</li>
          </ol>
          <h3>如何导入备份文件</h3>
          <ol>
            <li>在微信或QQ中收到文件后，选择“用其他应用打开”或“存储到文件”。</li>
            <li>打开同行账本，进入“导出与导入”，点击“选择备份文件”。</li>
            <li>在手机的“文件”应用中找到后缀为 <code>.travelaa.json</code> 的文件。安卓手机通常在“文件 &gt; 下载”，iPhone或iPad通常在“文件 &gt; 下载项目”。</li>
            <li>确认预览后，选择“更新已有旅行”或“作为新旅行导入”。只有导入旧版多旅行备份时才会出现“替换当前数据”，它会清除本机其他旅行，请谨慎选择。</li>
          </ol>
          <h3>注意</h3>
          <p>每次导出只包含当时已经记录的内容。之后的修改不会自动同步；记账人更新内容后，需要重新导出并让对方再次导入。</p>
        </div>
        <button class="btn primary block" data-action="close-export-info">确定</button>
      </div>
    </div>`;
}

function selectedExportTrip() {
  return state.trips.find((trip) => trip.id === state.exportTripId) || null;
}

function renderExportTripOptions() {
  if (state.trips.length === 0) {
    return `<div class="empty">还没有可导出的旅行</div>`;
  }
  return state.trips.map((trip) => {
    const dates = dayDates(trip);
    const itemCount = trip.items.length;
    const active = trip.id === state.exportTripId;
    return `
      <button class="export-trip-option ${active ? "active" : ""}" data-action="select-export-trip" data-trip-id="${trip.id}" aria-pressed="${active ? "true" : "false"}">
        <span class="export-trip-radio" aria-hidden="true"></span>
        <span class="export-trip-copy">
          <strong>${escapeHtml(trip.name)}</strong>
          <span>${escapeHtml(formatDate(trip.startDate))} - ${escapeHtml(formatDate(trip.endDate))} · ${trip.members.length}人 · ${itemCount}条行程</span>
        </span>
      </button>`;
  }).join("");
}

function renderExportFormatOptions(trip) {
  if (!trip) {
    return "";
  }
  return `
    <div class="form-block">
      <label class="form-label">导出方式</label>
      <p class="data-page-note">当前选择：${escapeHtml(trip.name)}</p>
      <div class="export-format-list">
        <button class="export-format-option" data-action="open-export-backup">
          <span class="export-format-icon">${icon("download", 22)}</span>
          <span class="export-format-copy">
            <strong>备份文件</strong>
            <span>可发给使用同行账本的人重新导入，保留完整数据</span>
          </span>
        </button>
        <button class="export-format-option" data-action="open-export-image">
          <span class="export-format-icon">${icon("image", 22)}</span>
          <span class="export-format-copy">
            <strong>图片</strong>
            <span>适合直接发给别人查看行程和结算摘要</span>
          </span>
        </button>
        <button class="export-format-option" data-action="open-export-text">
          <span class="export-format-icon">${icon("text", 22)}</span>
          <span class="export-format-copy">
            <strong>文字</strong>
            <span>适合复制到聊天，包含结算总览和明细</span>
          </span>
        </button>
      </div>
    </div>`;
}

function renderBackupExportModal(modal) {
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  if (!trip) {
    return "";
  }
  if (modal.error) {
    return `
      <div class="modal-backdrop" data-action="close-export-modal">
        <div class="modal-card export-modal">
          <div class="modal-head">
            <h2>导出备份文件</h2>
            <button class="icon-btn" data-action="close-export-modal" aria-label="关闭">${icon("x", 20)}</button>
          </div>
          <div class="modal-divider"></div>
          <p class="confirm-message">备份文件准备失败，请重试。</p>
          <div class="row confirm-actions">
            <button class="btn ghost grow" data-action="close-export-modal">取消</button>
            <button class="btn primary grow" data-action="retry-export-backup">重试</button>
          </div>
        </div>
      </div>`;
  }
  return `
    <div class="modal-backdrop" data-action="close-export-modal">
      <div class="modal-card export-modal">
        <div class="modal-head">
          <h2>导出备份文件</h2>
          <button class="icon-btn" data-action="close-export-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <p class="confirm-message">这份备份只包含「${escapeHtml(trip.name)}」，对方可在同行账本中导入。</p>
        <label class="export-option">
          <input type="checkbox" id="export-include-images" ${state.exportIncludeImages ? "checked" : ""} ${modal.loading ? "disabled" : ""} />
          <span>包含图片</span>
        </label>
        ${modal.loading ? `<div class="backup-preparing">正在准备备份文件…</div>` : ""}
        <div class="row confirm-actions">
          <button class="btn ghost grow" data-action="close-export-modal">取消</button>
          <button class="btn primary grow" data-action="confirm-export-backup" ${modal.loading ? "disabled" : ""}>${modal.loading ? "准备中…" : "导出"}</button>
        </div>
      </div>
    </div>`;
}

function renderImageExportModal(modal) {
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  if (!trip) {
    return "";
  }
  if (modal.loading) {
    return `
      <div class="modal-backdrop" data-action="close-export-modal">
        <div class="modal-card export-preview-modal export-image-preview-modal">
          <div class="modal-head">
            <h2>导出图片</h2>
            <button class="icon-btn" data-action="close-export-modal" aria-label="关闭">${icon("x", 20)}</button>
          </div>
          <div class="modal-divider"></div>
          <div class="export-loading">正在生成图片，请稍候…</div>
          <button class="btn ghost block" data-action="close-export-modal">取消</button>
        </div>
      </div>`;
  }
  if (modal.error) {
    return `
      <div class="modal-backdrop" data-action="close-export-modal">
        <div class="modal-card export-preview-modal export-image-preview-modal">
          <div class="modal-head">
            <h2>导出图片</h2>
            <button class="icon-btn" data-action="close-export-modal" aria-label="关闭">${icon("x", 20)}</button>
          </div>
          <div class="modal-divider"></div>
          <p class="confirm-message">图片生成失败，请重试。</p>
          <div class="row confirm-actions">
            <button class="btn ghost grow" data-action="close-export-modal">关闭</button>
            <button class="btn primary grow" data-action="retry-export-image">重试</button>
          </div>
        </div>
      </div>`;
  }
  const pages = modal.pages || [];
  const index = Math.min(Math.max(0, modal.pageIndex || 0), Math.max(0, pages.length - 1));
  const page = pages[index];
  if (!page) {
    return "";
  }
  const pageFiles = pages.map((entry, pageIndex) =>
    createImageExportFile(entry.blob, trip.name, pageIndex, pages.length)
  );
  const canShareAll = pages.length > 1 && canShareFiles(pageFiles);
  const canShareCurrent = canShareFiles([pageFiles[index]]);
  const canShareImage = canShareAll || canShareCurrent;
  const canCopyImage = typeof ClipboardItem !== "undefined" &&
    typeof navigator.clipboard?.write === "function";
  const shareLabel = canShareAll
    ? "分享全部图片"
    : pages.length > 1
      ? "分享本页"
      : "分享图片";
  return `
    <div class="modal-backdrop" data-action="close-export-modal">
      <div class="modal-card export-preview-modal export-image-preview-modal">
        <div class="modal-head">
          <h2>导出图片</h2>
          <button class="icon-btn" data-action="close-export-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="export-preview-trip">${escapeHtml(trip.name)}</div>
        <div class="export-image-stage">
          <img src="${page.url}" alt="${escapeHtml(trip.name)}导出图片第${index + 1}页" />
        </div>
        ${pages.length > 1 ? `
          <div class="export-image-nav">
            <button class="btn ghost" data-action="prev-export-image" ${index === 0 ? "disabled" : ""}>上一页</button>
            <span>第 ${index + 1} / ${pages.length} 页</span>
            <button class="btn ghost" data-action="next-export-image" ${index === pages.length - 1 ? "disabled" : ""}>下一页</button>
          </div>` : ""}
        <div class="export-image-actions">
          ${canShareImage ? `
            <button class="btn primary block" data-action="share-export-image">${icon("share", 17)} ${shareLabel}</button>` : ""}
          <div class="export-image-action-grid">
            <button class="btn ${canShareImage ? "" : "primary"}" data-action="save-export-image">${icon("download", 17)} ${pages.length > 1 ? "保存本页" : "保存图片"}</button>
            ${canCopyImage ? `<button class="btn" data-action="copy-export-image">${icon("copy", 17)} ${pages.length > 1 ? "复制本页" : "复制图片"}</button>` : ""}
          </div>
          <button class="btn ghost block" data-action="close-export-modal">关闭</button>
        </div>
      </div>
    </div>`;
}

function renderTextExportModal(modal) {
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  if (!trip) {
    return "";
  }
  return `
    <div class="modal-backdrop" data-action="close-export-modal">
      <div class="modal-card export-preview-modal">
        <div class="modal-head">
          <h2>导出文字</h2>
          <button class="icon-btn" data-action="close-export-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="export-preview-trip">${escapeHtml(trip.name)}</div>
        <pre class="export-text-preview">${escapeHtml(modal.text)}</pre>
        <p class="data-page-note export-preview-note">文字只包含结算总览和明细，可以复制到聊天中。</p>
        <div class="row confirm-actions">
          <button class="btn ghost grow" data-action="close-export-modal">关闭</button>
          <button class="btn primary grow" data-action="copy-export-text">复制文字</button>
        </div>
        ${typeof navigator.share === "function" ? `
          <button class="btn block export-share-text-btn" data-action="share-export-text">${icon("share", 17)} 系统分享</button>` : ""}
      </div>
    </div>`;
}

function renderExportModal() {
  const modal = state.exportModal;
  if (!modal) {
    return "";
  }
  if (modal.type === "backup") {
    return renderBackupExportModal(modal);
  }
  if (modal.type === "image") {
    return renderImageExportModal(modal);
  }
  if (modal.type === "text") {
    return renderTextExportModal(modal);
  }
  return "";
}

function renderImportModal() {
  const preview = state.importPreview;
  if (!preview) {
    return "";
  }
  const { backup, summary } = preview;
  const firstTrip = backup.trips[0];
  const matchedTrip = preview.matchedTripId
    ? state.trips.find((trip) => trip.id === preview.matchedTripId)
    : null;
  const singleModern = backup.version >= BACKUP_VERSION && backup.trips.length === 1;
  let title = "导入备份文件";
  let actions = `
    <button class="btn primary block" data-action="confirm-import" data-mode="merge">合并导入</button>
    <button class="btn danger block" data-action="confirm-import" data-mode="replace">替换当前数据</button>
    <button class="btn ghost block" data-action="close-import-modal">取消</button>`;
  let note = "";
  if (matchedTrip) {
    title = "发现已有旅行";
    note = `<p class="import-warning">本机已有「${escapeHtml(matchedTrip.name)}」。更新会用备份内容覆盖这份旅行在本机上的修改。</p>`;
    actions = `
      <button class="btn primary block" data-action="confirm-import" data-mode="update">更新已有旅行</button>
      <button class="btn block" data-action="confirm-import" data-mode="save-copy">作为新旅行导入</button>
      <button class="btn ghost block" data-action="close-import-modal">取消</button>`;
  } else if (singleModern) {
    title = "导入备份文件";
    note = `<p class="confirm-message">将导入旅行「${escapeHtml(firstTrip?.name || "未命名旅行")}」，不会删除本机已有的其他旅行。</p>`;
    actions = `
      <button class="btn primary block" data-action="confirm-import" data-mode="import-new">导入这份旅行</button>
      <button class="btn ghost block" data-action="close-import-modal">取消</button>`;
  }
  return `
    <div class="modal-backdrop" data-action="close-import-modal">
      <div class="modal-card import-modal">
        <div class="modal-head">
          <h2>${title}</h2>
          <button class="icon-btn" data-action="close-import-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="backup-summary">
          <p>${summary.trips} 个旅行 · ${summary.members} 位成员</p>
          <p>${summary.items} 条行程 · ${summary.expenses} 条账单 · ${summary.images} 张图片</p>
          <p class="muted">备份时间：${escapeHtml(formatBackupTime(backup.exportedAt))}</p>
        </div>
        ${note}
        <div class="import-actions">${actions}</div>
      </div>
    </div>`;
}

function renderDataTransfer() {
  if (state.exportTripId && !selectedExportTrip()) {
    state.exportTripId = null;
  }
  const selectedTrip = selectedExportTrip();
  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <button class="icon-btn" data-action="back-list" aria-label="返回">${icon("back", 22)}</button>
        <h1>导出与导入</h1>
        <button class="icon-btn info-btn" data-action="open-export-info" aria-label="导出与导入说明" title="导出与导入说明">${icon("info", 22)}</button>
      </div>
      <main class="page">
        <div class="form-block">
          <label class="form-label">选择要导出的旅行</label>
          <p class="data-page-note">请选择一份旅行，再决定导出方式。</p>
          <div class="export-trip-list">${renderExportTripOptions()}</div>
        </div>
        ${renderExportFormatOptions(selectedTrip)}
        <div class="form-block">
          <label class="form-label">导入备份文件</label>
          <p class="data-page-note">选择之前导出的备份文件。</p>
          <button class="btn block" data-action="choose-import-file">${icon("upload", 18)} 选择备份文件</button>
          <input id="backup-file-input" type="file" accept=".json,.travelaa.json,application/json" hidden />
        </div>
      </main>
      ${state.exportInfoOpen ? renderExportInfoModal() : ""}
      ${state.exportModal ? renderExportModal() : ""}
      ${state.importPreview ? renderImportModal() : ""}
    </div>`;
}

function revokeExportImageUrls(modal = state.exportModal) {
  for (const page of modal?.pages || []) {
    if (page?.url) {
      URL.revokeObjectURL(page.url);
    }
  }
}

function closeExportModal() {
  revokeExportImageUrls();
  state.exportModal = null;
}

function openBackupExport() {
  const trip = selectedExportTrip();
  if (!trip) {
    return;
  }
  const generationId = uid();
  state.exportIncludeImages = true;
  state.exportModal = {
    type: "backup",
    tripId: trip.id,
    generationId,
    loading: true,
    error: false,
    includeImages: true,
    exportedAt: new Date().toISOString(),
    documentData: null
  };
  prepareBackupExport(generationId, true);
}

async function prepareBackupExport(generationId, includeImages) {
  const modal = state.exportModal;
  if (!modal || modal.type !== "backup" || modal.generationId !== generationId) {
    return;
  }
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  if (!trip) {
    return;
  }
  modal.loading = true;
  modal.error = false;
  modal.includeImages = Boolean(includeImages);
  renderDataTransfer();
  try {
    const documentData = await buildBackupDocument(
      Boolean(includeImages),
      trip.id,
      modal.exportedAt
    );
    const current = state.exportModal;
    if (!current || current.generationId !== generationId) {
      return;
    }
    current.documentData = documentData;
    current.loading = false;
    current.error = false;
    renderDataTransfer();
  } catch (error) {
    console.error("Failed to prepare backup", error);
    const current = state.exportModal;
    if (current?.generationId === generationId) {
      current.loading = false;
      current.error = true;
      renderDataTransfer();
    }
  }
}

async function exportSelectedBackup() {
  const modal = state.exportModal;
  if (!modal || modal.type !== "backup" || modal.loading || !modal.documentData) {
    return;
  }
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  if (!trip) {
    return;
  }
  try {
    const file = createBackupFile(modal.documentData, trip.name);
    const result = await shareFilesOrDownload([file], {
      title: `同行账本 · ${trip.name}`,
      text: `这是「${trip.name}」的同行账本备份文件`
    });
    if (result === "cancelled") {
      return;
    }
    if (result === "downloaded") {
      closeExportModal();
      renderDataTransfer();
      toast("备份文件已保存到下载目录");
    } else if (result === "shared") {
      closeExportModal();
      renderDataTransfer();
      toast("备份文件已导出");
    }
  } catch (error) {
    console.error("Failed to export backup", error);
    toast(error?.message || "导出失败，请重试");
  }
}

function openTextExport() {
  const trip = selectedExportTrip();
  if (!trip) {
    return;
  }
  const exportedAt = new Date();
  state.exportModal = {
    type: "text",
    tripId: trip.id,
    exportedAt: exportedAt.toISOString(),
    text: buildTripTextExport(trip, exportedAt)
  };
  renderDataTransfer();
}

function openImageExport() {
  const trip = selectedExportTrip();
  if (!trip) {
    return;
  }
  const modal = {
    type: "image",
    tripId: trip.id,
    generationId: uid(),
    loading: true,
    error: false,
    pages: [],
    pageIndex: 0,
    exportedAt: new Date().toISOString()
  };
  state.exportModal = modal;
  renderDataTransfer();
  generateExportImages(modal.generationId);
}

async function generateExportImages(generationId) {
  const modal = state.exportModal;
  if (!modal || modal.type !== "image" || modal.generationId !== generationId) {
    return;
  }
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  if (!trip) {
    return;
  }
  try {
    const pages = await buildTripImagePages(trip, new Date(modal.exportedAt));
    const current = state.exportModal;
    if (!current || current.generationId !== generationId) {
      return;
    }
    const readyPages = pages.map((blob) => ({
      blob,
      url: URL.createObjectURL(blob)
    }));
    state.exportModal = {
      ...current,
      loading: false,
      error: false,
      pages: readyPages,
      pageIndex: 0
    };
    renderDataTransfer();
  } catch (error) {
    console.error("Failed to generate export image", error);
    const current = state.exportModal;
    if (current?.generationId === generationId) {
      current.loading = false;
      current.error = true;
      renderDataTransfer();
    }
  }
}

async function copyExportText() {
  const text = state.exportModal?.type === "text" ? state.exportModal.text : "";
  if (!text) {
    return;
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    toast("文字已复制");
  } catch (error) {
    console.warn("Failed to copy export text", error);
    toast("复制失败，请长按文字手动复制");
  }
}

async function shareExportText() {
  const modal = state.exportModal;
  if (modal?.type !== "text") {
    return;
  }
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  const result = await shareTextContent(
    `同行账本 · ${trip?.name || "旅行"}`,
    modal.text
  );
  if (result === "unsupported") {
    await copyExportText();
  } else if (result === "failed") {
    toast("分享失败，请重试");
  } else if (result === "shared") {
    toast("文字已分享");
  }
}

function createImageExportFile(blob, tripName, pageIndex, pageCount) {
  const suffix = pageCount > 1 ? `-${pageIndex + 1}` : "";
  const filename = `${sanitizeFileName(tripName)}-同行账本${suffix}.png`;
  return new File([blob], filename, { type: "image/png" });
}

function canShareFiles(files) {
  const fileList = Array.from(files || []);
  try {
    return typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      fileList.length > 0 &&
      navigator.canShare({ files: fileList });
  } catch {
    return false;
  }
}

function saveExportImagePage() {
  const modal = state.exportModal;
  if (modal?.type !== "image") {
    return;
  }
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  const pages = modal.pages || [];
  const index = Math.min(Math.max(0, modal.pageIndex || 0), Math.max(0, pages.length - 1));
  const page = pages[index];
  if (!trip || !page) {
    return;
  }
  const file = createImageExportFile(page.blob, trip.name, index, pages.length);
  downloadBlob(file, file.name);
  toast(`第 ${index + 1} 页已保存到下载目录`);
}

async function copyExportImagePage() {
  const modal = state.exportModal;
  if (modal?.type !== "image") {
    return;
  }
  const pages = modal.pages || [];
  const index = Math.min(Math.max(0, modal.pageIndex || 0), Math.max(0, pages.length - 1));
  const page = pages[index];
  if (!page) {
    return;
  }
  if (typeof ClipboardItem === "undefined" || typeof navigator.clipboard?.write !== "function") {
    toast("当前设备不支持复制图片，请使用保存或分享");
    return;
  }
  try {
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": page.blob })
    ]);
    toast(pages.length > 1 ? `第 ${index + 1} 页图片已复制` : "图片已复制");
  } catch (error) {
    console.warn("Failed to copy export image", error);
    toast("复制图片失败，请使用保存或分享");
  }
}

async function shareExportImages() {
  const modal = state.exportModal;
  if (modal?.type !== "image") {
    return;
  }
  const trip = state.trips.find((entry) => entry.id === modal.tripId);
  const pages = modal.pages || [];
  if (!trip || pages.length === 0) {
    return;
  }
  const index = Math.min(Math.max(0, modal.pageIndex || 0), pages.length - 1);
  const allFiles = pages.map((page, pageIndex) =>
    createImageExportFile(page.blob, trip.name, pageIndex, pages.length)
  );
  const currentFile = allFiles[index];
  const files = pages.length > 1 && canShareFiles(allFiles)
    ? allFiles
    : [currentFile];
  if (!canShareFiles(files)) {
    toast("当前设备不支持系统分享，请保存或复制图片");
    return;
  }
  const result = await shareFilesOrDownload(files, {
    title: `同行账本 · ${trip.name}`,
    text: `「${trip.name}」的行程与AA结算`
  });
  if (result === "downloaded") {
    closeExportModal();
    renderDataTransfer();
    toast("图片已保存到下载目录");
  } else if (result === "shared") {
    closeExportModal();
    renderDataTransfer();
    toast("图片已分享");
  }
}

async function handleImportFile(file) {
  if (!file) {
    return;
  }
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const preview = validateBackupDocument(parsed);
    const backup = preview.backup;
    const sourceTripId = backup.sourceTripId ||
      (backup.version >= BACKUP_VERSION ? backup.trips[0]?.shareId : null);
    const matchedTrip = backup.version >= BACKUP_VERSION &&
      backup.trips.length === 1 &&
      sourceTripId
      ? state.trips.find((trip) => (trip.shareId || trip.id) === sourceTripId)
      : null;
    preview.matchedTripId = matchedTrip?.id || null;
    closeExportModal();
    state.importPreview = preview;
    renderDataTransfer();
  } catch (error) {
    console.warn("Failed to parse backup file", error);
    toast(error?.message?.startsWith("不是有效") ||
      error?.message?.includes("备份") ||
      error?.message?.includes("旅行")
      ? error.message
      : "备份文件无法读取");
  }
}

async function applyImportBackup(mode) {
  const preview = state.importPreview;
  const allowedModes = ["merge", "replace", "update", "save-copy", "import-new"];
  if (!preview || !allowedModes.includes(mode)) {
    return;
  }
  const previousTrips = JSON.parse(JSON.stringify(state.trips));
  const previousActiveTripId = state.activeTripId;
  const previousImageIds = state.trips.flatMap((trip) => collectImageIdsFromTrip(trip));
  const existingTrip = preview.matchedTripId
    ? state.trips.find((trip) => trip.id === preview.matchedTripId)
    : null;
  let prepared;
  if (mode === "merge" || mode === "replace") {
    prepared = prepareBackupImport(preview.backup, mode);
  } else {
    prepared = prepareSingleTripImport(
      preview.backup,
      mode,
      mode === "update" ? existingTrip : null
    );
  }
  let imageSnapshot = null;
  let oldImageIdsToClean = [];
  try {
    imageSnapshot = await restoreBackupImages(prepared.images);
    const importedTrips = prepared.trips;
    let successMessage = "备份已合并导入";
    if (mode === "replace") {
      state.trips = importedTrips;
      successMessage = "已替换为备份数据";
    } else if (mode === "update") {
      if (!existingTrip) {
        throw new Error("找不到要更新的旅行");
      }
      const index = state.trips.findIndex((trip) => trip.id === existingTrip.id);
      const updatedTrip = importedTrips[0];
      oldImageIdsToClean = collectImageIdsFromTrip(existingTrip);
      state.trips[index] = updatedTrip;
      successMessage = "已更新旅行";
    } else {
      state.trips.push(...importedTrips);
      successMessage = mode === "save-copy"
        ? "已作为新旅行导入"
        : mode === "import-new" ? "旅行已导入" : "备份已合并导入";
    }
    state.activeTripId = null;
    state.activeDay = 0;
    state.dayTabsScrollLeft = 0;
    if (!saveState()) {
      await rollbackRestoredImages(imageSnapshot);
      state.trips = previousTrips;
      state.activeTripId = previousActiveTripId;
      renderDataTransfer();
      return;
    }
    clearDraftSnapshot();
    state.pendingDraft = null;
    if (mode === "replace") {
      const importedImageIds = new Set(state.trips.flatMap((trip) => collectImageIdsFromTrip(trip)));
      deleteImagesByIds(previousImageIds.filter((imageId) => !importedImageIds.has(imageId)));
    } else if (mode === "update") {
      const updatedTrip = state.trips.find((trip) => trip.id === existingTrip.id);
      const keptImageIds = new Set(collectImageIdsFromTrip(updatedTrip));
      deleteImagesByIds(oldImageIdsToClean.filter((imageId) => !keptImageIds.has(imageId)));
    }
    state.importPreview = null;
    closeExportModal();
    state.view = "list";
    render();
    toast(successMessage);
  } catch (error) {
    console.error("Failed to import backup", error);
    await rollbackRestoredImages(imageSnapshot);
    state.trips = previousTrips;
    state.activeTripId = previousActiveTripId;
    toast(error?.message || "导入失败，请检查备份文件");
  }
}

function tripModeLabel(mode) {
  return mode === "record" ? "记账模式" : "计划模式";
}

function expenseTitleForExport(item, expense = null) {
  const category = categoryById(item.categoryId);
  const base = item.title || category.name;
  if (category.id === "play" && expense?.subName) {
    return `${base} · ${expense.subName}`;
  }
  return base;
}

function buildPairwiseExportLines(trip, indexA, indexB, pairwise) {
  const memberA = trip.members[indexA];
  const memberB = trip.members[indexB];
  const billLines = [];
  for (const item of trip.items) {
    for (const expense of item.expenses) {
      if (expense.status !== "paid") {
        continue;
      }
      const payerIndex = trip.members.findIndex((member) => member.id === expense.payerId);
      if (payerIndex !== indexA && payerIndex !== indexB) {
        continue;
      }
      const shares = expenseSharesFor(trip, expense);
      const otherIndex = payerIndex === indexA ? indexB : indexA;
      if ((shares[otherIndex] || 0) <= 0) {
        continue;
      }
      billLines.push(
        `${expenseTitleForExport(item, expense)}｜${trip.members[payerIndex].name}付款｜${trip.members[otherIndex].name}应承担${fmtYuan(shares[otherIndex])}元`
      );
    }
  }
  const transferLines = trip.completedTransfers
    .filter((transfer) =>
      (transfer.fromId === memberA.id && transfer.toId === memberB.id) ||
      (transfer.fromId === memberB.id && transfer.toId === memberA.id)
    )
    .map((transfer) => {
      return `${memberName(trip, transfer.fromId)}向${memberName(trip, transfer.toId)}转账${fmtYuan(transfer.amountCents)}元`;
    });
  const entry = pairwise.find((summary) =>
    (summary.memberA === indexA && summary.memberB === indexB) ||
    (summary.memberA === indexB && summary.memberB === indexA)
  );
  let owesA = 0;
  let owesB = 0;
  if (entry) {
    if (entry.memberA === indexA) {
      owesA = entry.aRemainingOwesB;
      owesB = entry.bRemainingOwesA;
    } else {
      owesA = entry.bRemainingOwesA;
      owesB = entry.aRemainingOwesB;
    }
  }
  if (billLines.length === 0 && transferLines.length === 0 && owesA === 0 && owesB === 0) {
    return [];
  }
  const result = [`${memberA.name}与${memberB.name}`];
  if (owesA > 0) {
    result.push(`待结：${memberA.name}向${memberB.name}支付${fmtYuan(owesA)}元`);
  } else if (owesB > 0) {
    result.push(`待结：${memberB.name}向${memberA.name}支付${fmtYuan(owesB)}元`);
  } else {
    result.push("待结：已结清");
  }
  if (billLines.length > 0) {
    result.push("账单：");
    billLines.forEach((line, index) => {
      result.push(`  ${index + 1}. ${line}`);
    });
  }
  if (transferLines.length > 0) {
    result.push("转账：");
    transferLines.forEach((line, index) => {
      result.push(`  ${index + 1}. ${line}`);
    });
  }
  return result;
}

function buildTripTextExport(trip, exportedAt = new Date()) {
  const lines = [];
  lines.push("【结算总览】");
  const result = analyzeTripForSettlement(trip);
  const pairwise = getPairwiseSummary(trip);
  const paidCents = [];
  const shouldPayCents = [];
  const remainingNetCents = [];
  for (let index = 0; index < trip.members.length; index++) {
    paidCents.push(Number(result.paidCents.get(index)));
    shouldPayCents.push(Number(result.shouldPayCents.get(index)));
    remainingNetCents.push(Number(result.remainingNetCents.get(index)));
  }
  lines.push(`已支付总额：${fmtYuan(Number(result.paidTotalCents))}元`);
  if (Number(result.paidTotalCents) <= 0) {
    lines.push("暂无已支付费用，尚未形成结算");
  }
  trip.members.forEach((member, index) => {
    const remaining = remainingNetCents[index];
    const remainingText = remaining > 0
      ? `待收${fmtYuan(remaining)}元`
      : remaining < 0
        ? `待付${fmtYuan(-remaining)}元`
        : "已结清";
    lines.push(
      `${member.name}：总消费${fmtYuan(shouldPayCents[index])}元｜已支付${fmtYuan(paidCents[index])}元｜${remainingText}`
    );
  });

  lines.push("");
  lines.push("【明细】");
  let pairCount = 0;
  for (let first = 0; first < trip.members.length; first++) {
    for (let second = first + 1; second < trip.members.length; second++) {
      const pairLines = buildPairwiseExportLines(trip, first, second, pairwise);
      if (pairLines.length > 0) {
        if (pairCount > 0) {
          lines.push("");
        }
        pairCount++;
        lines.push(...pairLines);
      }
    }
  }
  if (pairCount === 0) {
    lines.push("暂无明细");
  }
  lines.push("");
  lines.push(`（整理于${formatExportTime(exportedAt)}）`);
  return lines.join("\n");
}

function canvasFont(size, weight = 400) {
  return `${weight} ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`;
}

function roundRectPath(context, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.arcTo(x + width, y, x + width, y + height, safeRadius);
  context.arcTo(x + width, y + height, x, y + height, safeRadius);
  context.arcTo(x, y + height, x, y, safeRadius);
  context.arcTo(x, y, x + width, y, safeRadius);
  context.closePath();
}

function fillRoundRect(context, x, y, width, height, radius, fill, stroke = null) {
  roundRectPath(context, x, y, width, height, radius);
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = 2;
    context.stroke();
  }
}

function wrapCanvasText(context, text, maxWidth, font) {
  context.font = font;
  const paragraphs = String(text ?? "").replace(/\r\n/g, "\n").split("\n");
  const lines = [];
  for (const paragraph of paragraphs) {
    if (!paragraph) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const character of Array.from(paragraph)) {
      const candidate = line + character;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = character;
      } else {
        line = candidate;
      }
    }
    lines.push(line);
  }
  return lines.length ? lines : [""];
}

function loadCanvasImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("图片资源加载失败"));
    image.src = source;
  });
}

function categoryCanvasIconSource(category) {
  if (RASTER_ICONS[category.icon]) {
    return RASTER_ICONS[category.icon];
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#6d8ebb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[category.icon] || ICONS.grid}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function loadCategoryCanvasIcons() {
  const entries = await Promise.all(
    CATEGORIES.map(async (category) => [
      category.id,
      await loadCanvasImage(categoryCanvasIconSource(category))
    ])
  );
  return Object.fromEntries(entries);
}

function itemExportTimeText(item) {
  const interval = itemTimeInterval(item);
  if (!interval) {
    return "未定";
  }
  return interval.start === interval.end
    ? interval.start
    : `${interval.start}-${interval.end}`;
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("图片生成失败"));
      }
    }, "image/png");
  });
}

async function buildTripImagePages(trip, exportedAt = new Date()) {
  const width = IMAGE_EXPORT_WIDTH;
  const maxHeight = IMAGE_EXPORT_MAX_HEIGHT;
  const margin = 64;
  const contentWidth = width - margin * 2;
  const footerReserve = 74;
  const iconImages = await loadCategoryCanvasIcons();
  const pages = [];
  let page = null;

  function createPage() {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = maxHeight;
    const context = canvas.getContext("2d");
    context.fillStyle = "#f8fafc";
    context.fillRect(0, 0, width, maxHeight);
    context.textBaseline = "top";
    return { canvas, context, y: margin };
  }

  function drawFirstPageHeader() {
    page.context.fillStyle = "#738fbd";
    page.context.fillRect(0, 0, width, 18);

    const titleLines = wrapCanvasText(page.context, trip.name || "旅行", contentWidth, canvasFont(56, 800));
    page.y = margin;
    page.context.fillStyle = "#17202a";
    page.context.font = canvasFont(56, 800);
    for (const line of titleLines) {
      page.context.fillText(line, margin, page.y);
      page.y += 68;
    }
    page.y += 4;

    const meta = `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`;
    page.context.fillStyle = "#475569";
    page.context.font = canvasFont(28, 600);
    page.context.fillText(meta, margin, page.y);
    page.y += 48;

    const members = `成员：${trip.members.map((member) => member.name).join("、") || "未添加"}`;
    page.context.fillStyle = "#64748b";
    page.context.font = canvasFont(24);
    for (const line of wrapCanvasText(page.context, members, contentWidth, canvasFont(24))) {
      page.context.fillText(line, margin, page.y);
      page.y += 34;
    }
    page.context.fillText(`导出时间：${formatExportTime(exportedAt)}`, margin, page.y);
    page.y += 48;
    page.context.strokeStyle = "#dbe4ee";
    page.context.lineWidth = 2;
    page.context.beginPath();
    page.context.moveTo(margin, page.y);
    page.context.lineTo(width - margin, page.y);
    page.context.stroke();
    page.y += 42;
  }

  function drawContinuationHeader() {
    const title = trip.name || "旅行";
    const clipped = title.length > 20 ? `${title.slice(0, 20)}…` : title;
    page.context.fillStyle = "#17202a";
    page.context.font = canvasFont(24, 800);
    page.context.fillText(clipped, margin, margin);
    page.context.strokeStyle = "#dbe4ee";
    page.context.lineWidth = 2;
    page.context.beginPath();
    page.context.moveTo(margin, 106);
    page.context.lineTo(width - margin, 106);
    page.context.stroke();
    page.y = 138;
  }

  function startPage(first = false) {
    page = createPage();
    pages.push(page);
    if (first) {
      drawFirstPageHeader();
    } else {
      drawContinuationHeader();
    }
  }

  function ensureSpace(height) {
    if (!page) {
      startPage(pages.length === 0);
    }
    if (page.y + height > maxHeight - footerReserve) {
      startPage(false);
    }
  }

  function drawLines(lines, options) {
    const {
      x,
      lineHeight,
      font,
      color,
      weight = 400,
      indent = 0
    } = options;
    page.context.font = canvasFont(font, weight);
    page.context.fillStyle = color;
    for (const line of lines) {
      ensureSpace(lineHeight + 6);
      page.context.font = canvasFont(font, weight);
      page.context.fillStyle = color;
      page.context.fillText(line, x + indent, page.y);
      page.y += lineHeight;
    }
  }

  function drawSectionTitle(title) {
    ensureSpace(76);
    fillRoundRect(page.context, margin, page.y + 5, 8, 38, 4, "#738fbd");
    page.context.fillStyle = "#17202a";
    page.context.font = canvasFont(40, 800);
    page.context.fillText(title, margin + 24, page.y);
    page.y += 68;
  }

  function drawInfoBox(text) {
    const lines = wrapCanvasText(page.context, text, contentWidth - 52, canvasFont(27));
    const height = Math.max(96, lines.length * 38 + 54);
    ensureSpace(height + 16);
    fillRoundRect(page.context, margin, page.y, contentWidth, height, 18, "#ffffff", "#dbe4ee");
    page.context.fillStyle = "#64748b";
    page.context.font = canvasFont(27);
    let lineY = page.y + 26;
    for (const line of lines) {
      page.context.fillText(line, margin + 26, lineY);
      lineY += 38;
    }
    page.y += height + 18;
  }

  startPage(true);
  drawSectionTitle("行程安排");

  const dates = dayDates(trip);
  let hasAnyItem = false;
  dates.forEach((date, dayIndex) => {
    const items = orderItemsForDay(trip, dayIndex);
    if (items.length === 0) {
      return;
    }
    hasAnyItem = true;
    ensureSpace(82);
    page.context.fillStyle = "#738fbd";
    page.context.font = canvasFont(31, 800);
    page.context.fillText(formatDay(date, dayIndex), margin, page.y);
    page.y += 54;

    for (const item of items) {
      const category = categoryById(item.categoryId);
      const title = item.title || category.name;
      const timeText = itemExportTimeText(item);
      const titleX = margin + 286;
      const titleWidth = width - margin - titleX;
      const titleLines = wrapCanvasText(page.context, title, titleWidth, canvasFont(34, 700));
      const subNames = category.id === "play"
        ? (item.expenses || []).map((expense) => expense.subName?.trim()).filter(Boolean)
        : [];
      const subLines = subNames.length > 0
        ? wrapCanvasText(page.context, `包含：${subNames.join(" · ")}`, titleWidth, canvasFont(25, 600))
        : [];
      const noteLines = item.note?.trim()
        ? wrapCanvasText(page.context, item.note.trim(), titleWidth, canvasFont(26))
        : [];

      const itemPageCount = pages.length;
      ensureSpace(126);
      if (pages.length > itemPageCount) {
        page.context.fillStyle = "#738fbd";
        page.context.font = canvasFont(25, 800);
        page.context.fillText(formatDay(date, dayIndex), margin, page.y);
        page.y += 42;
      }
      const rowTop = page.y;
      page.context.fillStyle = "#334155";
      page.context.font = canvasFont(26, 700);
      page.context.fillText(timeText, margin, rowTop + 12);

      page.context.fillStyle = `${category.color}18`;
      page.context.beginPath();
      page.context.arc(margin + 236, rowTop + 26, 27, 0, Math.PI * 2);
      page.context.fill();
      const icon = iconImages[category.id];
      if (icon) {
        page.context.drawImage(icon, margin + 214, rowTop + 4, 44, 44);
      }

      page.y += 4;
      page.context.fillStyle = "#17202a";
      page.context.font = canvasFont(34, 700);
      page.context.fillText(titleLines[0] || "", titleX, page.y);
      page.y += 48;
      if (titleLines.length > 1) {
        drawLines(titleLines.slice(1), {
          x: titleX,
          lineHeight: 46,
          font: 34,
          color: "#17202a",
          weight: 700
        });
      }
      if (subLines.length > 0) {
        drawLines(subLines, {
          x: titleX,
          lineHeight: 38,
          font: 25,
          color: category.color,
          weight: 600
        });
      }
      if (noteLines.length > 0) {
        page.y += 4;
        drawLines(noteLines, {
          x: titleX,
          lineHeight: 38,
          font: 26,
          color: "#475569"
        });
      }
      if ((item.noteImageIds || []).length > 0) {
        drawLines([`备注图片 ${item.noteImageIds.length} 张`], {
          x: titleX,
          lineHeight: 36,
          font: 24,
          color: "#738fbd",
          weight: 600
        });
      }
      ensureSpace(26);
      page.context.strokeStyle = "#e2e8f0";
      page.context.lineWidth = 2;
      page.context.beginPath();
      page.context.moveTo(margin, page.y + 8);
      page.context.lineTo(width - margin, page.y + 8);
      page.context.stroke();
      page.y += 28;
    }
  });
  if (!hasAnyItem) {
    drawInfoBox("这份旅行还没有添加行程。");
  }

  page.y += 22;
  drawSectionTitle("结算");
  const result = analyzeTripForSettlement(trip);
  const paidTotal = Number(result.paidTotalCents);
  if (paidTotal <= 0) {
    drawInfoBox("暂无已支付费用，尚未形成结算。");
  } else {
    const paidCents = [];
    const shouldPayCents = [];
    const remainingNetCents = [];
    for (let index = 0; index < trip.members.length; index++) {
      paidCents.push(Number(result.paidCents.get(index)));
      shouldPayCents.push(Number(result.shouldPayCents.get(index)));
      remainingNetCents.push(Number(result.remainingNetCents.get(index)));
    }
    fillRoundRect(page.context, margin, page.y, contentWidth, 116, 18, "#738fbd");
    page.context.fillStyle = "#ffffff";
    page.context.font = canvasFont(25, 600);
    page.context.fillText("已支付总额", margin + 26, page.y + 22);
    page.context.fillStyle = "#ffffff";
    page.context.font = canvasFont(46, 800);
    page.context.fillText(`¥${fmtYuan(paidTotal)}`, margin + 26, page.y + 54);
    page.y += 138;

    const cardGap = 22;
    const cardWidth = (contentWidth - cardGap) / 2;
    const cardHeight = 186;
    for (let index = 0; index < trip.members.length; index++) {
      if (index % 2 === 0) {
        ensureSpace(cardHeight + 18);
      }
      if (page.y + cardHeight > maxHeight - footerReserve) {
        startPage(false);
      }
      const column = index % 2;
      const x = margin + column * (cardWidth + cardGap);
      const y = page.y;
      fillRoundRect(page.context, x, y, cardWidth, cardHeight, 18, "#ffffff", "#dbe4ee");
      page.context.fillStyle = "#17202a";
      page.context.font = canvasFont(30, 800);
      page.context.fillText(trip.members[index].name, x + 22, y + 20);
      page.context.fillStyle = "#64748b";
      page.context.font = canvasFont(22);
      page.context.fillText("总消费", x + 22, y + 72);
      page.context.fillStyle = "#17202a";
      page.context.font = canvasFont(27, 700);
      page.context.fillText(`¥${fmtYuan(shouldPayCents[index])}`, x + 22, y + 102);
      page.context.fillStyle = "#64748b";
      page.context.font = canvasFont(22);
      page.context.fillText("已支付", x + 22, y + 136);
      page.context.fillStyle = "#17202a";
      page.context.font = canvasFont(24, 700);
      page.context.fillText(`¥${fmtYuan(paidCents[index])}`, x + 96, y + 136);
      const remaining = remainingNetCents[index];
      const remainingText = remaining > 0
        ? `待收 ¥${fmtYuan(remaining)}`
        : remaining < 0
          ? `待付 ¥${fmtYuan(-remaining)}`
          : "已结清";
      page.context.fillStyle = remaining > 0 ? "#738fbd" : remaining < 0 ? "#c98238" : "#17202a";
      page.context.font = canvasFont(23, 700);
      page.context.textAlign = "right";
      page.context.fillText(remainingText, x + cardWidth - 20, y + 72);
      page.context.textAlign = "left";
      if (column === 1 || index === trip.members.length - 1) {
        page.y += cardHeight + 18;
      }
    }
    page.y += 8;
    const pairwise = getPairwiseSummary(trip);
    const pending = [];
    for (const entry of pairwise) {
      if (entry.aRemainingOwesB > 0) {
        pending.push({
          from: trip.members[entry.memberA],
          to: trip.members[entry.memberB],
          amountCents: entry.aRemainingOwesB
        });
      }
      if (entry.bRemainingOwesA > 0) {
        pending.push({
          from: trip.members[entry.memberB],
          to: trip.members[entry.memberA],
          amountCents: entry.bRemainingOwesA
        });
      }
    }
    if (pending.length === 0) {
      drawInfoBox("已结清，当前没有待转账关系。");
    } else {
      for (const transfer of pending) {
        ensureSpace(70);
        fillRoundRect(page.context, margin, page.y, contentWidth, 62, 16, "#ffffff", "#dbe4ee");
        page.context.fillStyle = "#334155";
        page.context.font = canvasFont(27, 700);
        page.context.fillText(
          `${transfer.from.name} → ${transfer.to.name}`,
          margin + 22,
          page.y + 17
        );
        page.context.fillStyle = "#738fbd";
        page.context.font = canvasFont(29, 800);
        page.context.textAlign = "right";
        page.context.fillText(
          `¥${fmtYuan(transfer.amountCents)}`,
          width - margin - 22,
          page.y + 15
        );
        page.context.textAlign = "left";
        page.y += 76;
      }
    }
  }

  const totalPages = pages.length;
  const blobs = [];
  for (let index = 0; index < pages.length; index++) {
    const draft = pages[index];
    const bottomSpace = totalPages > 1 ? 56 : 34;
    const finalHeight = Math.min(
      maxHeight,
      Math.max(760, Math.ceil((draft.y + bottomSpace) / 2) * 2)
    );
    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = width;
    finalCanvas.height = finalHeight;
    const context = finalCanvas.getContext("2d");
    context.drawImage(draft.canvas, 0, 0, width, finalHeight, 0, 0, width, finalHeight);
    context.textBaseline = "top";
    if (totalPages > 1) {
      context.fillStyle = "#64748b";
      context.font = canvasFont(22);
      context.textAlign = "right";
      context.fillText(
        `第 ${index + 1} / ${totalPages} 页`,
        width - margin,
        finalHeight - 42
      );
      context.textAlign = "left";
    }
    blobs.push(await canvasToBlob(finalCanvas));
  }
  return blobs;
}

function categoryIcon(categoryId, size = 18, iconName = null) {
  const category = categoryById(categoryId);
  return `<span class="category-icon" style="color:${category.color}">${icon(iconName || category.icon || "grid", size)}</span>`;
}

function itemTimeInterval(item) {
  const start = item.startTime || item.endTime || "";
  const end = item.endTime || item.startTime || "";
  return start ? { start, end } : null;
}

function itemHasTime(item) {
  return Boolean(itemTimeInterval(item));
}

function itemKnownTimes(item) {
  const interval = itemTimeInterval(item);
  if (!interval) {
    return [];
  }
  return interval.start === interval.end
    ? [interval.start]
    : [interval.start, interval.end];
}

function itemHasCompleteTime(item) {
  return Boolean(item.startTime && item.endTime);
}

function itemReferenceTime(item) {
  return itemTimeInterval(item)?.start || "";
}

function timeTextToMinutes(value) {
  if (!value) {
    return null;
  }
  const [hours, minutes] = String(value).split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }
  return hours * 60 + minutes;
}

function buildTimelineSortKeys(dayItems) {
  const keys = new Map();
  const entries = [];
  dayItems.forEach((item, index) => {
    const interval = itemTimeInterval(item);
    if (!interval) {
      keys.set(item.id, null);
      return;
    }
    const rawStart = timeTextToMinutes(interval.start);
    const rawEnd = timeTextToMinutes(interval.end);
    if (rawStart === null || rawEnd === null) {
      keys.set(item.id, null);
      return;
    }
    entries.push({
      item,
      index,
      rawStart,
      rawEnd,
      fullInterval: Boolean(item.startTime && item.endTime && rawStart < rawEnd),
      startOnly: Boolean(item.startTime && !item.endTime),
      endOnly: Boolean(!item.startTime && item.endTime)
    });
  });
  const fullStarts = new Set(
    entries.filter((entry) => entry.fullInterval).map((entry) => entry.rawStart)
  );
  entries.forEach((entry) => {
    let bucket = entry.rawStart;
    let phase = 1;
    if (entry.endOnly) {
      const containing = entries.filter((candidate) =>
        candidate.fullInterval &&
        candidate.rawStart < entry.rawEnd &&
        entry.rawEnd < candidate.rawEnd
      );
      if (containing.length) {
        bucket = Math.max(...containing.map((candidate) => candidate.rawStart));
        phase = 0;
      } else if (fullStarts.has(entry.rawEnd)) {
        bucket = entry.rawEnd;
        phase = 0;
      } else {
        bucket = entry.rawEnd;
      }
    }
    keys.set(entry.item.id, {
      bucket,
      phase,
      rawStart: entry.rawStart,
      rawEnd: entry.rawEnd,
      index: entry.index
    });
  });
  return keys;
}

function compareTimelineItems(a, b, sortKeys, indexById) {
  const left = sortKeys.get(a.id);
  const right = sortKeys.get(b.id);
  if (left && !right) {
    return -1;
  }
  if (!left && right) {
    return 1;
  }
  if (left && right) {
    if (left.bucket !== right.bucket) {
      return left.bucket - right.bucket;
    }
    if (left.phase !== right.phase) {
      return left.phase - right.phase;
    }
    if (left.rawStart !== right.rawStart) {
      return left.rawStart - right.rawStart;
    }
    if (left.rawEnd !== right.rawEnd) {
      return left.rawEnd - right.rawEnd;
    }
  }
  return (indexById.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
    (indexById.get(b.id) ?? Number.MAX_SAFE_INTEGER);
}

function floorMinutesTo5(time) {
  if (!time) {
    return "";
  }
  const [hour, minute] = time.split(":").map(Number);
  const floored = Math.floor(minute / 5) * 5;
  return `${String(hour).padStart(2, "0")}:${String(floored).padStart(2, "0")}`;
}

function ceilMinutesTo5(time) {
  if (!time) {
    return "";
  }
  const [hour, minute] = time.split(":").map(Number);
  const ceiled = Math.ceil(minute / 5) * 5;
  if (ceiled >= 60) {
    return `${String((hour + 1) % 24).padStart(2, "0")}:00`;
  }
  return `${String(hour).padStart(2, "0")}:${String(ceiled).padStart(2, "0")}`;
}

function orderItemsForDay(trip, dayIndex) {
  return orderDayItems(trip.items.filter((item) => item.dayIndex === dayIndex));
}

function orderDayItems(dayItems) {
  const indexById = new Map(dayItems.map((item, index) => [item.id, index]));
  const intervalById = new Map(dayItems.map((item) => [item.id, itemTimeInterval(item)]));
  const sortKeys = buildTimelineSortKeys(dayItems);
  const getIndex = (item) => indexById.get(item.id) ?? Number.MAX_SAFE_INTEGER;
  const hasValidAnchor = (item, targetId) =>
    Boolean(targetId && targetId !== item.id && indexById.has(targetId));
  const isAnchored = (item) => {
    const hasAnchor = hasValidAnchor(item, item.anchorAfterId) ||
      hasValidAnchor(item, item.anchorBeforeId);
    if (!hasAnchor) {
      return false;
    }
    return !intervalById.get(item.id) || Boolean(item.gapLocked);
  };
  const compareTimed = (a, b) => compareTimelineItems(a, b, sortKeys, indexById);

  const freeTimed = dayItems
    .filter((item) => intervalById.get(item.id) && !isAnchored(item))
    .slice()
    .sort(compareTimed);
  const unanchoredUntimed = dayItems.filter((item) => !intervalById.get(item.id) && !isAnchored(item));
  const roots = [...freeTimed, ...unanchoredUntimed];
  const childrenBefore = new Map();
  const childrenAfter = new Map();

  for (const item of dayItems) {
    if (!isAnchored(item)) {
      continue;
    }
    const afterId = hasValidAnchor(item, item.anchorAfterId) ? item.anchorAfterId : null;
    const beforeId = hasValidAnchor(item, item.anchorBeforeId) ? item.anchorBeforeId : null;
    if (afterId) {
      if (!childrenAfter.has(afterId)) {
        childrenAfter.set(afterId, []);
      }
      childrenAfter.get(afterId).push(item);
    } else if (beforeId) {
      if (!childrenBefore.has(beforeId)) {
        childrenBefore.set(beforeId, []);
      }
      childrenBefore.get(beforeId).push(item);
    }
  }

  const compareSiblings = (a, b) => {
    if (a.anchorBeforeId === b.id) {
      return -1;
    }
    if (b.anchorBeforeId === a.id) {
      return 1;
    }
    if (a.anchorAfterId === b.id) {
      return 1;
    }
    if (b.anchorAfterId === a.id) {
      return -1;
    }
    const left = intervalById.get(a.id);
    const right = intervalById.get(b.id);
    if (a.gapLocked && b.gapLocked && left && right) {
      return compareTimed(a, b);
    }
    return getIndex(a) - getIndex(b);
  };

  for (const list of [...childrenBefore.values(), ...childrenAfter.values()]) {
    list.sort(compareSiblings);
  }

  const ordered = [];
  const visited = new Set();
  const visiting = new Set();
  const visit = (item) => {
    if (visited.has(item.id) || visiting.has(item.id)) {
      return;
    }
    visiting.add(item.id);
    for (const child of childrenBefore.get(item.id) || []) {
      visit(child);
    }
    ordered.push(item);
    visited.add(item.id);
    for (const child of childrenAfter.get(item.id) || []) {
      visit(child);
    }
    visiting.delete(item.id);
  };

  for (const item of roots) {
    visit(item);
  }
  const remaining = dayItems
    .filter((item) => !visited.has(item.id))
    .slice()
    .sort(compareTimed);
  for (const item of remaining) {
    visit(item);
  }
  return ordered;
}

function normalizeDayOrderAnchors(orderedItems) {
  if (!orderedItems.length) {
    return;
  }
  const indexById = new Map(orderedItems.map((item, index) => [item.id, index]));
  const sortKeys = buildTimelineSortKeys(orderedItems);
  const timedItems = orderedItems
    .filter((item) => itemHasTime(item))
    .slice()
    .sort((left, right) => compareTimelineItems(left, right, sortKeys, indexById));
  let timedCursor = 0;
  const normalizedOrder = orderedItems.map((item) => {
    if (!itemHasTime(item)) {
      return item;
    }
    const timedItem = timedItems[timedCursor];
    timedCursor += 1;
    return timedItem;
  });

  for (const item of normalizedOrder) {
    if (!itemHasTime(item)) {
      continue;
    }
    clearGapPlacement(item);
  }

  const firstTimedIndex = normalizedOrder.findIndex((item) => itemHasTime(item));
  if (firstTimedIndex === -1) {
    normalizedOrder.forEach((item, index) => {
      item.anchorAfterId = index > 0 ? normalizedOrder[index - 1].id : null;
      item.anchorBeforeId = null;
      item.manualOrder = true;
    });
    return;
  }

  for (let index = 0; index < firstTimedIndex; index++) {
    const item = normalizedOrder[index];
    item.anchorAfterId = null;
    item.anchorBeforeId = index + 1 < firstTimedIndex
      ? normalizedOrder[index + 1].id
      : normalizedOrder[firstTimedIndex].id;
    item.manualOrder = true;
  }

  for (let index = firstTimedIndex + 1; index < normalizedOrder.length; index++) {
    const item = normalizedOrder[index];
    if (itemHasTime(item)) {
      continue;
    }
    item.anchorAfterId = normalizedOrder[index - 1].id;
    item.anchorBeforeId = null;
    item.manualOrder = true;
  }
}

function moveDayItemBefore(dayItems, movedId, beforeId) {
  const orderedItems = orderDayItems(dayItems);
  const movedItem = orderedItems.find((item) => item.id === movedId);
  if (!movedItem) {
    return null;
  }
  const remaining = orderedItems.filter((item) => item.id !== movedId);
  let insertionIndex = remaining.length;
  if (beforeId) {
    const beforeIndex = remaining.findIndex((item) => item.id === beforeId);
    if (beforeIndex >= 0) {
      insertionIndex = beforeIndex;
    }
  }
  const nextOrder = remaining.slice();
  nextOrder.splice(insertionIndex, 0, movedItem);
  normalizeDayOrderAnchors(nextOrder);
  return {
    orderedItems: nextOrder,
    insertionIndex
  };
}

function findGapBounds(orderedItems, insertionIndex) {
  let gapStart = null;
  let gapEnd = null;
  for (let index = insertionIndex - 1; index >= 0; index--) {
    const interval = itemTimeInterval(orderedItems[index]);
    if (interval) {
      gapStart = interval.end;
      break;
    }
  }
  for (let index = insertionIndex; index < orderedItems.length; index++) {
    const interval = itemTimeInterval(orderedItems[index]);
    if (interval) {
      gapEnd = interval.start;
      break;
    }
  }
  return { gapStart, gapEnd };
}

function isItemTimeWithinGap(item) {
  const interval = itemTimeInterval(item);
  if (!interval) {
    return true;
  }
  if (item.gapStartTime && interval.start < item.gapStartTime) {
    return false;
  }
  if (item.gapEndTime && interval.end > item.gapEndTime) {
    return false;
  }
  return true;
}

function clearGapPlacement(item) {
  item.gapLocked = false;
  item.anchorAfterId = null;
  item.anchorBeforeId = null;
  item.gapStartTime = null;
  item.gapEndTime = null;
}

function findDraftTimedNeighbors(trip, draft) {
  const others = trip.items.filter((item) =>
    item.dayIndex === draft.dayIndex && item.id !== draft.id
  );
  let draftForOrder = draft;
  if (itemHasTime(draft) && draft.gapLocked && !isItemTimeWithinGap(draft)) {
    draftForOrder = {
      ...draft,
      gapLocked: false,
      anchorAfterId: null,
      anchorBeforeId: null
    };
  }
  const ordered = orderDayItems([...others, draftForOrder]);
  const draftIndex = ordered.findIndex((item) => item.id === draft.id);
  let previous = null;
  let next = null;
  for (let index = draftIndex - 1; index >= 0; index--) {
    if (itemTimeInterval(ordered[index])) {
      previous = ordered[index];
      break;
    }
  }
  for (let index = draftIndex + 1; index < ordered.length; index++) {
    if (itemTimeInterval(ordered[index])) {
      next = ordered[index];
      break;
    }
  }
  return { previous, next };
}

function defaultPickerTime(mode) {
  const draft = state.draft;
  const trip = currentTrip();
  if (!draft || !trip) {
    return "08:00";
  }
  if (mode === "start") {
    if (draft.startTime) {
      return draft.startTime;
    }
    if (draft.endTime) {
      return draft.endTime;
    }
    const { previous } = findDraftTimedNeighbors(trip, draft);
    if (previous) {
      const interval = itemTimeInterval(previous);
      return floorMinutesTo5(interval?.end) || "08:00";
    }
    return "08:00";
  }

  if (draft.endTime) {
    return draft.endTime;
  }
  const { previous, next } = findDraftTimedNeighbors(trip, draft);
  if (next) {
    const interval = itemTimeInterval(next);
    return ceilMinutesTo5(interval?.start) || "08:00";
  }
  if (draft.startTime) {
    return draft.startTime;
  }
  if (previous) {
    const interval = itemTimeInterval(previous);
    return floorMinutesTo5(interval?.end) || "08:00";
  }
  return "08:00";
}

function itemParticipantSet(item) {
  const participants = new Set();
  for (const expense of item.expenses || []) {
    for (const id of expense.participantIds || []) {
      participants.add(id);
    }
    for (const [id, cents] of Object.entries(expenseFixedShares(expense))) {
      if (Math.max(0, Number(cents) || 0) > 0) {
        participants.add(id);
      }
    }
  }
  return participants;
}

function itemsHaveCommonParticipant(a, b) {
  const left = itemParticipantSet(a);
  const right = itemParticipantSet(b);
  for (const id of left) {
    if (right.has(id)) {
      return true;
    }
  }
  return false;
}

function itemsHaveTimeConflict(a, b) {
  const left = itemTimeInterval(a);
  const right = itemTimeInterval(b);
  if (!left || !right) {
    return false;
  }
  return left.start < right.end && right.start < left.end;
}

function computeConflictItemIds(trip, dayIndex) {
  const dayItems = trip.items.filter((item) => item.dayIndex === dayIndex);
  const conflicts = new Set();
  for (let i = 0; i < dayItems.length; i++) {
    for (let j = i + 1; j < dayItems.length; j++) {
      const a = dayItems[i];
      const b = dayItems[j];
      if (itemsHaveTimeConflict(a, b) && itemsHaveCommonParticipant(a, b)) {
        conflicts.add(a.id);
        conflicts.add(b.id);
      }
    }
  }
  return conflicts;
}

function isDragTargetValid(trip, dayIndex, movedItem, targetId) {
  const dayItems = trip.items
    .filter((item) => item.dayIndex === dayIndex)
    .map((item) => item.id === movedItem.id
      ? { ...item, manualOrder: true, anchorBeforeId: targetId || null }
      : item);
  const ordered = orderDayItems(dayItems);
  const movedIndex = ordered.findIndex((item) => item.id === movedItem.id);
  if (movedIndex < 0) {
    return false;
  }
  const movedTimes = itemKnownTimes(movedItem);
  if (movedTimes.length === 0) {
    return true;
  }
  const movedMin = movedTimes[0];
  const movedMax = movedTimes[movedTimes.length - 1];
  for (let index = 0; index < ordered.length; index++) {
    if (index === movedIndex) {
      continue;
    }
    const otherTimes = itemKnownTimes(ordered[index]);
    if (otherTimes.length === 0) {
      continue;
    }
    const otherMin = otherTimes[0];
    const otherMax = otherTimes[otherTimes.length - 1];
    if (index < movedIndex && movedMin < otherMax) {
      return false;
    }
    if (index > movedIndex && movedMax > otherMin) {
      return false;
    }
  }
  return true;
}

function renderMemberRow(member, index, options) {
  const { context, referenced = false, deleteAction } = options;
  return `
    <div class="member-row">
      <span class="avatar" style="background:${memberColor(index)}">${escapeHtml(member.name.slice(0, 1))}</span>
      <div class="name">
        <span class="member-name">${escapeHtml(member.name)}</span>
        <div class="muted">${referenced ? "已有账单关联" : "未参与账单"}</div>
      </div>
      <button class="btn member-edit-btn" data-action="open-member-modal" data-context="${context}" data-mode="edit" data-member="${member.id}">编辑</button>
      <button class="icon-btn" data-action="${deleteAction}" data-member="${member.id}" aria-label="删除成员">${icon("trash", 18)}</button>
    </div>`;
}

function renderModeInfoModal() {
  return `
    <div class="modal-backdrop" data-action="close-mode-info">
      <div class="modal-card mode-info-modal">
        <div class="modal-head">
          <h2>模式说明</h2>
          <button class="icon-btn" data-action="close-mode-info" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="mode-description">
          <p><strong>计划模式：</strong>新建费用默认未支付，适合出行前规划。</p>
          <p><strong>记账模式：</strong>新建费用默认已支付，适合旅行中或结束后记账。</p>
          <p>模式可以相互切换，切换只影响之后新建费用的默认状态，不会改变已有费用。</p>
          <p>计划模式和记账模式都可以手动更改每笔费用的支付状态。</p>
        </div>
        <button class="btn primary block" style="margin-top:12px" data-action="close-mode-info">确定</button>
      </div>
    </div>`;
}

function renderSplitModeInfoModal() {
  return `
    <div class="modal-backdrop" data-action="close-split-mode-info">
      <div class="modal-card split-mode-info-modal">
        <div class="modal-head">
          <h2>分摊方式说明</h2>
          <button class="icon-btn" data-action="close-split-mode-info" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="mode-description">
          <p><strong>均摊：</strong>总金额由参与成员平均分摊，可以按总价或人均填写。</p>
          <p><strong>自定义：</strong>按金额填写时，先填写参与成员各自承担的金额，剩余金额平均分摊；按比例填写时，按成员比例分配完整的总金额。</p>
        </div>
        <button class="btn primary block" style="margin-top:12px" data-action="close-split-mode-info">确定</button>
      </div>
    </div>`;
}

function renderMemberModal() {
  const modal = state.memberModal;
  if (!modal) {
    return "";
  }
  const editing = modal.mode === "edit";
  return `
    <div class="modal-backdrop" data-action="close-member-modal">
      <div class="modal-card member-modal">
        <div class="modal-head">
          <h2>${editing ? "编辑成员" : "添加成员"}</h2>
          <button class="icon-btn" data-action="close-member-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="form-block">
          <label class="form-label" for="member-modal-name">成员姓名</label>
          <input class="input" id="member-modal-name" maxlength="12" value="${escapeHtml(modal.name || "")}" placeholder="请输入成员姓名" />
        </div>
        <div class="row modal-actions">
          <button class="btn ghost grow" data-action="close-member-modal">取消</button>
          <button class="btn primary grow" data-action="save-member-modal">保存</button>
        </div>
      </div>
    </div>`;
}

function renderTripForm() {
  const form = state.tripForm;
  if (!form) {
    state.view = "list";
    render();
    return;
  }
  const editing = Boolean(form.editingTripId);
  const editingTrip = editing ? state.trips.find((trip) => trip.id === form.editingTripId) : null;
  const memberRows = form.members.map((member, index) =>
    renderMemberRow(member, index, {
      context: "tripForm",
      referenced: Boolean(editingTrip && isMemberReferenced(editingTrip, member.id)),
      deleteAction: "remove-trip-member"
    })
  ).join("");
  const memberList = memberRows ? `<div class="member-list">${memberRows}</div>` : "";
  const modeButtons = form.mode === "record"
    ? `<button class="chip active" data-mode="record">记账模式</button><button class="chip" data-mode="plan">计划模式</button>`
    : `<button class="chip active" data-mode="plan">计划模式</button><button class="chip" data-mode="record">记账模式</button>`;
  const modeSelector = editing
    ? `<div class="chip-row mode-locked">${modeButtons.replaceAll("data-mode", "data-disabled-mode")}</div>`
    : `<div class="chip-row">
        <button class="chip ${form.mode === "plan" ? "active" : ""}" data-action="set-trip-form-mode" data-mode="plan">计划模式</button>
        <button class="chip ${form.mode === "record" ? "active" : ""}" data-action="set-trip-form-mode" data-mode="record">记账模式</button>
      </div>`;
  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <button class="icon-btn" data-action="cancel-trip-form" aria-label="返回">${icon("back", 22)}</button>
        <h1>${editing ? "编辑旅行" : "新建旅行"}</h1>
      </div>
      <main class="page">
        <div class="form-block">
          <label class="form-label" for="trip-form-name">旅行名称</label>
          <input class="input" id="trip-form-name" maxlength="30" value="${escapeHtml(form.name)}" />
        </div>
        <div class="form-block row">
          <div class="grow">
            <label class="form-label" for="trip-form-start">开始日期</label>
            <input class="input" id="trip-form-start" type="date" value="${form.startDate}" />
          </div>
          <div class="grow">
            <label class="form-label" for="trip-form-end">结束日期</label>
            <input class="input" id="trip-form-end" type="date" value="${form.endDate}" />
          </div>
        </div>
        <div class="form-block">
          <div class="form-label-row">
            <label class="form-label">模式</label>
            <button class="icon-btn info-btn" data-action="open-mode-info" aria-label="模式说明" title="模式说明">${icon("info", 18)}</button>
          </div>
          ${modeSelector}
        </div>
        <div class="form-block">
          <label class="form-label">成员</label>
          ${memberList}
          <button class="btn block" data-action="open-member-modal" data-context="tripForm" data-mode="add">${icon("plus", 17)} 添加成员</button>
        </div>
        <button class="btn primary block" data-action="save-trip-form">${editing ? "保存修改" : "完成创建"}</button>
      </main>
      ${state.modeInfoOpen ? renderModeInfoModal() : ""}
      ${state.memberModal ? renderMemberModal() : ""}
    </div>`;
  scheduleDraftSnapshot();
  if (state.memberModal) {
    requestAnimationFrame(() => {
      const input = document.getElementById("member-modal-name");
      input?.focus();
      input?.select();
    });
  }
}

function layoutTimelineGeometry() {
  const grid = document.querySelector(".timeline-grid");
  const row = grid?.querySelector(".timeline-row");
  const gutter = row?.querySelector(".time-gutter");
  if (!grid || !row || !gutter) {
    return;
  }
  const gutterStyle = getComputedStyle(gutter);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  context.font = `${gutterStyle.fontWeight} ${gutterStyle.fontSize} ${gutterStyle.fontFamily}`;
  const digitWidth = context.measureText("0").width;
  const fullTimeWidth = context.measureText("00:00").width;
  const appShell = grid.closest(".app-shell");
  const gridRect = grid.getBoundingClientRect();
  const shellRect = appShell?.getBoundingClientRect();
  const pageLeft = gridRect.left - (shellRect?.left || 0);
  const rowStyle = getComputedStyle(row);
  const parsedGap = parseFloat(rowStyle.columnGap);
  const gap = Number.isFinite(parsedGap) ? parsedGap : 8;
  const rail = row.querySelector(".timeline-rail")?.getBoundingClientRect().width || 18;
  const desiredLinePosition = fullTimeWidth + digitWidth * 2.5;
  const gutterWidth = desiredLinePosition - pageLeft - gap - rail / 2;
  const timeCenterShift = (gap + rail / 2 - pageLeft) / 2;
  grid.style.setProperty("--timeline-gutter", `${Math.max(0, gutterWidth).toFixed(2)}px`);
  grid.style.setProperty("--time-center-shift", `${timeCenterShift.toFixed(2)}px`);
}

function layoutMemberAvatarStack() {
  const stack = document.querySelector(".member-avatar-stack");
  const quickSettle = document.querySelector(".quick-settle");
  const avatars = stack ? [...stack.querySelectorAll(".avatar")] : [];
  if (!stack || avatars.length === 0) {
    return;
  }
  const avatarSize = avatars[0].getBoundingClientRect().width || 34;
  const quickWidth = quickSettle?.getBoundingClientRect().width || 96;
  const maxWidth = quickWidth + 24;
  const count = avatars.length;
  const step = count > 1
    ? Math.min(26, Math.max(0, (maxWidth - avatarSize) / (count - 1)))
    : 26;
  stack.style.maxWidth = `${maxWidth.toFixed(2)}px`;
  stack.style.setProperty("--avatar-step", `${step.toFixed(2)}px`);
}

function layoutTripPageGeometry() {
  layoutMemberAvatarStack();
  layoutTimelineGeometry();
}

function renderTrip(preserveScroll = false) {
  const scrollY = window.scrollY;
  const trip = currentTrip();
  const dates = dayDates(trip);
  state.activeDay = Math.min(Math.max(0, state.activeDay), Math.max(0, dates.length - 1));
  const items = orderItemsForDay(trip, state.activeDay);
  const conflictIds = computeConflictItemIds(trip, state.activeDay);

  const dayTabs = dates
    .map((date, index) => `<button class="day-tab ${index === state.activeDay ? "active" : ""}" data-action="set-day" data-day="${index}">${escapeHtml(formatDay(date, index))}</button>`)
    .join("");

  const timeline = [];
  if (items.length > 0) {
    for (let index = 0; index < items.length; index++) {
      timeline.push(renderTimelineGap(state.activeDay, items[index].id, index > 0 ? items[index - 1].id : "", false));
      timeline.push(renderTimelineRow(trip, items[index], conflictIds.has(items[index].id)));
    }
    timeline.push(renderTimelineGap(state.activeDay, "", items[items.length - 1].id, true));
  }

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <button class="icon-btn" data-action="back-list" aria-label="返回">${icon("back", 22)}</button>
        <h1>${escapeHtml(trip.name)}</h1>
      </div>
      <main class="page">
        <section class="trip-hero">
          <div class="trip-hero-left">
            <div class="trip-title-row">
              <button class="trip-title-button" data-action="edit-trip">${escapeHtml(trip.name)}</button>
              <button class="mode-chip ${trip.mode === "record" ? "record" : "plan"}" data-action="change-mode">${trip.mode === "record" ? "记账模式" : "计划模式"}</button>
            </div>
          </div>
          <div class="trip-hero-right">
            <button class="btn primary quick-settle" data-action="open-settlement">${icon("wallet", 16)} 结算</button>
          </div>
        </section>
        <div class="day-tabs">${dayTabs}</div>
        <section class="timeline timeline-grid">
          ${timeline.join("")}
          <button class="btn block" data-action="add-item" data-day="${state.activeDay}" data-after="${items[items.length - 1]?.id || ""}" data-before="" data-bottom="true">${icon("plus", 17)} 添加行程</button>
        </section>
      </main>
      ${state.statusModal ? renderStatusModal() : ""}
      ${state.modeModal ? renderModeModal() : ""}
    </div>`;
  if (preserveScroll) {
    requestAnimationFrame(() => window.scrollTo(0, scrollY));
  }
  const dayTabsElement = document.querySelector(".day-tabs");
  if (dayTabsElement) {
    dayTabsElement.style.scrollBehavior = "auto";
    dayTabsElement.scrollLeft = state.dayTabsScrollLeft;
    dayTabsElement.style.scrollBehavior = "";
  }
  layoutTripPageGeometry();
  if (state.centerActiveDay) {
    state.centerActiveDay = false;
    requestAnimationFrame(() => scrollActiveDayIntoView(true));
  }
  hydrateImages($app);
}

function renderItemCard(trip, item) {
  const category = categoryById(item.categoryId);
  const itemIcon = shortcutIconForName(item.categoryId, "presets", item.title);
  const paidState = itemPaidState(item);
  const expanded = state.expandedItemId === item.id;
  const showMultiMember = trip.members.length > 1;
  const statusBadge = paidState === "paid"
    ? `<span class="badge">已支付</span>`
    : paidState === "partial"
      ? `<span class="badge amber">部分支付</span>`
      : `<span class="badge muted">未支付</span>`;

  const lines = item.expenses
    .map((expense) => {
      const splitMode = expenseSplitMode(expense);
      const totalCents = expenseTotal(expense);
      const perPerson = expensePerPerson(expense);
      const amountText = totalCents > 0
        ? `${fmtYuan(totalCents)}元`
        : expense.status === "paid"
          ? "免费"
          : "0.00元";
      const perPersonText = splitMode === "equal"
        ? totalCents > 0
          ? `${fmtYuan(perPerson)}元/人`
          : ""
        : "自定义";
      const payerText = totalCents > 0
        ? expense.payerId
          ? `${memberName(trip, expense.payerId)}支付`
          : "未设置支付"
        : "";
      const showSubName = category.id === "play" && Boolean(expense.subName?.trim());
      const displayMemberIds = expenseDisplayMemberIds(trip, expense);
      const allParticipating = showMultiMember &&
        displayMemberIds.length === trip.members.length;
      const avatars = displayMemberIds
        .map((id) => {
          const index = trip.members.findIndex((member) => member.id === id);
          const member = trip.members[index];
          if (!member) {
            return "";
          }
          return `<span class="mini-avatar" style="background:${memberColor(index)}" title="${escapeHtml(member.name)}">${escapeHtml(member.name.slice(0, 1))}</span>`;
        })
        .join("");
      const participation = showMultiMember
        ? allParticipating
          ? `<span class="expense-participation">全员参与</span>`
          : `<span class="mini-avatar-stack">${avatars}</span>`
        : "";
      const subIcon = showSubName
        ? shortcutIconForName(category.id, "subPresets", expense.subName.trim())
        : null;
      const summary = `
        <div class="expense-summary-row">
          <div class="expense-summary-scroll">
            ${showSubName ? `
              <span class="expense-subname">
                <span class="expense-subicon" style="color:${category.color}">${icon(subIcon, 14)}</span>
                <span>${escapeHtml(expense.subName.trim())}</span>
              </span>` : ""}
            ${participation}
            ${showMultiMember && perPersonText ? `<span class="expense-per-person">${escapeHtml(perPersonText)}</span>` : ""}
            ${showMultiMember && payerText ? `<span class="expense-payer">${escapeHtml(payerText)}</span>` : ""}
          </div>
          <span class="expense-total">${escapeHtml(amountText)}</span>
        </div>`;
      return summary + (expanded ? renderExpenseDetailsOnly(expense) : "");
    })
    .join("");
  const noteImages = (item.noteImageIds || []).map((imageId) => `<img class="thumb" data-image-id="${imageId}" alt="备注图片" />`).join("");
  const noteBlock = item.note || noteImages
    ? `<div class="item-note-block">
        ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ""}
        ${noteImages ? `<div class="thumb-row">${noteImages}</div>` : ""}
      </div>`
    : "";
  const canDrag = !itemHasTime(item);

  return `
    <article class="item-card timeline-card ${itemHasTime(item) ? "" : "draggable-item"}" data-action="toggle-item-detail" data-item-id="${item.id}">
      <div class="item-head">
        <div class="item-main">
          <div class="item-title-row">
            <div class="item-title-left">
              ${categoryIcon(item.categoryId, 17, itemIcon)}
              <span class="item-title">${escapeHtml(item.title || "未命名行程")}</span>
            </div>
            <div class="item-actions">
              <span class="status-badge" data-action="open-status" data-item-id="${item.id}">${statusBadge}</span>
              <button class="icon-btn card-edit-btn" data-action="edit-item" data-item-id="${item.id}" aria-label="编辑行程">${icon("edit", 17)}</button>
            </div>
          </div>
        </div>
        <button class="drag-handle ${canDrag ? "" : "disabled"}" data-action="drag-item" data-item-id="${item.id}" aria-label="拖动排序" aria-disabled="${canDrag ? "false" : "true"}" ${canDrag ? "" : "disabled"}>${icon("grip", 18)}</button>
      </div>
      ${lines}
      ${noteBlock}
    </article>`;
}

function renderExpenseDetailsOnly(expense) {
  const details = (expense.details || []).filter((detail) => detail.text?.trim() || (detail.imageIds || []).length);
  if (details.length === 0) {
    return "";
  }
  return `
    <div class="expense-details-only">
      ${details.map((detail) => `
        <div class="expense-detail-item">
          ${detail.text?.trim() ? `<div class="expense-detail-text">${escapeHtml(detail.text)}</div>` : ""}
          ${(detail.imageIds || []).length ? `<div class="thumb-row">${detail.imageIds.map((imageId) => `<img class="thumb" data-image-id="${imageId}" alt="明细图片" />`).join("")}</div>` : ""}
        </div>`).join("")}
    </div>`;
}

function renderTimelineGap(dayIndex, beforeId, afterId, bottom) {
  return `
    <div class="timeline-row timeline-gap-row">
      <div class="time-gutter"></div>
      <div class="timeline-rail">
        <button class="timeline-add" data-action="${bottom ? "add-item" : "insert-item"}" data-day="${dayIndex}" data-before="${beforeId}" data-after="${afterId}" data-bottom="${bottom ? "true" : "false"}" aria-label="添加行程">${icon("plus", 12)}</button>
      </div>
      <div></div>
    </div>`;
}

function renderTimelineRow(trip, item, hasConflict = false) {
  const start = item.startTime || "";
  const end = item.endTime || "";
  const alignment = start && end ? "time-both" : start ? "time-start" : end ? "time-end" : "time-none";
  return `
    <div class="timeline-row ${alignment}">
      <div class="time-gutter">
        ${start ? `<span class="start-time">${escapeHtml(start)}</span>` : ""}
        <span class="time-connector ${hasConflict ? "conflict" : ""}" aria-hidden="true"></span>
        ${end ? `<span class="end-time">${escapeHtml(end)}</span>` : ""}
      </div>
      <div class="timeline-rail"></div>
      ${renderItemCard(trip, item)}
    </div>`;
}

function scrollActiveDayIntoView(smooth = true) {
  const container = document.querySelector(".day-tabs");
  const active = container?.querySelector(".day-tab.active");
  if (!container || !active) {
    return;
  }
  const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
  const containerRect = container.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  const activeLeft = activeRect.left - containerRect.left + container.scrollLeft;
  const targetLeft = activeLeft - (container.clientWidth - activeRect.width) / 2;
  container.scrollTo({
    left: Math.max(0, Math.min(maxScroll, targetLeft)),
    behavior: smooth ? "smooth" : "auto"
  });
}

function renderTimeField(draft, mode, label) {
  const activePicker = state.timePicker?.mode === mode;
  const timeValue = mode === "start" ? draft.startTime : draft.endTime;
  const manual = Boolean(activePicker && state.timePicker.showManual);
  const control = manual
    ? `<input class="input time-button time-manual-input" id="time-manual" maxlength="5" inputmode="numeric" autocomplete="off" value="${escapeHtml(state.timePicker.manual || "")}" placeholder="未设置" aria-label="${label}" />`
    : `<button class="input time-button" data-action="open-time-picker" data-mode="${mode}">${timeValue ? escapeHtml(timeValue) : "未设置"}</button>`;
  return `
    <div class="time-field">
      <label class="form-label">${label}</label>
      ${control}
      ${activePicker ? renderInlineTimePicker() : ""}
    </div>`;
}

function captureMemberDropdownScroll(target) {
  const menu = target.closest(".member-dropdown-menu");
  return menu ? menu.scrollTop : 0;
}

function renderItemFormWithDropdownScroll(scrollTop) {
  state.dropdownScrollTop = Math.max(0, Number(scrollTop) || 0);
  renderItemForm(true);
}

function renderShortcutEditorModal() {
  const editor = state.shortcutEditor;
  if (!editor) {
    return "";
  }
  const category = categoryById(editor.categoryId);
  const title = editor.kind === "presets"
    ? `编辑「${category.name}」快捷名称`
    : `编辑「${category.name}」子项目快捷名称`;
  const placeholder = editor.kind === "presets"
    ? "添加快捷名称"
    : "添加子项目快捷名称";
  const items = editor.draft.map((name, index) => `
    <button class="shortcut-editor-item" data-action="delete-shortcut-item" data-shortcut-item data-index="${index}" data-name="${escapeHtml(name)}">
      <span class="shortcut-editor-name">${escapeHtml(name)}</span>
      <span class="shortcut-editor-x" aria-hidden="true">${icon("x", 12)}</span>
    </button>`).join("");
  return `
    <div class="modal-backdrop shortcut-editor-backdrop">
      <div class="modal-card shortcut-editor-modal">
        <div class="modal-head">
          <h2>${escapeHtml(title)}</h2>
          <button class="icon-btn" data-action="cancel-shortcut-editor" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="segmented shortcut-scope-control" data-active-index="${editor.scope === "global" ? "1" : "0"}">
          <button class="${editor.scope === "trip" ? "active" : ""}" data-action="set-shortcut-scope" data-scope="trip">仅应用到此旅行</button>
          <button class="${editor.scope === "global" ? "active" : ""}" data-action="set-shortcut-scope" data-scope="global">应用到全部旅行</button>
        </div>
        <div class="shortcut-editor-list" id="shortcut-editor-list">
          ${items || `<div class="empty shortcut-editor-empty">暂无快捷名称</div>`}
        </div>
        <div class="shortcut-add-row">
          <input class="input" id="shortcut-new-name" maxlength="12" autocomplete="off" placeholder="${placeholder}" />
          <button class="icon-btn shortcut-add-btn" data-action="add-shortcut-item" aria-label="添加">${icon("plus", 18)}</button>
        </div>
        <div class="row shortcut-editor-actions">
          <button class="btn ghost grow" data-action="cancel-shortcut-editor">取消</button>
          <button class="btn primary grow" data-action="save-shortcut-editor">完成</button>
        </div>
      </div>
    </div>`;
}

function openShortcutEditor(kind, categoryId, tripId, expenseIndex = null) {
  if (!tripId || !["presets", "subPresets"].includes(kind)) {
    return;
  }
  state.shortcutEditor = {
    tripId,
    categoryId,
    kind,
    scope: "trip",
    draft: getShortcutListForScope(tripId, categoryId, kind, "trip"),
    returnFocusSelector: kind === "presets"
      ? "#item-title"
      : `[data-subname-input="${Number(expenseIndex)}"]`
  };
  renderItemForm(true);
  requestAnimationFrame(() => {
    const list = document.getElementById("shortcut-editor-list");
    if (list) {
      list.scrollTop = 0;
    }
  });
}

function closeShortcutEditor(save) {
  const editor = state.shortcutEditor;
  if (!editor) {
    return;
  }
  if (save) {
    const saved = setShortcutListForScope(
      editor.tripId,
      editor.categoryId,
      editor.kind,
      editor.scope,
      editor.draft
    );
    if (!saved) {
      return;
    }
  }
  const focusSelector = editor.returnFocusSelector;
  state.shortcutEditor = null;
  cancelShortcutPress();
  renderItemForm(true);
  requestAnimationFrame(() => {
    const input = document.querySelector(focusSelector);
    input?.focus();
  });
}

function switchShortcutEditorScope(scope) {
  const editor = state.shortcutEditor;
  if (!editor || !["trip", "global"].includes(scope) || editor.scope === scope) {
    return;
  }
  editor.scope = scope;
  editor.draft = getShortcutListForScope(
    editor.tripId,
    editor.categoryId,
    editor.kind,
    scope
  );
  renderItemForm(true);
}

function deleteShortcutEditorItem(index) {
  const editor = state.shortcutEditor;
  if (!editor || index < 0 || index >= editor.draft.length) {
    return;
  }
  editor.draft.splice(index, 1);
  renderItemForm(true);
}

function addShortcutEditorItem() {
  const editor = state.shortcutEditor;
  if (!editor) {
    return;
  }
  const input = document.getElementById("shortcut-new-name");
  const name = (input?.value || "").trim().slice(0, 12);
  if (!name) {
    input?.focus();
    return;
  }
  if (editor.draft.includes(name)) {
    toast("快捷名称已存在");
    input?.focus();
    return;
  }
  editor.draft.push(name);
  renderItemForm(true);
  requestAnimationFrame(() => {
    const nextInput = document.getElementById("shortcut-new-name");
    const list = document.getElementById("shortcut-editor-list");
    nextInput?.focus();
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  });
}

function renderItemForm(preserveScroll = false) {
  const scrollY = window.scrollY;
  const trip = currentTrip();
  const draft = state.draft;
  const category = categoryById(draft.categoryId);
  const isPlay = category.id === "play";
  const dates = dayDates(trip);
  const dayOptions = dates.map((date, index) => `<option value="${index}" ${draft.dayIndex === index ? "selected" : ""}>${escapeHtml(formatDay(date, index))}</option>`).join("");

  const categoryChips = CATEGORIES.map((cat) => `
    <button class="category-option ${cat.id === draft.categoryId ? "active" : ""}" data-action="set-category" data-category="${cat.id}">
      <span class="category-option-icon">${categoryIcon(cat.id, 22)}</span>
      <span class="category-option-label">${escapeHtml(cat.name)}</span>
    </button>`).join("");

  const presetList = getShortcutList(trip.id, category.id, "presets");
  const presetChips = presetList.map((preset) => `
    <button class="chip" data-action="set-title" data-value="${escapeHtml(preset)}">${escapeHtml(preset)}</button>`).join("")
    + `<button class="chip preset-edit-btn" data-action="open-shortcut-editor" data-kind="presets" data-category="${category.id}">编辑</button>`;

  const expenseEditors = draft.expenses
    .map((expense, index) => renderExpenseEditor(trip, draft, expense, index, isPlay))
    .join("");

  const noteImages = (draft.noteImageIds || []).map((imageId) => `
    <div class="image-thumb"><img data-image-id="${imageId}" alt="备注图片" /><button class="icon-btn remove-image" data-action="remove-note-image" data-image-id="${imageId}" aria-label="删除图片">${icon("x", 16)}</button></div>`).join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <button class="icon-btn" data-action="cancel-item" aria-label="返回">${icon("back", 22)}</button>
        <h1>${state.draft.id && trip.items.some((item) => item.id === state.draft.id) ? "编辑行程" : "新建行程"}</h1>
        <button class="icon-btn" data-action="save-item" aria-label="保存">${icon("check", 22)}</button>
      </div>
      <main class="page">
        <div class="form-block">
          <label class="form-label">分类</label>
          <div class="category-grid">${categoryChips}</div>
        </div>
        <div class="form-block">
          <label class="form-label" for="item-title">名称</label>
          <input class="input" id="item-title" maxlength="30" value="${escapeHtml(draft.title)}" placeholder="输入行程名称" />
          <div class="chip-row preset-row" id="preset-row" style="margin-top:8px">${presetChips}</div>
        </div>
        <div class="form-block row">
          <div class="grow">
            <label class="form-label" for="item-day">日期</label>
            <select class="select" id="item-day">${dayOptions}</select>
          </div>
        </div>
        <div class="form-block">
          <div class="time-fields-row">
            ${renderTimeField(draft, "start", "开始时间")}
            ${renderTimeField(draft, "end", "结束时间")}
          </div>
        </div>
        <div class="form-block">
          <label class="form-label">费用</label>
          ${expenseEditors}
          ${isPlay ? `<button class="btn block" data-action="add-expense">${icon("plus", 17)} 新增项目</button>` : ""}
        </div>
        <div class="form-block">
          <label class="form-label" for="item-note">备注</label>
          <div class="note-composer">
            <textarea class="textarea note-composer-input" id="item-note" maxlength="200" placeholder="预订信息、地址、提醒等">${escapeHtml(draft.note)}</textarea>
            <button class="icon-btn note-add-image-btn" data-action="add-note-image" aria-label="添加备注图片" title="添加图片">${icon("image", 19)}</button>
            ${noteImages ? `<div class="note-composer-footer"><div class="thumb-row note-composer-thumbs">${noteImages}</div></div>` : ""}
          </div>
          <input id="note-image-input" type="file" accept="image/*" hidden />
        </div>
        <button class="btn primary block" data-action="save-item">完成</button>
        ${trip.items.some((item) => item.id === draft.id) ? `<button class="btn danger block" style="margin-top:10px" data-action="delete-item">${icon("trash", 17)} 删除行程</button>` : ""}
      </main>
      ${state.detailDeleteConfirm ? renderDetailDeleteModal() : ""}
      ${state.splitModeInfoOpen ? renderSplitModeInfoModal() : ""}
      ${state.shortcutEditor ? renderShortcutEditorModal() : ""}
    </div>`;
  scheduleDraftSnapshot();
  if (state.memberDropdown) {
    const dropdown = state.memberDropdown;
    const restoreScroll = state.dropdownScrollTop;
    state.dropdownScrollTop = 0;
    requestAnimationFrame(() => {
      const menu = [...document.querySelectorAll(".member-dropdown-menu")]
        .find((entry) => entry.dataset.expenseId === dropdown.expenseId &&
          entry.dataset.dropdownType === dropdown.type);
      if (!menu) {
        return;
      }
      if (dropdown.type === "payer" && dropdown.alignSelected) {
        const active = menu.querySelector(".member-dropdown-option.active");
        if (active) {
          const menuRect = menu.getBoundingClientRect();
          const activeRect = active.getBoundingClientRect();
          if (activeRect.top < menuRect.top || activeRect.bottom > menuRect.bottom) {
            menu.scrollTop += activeRect.top - menuRect.top -
              (menu.clientHeight - activeRect.height) / 2;
          }
        }
        dropdown.alignSelected = false;
      } else {
        menu.scrollTop = restoreScroll;
      }
    });
  }
  if (state.timePicker?.showManual) {
    const input = document.getElementById("time-manual");
    input?.focus({ preventScroll: true });
    if (input) {
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }
  if (state.timePicker) {
    requestAnimationFrame(() => {
      const [hour, minute] = state.timePicker.value.split(":").map(Number);
      document.querySelectorAll(".inline-time-picker .time-column").forEach((column) => {
        const value = column.dataset.timeColumn === "hour" ? hour : minute;
        centerTimeOption(column, value, false);
      });
    });
  }
  if (preserveScroll) {
    requestAnimationFrame(() => {
      window.scrollTo(0, scrollY);
      handlePendingAmountFlash(draft);
    });
  } else {
    requestAnimationFrame(() => handlePendingAmountFlash(draft));
  }
  hydrateImages($app);
}

function participantSummaryText(trip, expense) {
  const selected = new Set(expense.participantIds || []);
  const count = trip.members.filter((member) => selected.has(member.id)).length;
  if (trip.members.length > 0 && count === trip.members.length) {
    return "全员";
  }
  return `${count}人`;
}

function splitModeDisplayName(expense) {
  return expenseSplitMode(expense) === "custom" ? "自定义" : "均摊";
}

function renderPayerSelector(trip, expense, index) {
  if (trip.members.length <= 5) {
    const chips = trip.members.map((member, memberIndex) => {
      const active = expense.payerId === member.id;
      return `<button class="participant-chip ${active ? "active" : ""}" data-action="set-payer" data-expense="${index}" data-member="${member.id}"><span class="avatar" style="width:22px;height:22px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>${escapeHtml(memberName(trip, member.id))}</button>`;
    }).join("");
    return `<div class="participant-row">${chips}</div>`;
  }
  const dropdown = state.memberDropdown;
  const open = dropdown?.expenseId === expense.id && dropdown?.type === "payer";
  const payer = trip.members.find((member) => member.id === expense.payerId);
  const payerIndex = payer ? trip.members.findIndex((member) => member.id === payer.id) : -1;
  const triggerContent = payer
    ? `<span class="member-dropdown-selected"><span class="avatar" style="width:24px;height:24px;font-size:11px;background:${memberColor(payerIndex)}">${escapeHtml(payer.name.slice(0, 1))}</span><span>${escapeHtml(payer.name)}</span></span>`
    : `<span class="member-dropdown-placeholder">请选择付款人</span>`;
  const options = trip.members.map((member, memberIndex) => {
    const active = expense.payerId === member.id;
    return `<button class="member-dropdown-option ${active ? "active" : ""}" data-action="select-payer" data-expense="${index}" data-member="${member.id}">
      <span class="member-dropdown-option-main">
        <span class="avatar" style="width:24px;height:24px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>
        <span>${escapeHtml(member.name)}</span>
      </span>
      ${active ? icon("check", 16) : ""}
    </button>`;
  }).join("");
  return `
    <div class="member-dropdown payer-dropdown">
      <button class="input member-dropdown-trigger" data-action="toggle-payer-dropdown" data-expense="${index}" data-expense-id="${expense.id}" aria-expanded="${open ? "true" : "false"}">
        ${triggerContent}
        ${icon("chevron", 16)}
      </button>
      ${open ? `<div class="member-dropdown-menu" data-expense-id="${expense.id}" data-dropdown-type="payer">
        <button class="member-dropdown-option ${!expense.payerId ? "active" : ""}" data-action="select-payer" data-expense="${index}" data-member="">
          <span class="member-dropdown-option-main">
            <span class="member-dropdown-placeholder-icon">${icon("users", 16)}</span>
            <span>请选择付款人</span>
          </span>
          ${!expense.payerId ? icon("check", 16) : ""}
        </button>
        <div class="member-dropdown-divider"></div>
        ${options}
      </div>` : ""}
    </div>`;
}

function renderParticipantSelector(trip, expense, index) {
  const selected = new Set(expense.participantIds || []);
  if (trip.members.length <= 5) {
    const chips = trip.members.map((member, memberIndex) => {
      const active = selected.has(member.id);
      return `<button class="participant-chip ${active ? "active" : ""}" data-action="toggle-participant" data-expense="${index}" data-member="${member.id}"><span class="avatar" style="width:22px;height:22px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>${escapeHtml(memberName(trip, member.id))}</button>`;
    }).join("");
    return `<div class="participant-row">${chips}</div>`;
  }

  const dropdown = state.memberDropdown;
  const open = dropdown?.expenseId === expense.id && dropdown?.type === "participant";
  const allSelected = trip.members.length > 0 && trip.members.every((member) => selected.has(member.id));
  const options = trip.members.map((member, memberIndex) => {
    const active = selected.has(member.id);
    return `<button class="member-dropdown-option ${active ? "active" : ""}" data-action="toggle-participant" data-expense="${index}" data-member="${member.id}">
      <span class="member-dropdown-option-main">
        <span class="avatar" style="width:24px;height:24px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>
        <span>${escapeHtml(memberName(trip, member.id))}</span>
      </span>
      ${active ? icon("check", 16) : ""}
    </button>`;
  }).join("");
  return `
    <div class="member-dropdown">
      <button class="input member-dropdown-trigger" data-action="toggle-participant-dropdown" data-expense="${index}" data-expense-id="${expense.id}" aria-expanded="${open ? "true" : "false"}">
        <span>${escapeHtml(participantSummaryText(trip, expense))}</span>
        ${icon("chevron", 16)}
      </button>
      ${open ? `<div class="member-dropdown-menu" data-expense-id="${expense.id}" data-dropdown-type="participant">
        <button class="member-dropdown-option member-dropdown-all ${allSelected ? "active" : ""}" data-action="toggle-all-participants" data-expense="${index}">
          <span class="member-dropdown-option-main">
            <span class="member-dropdown-all-icon">${icon("users", 16)}</span>
            <span>全选</span>
          </span>
          ${allSelected ? icon("check", 16) : ""}
        </button>
        <div class="member-dropdown-divider"></div>
        ${options}
      </div>` : ""}
    </div>`;
}

function handlePendingAmountFlash(draft) {
  const expenseId = state.amountFlashExpenseId;
  if (!expenseId) {
    return;
  }
  state.amountFlashExpenseId = null;
  const expenseIndex = draft.expenses.findIndex((expense) => expense.id === expenseId);
  const input = expenseIndex >= 0
    ? document.querySelector(`[data-field="amount"][data-expense="${expenseIndex}"]`)
    : null;
  if (!input) {
    return;
  }
  const rect = input.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const visible = rect.top >= 16 && rect.bottom <= viewportHeight - 16;
  const flash = () => {
    input.classList.remove("amount-cleared-flash");
    void input.offsetWidth;
    input.classList.add("amount-cleared-flash");
    input.addEventListener("animationend", () => input.classList.remove("amount-cleared-flash"), { once: true });
  };
  if (!visible) {
    input.scrollIntoView({ block: "center", behavior: "smooth" });
    window.setTimeout(flash, 280);
  } else {
    window.requestAnimationFrame(flash);
  }
}

function renderExpenseEditor(trip, draft, expense, index, isPlay) {
  const category = categoryById(draft.categoryId);
  const expenseCount = draft.expenses.length;
  const showMultiMember = trip.members.length > 1;
  const splitMode = expenseSplitMode(expense);
  const customInputMode = expenseCustomInputMode(expense);
  const showSubNameRow = isPlay && (expenseCount >= 2 || !expense.subNameRowHidden);
  const showSubNameHide = showSubNameRow && index === 0 && expenseCount === 1;
  const showDeleteExpense = isPlay && expenseCount >= 2;
  const expanded = showMultiMember && state.expandedExpenseId === expense.id;
  const subPresetList = isPlay
    ? getShortcutList(trip.id, category.id, "subPresets")
    : [];
  const subPresets = subPresetList.map((preset) => `
    <button class="chip" data-action="set-subname" data-expense="${index}" data-value="${escapeHtml(preset)}">${escapeHtml(preset)}</button>`).join("")
    + (isPlay ? `<button class="chip preset-edit-btn" data-action="open-shortcut-editor" data-kind="subPresets" data-category="${category.id}" data-expense="${index}">编辑</button>` : "");
  const fixedShares = expenseFixedShares(expense);
  const selectedIds = new Set(expense.participantIds || []);
  const selectedMembers = trip.members
    .map((member, memberIndex) => ({ member, memberIndex }))
    .filter(({ member }) => selectedIds.has(member.id));
  const previewShares = splitMode === "custom"
    ? expenseSharesFor(trip, expense)
    : [];
  const fixedShareRows = selectedMembers.map(({ member, memberIndex }) => {
    const shareCents = Math.max(0, Math.round(Number(fixedShares[member.id]) || 0));
    const finalCents = previewShares[memberIndex] || 0;
    return `
      <div class="fixed-share-row">
        <span class="custom-split-member">
          <span class="avatar" style="background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>
          <span class="fixed-share-name" title="${escapeHtml(member.name)}">${escapeHtml(member.name)}</span>
        </span>
        <div class="fixed-share-input-wrap">
          <input class="input fixed-share-input" data-field="fixed-share" data-expense="${index}" data-member="${member.id}" inputmode="decimal" value="${shareCents ? (shareCents / 100).toFixed(2) : ""}" placeholder="0.00" aria-label="${escapeHtml(member.name)}承担金额" />
          <span class="muted">元</span>
        </div>
        <span class="custom-split-total" id="fixed-share-total-${index}-${member.id}">${fmtYuan(finalCents)}元</span>
      </div>`;
  }).join("");
  const ratios = expenseRatios(expense);
  const ratioRows = selectedMembers.map(({ member, memberIndex }) => {
    const hasValue = Object.prototype.hasOwnProperty.call(ratios, member.id);
    const weight = hasValue ? Math.max(0, Number(ratios[member.id]) || 0) : 1;
    const share = previewShares[memberIndex] || 0;
    return `
      <div class="ratio-row">
        <span class="custom-split-member">
          <span class="avatar" style="background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>
          <span class="fixed-share-name" title="${escapeHtml(member.name)}">${escapeHtml(member.name)}</span>
        </span>
        <input class="input ratio-input" data-field="custom-ratio" data-expense="${index}" data-member="${member.id}" inputmode="numeric" value="${weight}" placeholder="1" aria-label="${escapeHtml(member.name)}比例" />
        <span class="ratio-preview custom-split-total" id="ratio-preview-${index}-${member.id}">${fmtYuan(share)}元</span>
      </div>`;
  }).join("");
  const fixedTotal = expenseSelectedFixedTotalCents(trip, expense);
  const customRemaining = (Number(expense.amountCents) || 0) - fixedTotal;
  const summaryNeedsAttention = splitMode === "custom" && customInputMode === "amount" && (
    customRemaining < 0 || (customRemaining > 0 && !(expense.participantIds || []).length)
  );
  const customSection = splitMode === "custom" ? `
    <div class="expense-setting-section custom-split-section">
      <div class="expense-setting-label">填写方式</div>
      <div class="segmented custom-input-mode-control" data-active-index="${customInputMode === "ratio" ? "1" : "0"}">
        <button class="${customInputMode === "amount" ? "active" : ""}" data-action="set-custom-input-mode" data-expense="${index}" data-mode="amount">金额</button>
        <button class="${customInputMode === "ratio" ? "active" : ""}" data-action="set-custom-input-mode" data-expense="${index}" data-mode="ratio">比例</button>
      </div>
      <div class="custom-value-title">${customInputMode === "amount" ? "个人金额" : "个人比例"}</div>
      ${customInputMode === "amount"
        ? selectedMembers.length
          ? `<div class="fixed-share-list">
              <div class="custom-split-head"><span>成员</span><span>个人金额</span><span>合计</span></div>
              ${fixedShareRows}
            </div>`
          : `<div class="muted">请选择参与成员</div>`
        : selectedMembers.length
          ? `<div class="fixed-share-list ratio-list">
              <div class="custom-split-head"><span>成员</span><span>比例</span><span>金额</span></div>
              ${ratioRows}
            </div>`
          : `<div class="muted">请选择参与成员</div>`}
      <div id="split-summary-${index}" class="split-summary ${summaryNeedsAttention ? "negative" : ""}">${escapeHtml(expenseSplitSummaryText(trip, expense))}</div>
    </div>
  ` : "";
  const statusControl = `<div class="segmented" data-active-index="${expense.status === "unpaid" ? "1" : "0"}">
    <button class="${expense.status === "paid" ? "active" : ""}" data-action="set-status" data-expense="${index}" data-status="paid">已支付</button>
    <button class="${expense.status === "unpaid" ? "active" : ""}" data-action="set-status" data-expense="${index}" data-status="unpaid">未支付</button>
  </div>`;
  const pricingControl = `<div class="segmented" data-active-index="${expense.amountMode === "perPerson" ? "1" : "0"}">
    <button class="${expense.amountMode === "total" ? "active" : ""}" data-action="set-mode" data-expense="${index}" data-mode="total">总价</button>
    <button class="${expense.amountMode === "perPerson" ? "active" : ""}" data-action="set-mode" data-expense="${index}" data-mode="perPerson">人均</button>
  </div>`;
  const amountRow = `
    <div class="form-row-line">
      <input class="input grow" data-field="amount" data-expense="${index}" inputmode="decimal" value="${expense.amountCents ? (expense.amountCents / 100).toFixed(2) : ""}" placeholder="0.00" />
      <span class="muted">元</span>
    </div>`;
  const expenseDetails = expense.details || [];
  const details = expenseDetails.map((detail) => `
    <div class="detail-row" data-detail-row="${detail.id}">
      <div class="detail-single-row">
        <input class="input detail-text-input" data-field="detail-text" data-expense="${index}" data-detail="${detail.id}" value="${escapeHtml(detail.text)}" placeholder="文字明细" />
        <button class="icon-btn detail-image-btn" data-action="add-detail-image" data-expense="${index}" data-detail="${detail.id}" aria-label="添加图片">${icon("image", 18)}</button>
        <button class="icon-btn" data-action="remove-detail" data-expense="${index}" data-detail="${detail.id}" aria-label="删除明细">${icon("trash", 17)}</button>
        <input type="file" accept="image/*" hidden data-file-target="detail" data-expense="${index}" data-detail="${detail.id}" />
      </div>
      ${(detail.imageIds || []).length ? `<div class="thumb-row detail-thumbnails">${(detail.imageIds || []).map((imageId) => `<div class="image-thumb"><img data-image-id="${imageId}" alt="明细图片" /><button class="icon-btn remove-image" data-action="remove-detail-image" data-expense="${index}" data-detail="${detail.id}" data-image-id="${imageId}" aria-label="删除图片">${icon("x", 16)}</button></div>`).join("")}</div>` : ""}
    </div>`).join("");
  const detailsSection = `
    <div class="expense-setting-section">
      <div class="expense-setting-label">明细</div>
      <div class="detail-list">${details}</div>
      ${expenseDetails.length === 0 ? `<button class="btn block" data-action="add-detail" data-expense="${index}">${icon("plus", 16)} 添加明细</button>` : ""}
    </div>`;
  const deleteButton = showDeleteExpense
    ? `<button class="btn danger block expense-delete-btn" data-action="remove-expense" data-expense="${index}">${icon("trash", 17)} 删除子项目</button>`
    : "";
  const statusSection = `
    <div class="expense-setting-section">
      <div class="expense-setting-label">支付状态</div>
      ${statusControl}
    </div>`;
  const participantSection = `
    <div class="expense-setting-section">
      <div class="expense-setting-label">参与成员</div>
      ${renderParticipantSelector(trip, expense, index)}
    </div>`;
  const splitModeSection = `
    <div class="expense-setting-section">
      <div class="expense-setting-label">
        <span>分摊方式</span>
        <button class="icon-btn info-btn" data-action="open-split-mode-info" aria-label="分摊方式说明" title="分摊方式说明">${icon("info", 16)}</button>
      </div>
      <div class="segmented split-mode-control" data-active-index="${splitMode === "custom" ? "1" : "0"}">
        <button class="${splitMode === "equal" ? "active" : ""}" data-action="set-split-mode" data-expense="${index}" data-mode="equal">均摊</button>
        <button class="${splitMode === "custom" ? "active" : ""}" data-action="set-split-mode" data-expense="${index}" data-mode="custom">自定义</button>
      </div>
    </div>`;
  const pricingSection = splitMode === "equal" ? `
    <div class="expense-setting-section">
      <div class="expense-setting-label">计价方式</div>
      ${pricingControl}
    </div>` : "";
  const payerRow = showMultiMember
    ? `<div class="member-form-row payer-row"><span class="form-inline-label">付款人</span>${renderPayerSelector(trip, expense, index)}</div>`
    : "";
  const statusText = expense.status === "paid" ? "已支付" : expense.status === "unpaid" ? "未支付" : "未设置";
  const summary = showMultiMember ? `
    <button class="expense-summary-bar" data-action="toggle-expense-settings" data-expense-id="${expense.id}" aria-expanded="${expanded ? "true" : "false"}" aria-label="参与成员：${escapeHtml(participantSummaryText(trip, expense))}，分摊方式：${escapeHtml(splitModeDisplayName(expense))}，支付状态：${statusText}，${expanded ? "收起" : "展开"}设置">
      <span class="expense-summary-items">
        <span class="expense-summary-item">${icon("users", 14)}<span>${escapeHtml(participantSummaryText(trip, expense))}</span></span>
        <span class="expense-summary-item">${icon("split", 14)}<span>${escapeHtml(splitModeDisplayName(expense))}</span></span>
        <span class="expense-summary-item"><span class="status-dot ${expense.status === "paid" ? "paid" : expense.status === "unpaid" ? "unpaid" : "none"}"></span><span>${statusText}</span></span>
      </span>
      <span class="expense-summary-toggle">${expanded ? "收起" : "展开"}<span class="summary-chevron">${icon("chevron", 16)}</span></span>
    </button>` : "";
  const advancedPanel = expanded ? `
    <div class="expense-advanced-panel">
      ${splitModeSection}
      ${participantSection}
      ${statusSection}
      ${pricingSection}
      ${customSection}
      ${detailsSection}
      ${deleteButton}
    </div>` : "";
  const singleMemberContent = `
    ${amountRow}
    ${statusSection}
    ${detailsSection}
    ${deleteButton}`;

  return `
    <section class="expense-editor" data-expense-editor="${index}">
      ${showSubNameRow ? `
        <div class="expense-editor-head">
          <input class="input" data-field="subName" data-subname-input="${index}" data-expense="${index}" value="${escapeHtml(expense.subName)}" placeholder="子项目名称" />
          ${showSubNameHide ? `<button class="icon-btn" data-action="hide-subname-row" data-expense="${index}" aria-label="删除子项目名称" title="删除子项目名称">${icon("x", 18)}</button>` : ""}
        </div>
        <div class="chip-row preset-row" id="sub-preset-${index}" style="margin-top:8px">${subPresets}</div>` : ""}
      ${showMultiMember ? `${amountRow}${payerRow}${summary}${advancedPanel}` : singleMemberContent}
    </section>`;
}

function renderInlineTimePicker() {
  const picker = state.timePicker;
  const [hour, minute] = (picker.value || "08:00").split(":").map(Number);
  const buildOptions = (values, selected, action) => {
    let html = "";
    for (let copy = 0; copy < 3; copy++) {
      for (const value of values) {
        html += `<button class="time-option ${value === selected ? "active" : ""}" data-action="${action}" data-value="${value}" data-copy="${copy}">${String(value).padStart(2, "0")}</button>`;
      }
    }
    return html;
  };
  const hourOptions = buildOptions(Array.from({ length: 24 }, (_, value) => value), hour, "set-time-hour");
  const minuteOptions = buildOptions(Array.from({ length: 12 }, (_, index) => index * 5), minute, "set-time-minute");
  return `
    <div class="inline-time-picker">
      <div class="time-picker">
        <div class="time-column" data-time-column="hour">${hourOptions}</div>
        <div class="time-column" data-time-column="minute">${minuteOptions}</div>
      </div>
      <div class="row">
        <button class="btn ghost grow" data-action="clear-time">清除</button>
        <button class="btn primary grow" data-action="confirm-time">完成</button>
      </div>
    </div>`;
}

function timeColumnValue(column) {
  if (!state.timePicker) {
    return 0;
  }
  const [hour, minute] = state.timePicker.value.split(":").map(Number);
  return column.dataset.timeColumn === "hour" ? hour : minute;
}

function centerTimeOption(column, value, smooth = false, copy = 1, recenter = false) {
  const option = column.querySelector(`.time-option[data-copy="${copy}"][data-value="${value}"]`);
  if (!option) {
    return;
  }
  const columnRect = column.getBoundingClientRect();
  const optionRect = option.getBoundingClientRect();
  const targetTop = column.scrollTop + optionRect.top - columnRect.top -
    (column.clientHeight - optionRect.height) / 2;
  column._programmaticScroll = true;
  column.dataset.wheelCopy = String(copy);
  clearTimeout(column._timeRecenterTimer);
  column.scrollTo({ top: Math.max(0, targetTop), behavior: smooth ? "smooth" : "auto" });
  if (recenter) {
    column._timeRecenterTimer = window.setTimeout(() => recenterTimeColumn(column), 340);
  } else {
    window.requestAnimationFrame(() => {
      column._programmaticScroll = false;
    });
  }
}

function recenterTimeColumn(column) {
  clearTimeout(column._timeRecenterTimer);
  if (!column?.isConnected || !state.timePicker) {
    return;
  }
  const value = timeColumnValue(column);
  const option = column.querySelector(`.time-option[data-copy="1"][data-value="${value}"]`);
  if (option) {
    const columnRect = column.getBoundingClientRect();
    const optionRect = option.getBoundingClientRect();
    const targetTop = column.scrollTop + optionRect.top - columnRect.top -
      (column.clientHeight - optionRect.height) / 2;
    column.scrollTop = Math.max(0, targetTop);
  }
  column.dataset.wheelCopy = "1";
  column._programmaticScroll = false;
}

function setTimePickerColumnValue(column, value) {
  if (!state.timePicker) {
    return;
  }
  const [hour, minute] = state.timePicker.value.split(":").map(Number);
  if (column.dataset.timeColumn === "hour") {
    state.timePicker.value = `${String(value).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  } else {
    state.timePicker.value = `${String(hour).padStart(2, "0")}:${String(value).padStart(2, "0")}`;
  }
  state.timePicker.manual = "";
  const manualInput = document.getElementById("time-manual");
  if (manualInput) {
    manualInput.value = state.timePicker.value;
  }
  updateTimePickerActive();
}

function stepTimeColumn(column, direction) {
  if (!state.timePicker) {
    return;
  }
  let [hour, minute] = state.timePicker.value.split(":").map(Number);
  const currentCopy = Number(column.dataset.wheelCopy || "1");
  let targetCopy = currentCopy;
  if (column.dataset.timeColumn === "hour") {
    if (direction > 0 && hour === 23) {
      targetCopy += 1;
    } else if (direction < 0 && hour === 0) {
      targetCopy -= 1;
    }
    hour = (hour + direction + 24) % 24;
    if (targetCopy < 0 || targetCopy > 2) {
      targetCopy = 1;
    }
    setTimePickerColumnValue(column, hour);
    centerTimeOption(column, hour, true, targetCopy, true);
  } else {
    if (direction > 0 && minute === 55) {
      targetCopy += 1;
    } else if (direction < 0 && minute === 0) {
      targetCopy -= 1;
    }
    const index = minute / 5;
    minute = ((index + direction + 12) % 12) * 5;
    if (targetCopy < 0 || targetCopy > 2) {
      targetCopy = 1;
    }
    setTimePickerColumnValue(column, minute);
    centerTimeOption(column, minute, true, targetCopy, true);
  }
}

function syncTimeColumnFromScroll(column) {
  if (!state.timePicker || column._programmaticScroll) {
    return;
  }
  const options = Array.from(column.querySelectorAll(".time-option"));
  const columnRect = column.getBoundingClientRect();
  const centerY = columnRect.top + columnRect.height / 2;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const option of options) {
    const rect = option.getBoundingClientRect();
    const distance = Math.abs(rect.top + rect.height / 2 - centerY);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = option;
    }
  }
  if (!nearest) {
    return;
  }
  const value = Number(nearest.dataset.value);
  const copy = Number(nearest.dataset.copy);
  setTimePickerColumnValue(column, value);
  if (copy !== 1) {
    const target = column.querySelector(`.time-option[data-copy="1"][data-value="${value}"]`);
    if (target) {
      column._programmaticScroll = true;
      column.scrollTop += target.getBoundingClientRect().top - nearest.getBoundingClientRect().top;
      column.dataset.wheelCopy = "1";
      window.requestAnimationFrame(() => {
        column._programmaticScroll = false;
      });
    }
  } else {
    column.dataset.wheelCopy = "1";
  }
}

function renderDetailDeleteModal() {
  return `
    <div class="modal-backdrop" data-action="cancel-detail-delete">
      <div class="modal-card confirm-modal">
        <div class="modal-head"><h2>删除明细</h2></div>
        <div class="modal-divider"></div>
        <p class="confirm-message">确定删除这条费用明细吗？</p>
        <div class="row confirm-actions">
          <button class="btn grow" data-action="cancel-detail-delete">取消</button>
          <button class="btn danger grow" data-action="confirm-detail-delete">删除</button>
        </div>
      </div>
    </div>`;
}

function deleteDraftDetail(expenseIndex, detailId) {
  const expense = state.draft?.expenses[expenseIndex];
  if (!expense) {
    return;
  }
  expense.details = (expense.details || []).filter((entry) => entry.id !== detailId);
  state.detailDeleteConfirm = null;
  renderItemForm(true);
}

function renderSettlementLegacy() {
  const trip = currentTrip();
  const memberCount = trip.members.length;
  if (memberCount === 0) {
    $app.innerHTML = `<div class="app-shell"><div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>结算</h1></div><div class="page"><div class="empty">请先添加成员</div></div></div>`;
    return;
  }

  const expenseVector = new core.ExpenseInputVector();
  for (const item of trip.items) {
    const categoryIndex = CATEGORIES.findIndex((category) => category.id === item.categoryId);
    for (const expense of item.expenses) {
      expenseVector.push_back(buildCoreExpenseInput(trip, expense, categoryIndex, item.dayIndex));
    }
  }

  const transferVector = new core.CompletedTransferInputVector();
  for (const transfer of trip.completedTransfers) {
    transferVector.push_back({
      fromIndex: trip.members.findIndex((member) => member.id === transfer.fromId),
      toIndex: trip.members.findIndex((member) => member.id === transfer.toId),
      amountCents: transfer.amountCents
    });
  }

  const result = core.analyze(expenseVector, transferVector, memberCount);
  const paidCents = [];
  const shouldPayCents = [];
  const originalNetCents = [];
  const remainingNetCents = [];
  for (let i = 0; i < memberCount; i++) {
    paidCents.push(Number(result.paidCents.get(i)));
    shouldPayCents.push(Number(result.shouldPayCents.get(i)));
    originalNetCents.push(Number(result.originalNetCents.get(i)));
    remainingNetCents.push(Number(result.remainingNetCents.get(i)));
  }
  const pendingTransfers = [];
  for (let i = 0; i < result.pendingTransfers.size(); i++) {
    const transfer = result.pendingTransfers.get(i);
    pendingTransfers.push({
      fromIndex: transfer.fromIndex,
      toIndex: transfer.toIndex,
      amountCents: Number(transfer.amountCents)
    });
  }
  const pairwise = [];
  const pairwiseResult = core.analyzePairwise(expenseVector, transferVector, memberCount);
  for (let i = 0; i < pairwiseResult.size(); i++) {
    const entry = pairwiseResult.get(i);
    pairwise.push({
      memberA: entry.memberA,
      memberB: entry.memberB,
      aPaidCents: Number(entry.aPaidCents),
      bPaidCents: Number(entry.bPaidCents),
      aOwesB: Number(entry.aOwesB),
      bOwesA: Number(entry.bOwesA),
      sharedExpenseCount: entry.sharedExpenseCount
    });
  }

  if (Number(result.paidTotalCents) <= 0) {
    $app.innerHTML = `
      <div class="app-shell">
        <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>结算</h1></div>
        <div class="page"><div class="empty">还没有已支付的费用</div><button class="btn block" data-action="back-trip">返回行程</button></div>
      </div>`;
    return;
  }

  const settled = pendingTransfers.length === 0;
  const rows = trip.members
    .map((member, index) => {
      const remaining = remainingNetCents[index];
      const remainingText = remaining > 0
        ? `<span class="positive">应收 ${fmtYuan(remaining)}</span>`
        : remaining < 0
          ? `<span class="negative">待付 ${fmtYuan(-remaining)}</span>`
          : `<span class="positive">已结清</span>`;
      const detailRows = pairwise
        .filter((entry) => entry.memberA === index || entry.memberB === index)
        .map((entry) => {
          const otherIndex = entry.memberA === index ? entry.memberB : entry.memberA;
          const other = trip.members[otherIndex];
          const owesOther = entry.memberA === index ? entry.aOwesB : entry.bOwesA;
          const otherOwesMe = entry.memberA === index ? entry.bOwesA : entry.aOwesB;
          const paidByMe = entry.memberA === index ? entry.aPaidCents : entry.bPaidCents;
          const paidByOther = entry.memberA === index ? entry.bPaidCents : entry.aPaidCents;
          return `
            <div class="pairwise-row">
              <div class="pairwise-head"><strong>与 ${escapeHtml(memberName(trip, other.id))}</strong><span class="muted">${entry.sharedExpenseCount}笔共同账单</span></div>
              <div class="muted">我应付对方 ${fmtYuan(owesOther)} · 对方应付我 ${fmtYuan(otherOwesMe)}</div>
              <div class="muted">我付 ${fmtYuan(paidByMe)} · 对方付 ${fmtYuan(paidByOther)}</div>
            </div>`;
        })
        .join("");
      return `
        <details class="settle-member">
          <summary>
            <div class="table-row">
              <div><strong>${escapeHtml(memberName(trip, member.id))}</strong></div>
              <div>${fmtYuan(paidCents[index])}</div>
              <div>${remainingText}</div>
            </div>
          </summary>
          <div class="pairwise-list">${detailRows || `<div class="muted">暂无共同账单</div>`}</div>
        </details>`;
    })
    .join("");

  const originalRows = trip.members.map((member, index) => {
    const original = originalNetCents[index];
    const originalText = original > 0
      ? `<span class="positive">应收 ${fmtYuan(original)}</span>`
      : original < 0
        ? `<span class="negative">应付 ${fmtYuan(-original)}</span>`
        : `<span class="positive">已结清</span>`;
    return `
      <div class="table-row">
        <div>${escapeHtml(memberName(trip, member.id))}</div>
        <div>${originalText}</div>
        <div>${fmtYuan(paidCents[index])}</div>
      </div>`;
  }).join("");

  const pendingRows = pendingTransfers.map((transfer) => `
    <div class="table-row">
      <div><strong>${escapeHtml(memberName(trip, trip.members[transfer.fromIndex]?.id))}</strong> 转给 <strong>${escapeHtml(memberName(trip, trip.members[transfer.toIndex]?.id))}</strong></div>
      <div>${fmtYuan(transfer.amountCents)}</div>
      <div class="row"><button class="btn" data-action="edit-transfer" data-from="${transfer.fromIndex}" data-to="${transfer.toIndex}" data-amount="${transfer.amountCents}">转款</button></div>
    </div>`).join("");

  const completedRows = trip.completedTransfers.map((transfer, index) => `
    <div class="table-row">
      <div>${escapeHtml(memberName(trip, transfer.fromId))} 转给 ${escapeHtml(memberName(trip, transfer.toId))}<div class="muted">${escapeHtml(formatTransferTime(transfer.completedAt))}</div></div>
      <div>${fmtYuan(Number(transfer.amountCents))}</div>
      <div class="row"><button class="btn ghost" data-action="undo-transfer" data-index="${index}">撤销</button><button class="btn ghost" data-action="edit-completed-transfer" data-index="${index}">编辑</button></div>
    </div>`).join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>结算</h1></div>
      <main class="page">
        <div class="form-block">
          <div class="muted">已支付总额</div>
          <div class="settle-total">${fmtYuan(result.paidTotalCents)} <span style="font-size:14px;color:var(--muted)">元</span></div>
        </div>
        <div class="form-block">
          <label class="form-label">剩余待结</label>
          <div class="table-row head"><div>成员</div><div>已付</div><div>剩余待结</div></div>
          ${rows}
          ${settled ? `<div class="empty">已结清，没有待转账项目</div>` : ""}
        </div>
        <button class="btn block" data-action="new-transfer">${icon("plus", 17)} 添加转账</button>
        <div class="form-block">
          <label class="form-label">待转账</label>
          ${pendingRows || `<div class="empty">没有待转账项目</div>`}
        </div>
        ${completedRows ? `
          <div class="form-block">
            <label class="form-label">已转账</label>
            ${completedRows}
          </div>` : ""}
        <details>
          <summary>原始差额</summary>
          <div class="table-row head"><div>成员</div><div>原始差额</div><div>已付</div></div>
          ${originalRows}
        </details>
      </main>
    </div>`;
}

function renderSettlement() {
  const trip = currentTrip();
  const memberCount = trip.members.length;
  if (memberCount === 0) {
    $app.innerHTML = `<div class="app-shell"><div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>结算</h1></div><div class="page"><div class="empty">请先添加成员</div></div></div>`;
    return;
  }

  const { expenseVector, transferVector } = buildSettlementVectors(trip);
  const result = core.analyze(expenseVector, transferVector, memberCount);
  const paidCents = [];
  const shouldPayCents = [];
  const remainingNetCents = [];
  for (let index = 0; index < memberCount; index++) {
    paidCents.push(Number(result.paidCents.get(index)));
    shouldPayCents.push(Number(result.shouldPayCents.get(index)));
    remainingNetCents.push(Number(result.remainingNetCents.get(index)));
  }
  const pairwise = [];
  const pairwiseResult = core.analyzePairwise(expenseVector, transferVector, memberCount);
  for (let index = 0; index < pairwiseResult.size(); index++) {
    const entry = pairwiseResult.get(index);
    pairwise.push({
      memberA: entry.memberA,
      memberB: entry.memberB,
      aRemainingOwesB: Number(entry.aRemainingOwesB),
      bRemainingOwesA: Number(entry.bRemainingOwesA)
    });
  }

  if (Number(result.paidTotalCents) <= 0) {
    $app.innerHTML = `
      <div class="app-shell">
        <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>结算</h1></div>
        <div class="page"><div class="empty">还没有已支付的费用</div><button class="btn block" data-action="back-trip">返回行程</button></div>
      </div>`;
    return;
  }

  const settled = remainingNetCents.every((value) => value === 0);
  const memberRows = trip.members.map((member, memberIndex) => {
    const remaining = remainingNetCents[memberIndex];
    const totalText = remaining > 0
      ? `<span class="positive">待收 ${fmtYuan(remaining)}</span>`
      : remaining < 0
        ? `<span class="negative">待付 ${fmtYuan(-remaining)}</span>`
        : `<strong>已结清</strong>`;

    const pairSections = pairwise
      .filter((entry) => entry.memberA === memberIndex || entry.memberB === memberIndex)
      .map((entry) => {
        const otherIndex = entry.memberA === memberIndex ? entry.memberB : entry.memberA;
        const other = trip.members[otherIndex];
        const pairKey = `${member.id}|${other.id}`;
        let lineText = "";
        let payable = false;
        const transferButton = `<button class="btn pair-transfer-btn" data-action="pair-transfer" data-from="${member.id}" data-to="${other.id}">转账</button>`;
        if (entry.memberA === memberIndex) {
          if (entry.bRemainingOwesA > 0) {
            lineText = `<span class="positive">待收 ${escapeHtml(memberName(trip, other.id))} ${fmtYuan(entry.bRemainingOwesA)}</span>`;
          }
          if (entry.aRemainingOwesB > 0) {
            lineText = `<span class="negative">待付 ${escapeHtml(memberName(trip, other.id))} ${fmtYuan(entry.aRemainingOwesB)}</span>`;
            payable = true;
          }
        } else {
          if (entry.aRemainingOwesB > 0) {
            lineText = `<span class="positive">待收 ${escapeHtml(memberName(trip, other.id))} ${fmtYuan(entry.aRemainingOwesB)}</span>`;
          }
          if (entry.bRemainingOwesA > 0) {
            lineText = `<span class="negative">待付 ${escapeHtml(memberName(trip, other.id))} ${fmtYuan(entry.bRemainingOwesA)}</span>`;
            payable = true;
          }
        }
        if (!lineText) {
          const hasDirectTransfer = trip.completedTransfers.some((transfer) =>
            (transfer.fromId === member.id && transfer.toId === other.id) ||
            (transfer.fromId === other.id && transfer.toId === member.id)
          );
          if (!pairHasDirectBill(trip, memberIndex, otherIndex) && !hasDirectTransfer) {
            return "";
          }
          lineText = `<span class="settled-text">与${escapeHtml(other.name)}已结清</span>`;
        }
        const expanded = state.expandedSettlementPairKey === pairKey;
        const bills = [];
        if (expanded) {
          for (const item of trip.items) {
            for (const expense of item.expenses) {
              if (expense.status !== "paid") {
                continue;
              }
              const payerIndex = trip.members.findIndex((candidate) => candidate.id === expense.payerId);
              if (payerIndex !== memberIndex && payerIndex !== otherIndex) {
                continue;
              }
              const shares = expenseSharesFor(trip, expense);
              const otherOwes = payerIndex === memberIndex ? shares[otherIndex] > 0 : shares[memberIndex] > 0;
              if (!otherOwes) {
                continue;
              }
              const category = categoryById(item.categoryId);
              const title = category.id === "play" && expense.subName
                ? `${item.title || category.name} ${expense.subName}`
                : item.title || category.name;
              const currentMemberPays = payerIndex === memberIndex;
              const amountCents = shares[currentMemberPays ? otherIndex : memberIndex] || 0;
              const amountClass = currentMemberPays ? "positive" : "negative";
              bills.push(`
                <div class="bill-table-row">
                  <span class="bill-name">${escapeHtml(title)}</span>
                  <span class="bill-payer">${escapeHtml(memberName(trip, expense.payerId))}</span>
                  <span class="bill-amount ${amountClass}">${fmtYuan(amountCents)}元</span>
                </div>`);
            }
          }
        }
        const transferRows = trip.completedTransfers
          .map((transfer, index) => ({ transfer, index }))
          .filter(({ transfer }) =>
            (transfer.fromId === member.id && transfer.toId === other.id) ||
            (transfer.fromId === other.id && transfer.toId === member.id)
          )
          .map(({ transfer, index }) => {
            const timeText = transfer.completedAt ? ` · ${escapeHtml(formatTransferTime(transfer.completedAt))}` : "";
            return `<div class="transfer-history-line"><span class="transfer-history-copy">${escapeHtml(memberName(trip, transfer.fromId))} → ${escapeHtml(memberName(trip, transfer.toId))} ¥${fmtYuan(transfer.amountCents)}${timeText}</span><button class="btn ghost" data-action="undo-transfer" data-index="${index}">撤销</button></div>`;
          })
          .join("");
        return `
          <div class="pair-section">
            <div class="pair-balance-line">
              ${lineText}
              <span class="pair-actions">
                ${payable ? transferButton : ""}
                <button class="btn pair-detail-btn" data-action="toggle-pair-detail" data-key="${pairKey}">${expanded ? "收起明细" : "明细"}</button>
              </span>
            </div>
            ${expanded ? `
              <div class="pair-detail-panel">
                ${bills.length ? `
                  <div class="bill-table" role="table" aria-label="双方账单明细">
                    <div class="bill-table-head" role="row">
                      <span role="columnheader">名称</span>
                      <span role="columnheader">付款成员</span>
                      <span class="bill-amount" role="columnheader">金额</span>
                    </div>
                    ${bills.join("")}
                  </div>` : `<div class="muted">暂无直接账单</div>`}
                ${transferRows ? `
                  <div class="transfer-history">
                    <div class="transfer-history-label">转账记录</div>
                    ${transferRows}
                  </div>` : ""}
              </div>` : ""}
          </div>`;
      })
      .filter(Boolean)
      .join("");

    return `
      <div class="settle-member-card">
        <div class="member-card-head">
          <strong>${escapeHtml(memberName(trip, member.id))}</strong>
        </div>
        <div class="member-metrics">
          <div><span>总消费</span><strong>${fmtYuan(shouldPayCents[memberIndex])}</strong></div>
          <div><span>已支付</span><strong>${fmtYuan(paidCents[memberIndex])}</strong></div>
          <div><span>总剩余</span>${totalText}</div>
        </div>
        <div class="pair-balance-list">${pairSections || `<span class="settled-text">暂无双方待结</span>`}</div>
      </div>`;
  }).join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>结算</h1></div>
      <main class="page">
        <div class="form-block">
          <div class="muted">已支付总额</div>
          <div class="settle-total">${fmtYuan(result.paidTotalCents)} <span style="font-size:14px;color:var(--muted)">元</span></div>
        </div>
        <div class="form-block">
          <label class="form-label">剩余待结</label>
          ${memberRows}
          ${settled ? `<div class="settled-summary">已结清</div>` : ""}
        </div>
        ${trip.members.length > 1 ? `<button class="btn primary block" data-action="new-transfer">${icon("plus", 17)} 添加转账</button>` : ""}
      </main>
      ${state.transferModal ? renderTransferModal() : ""}
    </div>`;
}

function pairHasDirectBill(trip, memberIndex, otherIndex) {
  for (const item of trip.items) {
    for (const expense of item.expenses) {
      if (expense.status !== "paid") {
        continue;
      }
      const payerIndex = trip.members.findIndex((member) => member.id === expense.payerId);
      if (payerIndex !== memberIndex && payerIndex !== otherIndex) {
        continue;
      }
      const shares = expenseSharesFor(trip, expense);
      if (payerIndex === memberIndex && (shares[otherIndex] || 0) > 0) {
        return true;
      }
      if (payerIndex === otherIndex && (shares[memberIndex] || 0) > 0) {
        return true;
      }
    }
  }
  return false;
}

function pairRemainingFor(trip, pairwise, fromId, toId) {
  const fromIndex = trip.members.findIndex((member) => member.id === fromId);
  const toIndex = trip.members.findIndex((member) => member.id === toId);
  const entry = pairwise.find((summary) =>
    (summary.memberA === fromIndex && summary.memberB === toIndex) ||
    (summary.memberA === toIndex && summary.memberB === fromIndex)
  );
  if (!entry) {
    return 0;
  }
  return entry.memberA === fromIndex ? entry.aRemainingOwesB : entry.bRemainingOwesA;
}

function renderTransferMemberSelector(trip, selectedId, field, placeholder) {
  const action = field === "from" ? "transfer-select-from" : "transfer-select-to";
  if (trip.members.length <= 10) {
    const chips = trip.members.map((member, memberIndex) => {
      const active = selectedId === member.id;
      return `
        <button class="participant-chip ${active ? "active" : ""}" data-action="${action}" data-member="${member.id}">
          <span class="avatar" style="width:22px;height:22px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>
          ${escapeHtml(member.name)}
        </button>`;
    }).join("");
    return `<div class="participant-row">${chips}</div>`;
  }

  const dropdown = state.memberDropdown;
  const open = dropdown?.context === "transfer" && dropdown?.field === field;
  const selectedIndex = trip.members.findIndex((member) => member.id === selectedId);
  const selected = selectedIndex >= 0 ? trip.members[selectedIndex] : null;
  const triggerContent = selected
    ? `<span class="member-dropdown-selected">
        <span class="avatar" style="width:24px;height:24px;font-size:11px;background:${memberColor(selectedIndex)}">${escapeHtml(selected.name.slice(0, 1))}</span>
        <span>${escapeHtml(selected.name)}</span>
      </span>`
    : `<span class="member-dropdown-placeholder">${placeholder}</span>`;
  const options = trip.members.map((member, memberIndex) => {
    const active = selectedId === member.id;
    return `
      <button class="member-dropdown-option ${active ? "active" : ""}" data-action="${action}" data-member="${member.id}">
        <span class="member-dropdown-option-main">
          <span class="avatar" style="width:24px;height:24px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.name.slice(0, 1))}</span>
          <span>${escapeHtml(member.name)}</span>
        </span>
        ${active ? icon("check", 16) : ""}
      </button>`;
  }).join("");
  return `
    <div class="member-dropdown transfer-member-dropdown">
      <button class="input member-dropdown-trigger" data-action="toggle-transfer-member-dropdown" data-field="${field}" aria-expanded="${open ? "true" : "false"}">
        ${triggerContent}
        ${icon("chevron", 16)}
      </button>
      ${open ? `
        <div class="member-dropdown-menu" data-dropdown-type="transfer-${field}">
          <button class="member-dropdown-option ${!selectedId ? "active" : ""}" data-action="${action}" data-member="">
            <span class="member-dropdown-option-main">
              <span class="member-dropdown-placeholder-icon">${icon("users", 16)}</span>
              <span>${placeholder}</span>
            </span>
            ${!selectedId ? icon("check", 16) : ""}
          </button>
          <div class="member-dropdown-divider"></div>
          ${options}
        </div>` : ""}
    </div>`;
}

function renderTransferModal() {
  const trip = currentTrip();
  const modal = state.transferModal;
  if (!trip || !modal) {
    return "";
  }
  const pairAmount = modal.fromId && modal.toId ? pairRemainingFor(trip, modal.pairwise, modal.fromId, modal.toId) : 0;
  return `
    <div class="modal-backdrop" data-action="close-transfer-modal">
      <div class="modal-card transfer-modal">
        <div class="modal-head">
          <h2>添加转账</h2>
          <button class="icon-btn" data-action="close-transfer-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="form-block">
          <label class="form-label">转出成员</label>
          ${renderTransferMemberSelector(trip, modal.fromId, "from", "请选择转出成员")}
        </div>
        <div class="form-block">
          <label class="form-label">转入成员</label>
          ${renderTransferMemberSelector(trip, modal.toId, "to", "请选择转入成员")}
        </div>
        <div class="form-block">
          <label class="form-label">金额</label>
          <div class="segmented" data-active-index="${modal.amountMode === "all" ? "0" : modal.amountMode === "custom" ? "1" : ""}">
            <button class="${modal.amountMode === "all" ? "active" : ""}" data-action="transfer-amount-mode" data-mode="all">全部待转金额</button>
            <button class="${modal.amountMode === "custom" ? "active" : ""}" data-action="transfer-amount-mode" data-mode="custom">自定义金额</button>
          </div>
          ${modal.amountMode === "all" ? `<div class="transfer-all-amount">${fmtYuan(Math.max(0, pairAmount))} 元</div>` : ""}
          ${modal.amountMode === "custom" ? `<input class="input" id="transfer-amount" inputmode="decimal" value="${escapeHtml(modal.amount)}" placeholder="0.00" />` : ""}
        </div>
        <div class="form-block">
          <label class="form-label">转账时间（选填）</label>
          <input class="input" id="transfer-time" type="datetime-local" value="${modal.completedAt ? toDatetimeLocal(modal.completedAt) : ""}" />
        </div>
        <button class="btn primary block" data-action="save-transfer">完成</button>
      </div>
    </div>`;
}

function renderStatusSheet() {
  const trip = currentTrip();
  const item = trip?.items.find((entry) => entry.id === state.statusItemId);
  if (!trip || !item) {
    state.view = "trip";
    render();
    return;
  }

  const category = categoryById(item.categoryId);
  const rows = item.expenses.map((expense, index) => {
    const name = category.id === "play" && expense.subName ? expense.subName : category.name;
    const amountText = expensePriceText(expense, expense.status, false);
    return `
      <div class="status-expense-row">
        <div class="grow">
          <strong>${escapeHtml(name)}</strong>
          <div class="muted">${escapeHtml(amountText)} · ${escapeHtml(expenseMetaText(trip, expense))}</div>
        </div>
        <div class="segmented" data-active-index="${expense.status === "unpaid" ? "1" : "0"}">
          <button class="${expense.status === "paid" ? "active" : ""}" data-action="toggle-status-sheet" data-expense="${index}" data-status="paid">已支付</button>
          <button class="${expense.status === "unpaid" ? "active" : ""}" data-action="toggle-status-sheet" data-expense="${index}" data-status="unpaid">未支付</button>
        </div>
      </div>`;
  }).join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>支付状态</h1></div>
      <main class="page">
        <div class="form-block"><h2 class="sheet-title">${escapeHtml(item.title || "未命名行程")}</h2></div>
        <div class="form-block">${rows}</div>
        <button class="btn primary block" data-action="back-trip">完成</button>
      </main>
    </div>`;
}

function renderStatusModal() {
  const trip = currentTrip();
  const modal = state.statusModal;
  const item = trip?.items.find((entry) => entry.id === modal?.itemId);
  if (!trip || !item || !modal) {
    return "";
  }
  const category = categoryById(item.categoryId);
  const blocks = item.expenses.map((expense) => {
    const status = modal.draft[expense.id] || null;
    const name = category.id === "play" && expense.subName ? expense.subName : category.name;
    const price = expensePriceText(expense, status, true);
    return `
      <div class="status-modal-expense">
        <div class="status-modal-title"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(price)}</span></div>
        <div class="modal-meta">${escapeHtml(expenseMetaText(trip, expense))}</div>
        <div class="segmented" data-active-index="${status === "unpaid" ? "1" : "0"}">
          <button class="${status === "paid" ? "active" : ""}" data-action="status-modal-option" data-expense="${expense.id}" data-status="paid">已支付</button>
          <button class="${status === "unpaid" ? "active" : ""}" data-action="status-modal-option" data-expense="${expense.id}" data-status="unpaid">未支付</button>
        </div>
      </div>`;
  }).join("");
  return `
    <div class="modal-backdrop" data-action="close-status-modal">
      <div class="modal-card">
        <div class="modal-head">
          <h2>${escapeHtml(item.title || "支付状态")}</h2>
          <button class="icon-btn" data-action="close-status-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        ${blocks}
        <button class="btn primary block" data-action="save-status-modal">完成</button>
      </div>
    </div>`;
}

function renderModeModal() {
  const trip = currentTrip();
  const modal = state.modeModal;
  if (!trip || !modal) {
    return "";
  }
  const blocks = modal.entries.map((entry) => {
    const item = trip.items.find((candidate) => candidate.id === entry.itemId);
    const expense = item?.expenses.find((candidate) => candidate.id === entry.expenseId);
    if (!item || !expense) {
      return "";
    }
    const category = categoryById(item.categoryId);
    const name = category.id === "play" && expense.subName
      ? `${item.title || category.name} ${expense.subName}`
      : item.title || category.name;
    const nextStatus = modal.draft[expense.id] || expense.status || "unpaid";
    const price = expensePriceText(expense, nextStatus, true);
    return `
      <div class="status-modal-expense">
        <div class="status-modal-title"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(price)}</span></div>
        <div class="modal-meta">${escapeHtml(expenseMetaText(trip, expense))}</div>
        <div class="segmented" data-active-index="${nextStatus === "unpaid" ? "1" : "0"}">
          <button class="${nextStatus === "paid" ? "active" : ""}" data-action="mode-modal-status" data-expense="${expense.id}" data-status="paid">已支付</button>
          <button class="${nextStatus === "unpaid" ? "active" : ""}" data-action="mode-modal-status" data-expense="${expense.id}" data-status="unpaid">未支付</button>
        </div>
      </div>`;
  }).join("");
  return `
    <div class="modal-backdrop" data-action="close-mode-modal">
      <div class="modal-card mode-modal">
        <div class="modal-head">
          <h2>切换到记账模式</h2>
          <button class="icon-btn" data-action="close-mode-modal" aria-label="关闭">${icon("x", 20)}</button>
        </div>
        <div class="modal-divider"></div>
        <div class="mode-description modal-mode-description">
          <p><strong>计划模式：</strong>新建费用默认未支付，适合出行前规划。</p>
          <p><strong>记账模式：</strong>新建费用默认已支付，适合旅行中或结束后记账。</p>
          <p>模式可以相互切换，切换只影响之后新建费用的默认状态，不会改变已有费用。</p>
          <p>计划模式和记账模式都可以手动更改每笔费用的支付状态。</p>
        </div>
        ${blocks || `<div class="empty">没有未支付费用</div>`}
        <button class="btn primary block" data-action="confirm-mode-switch">进入记账模式</button>
      </div>
    </div>`;
}

function renderTimePicker() {
  const picker = state.timePicker || { mode: "start", value: "08:00", manual: "" };
  const [hour, minute] = (picker.value || "08:00").split(":").map(Number);
  const hourOptions = Array.from({ length: 24 }, (_, value) => `
    <button class="time-option ${value === hour ? "active" : ""}" data-action="set-time-hour" data-value="${value}">${String(value).padStart(2, "0")}</button>`).join("");
  const minuteOptions = Array.from({ length: 12 }, (_, index) => {
    const value = index * 5;
    return `<button class="time-option ${value === minute ? "active" : ""}" data-action="set-time-minute" data-value="${value}">${String(value).padStart(2, "0")}</button>`;
  }).join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="cancel-time" aria-label="返回">${icon("back", 22)}</button><h1>${picker.mode === "start" ? "开始时间" : "结束时间"}</h1></div>
      <main class="page">
        <div class="time-picker">
          <div class="time-column"><div class="muted">时</div>${hourOptions}</div>
          <div class="time-column"><div class="muted">分</div>${minuteOptions}</div>
        </div>
        <div class="form-block row">
          <input class="input grow" id="time-manual" value="${escapeHtml(picker.manual || "")}" placeholder="手动输入，例如 08:03" />
          <button class="btn ghost" data-action="clear-time">清除</button>
        </div>
        <button class="btn primary block" data-action="confirm-time">完成</button>
      </main>
    </div>`;
  requestAnimationFrame(() => {
    document.querySelector(".time-option.active")?.scrollIntoView({ block: "center" });
  });
}

function renderTransferSheet() {
  const trip = currentTrip();
  const draft = state.transferDraft || {
    fromId: trip.members[0]?.id || "",
    toId: trip.members[1]?.id || trip.members[0]?.id || "",
    amount: "",
    completedAt: Date.now()
  };
  const memberOptions = trip.members.map((member) => `<option value="${member.id}" ${member.id === draft.fromId ? "selected" : ""}>${escapeHtml(memberName(trip, member.id))}</option>`).join("");
  const toOptions = trip.members.map((member) => `<option value="${member.id}" ${member.id === draft.toId ? "selected" : ""}>${escapeHtml(memberName(trip, member.id))}</option>`).join("");
  const localTime = toDatetimeLocal(draft.completedAt || Date.now());

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="cancel-transfer" aria-label="返回">${icon("back", 22)}</button><h1>转账</h1></div>
      <main class="page">
        <div class="form-block"><label class="form-label">付款方</label><select class="select" data-field="transfer-from">${memberOptions}</select></div>
        <div class="form-block"><label class="form-label">收款方</label><select class="select" data-field="transfer-to">${toOptions}</select></div>
        <div class="form-block"><label class="form-label">金额</label><input class="input" id="transfer-amount" inputmode="decimal" value="${draft.amount}" placeholder="0.00" /></div>
        <div class="form-block"><label class="form-label">转账时间</label><input class="input" id="transfer-time" type="datetime-local" value="${localTime}" /></div>
        <button class="btn primary block" data-action="save-transfer">保存转账</button>
      </main>
    </div>`;
}

function toDatetimeLocal(timestamp) {
  const date = new Date(timestamp);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromDatetimeLocal(value) {
  return value ? new Date(value).getTime() : Date.now();
}

function renderMembers() {
  const trip = currentTrip();
  const rows = trip.members
    .map((member, index) => renderMemberRow(member, index, {
      context: "members",
      referenced: isMemberReferenced(trip, member.id),
      deleteAction: "delete-member"
    }))
    .join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>成员</h1></div>
      <main class="page">
        <div class="form-block">${rows}</div>
        <button class="btn primary block" data-action="open-member-modal" data-context="members" data-mode="add">${icon("plus", 17)} 添加成员</button>
      </main>
      ${state.memberModal ? renderMemberModal() : ""}
    </div>`;
  if (state.memberModal) {
    requestAnimationFrame(() => {
      const input = document.getElementById("member-modal-name");
      input?.focus();
      input?.select();
    });
  }
}

function isMemberReferenced(trip, memberId) {
  for (const item of trip.items) {
    for (const expense of item.expenses) {
      if (
        expense.payerId === memberId ||
        (expense.participantIds || []).includes(memberId) ||
        Math.max(0, Number(expenseFixedShares(expense)[memberId]) || 0) > 0
      ) {
        return true;
      }
    }
  }
  return trip.completedTransfers.some((transfer) => transfer.fromId === memberId || transfer.toId === memberId);
}

function buildExpenseInputs(trip) {
  return [];
}

function buildSettlementVectors(trip) {
  const expenseVector = new core.ExpenseInputVector();
  for (const item of trip.items) {
    const categoryIndex = CATEGORIES.findIndex((category) => category.id === item.categoryId);
    for (const expense of item.expenses) {
      expenseVector.push_back(buildCoreExpenseInput(trip, expense, categoryIndex, item.dayIndex));
    }
  }
  const transferVector = new core.CompletedTransferInputVector();
  for (const transfer of trip.completedTransfers) {
    transferVector.push_back({
      fromIndex: trip.members.findIndex((member) => member.id === transfer.fromId),
      toIndex: trip.members.findIndex((member) => member.id === transfer.toId),
      amountCents: transfer.amountCents
    });
  }
  return { expenseVector, transferVector };
}

function analyzeTripForSettlement(trip) {
  const { expenseVector, transferVector } = buildSettlementVectors(trip);
  return core.analyze(expenseVector, transferVector, trip.members.length);
}

function getPairwiseSummary(trip) {
  const { expenseVector, transferVector } = buildSettlementVectors(trip);
  const result = core.analyzePairwise(expenseVector, transferVector, trip.members.length);
  const summaries = [];
  for (let index = 0; index < result.size(); index++) {
    const entry = result.get(index);
    summaries.push({
      memberA: entry.memberA,
      memberB: entry.memberB,
      aRemainingOwesB: Number(entry.aRemainingOwesB),
      bRemainingOwesA: Number(entry.bRemainingOwesA)
    });
  }
  return summaries;
}

function openItemForm(itemId, dayIndex, context = {}) {
  const trip = currentTrip();
  if (!trip) {
    return;
  }
  let draft;
  if (itemId) {
    const source = trip.items.find((item) => item.id === itemId);
    draft = source ? JSON.parse(JSON.stringify(source)) : newItem(trip, dayIndex);
  } else {
    draft = newItem(trip, dayIndex);
    const dayItems = orderItemsForDay(trip, dayIndex);
    let insertionIndex = dayItems.length;
    if (context.beforeId) {
      const beforeIndex = dayItems.findIndex((item) => item.id === context.beforeId);
      if (beforeIndex >= 0) {
        insertionIndex = beforeIndex;
      }
    } else if (context.afterId) {
      const afterIndex = dayItems.findIndex((item) => item.id === context.afterId);
      if (afterIndex >= 0) {
        insertionIndex = afterIndex + 1;
      }
    }
    const lastItem = dayItems[dayItems.length - 1] || null;
    const anchorAfterId = context.afterId ||
      (context.bottom && insertionIndex === dayItems.length ? lastItem?.id || null : null);
    const bounds = findGapBounds(dayItems, insertionIndex);
    draft.anchorAfterId = anchorAfterId;
    draft.anchorBeforeId = context.beforeId || null;
    draft.gapLocked = true;
    draft.gapStartTime = bounds.gapStart;
    draft.gapEndTime = bounds.gapEnd;
  }
  draft.anchorBeforeId = draft.anchorBeforeId || null;
  draft.anchorAfterId = draft.anchorAfterId || null;
  draft.gapLocked = Boolean(draft.gapLocked);
  draft.gapStartTime = draft.gapStartTime || null;
  draft.gapEndTime = draft.gapEndTime || null;
  if (trip.members.length === 1) {
    const soleMemberId = trip.members[0].id;
    draft.expenses.forEach((expense) => {
      const totalCents = expenseTotal(expense);
      expense.splitMode = "equal";
      expense.amountMode = "total";
      expense.amountCents = totalCents;
      expense.fixedShares = {};
      expense.participantIds = [soleMemberId];
      if (!expense.payerId) {
        expense.payerId = soleMemberId;
      }
    });
  }
  state.itemInsertContext = context;
  state.draft = draft;
  state.expandedExpenseId = null;
  state.splitModeInfoOpen = false;
  state.memberDropdown = null;
  state.dropdownScrollTop = 0;
  state.amountFlashExpenseId = null;
  state.detailDeleteConfirm = null;
  state.view = "item";
  render();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
}

function showExpenseValidationError(trip, expense, index, message) {
  if (trip.members.length > 1) {
    state.expandedExpenseId = expense.id;
    state.memberDropdown = null;
    renderItemForm(true);
    requestAnimationFrame(() => {
      document.querySelector(`[data-expense-editor="${index}"]`)?.scrollIntoView({
        block: "center",
        behavior: "smooth"
      });
    });
  }
  toast(message);
}

function saveDraftItem() {
  const trip = currentTrip();
  const draft = state.draft;
  if (!trip || !draft) {
    return;
  }
  draft.title = document.getElementById("item-title")?.value.trim() || draft.title;
  draft.dayIndex = Number(document.getElementById("item-day")?.value ?? draft.dayIndex);
  draft.note = document.getElementById("item-note")?.value || "";
  for (let index = 0; index < draft.expenses.length; index++) {
    const expense = draft.expenses[index];
    const amountInput = document.querySelector(`[data-field="amount"][data-expense="${index}"]`);
    const subNameInput = document.querySelector(`[data-field="subName"][data-expense="${index}"]`);
    const payerSelect = document.querySelector(`[data-field="payerId"][data-expense="${index}"]`);
    if (amountInput) {
      expense.amountCents = parseYuan(amountInput.value);
    }
    if (subNameInput) {
      expense.subName = subNameInput.value;
    }
    if (payerSelect) {
      expense.payerId = payerSelect.value || null;
    }
    expense.fixedShares = expenseFixedShares(expense);
    document.querySelectorAll(`[data-field="fixed-share"][data-expense="${index}"]`).forEach((input) => {
      expense.fixedShares[input.dataset.member] = parseYuan(input.value);
    });
    expense.ratios = expenseRatios(expense);
    document.querySelectorAll(`[data-field="custom-ratio"][data-expense="${index}"]`).forEach((input) => {
      const ratio = Number(input.value) || 0;
      expense.ratios[input.dataset.member] = Math.max(0, ratio);
    });
    for (const detail of expense.details || []) {
      const detailInput = document.querySelector(`[data-field="detail-text"][data-expense="${index}"][data-detail="${detail.id}"]`);
      if (detailInput) {
        detail.text = detailInput.value;
      }
    }
  }
  if (!draft.title.trim()) {
    toast("请填写行程名称");
    return;
  }
  if (draft.startTime && draft.endTime && draft.startTime > draft.endTime) {
    toast("结束时间不能早于开始时间");
    return;
  }
  if (trip.members.length === 1) {
    draft.expenses.forEach((expense) => {
      if (!expense.payerId) {
        expense.payerId = trip.members[0].id;
      }
    });
  }
  for (let expenseIndex = 0; expenseIndex < draft.expenses.length; expenseIndex++) {
    const expense = draft.expenses[expenseIndex];
    const splitMode = expenseSplitMode(expense);
    const customInputMode = expenseCustomInputMode(expense);
    const fixedTotal = expenseSelectedFixedTotalCents(trip, expense);
    const totalCents = expenseTotal(expense);
    if (splitMode === "custom" && customInputMode === "amount") {
      const total = Math.max(0, Number(expense.amountCents) || 0);
      if (fixedTotal > total) {
        showExpenseValidationError(trip, expense, expenseIndex, "个人金额合计不能超过总金额");
        return;
      }
      if (total > fixedTotal && (expense.participantIds || []).length === 0) {
        showExpenseValidationError(trip, expense, expenseIndex, "请选择参与成员");
        return;
      }
    }
    if (splitMode === "custom" && customInputMode === "ratio") {
      const total = Math.max(0, Number(expense.amountCents) || 0);
      if (total > 0 && (expense.participantIds || []).length === 0) {
        showExpenseValidationError(trip, expense, expenseIndex, "请选择参与成员");
        return;
      }
      const ratios = expenseRatios(expense);
      const invalidRatio = (expense.participantIds || []).some((memberId) => {
        const weight = Number(ratios[memberId]);
        return !Number.isInteger(weight) || weight <= 0;
      });
      if (invalidRatio) {
        showExpenseValidationError(trip, expense, expenseIndex, "比例必须为正整数");
        return;
      }
    }
    const hasAssignedShare = (expense.participantIds || []).length > 0;
    if ((Number(expense.amountCents) > 0 || totalCents > 0) && !expense.status) {
      showExpenseValidationError(trip, expense, expenseIndex, "请选择支付状态");
      return;
    }
    if (expense.status === "paid" && totalCents > 0 && !expense.payerId) {
      showExpenseValidationError(trip, expense, expenseIndex, "请选择付款人");
      return;
    }
    if (expense.status === "paid" && totalCents > 0 && !hasAssignedShare) {
      showExpenseValidationError(trip, expense, expenseIndex, "已支付的项目需要至少一位参与成员");
      return;
    }
  }
  const category = categoryById(draft.categoryId);
  if (category.id !== "play" && draft.expenses.length > 1) {
    draft.expenses = draft.expenses.slice(0, 1);
  }
  if (category.id === "play" && draft.expenses.length === 1 && draft.expenses[0].subNameRowHidden) {
    draft.expenses[0].subName = "";
  }
  for (const expense of draft.expenses) {
    const splitMode = expenseSplitMode(expense);
    expense.splitMode = splitMode;
    expense.customInputMode = expenseCustomInputMode(expense);
    const selected = new Set(expense.participantIds || []);
    expense.participantIds = trip.members
      .filter((member) => selected.has(member.id))
      .map((member) => member.id);
    const normalizedShares = {};
    const normalizedRatios = {};
    for (const member of trip.members) {
      if (!selected.has(member.id)) {
        continue;
      }
      const cents = Math.max(0, Math.round(Number(expenseFixedShares(expense)[member.id]) || 0));
      if (cents > 0) {
        normalizedShares[member.id] = cents;
      }
      const ratio = Math.max(0, Math.floor(Number(expenseRatios(expense)[member.id]) || 0));
      if (ratio > 0) {
        normalizedRatios[member.id] = ratio;
      }
    }
    expense.fixedShares = normalizedShares;
    expense.ratios = normalizedRatios;
    if (splitMode === "equal" && expense.amountMode !== "perPerson") {
      expense.amountMode = "total";
    } else if (splitMode !== "equal") {
      expense.amountMode = "total";
    }
    if (!expense.subName) {
      expense.subName = category.id === "play" ? "" : category.name;
    }
    expense.details = expense.details || [];
  }
  draft.noteImageIds = draft.noteImageIds || [];

  const index = trip.items.findIndex((item) => item.id === draft.id);
  const previousItem = index >= 0 ? trip.items[index] : null;
  if (index >= 0) {
    const existing = previousItem;
    const dayChanged = existing.dayIndex !== draft.dayIndex;
    const hadTime = itemHasTime(existing);
    const hasTime = itemHasTime(draft);
    if (dayChanged) {
      clearGapPlacement(draft);
    } else if (!hasTime) {
      if (hadTime) {
        const oldOrder = orderItemsForDay(trip, existing.dayIndex);
        const oldIndex = oldOrder.findIndex((item) => item.id === existing.id);
        draft.anchorAfterId = oldIndex > 0 ? oldOrder[oldIndex - 1].id : null;
        draft.anchorBeforeId = oldIndex >= 0 && oldIndex < oldOrder.length - 1
          ? oldOrder[oldIndex + 1].id
          : null;
        draft.gapLocked = false;
        draft.gapStartTime = null;
        draft.gapEndTime = null;
      }
    } else if (draft.gapLocked) {
      if (!isItemTimeWithinGap(draft)) {
        clearGapPlacement(draft);
      }
    } else {
      draft.anchorAfterId = null;
      draft.anchorBeforeId = null;
    }
    trip.items[index] = draft;
  } else {
    if (itemHasTime(draft) && draft.gapLocked && !isItemTimeWithinGap(draft)) {
      clearGapPlacement(draft);
    }
    trip.items.push(draft);
  }
  if (!saveState()) {
    if (index >= 0) {
      trip.items[index] = previousItem;
    } else {
      const insertedIndex = trip.items.findIndex((item) => item.id === draft.id);
      if (insertedIndex >= 0) {
        trip.items.splice(insertedIndex, 1);
      }
    }
    renderItemForm(true);
    return;
  }
  clearDraftSnapshot();
  if (previousItem) {
    deleteImagesRemovedFromItem(previousItem, draft);
  }
  state.draft = null;
  state.expandedExpenseId = null;
  state.splitModeInfoOpen = false;
  state.memberDropdown = null;
  state.dropdownScrollTop = 0;
  state.amountFlashExpenseId = null;
  state.detailDeleteConfirm = null;
  state.view = "trip";
  render();
}

function setCategory(categoryId) {
  const category = categoryById(categoryId);
  const trip = currentTrip();
  const draft = state.draft;
  const wasPlay = categoryById(draft.categoryId).id === "play";
  draft.categoryId = categoryId;
  draft.title = "";
  draft.expenses = [newExpense(trip, category)];
  state.expandedExpenseId = null;
  state.splitModeInfoOpen = false;
  state.memberDropdown = null;
  state.dropdownScrollTop = 0;
  state.amountFlashExpenseId = null;
  render();
}

function addExpense() {
  const trip = currentTrip();
  const category = categoryById(state.draft.categoryId);
  state.draft.expenses.push(newExpense(trip, category));
  state.expandedExpenseId = null;
  state.memberDropdown = null;
  render();
}

function setExpenseSplitMode(trip, index, mode) {
  const expense = state.draft?.expenses[index];
  if (!trip || !expense || !["equal", "custom"].includes(mode)) {
    return;
  }
  const previous = expenseSplitMode(expense);
  if (previous === mode) {
    return;
  }
  if (mode === "custom") {
    if (expense.amountMode === "perPerson") {
      expense.amountCents = 0;
      state.amountFlashExpenseId = expense.id;
    }
    expense.amountMode = "total";
    expense.splitMode = "custom";
    if (expenseCustomInputMode(expense) === "ratio") {
      expense.ratios = expenseRatios(expense);
      for (const member of trip.members) {
        if ((expense.participantIds || []).includes(member.id) &&
            Math.max(0, Math.round(Number(expense.ratios[member.id]) || 0)) <= 0) {
          expense.ratios[member.id] = 1;
        }
      }
    }
  } else {
    expense.amountMode = "total";
    if ((expense.participantIds || []).length === 0) {
      expense.participantIds = trip.members.map((member) => member.id);
    }
    expense.splitMode = "equal";
  }
  renderItemForm(true);
}

function setExpenseCustomInputMode(trip, index, mode) {
  const expense = state.draft?.expenses[index];
  if (!trip || !expense || !["amount", "ratio"].includes(mode) ||
      expenseSplitMode(expense) !== "custom") {
    return;
  }
  if (mode === "ratio") {
    expense.ratios = expenseRatios(expense);
    for (const member of trip.members) {
      if ((expense.participantIds || []).includes(member.id) &&
          Math.max(0, Math.round(Number(expense.ratios[member.id]) || 0)) <= 0) {
        expense.ratios[member.id] = 1;
      }
    }
  }
  expense.customInputMode = mode;
  renderItemForm(true);
}

function hideSubNameRow(index) {
  const draft = state.draft;
  if (!draft || index !== 0 || draft.expenses.length !== 1) {
    return;
  }
  if (categoryById(draft.categoryId).id !== "play") {
    return;
  }
  const expense = draft.expenses[0];
  expense.subName = "";
  expense.subNameRowHidden = true;
  renderItemForm(true);
}

function expenseHasUserContent(expense) {
  if (!expense) {
    return false;
  }
  if (expense.subName?.trim() || Math.max(0, Number(expense.amountCents) || 0) > 0) {
    return true;
  }
  if ((expense.details || []).some((detail) =>
    detail.text?.trim() || (detail.imageIds || []).length > 0)) {
    return true;
  }
  return Object.values(expense.fixedShares || {}).some((value) => Number(value) > 0) ||
    Object.values(expense.ratios || {}).some((value) => Number(value) > 0);
}

function removeExpense(index) {
  if (state.draft.expenses.length <= 1) {
    toast("至少保留一个费用项目");
    return;
  }
  state.draft.expenses.splice(index, 1);
  state.expandedExpenseId = null;
  state.memberDropdown = null;
  render();
}

function scheduleTimePicker(mode) {
  clearTimeout(state.timePickerTimer);
  state.timePickerTimer = window.setTimeout(() => openTimePicker(mode, false), 220);
}

function openTimePicker(mode, showManual = false) {
  const draft = state.draft;
  const initial = defaultPickerTime(mode);
  const confirmed = mode === "start" ? draft.startTime : draft.endTime;
  state.timePicker = {
    mode,
    value: initial,
    manual: showManual ? (confirmed || "") : "",
    showManual,
    inline: true
  };
  state.view = "item";
  renderItemForm(true);
}

function updateTimePickerActive() {
  const picker = state.timePicker;
  if (!picker || !picker.value) {
    return;
  }
  const [hour, minute] = picker.value.split(":").map(Number);
  document.querySelectorAll(".time-option").forEach((button) => {
    const value = Number(button.dataset.value);
    const isHour = button.dataset.action === "set-time-hour";
    button.classList.toggle("active", isHour ? value === hour : value === minute);
  });
}

function confirmTimePicker() {
  const picker = state.timePicker;
  const value = (picker.showManual
    ? (document.getElementById("time-manual")?.value || "")
    : (picker.value || "")).trim();
  if (picker.mode === "start") {
    state.draft.startTime = value;
  } else {
    state.draft.endTime = value;
  }
  state.timePicker = null;
  state.view = "item";
  renderItemForm(true);
}

function saveTransferModal() {
  const trip = currentTrip();
  const modal = state.transferModal;
  if (!trip || !modal) {
    return;
  }
  if (!modal.fromId || !modal.toId) {
    toast("请选择付款成员和收款成员");
    return;
  }
  if (modal.fromId === modal.toId) {
    toast("付款成员和收款成员不能相同");
    return;
  }
  if (!modal.amountMode) {
    toast("请选择转账金额方式");
    return;
  }
  const pairAmount = pairRemainingFor(trip, modal.pairwise, modal.fromId, modal.toId);
  const amountCents = modal.amountMode === "all"
    ? pairAmount
    : parseYuan(document.getElementById("transfer-amount")?.value || "");
  if (amountCents <= 0) {
    toast(modal.amountMode === "all" ? "当前两人没有可转金额" : "请输入转账金额");
    return;
  }
  const transferTime = document.getElementById("transfer-time")?.value || "";
  trip.completedTransfers.push({
    id: uid(),
    fromId: modal.fromId,
    toId: modal.toId,
    amountCents,
    completedAt: transferTime ? fromDatetimeLocal(transferTime) : null
  });
  if (!saveState()) {
    trip.completedTransfers.pop();
    return;
  }
  state.transferModal = null;
  state.memberDropdown = null;
  renderSettlement();
}

function saveTransfer() {
  const trip = currentTrip();
  const draft = state.transferDraft;
  if (!trip || !draft) {
    return;
  }
  const fromId = draft.fromId;
  const toId = draft.toId;
  const amountCents = parseYuan(draft.amount);
  if (!fromId || !toId) {
    toast("请选择付款方和收款方");
    return;
  }
  if (fromId === toId) {
    toast("付款方和收款方不能相同");
    return;
  }
  if (amountCents <= 0) {
    toast("请输入转账金额");
    return;
  }

  if (draft.editIndex !== undefined) {
    const previousTransfer = trip.completedTransfers[draft.editIndex];
    trip.completedTransfers[draft.editIndex] = {
      id: previousTransfer.id,
      fromId,
      toId,
      amountCents,
      completedAt: draft.completedAt || Date.now()
    };
    if (!saveState()) {
      trip.completedTransfers[draft.editIndex] = previousTransfer;
      return;
    }
  } else {
    trip.completedTransfers.push({
      id: uid(),
      fromId,
      toId,
      amountCents,
      completedAt: draft.completedAt || Date.now()
    });
    if (!saveState()) {
      trip.completedTransfers.pop();
      return;
    }
  }
  state.transferDraft = null;
  state.view = "settlement";
  render();
}

function undoTransfer(index) {
  const trip = currentTrip();
  const removed = trip.completedTransfers.splice(index, 1)[0];
  if (!saveState()) {
    if (removed) {
      trip.completedTransfers.splice(index, 0, removed);
    }
  }
  renderSettlement();
}

$app.addEventListener("click", (event) => {
  if (state.dragMoved) {
    state.dragMoved = false;
    return;
  }
  if (shortcutSuppressClickUntil &&
      Date.now() < shortcutSuppressClickUntil &&
      event.target.closest("[data-shortcut-item]")) {
    shortcutSuppressClickUntil = 0;
    return;
  }
  const scrolledSummary = event.target.closest(".expense-summary-scroll");
  if (scrolledSummary &&
      Number(scrolledSummary.dataset.ignoreClickUntil || 0) > Date.now()) {
    return;
  }
  const clickedImage = event.target.closest("img[data-image-id]");
  if (clickedImage) {
    event.preventDefault();
    state.imageViewerId = clickedImage.dataset.imageId;
    renderGlobalOverlays();
    return;
  }
  const target = event.target.closest("[data-action]");
  if (!target) {
    return;
  }
  const action = target.dataset.action;
  const segmentedControl = target.closest(".segmented");
  if (segmentedControl &&
      target.tagName === "BUTTON" &&
      !target.dataset.segmentedReplay &&
      !target.classList.contains("active") &&
      segmentedControl.dataset.animating !== "true") {
    const buttons = [...segmentedControl.children].filter((child) => child.tagName === "BUTTON");
    const nextIndex = buttons.indexOf(target);
    if (buttons.length === 2 && nextIndex >= 0) {
      segmentedControl.dataset.activeIndex = String(nextIndex);
      segmentedControl.dataset.animating = "true";
      buttons.forEach((button, index) => {
        button.classList.toggle("active", index === nextIndex);
      });
      target.dataset.segmentedReplay = "true";
      window.setTimeout(() => {
        if (target.isConnected) {
          target.click();
        }
      }, 200);
      return;
    }
  }
  if (target.dataset.segmentedReplay) {
    delete target.dataset.segmentedReplay;
  }
  const trip = currentTrip();

  if (action === "open-shortcut-editor") {
    if (trip) {
      openShortcutEditor(
        target.dataset.kind,
        target.dataset.category,
        trip.id,
        target.dataset.expense
      );
    }
  } else if (action === "cancel-shortcut-editor") {
    closeShortcutEditor(false);
  } else if (action === "save-shortcut-editor") {
    closeShortcutEditor(true);
  } else if (action === "set-shortcut-scope") {
    switchShortcutEditorScope(target.dataset.scope);
  } else if (action === "delete-shortcut-item") {
    deleteShortcutEditorItem(Number(target.dataset.index));
  } else if (action === "add-shortcut-item") {
    addShortcutEditorItem();
  } else if (action === "open-data-transfer") {
    closeExportModal();
    state.exportTripId = null;
    state.exportInfoOpen = false;
    state.importPreview = null;
    state.view = "dataTransfer";
    render();
  } else if (action === "open-export-info") {
    state.exportInfoOpen = true;
    renderDataTransfer();
  } else if (action === "close-export-info") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.exportInfoOpen = false;
    renderDataTransfer();
  } else if (action === "select-export-trip") {
    state.exportTripId = target.dataset.tripId || null;
    state.importPreview = null;
    renderDataTransfer();
  } else if (action === "open-export-backup") {
    if (!selectedExportTrip()) {
      return;
    }
    state.importPreview = null;
    openBackupExport();
  } else if (action === "open-export-image") {
    if (!selectedExportTrip()) {
      return;
    }
    state.importPreview = null;
    openImageExport();
  } else if (action === "open-export-text") {
    if (!selectedExportTrip()) {
      return;
    }
    state.importPreview = null;
    openTextExport();
  } else if (action === "close-export-modal") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    closeExportModal();
    renderDataTransfer();
  } else if (action === "confirm-export-backup") {
    exportSelectedBackup();
  } else if (action === "retry-export-backup") {
    const modal = state.exportModal;
    if (modal?.type === "backup") {
      modal.generationId = uid();
      prepareBackupExport(modal.generationId, state.exportIncludeImages);
    }
  } else if (action === "retry-export-image") {
    const modal = state.exportModal;
    if (modal?.type === "image") {
      revokeExportImageUrls(modal);
      modal.generationId = uid();
      modal.loading = true;
      modal.error = false;
      modal.pages = [];
      modal.pageIndex = 0;
      renderDataTransfer();
      generateExportImages(modal.generationId);
    }
  } else if (action === "prev-export-image") {
    if (state.exportModal?.type === "image") {
      state.exportModal.pageIndex = Math.max(0, (state.exportModal.pageIndex || 0) - 1);
      renderDataTransfer();
    }
  } else if (action === "next-export-image") {
    if (state.exportModal?.type === "image") {
      const lastIndex = Math.max(0, (state.exportModal.pages?.length || 1) - 1);
      state.exportModal.pageIndex = Math.min(lastIndex, (state.exportModal.pageIndex || 0) + 1);
      renderDataTransfer();
    }
  } else if (action === "save-export-image") {
    saveExportImagePage();
  } else if (action === "copy-export-image") {
    copyExportImagePage();
  } else if (action === "share-export-image") {
    shareExportImages();
  } else if (action === "copy-export-text") {
    copyExportText();
  } else if (action === "share-export-text") {
    shareExportText();
  } else if (action === "choose-import-file") {
    document.getElementById("backup-file-input")?.click();
  } else if (action === "close-import-modal") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.importPreview = null;
    renderDataTransfer();
  } else if (action === "confirm-import") {
    applyImportBackup(target.dataset.mode);
  } else if (action === "new-trip") {
    openTripForm();
  } else if (action === "set-trip-form-mode") {
    syncTripFormFromDom();
    if (state.tripForm && !state.tripForm.editingTripId) {
      state.tripForm.mode = target.dataset.mode === "record" ? "record" : "plan";
      renderTripForm();
    }
  } else if (action === "open-mode-info") {
    if (state.tripForm) {
      syncTripFormFromDom();
      state.memberModal = null;
      state.modeInfoOpen = true;
      renderTripForm();
    }
  } else if (action === "close-mode-info") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.modeInfoOpen = false;
    renderTripForm();
  } else if (action === "open-member-modal") {
    openMemberModal(target.dataset.context, target.dataset.mode, target.dataset.member || null);
  } else if (action === "close-member-modal") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    closeMemberModal();
  } else if (action === "save-member-modal") {
    saveMemberModal();
  } else if (action === "remove-trip-member") {
    removeTripFormMember(target.dataset.member);
  } else if (action === "save-trip-form") {
    saveTripForm();
  } else if (action === "cancel-trip-form") {
    clearDraftSnapshot();
    state.tripForm = null;
    state.modeInfoOpen = false;
    state.memberModal = null;
    state.view = state.activeTripId ? "trip" : "list";
    render();
  } else if (action === "edit-trip") {
    if (trip) {
      openTripForm(trip.id);
    }
  } else if (action === "back-list") {
    closeExportModal();
    state.exportTripId = null;
    state.exportInfoOpen = false;
    state.importPreview = null;
    state.view = "list";
    render();
  } else if (action === "create-trip") {
    createTrip();
  } else if (action === "open-trip") {
    state.activeTripId = target.dataset.tripId;
    state.activeDay = 0;
    state.dayTabsScrollLeft = 0;
    state.centerActiveDay = false;
    state.view = "trip";
    render();
  } else if (action === "delete-trip") {
    const tripId = target.dataset.tripId;
    const tripIndex = state.trips.findIndex((entry) => entry.id === tripId);
    if (tripIndex >= 0) {
      openConfirmDialog({
        title: "删除旅行",
        message: "确定删除这个旅行及其全部账单吗？关联图片也会一并删除。",
        confirmLabel: "删除",
        onConfirm: () => {
          const removedTrip = state.trips[tripIndex];
          const previousActiveTripId = state.activeTripId;
          const imageIds = collectImageIdsFromTrip(removedTrip);
          state.trips.splice(tripIndex, 1);
          if (state.activeTripId === tripId) {
            state.activeTripId = state.trips[0]?.id || null;
          }
          if (!saveState()) {
            state.trips.splice(tripIndex, 0, removedTrip);
            state.activeTripId = previousActiveTripId;
            render();
            return;
          }
          deleteImagesByIds(imageIds);
          deleteTripShortcutPreferences(tripId);
          if (state.pendingDraft?.tripId === tripId) {
            clearDraftSnapshot();
            state.pendingDraft = null;
          }
          render();
        }
      });
    }
  } else if (action === "set-day") {
    const tabsElement = document.querySelector(".day-tabs");
    state.dayTabsScrollLeft = tabsElement?.scrollLeft || 0;
    state.activeDay = Number(target.dataset.day);
    state.centerActiveDay = true;
    render();
  } else if (action === "open-members") {
    state.memberModal = null;
    state.modeInfoOpen = false;
    state.view = "members";
    render();
  } else if (action === "open-settlement") {
    state.view = "settlement";
    render();
  } else if (action === "change-mode") {
    if (trip?.mode === "record") {
      const previousMode = trip.mode;
      trip.mode = "plan";
      if (!saveState()) {
        trip.mode = previousMode;
        return;
      }
      state.modeModal = null;
      render();
      toast("已切换到计划模式");
    } else if (trip) {
      const entries = [];
      const draft = {};
      for (const item of trip.items) {
        for (const expense of item.expenses) {
          if (expense.status !== "paid") {
            entries.push({ itemId: item.id, expenseId: expense.id });
            draft[expense.id] = expense.status || "unpaid";
          }
        }
      }
      state.modeModal = { entries, draft };
      render();
    }
  } else if (action === "mode-modal-status") {
    if (state.modeModal) {
      state.modeModal.draft[target.dataset.expense] = target.dataset.status;
      render();
    }
  } else if (action === "confirm-mode-switch") {
    if (state.modeModal && trip) {
      const previousMode = trip.mode;
      const previousStatuses = new Map();
      state.modeModal.entries.forEach((entry) => {
        const item = trip.items.find((candidate) => candidate.id === entry.itemId);
        const expense = item?.expenses.find((candidate) => candidate.id === entry.expenseId);
        if (expense) {
          previousStatuses.set(expense.id, expense.status);
          expense.status = state.modeModal.draft[expense.id] || expense.status;
        }
      });
      trip.mode = "record";
      if (!saveState()) {
        trip.mode = previousMode;
        for (const entry of state.modeModal.entries) {
          const item = trip.items.find((candidate) => candidate.id === entry.itemId);
          const expense = item?.expenses.find((candidate) => candidate.id === entry.expenseId);
          if (expense && previousStatuses.has(expense.id)) {
            expense.status = previousStatuses.get(expense.id);
          }
        }
        return;
      }
    }
    state.modeModal = null;
    render();
  } else if (action === "close-mode-modal") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.modeModal = null;
    render();
  } else if (action === "back-trip") {
    state.view = "trip";
    render();
  } else if (action === "add-item" || action === "insert-item") {
    openItemForm(null, Number(target.dataset.day), {
      afterId: target.dataset.after || null,
      beforeId: target.dataset.before || null,
      bottom: target.dataset.bottom === "true"
    });
  } else if (action === "edit-item") {
    openItemForm(target.dataset.itemId, state.activeDay);
  } else if (action === "toggle-item-detail") {
    state.expandedItemId = state.expandedItemId === target.dataset.itemId ? null : target.dataset.itemId;
    renderTrip(true);
  } else if (action === "open-status") {
    const item = trip?.items.find((entry) => entry.id === target.dataset.itemId);
    if (item) {
      state.statusModal = {
        itemId: item.id,
        draft: Object.fromEntries(item.expenses.map((expense) => [expense.id, expense.status]))
      };
      state.view = "trip";
      render();
    }
  } else if (action === "status-modal-option") {
    if (state.statusModal) {
      state.statusModal.draft[target.dataset.expense] = target.dataset.status;
      render();
    }
  } else if (action === "save-status-modal") {
    const item = trip?.items.find((entry) => entry.id === state.statusModal?.itemId);
    if (item && state.statusModal) {
      const previousStatuses = item.expenses.map((expense) => expense.status);
      item.expenses.forEach((expense) => {
        const nextStatus = state.statusModal.draft[expense.id];
        if (nextStatus) {
          expense.status = nextStatus;
        }
      });
      if (!saveState()) {
        item.expenses.forEach((expense, index) => {
          expense.status = previousStatuses[index];
        });
        return;
      }
    }
    state.statusModal = null;
    state.view = "trip";
    render();
  } else if (action === "close-status-modal") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.statusModal = null;
    render();
  } else if (action === "toggle-status-sheet") {
    const item = trip?.items.find((entry) => entry.id === state.statusItemId);
    if (item) {
      const expense = item.expenses[Number(target.dataset.expense)];
      const previousStatus = expense.status;
      expense.status = target.dataset.status;
      if (!saveState()) {
        expense.status = previousStatus;
      }
      renderStatusSheet();
    }
  } else if (action === "cancel-item") {
    const sourceItem = trip?.items.find((item) => item.id === state.draft?.id) || null;
    discardUnsavedDraftImages(state.draft, sourceItem);
    clearDraftSnapshot();
    state.draft = null;
    state.expandedExpenseId = null;
    state.splitModeInfoOpen = false;
    state.memberDropdown = null;
    state.dropdownScrollTop = 0;
    state.amountFlashExpenseId = null;
    state.detailDeleteConfirm = null;
    state.view = "trip";
    render();
  } else if (action === "save-item") {
    saveDraftItem();
  } else if (action === "delete-item") {
    const itemId = state.draft?.id;
    if (trip && itemId) {
      openConfirmDialog({
        title: "删除行程",
        message: "确定删除行程吗？",
        confirmLabel: "删除",
        onConfirm: () => {
          const removedIndex = trip.items.findIndex((item) => item.id === itemId);
          if (removedIndex < 0) {
            return;
          }
          const removedItem = trip.items[removedIndex];
          const imageIds = new Set([
            ...collectImageIdsFromItem(removedItem),
            ...collectImageIdsFromItem(state.draft)
          ]);
          trip.items.splice(removedIndex, 1);
          if (!saveState()) {
            trip.items.splice(removedIndex, 0, removedItem);
            return;
          }
          clearDraftSnapshot();
          deleteImagesByIds([...imageIds]);
          state.draft = null;
          state.expandedExpenseId = null;
          state.splitModeInfoOpen = false;
          state.memberDropdown = null;
          state.dropdownScrollTop = 0;
          state.amountFlashExpenseId = null;
          state.detailDeleteConfirm = null;
          state.view = "trip";
          render();
        }
      });
    }
  } else if (action === "set-category") {
    setCategory(target.dataset.category);
  } else if (action === "set-title") {
    state.draft.title = target.dataset.value;
    const input = document.getElementById("item-title");
    if (input) {
      input.value = target.dataset.value;
    }
    const row = document.getElementById("preset-row");
    if (row) {
      row.style.display = "none";
    }
    scheduleDraftSnapshot();
  } else if (action === "add-expense") {
    addExpense();
  } else if (action === "hide-subname-row") {
    hideSubNameRow(Number(target.dataset.expense));
  } else if (action === "remove-expense") {
    const expenseIndex = Number(target.dataset.expense);
    const expense = state.draft?.expenses[expenseIndex];
    if (expense && expenseHasUserContent(expense)) {
      openConfirmDialog({
        title: "删除费用项目",
        message: "确定删除这个费用项目吗？其中的金额、分摊和明细也会一并删除。",
        confirmLabel: "删除",
        onConfirm: () => removeExpense(expenseIndex)
      });
    } else {
      removeExpense(expenseIndex);
    }
  } else if (action === "toggle-expense-settings") {
    const expenseId = target.dataset.expenseId;
    state.expandedExpenseId = state.expandedExpenseId === expenseId ? null : expenseId;
    state.memberDropdown = null;
    renderItemForm(true);
  } else if (action === "toggle-participant-dropdown") {
    const expenseId = target.dataset.expenseId;
    const same = state.memberDropdown?.expenseId === expenseId &&
      state.memberDropdown?.type === "participant";
    state.memberDropdown = same ? null : { expenseId, type: "participant", alignSelected: false };
    state.dropdownScrollTop = 0;
    renderItemForm(true);
  } else if (action === "toggle-payer-dropdown") {
    const expenseId = target.dataset.expenseId;
    const same = state.memberDropdown?.expenseId === expenseId &&
      state.memberDropdown?.type === "payer";
    state.memberDropdown = same ? null : { expenseId, type: "payer", alignSelected: true };
    state.dropdownScrollTop = 0;
    renderItemForm(true);
  } else if (action === "select-payer") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.payerId = target.dataset.member || null;
    state.memberDropdown = null;
    state.dropdownScrollTop = 0;
    renderItemForm(true);
  } else if (action === "toggle-all-participants") {
    const currentTripValue = currentTrip();
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    const allSelected = currentTripValue.members.length > 0 &&
      currentTripValue.members.every((member) => (expense.participantIds || []).includes(member.id));
    if (allSelected) {
      expense.participantIds = [];
      if (expenseSplitMode(expense) === "custom") {
        expense.fixedShares = {};
        expense.ratios = {};
      }
    } else {
      expense.participantIds = currentTripValue.members.map((member) => member.id);
      if (expenseSplitMode(expense) === "custom" && expenseCustomInputMode(expense) === "ratio") {
        expense.ratios = expenseRatios(expense);
        for (const member of currentTripValue.members) {
          if (Math.max(0, Math.round(Number(expense.ratios[member.id]) || 0)) <= 0) {
            expense.ratios[member.id] = 1;
          }
        }
      }
    }
    renderItemFormWithDropdownScroll(captureMemberDropdownScroll(target));
  } else if (action === "open-split-mode-info") {
    state.memberDropdown = null;
    state.splitModeInfoOpen = true;
    renderItemForm(true);
  } else if (action === "close-split-mode-info") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.splitModeInfoOpen = false;
    renderItemForm(true);
  } else if (action === "set-split-mode") {
    setExpenseSplitMode(trip, Number(target.dataset.expense), target.dataset.mode);
  } else if (action === "set-custom-input-mode") {
    setExpenseCustomInputMode(trip, Number(target.dataset.expense), target.dataset.mode);
  } else if (action === "set-mode") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.amountMode = target.dataset.mode;
    renderItemForm(true);
  } else if (action === "set-status") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.status = target.dataset.status;
    renderItemForm(true);
  } else if (action === "set-payer") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    if (expense.status !== "paid" && expense.payerId === target.dataset.member) {
      expense.payerId = null;
    } else {
      expense.payerId = target.dataset.member;
    }
    renderItemForm(true);
  } else if (action === "set-subname") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.subName = target.dataset.value;
    const input = state.draft.expenses.length ? document.querySelector(`[data-field="subName"][data-expense="${target.dataset.expense}"]`) : null;
    if (input) {
      input.value = target.dataset.value;
    }
    scheduleDraftSnapshot();
  } else if (action === "toggle-participant") {
    const currentTripValue = currentTrip();
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    const memberId = target.dataset.member;
    const selected = new Set(expense.participantIds || []);
    if (selected.has(memberId)) {
      selected.delete(memberId);
      if (expenseSplitMode(expense) === "custom") {
        if (expenseCustomInputMode(expense) === "ratio") {
          expense.ratios = expenseRatios(expense);
          delete expense.ratios[memberId];
        } else {
          expense.fixedShares = expenseFixedShares(expense);
          delete expense.fixedShares[memberId];
        }
      }
    } else {
      selected.add(memberId);
      if (expenseSplitMode(expense) === "custom" && expenseCustomInputMode(expense) === "ratio") {
        expense.ratios = expenseRatios(expense);
        expense.ratios[memberId] = 1;
      }
    }
    expense.participantIds = currentTripValue.members
      .filter((member) => selected.has(member.id))
      .map((member) => member.id);
    renderItemFormWithDropdownScroll(captureMemberDropdownScroll(target));
  } else if (action === "open-time-picker") {
    if (state.timePicker?.mode === target.dataset.mode) {
      openTimePicker(target.dataset.mode, true);
    } else {
      openTimePicker(target.dataset.mode, false);
    }
  } else if (action === "set-time-hour") {
    const column = target.closest(".time-column");
    if (state.timePicker && column) {
      const value = Number(target.dataset.value);
      setTimePickerColumnValue(column, value);
      centerTimeOption(column, value, true, Number(target.dataset.copy || "1"), true);
    }
  } else if (action === "set-time-minute") {
    const column = target.closest(".time-column");
    if (state.timePicker && column) {
      const value = Number(target.dataset.value);
      setTimePickerColumnValue(column, value);
      centerTimeOption(column, value, true, Number(target.dataset.copy || "1"), true);
    }
  } else if (action === "clear-time") {
    if (state.timePicker) {
      if (state.timePicker.mode === "start") {
        state.draft.startTime = "";
      } else {
        state.draft.endTime = "";
      }
      state.timePicker = null;
      renderItemForm(true);
    }
  } else if (action === "confirm-time") {
    confirmTimePicker();
  } else if (action === "cancel-time") {
    state.timePicker = null;
    state.view = "item";
    renderItemForm(true);
  } else if (action === "add-detail") {
    const expense = state.draft?.expenses[Number(target.dataset.expense)];
    if (expense && !(expense.details || []).length) {
      expense.details = expense.details || [];
      expense.details.push(newDetail());
      renderItemForm(true);
    }
  } else if (action === "remove-detail") {
    const expenseIndex = Number(target.dataset.expense);
    const expense = state.draft?.expenses[expenseIndex];
    const detail = (expense?.details || []).find((entry) => entry.id === target.dataset.detail);
    if (detail) {
      const hasContent = Boolean(detail.text?.trim()) || (detail.imageIds || []).length > 0;
      if (hasContent) {
        state.detailDeleteConfirm = { expenseIndex, detailId: detail.id };
        renderItemForm(true);
      } else {
        deleteDraftDetail(expenseIndex, detail.id);
      }
    }
  } else if (action === "cancel-detail-delete") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.detailDeleteConfirm = null;
    renderItemForm(true);
  } else if (action === "confirm-detail-delete") {
    if (state.detailDeleteConfirm) {
      deleteDraftDetail(state.detailDeleteConfirm.expenseIndex, state.detailDeleteConfirm.detailId);
    }
  } else if (action === "add-detail-image") {
    document.querySelector(`input[data-file-target="detail"][data-expense="${target.dataset.expense}"][data-detail="${target.dataset.detail}"]`)?.click();
  } else if (action === "remove-detail-image") {
    const expense = state.draft?.expenses[Number(target.dataset.expense)];
    const detail = (expense?.details || []).find((entry) => entry.id === target.dataset.detail);
    if (detail) {
      detail.imageIds = detail.imageIds.filter((imageId) => imageId !== target.dataset.imageId);
      renderItemForm(true);
    }
  } else if (action === "add-note-image") {
    document.getElementById("note-image-input")?.click();
  } else if (action === "remove-note-image") {
    if (state.draft) {
      state.draft.noteImageIds = (state.draft.noteImageIds || []).filter((imageId) => imageId !== target.dataset.imageId);
      renderItemForm(true);
    }
  } else if (action === "new-transfer") {
    state.memberDropdown = null;
    state.transferModal = {
      fromId: null,
      toId: null,
      amountMode: null,
      amount: "",
      completedAt: null,
      pairwise: getPairwiseSummary(trip)
    };
    state.view = "settlement";
    renderSettlement();
  } else if (action === "pair-transfer") {
    state.memberDropdown = null;
    state.transferModal = {
      fromId: target.dataset.from,
      toId: target.dataset.to,
      amountMode: "all",
      amount: "",
      completedAt: null,
      pairwise: getPairwiseSummary(trip)
    };
    state.view = "settlement";
    renderSettlement();
  } else if (action === "toggle-pair-detail") {
    state.expandedSettlementPairKey = state.expandedSettlementPairKey === target.dataset.key
      ? null
      : target.dataset.key;
    renderSettlement();
  } else if (action === "toggle-member-detail") {
    state.expandedSettlementMemberId = state.expandedSettlementMemberId === target.dataset.member
      ? null
      : target.dataset.member;
    renderSettlement();
  } else if (action === "toggle-transfer-member-dropdown") {
    if (!state.transferModal) {
      return;
    }
    const field = target.dataset.field === "to" ? "to" : "from";
    const same = state.memberDropdown?.context === "transfer" &&
      state.memberDropdown?.field === field;
    state.memberDropdown = same ? null : { context: "transfer", field };
    renderSettlement();
  } else if (action === "transfer-select-from") {
    if (state.transferModal) {
      state.transferModal.fromId = target.dataset.member || null;
      state.memberDropdown = null;
      renderSettlement();
    }
  } else if (action === "transfer-select-to") {
    if (state.transferModal) {
      state.transferModal.toId = target.dataset.member || null;
      state.memberDropdown = null;
      renderSettlement();
    }
  } else if (action === "transfer-amount-mode") {
    if (state.transferModal) {
      state.transferModal.amountMode = target.dataset.mode;
      renderSettlement();
    }
  } else if (action === "save-transfer") {
    saveTransferModal();
  } else if (action === "close-transfer-modal") {
    const isBackdrop = target.classList.contains("modal-backdrop");
    if (isBackdrop && event.target !== target) {
      return;
    }
    state.transferModal = null;
    state.memberDropdown = null;
    renderSettlement();
  } else if (action === "cancel-transfer") {
    state.transferDraft = null;
    state.view = "settlement";
    render();
  } else if (action === "undo-transfer") {
    undoTransfer(Number(target.dataset.index));
  } else if (action === "set-self") {
    const previousMemberId = trip.currentMemberId;
    trip.currentMemberId = target.dataset.member;
    if (!saveState()) {
      trip.currentMemberId = previousMemberId;
    }
    render();
  } else if (action === "delete-member") {
    deleteMember(target.dataset.member);
  }
});

$app.addEventListener("wheel", (event) => {
  const tabs = event.target.closest(".day-tabs");
  if (!tabs || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
    return;
  }
  const canScroll = event.deltaY > 0
    ? tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 1
    : tabs.scrollLeft > 0;
  if (canScroll) {
    event.preventDefault();
    tabs.scrollLeft += event.deltaY;
  }
}, { passive: false });

$app.addEventListener("wheel", (event) => {
  const column = event.target.closest(".inline-time-picker .time-column");
  if (!column || !state.timePicker) {
    return;
  }
  event.preventDefault();
  if (Math.abs(event.deltaY) < 1) {
    return;
  }
  stepTimeColumn(column, event.deltaY > 0 ? 1 : -1);
}, { passive: false });

$app.addEventListener("scroll", (event) => {
  if (event.target?.classList?.contains("day-tabs")) {
    state.dayTabsScrollLeft = event.target.scrollLeft;
  } else if (event.target?.classList?.contains("expense-summary-scroll")) {
    event.target.dataset.ignoreClickUntil = String(Date.now() + 180);
  } else if (event.target?.classList?.contains("time-column") &&
    event.target.closest(".inline-time-picker")) {
    clearTimeout(event.target._timeScrollTimer);
    event.target._timeScrollTimer = window.setTimeout(() => {
      syncTimeColumnFromScroll(event.target);
    }, 80);
  }
}, true);

document.addEventListener("pointerdown", (event) => {
  if (!state.timePicker) {
    return;
  }
  if (event.target.closest(".inline-time-picker") || event.target.closest(".time-button")) {
    return;
  }
  state.timePicker = null;
  window.setTimeout(() => {
    if (!state.timePicker && document.querySelector(".inline-time-picker")) {
      renderItemForm(true);
    }
  }, 0);
}, true);

document.addEventListener("pointerdown", (event) => {
  if (!state.memberDropdown) {
    return;
  }
  if (event.target.closest(".member-dropdown")) {
    return;
  }
  state.memberDropdown = null;
  state.dropdownScrollTop = 0;
  document.querySelectorAll(".member-dropdown-menu").forEach((menu) => menu.remove());
  document.querySelectorAll('.member-dropdown-trigger[aria-expanded="true"]').forEach((trigger) => {
    trigger.setAttribute("aria-expanded", "false");
  });
}, true);

$app.addEventListener("change", (event) => {
  if (event.target.id === "export-include-images") {
    state.exportIncludeImages = Boolean(event.target.checked);
    const modal = state.exportModal;
    if (modal?.type === "backup" && !modal.loading &&
        modal.includeImages !== state.exportIncludeImages) {
      modal.generationId = uid();
      prepareBackupExport(modal.generationId, state.exportIncludeImages);
    }
    return;
  }
  if (state.transferModal && event.target.id === "transfer-time") {
    state.transferModal.completedAt = event.target.value
      ? fromDatetimeLocal(event.target.value)
      : null;
    return;
  }
  if (state.view === "tripForm") {
    syncTripFormFromDom();
    scheduleDraftSnapshot();
  }
  const field = event.target.dataset.field;
  const expenseIndex = event.target.dataset.expense;
  if (field && expenseIndex !== undefined && state.draft?.expenses[Number(expenseIndex)]) {
    const expense = state.draft.expenses[Number(expenseIndex)];
    if (field === "amount") {
      expense.amountCents = parseYuan(event.target.value);
    } else if (field === "fixed-share") {
      expense.fixedShares = expenseFixedShares(expense);
      expense.fixedShares[event.target.dataset.member] = parseYuan(event.target.value);
      updateExpenseSplitSummary(currentTrip(), Number(expenseIndex), expense);
    } else if (field === "custom-ratio") {
      expense.ratios = expenseRatios(expense);
      expense.ratios[event.target.dataset.member] = Math.max(0, Number(event.target.value) || 0);
      updateExpenseSplitSummary(currentTrip(), Number(expenseIndex), expense);
    } else if (field === "payerId") {
      expense.payerId = event.target.value || null;
    } else if (field === "subName") {
      expense.subName = event.target.value;
    } else if (field === "detail-text") {
      const detail = (expense.details || []).find((entry) => entry.id === event.target.dataset.detail);
      if (detail) {
        detail.text = event.target.value;
      }
    }
    scheduleDraftSnapshot();
    return;
  }
  if (state.view === "item" && state.draft) {
    if (event.target.id === "item-title") {
      state.draft.title = event.target.value;
    } else if (event.target.id === "item-day") {
      state.draft.dayIndex = Number(event.target.value);
    } else if (event.target.id === "item-note") {
      state.draft.note = event.target.value;
    }
  }
  if (state.view === "time" && event.target.id === "time-manual") {
    if (state.timePicker) {
      state.timePicker.manual = event.target.value;
    }
  }
  if (state.view === "transfer" && state.transferDraft) {
    if (event.target.dataset.field === "transfer-from") {
      state.transferDraft.fromId = event.target.value;
    } else if (event.target.dataset.field === "transfer-to") {
      state.transferDraft.toId = event.target.value;
    } else if (event.target.id === "transfer-amount") {
      state.transferDraft.amount = event.target.value;
    } else if (event.target.id === "transfer-time") {
      state.transferDraft.completedAt = fromDatetimeLocal(event.target.value);
    }
  }
  if (state.view === "item") {
    scheduleDraftSnapshot();
  }
});

$app.addEventListener("focusin", (event) => {
  if (event.target.id === "item-title") {
    const row = document.getElementById("preset-row");
    if (row) {
      row.style.display = "flex";
    }
  }
  if (event.target.dataset.subnameInput !== undefined) {
    const row = document.getElementById(`sub-preset-${event.target.dataset.subnameInput}`);
    if (row) {
      row.style.display = "flex";
    }
  }
});

$app.addEventListener("focusout", (event) => {
  const nextTarget = event.relatedTarget;
  if (event.target.id === "item-title") {
    const row = document.getElementById("preset-row");
    if (row && !nextTarget?.closest?.("#preset-row")) {
      row.style.display = "none";
    }
  }
  if (event.target.dataset.subnameInput !== undefined) {
    const index = event.target.dataset.subnameInput;
    const row = document.getElementById(`sub-preset-${index}`);
    if (row && !nextTarget?.closest?.(`#sub-preset-${index}`)) {
      row.style.display = "none";
    }
  }
});

$app.addEventListener("pointerdown", (event) => {
  const preset = event.target.closest(
    '[data-action="set-title"], [data-action="set-subname"], [data-action="open-shortcut-editor"]'
  );
  if (!preset) {
    return;
  }
  event.preventDefault();
  if (preset.dataset.action === "open-shortcut-editor") {
    return;
  }
  if (preset.dataset.action === "set-title") {
    const input = document.getElementById("item-title");
    if (input) {
      input.value = preset.dataset.value;
      state.draft.title = preset.dataset.value;
      document.getElementById("preset-row").style.display = "none";
      input.blur();
      scheduleDraftSnapshot();
    }
  } else {
    const index = Number(preset.dataset.expense);
    const input = document.querySelector(`[data-subname-input="${index}"]`);
    const expense = state.draft?.expenses[index];
    if (input && expense) {
      input.value = preset.dataset.value;
      expense.subName = preset.dataset.value;
      document.getElementById(`sub-preset-${index}`).style.display = "none";
      input.blur();
      scheduleDraftSnapshot();
    }
  }
});

$app.addEventListener("input", (event) => {
  if (state.view === "item" && state.draft) {
    const expenseIndex = event.target.dataset.expense;
    const field = event.target.dataset.field;
    if (event.target.id === "item-title") {
      state.draft.title = event.target.value;
    } else if (event.target.id === "item-note") {
      state.draft.note = event.target.value;
    } else if (field === "amount" && expenseIndex !== undefined) {
      const expense = state.draft.expenses[Number(expenseIndex)];
      if (expense) {
        expense.amountCents = parseYuan(event.target.value);
        updateExpenseSplitSummary(currentTrip(), Number(expenseIndex), expense);
      }
    } else if (field === "fixed-share" && expenseIndex !== undefined) {
      const expense = state.draft.expenses[Number(expenseIndex)];
      if (expense) {
        expense.fixedShares = expenseFixedShares(expense);
        expense.fixedShares[event.target.dataset.member] = parseYuan(event.target.value);
        updateExpenseSplitSummary(currentTrip(), Number(expenseIndex), expense);
      }
    } else if (field === "custom-ratio" && expenseIndex !== undefined) {
      const expense = state.draft.expenses[Number(expenseIndex)];
      if (expense) {
        expense.ratios = expenseRatios(expense);
        expense.ratios[event.target.dataset.member] = Math.max(0, Number(event.target.value) || 0);
        updateExpenseSplitSummary(currentTrip(), Number(expenseIndex), expense);
      }
    } else if (field === "detail-text") {
      const expense = state.draft.expenses[Number(expenseIndex)];
      const detail = (expense?.details || []).find((entry) => entry.id === event.target.dataset.detail);
      if (detail) {
        detail.text = event.target.value;
      }
    }
  }
  if (state.timePicker && event.target.id === "time-manual") {
    state.timePicker.manual = event.target.value;
  }
  if (state.transferModal && event.target.id === "transfer-amount") {
    state.transferModal.amount = event.target.value;
  }
  if (state.view === "tripForm") {
    syncTripFormFromDom();
  }
  if (state.view === "item" || state.view === "tripForm") {
    scheduleDraftSnapshot();
  }
});

$app.addEventListener("keydown", (event) => {
  if (event.target.id === "shortcut-new-name" && event.key === "Enter") {
    event.preventDefault();
    addShortcutEditorItem();
  }
});

$app.addEventListener("change", async (event) => {
  if (event.target.id === "note-image-input" && event.target.files?.[0]) {
    state.draft.noteImageIds = state.draft.noteImageIds || [];
    if (state.draft.noteImageIds.length >= 3) {
      toast("备注最多3张图片");
    } else {
      try {
        const blob = await processImageFile(event.target.files[0]);
        const imageId = await saveImageBlob(blob);
        state.draft.noteImageIds.push(imageId);
        renderItemForm(true);
      } catch (error) {
        console.warn("Failed to process note image", error);
        toast("图片处理失败，请换一张图片");
      }
    }
    event.target.value = "";
  }
  if (event.target.dataset.fileTarget === "detail" && event.target.files?.[0]) {
    const expenseIndex = Number(event.target.dataset.expense);
    const detailId = event.target.dataset.detail;
    const expense = state.draft?.expenses[expenseIndex];
    const detail = (expense?.details || []).find((entry) => entry.id === detailId);
    if (expense && detail) {
      if ((detail.imageIds || []).length >= 3) {
        toast("每行明细最多3张图片");
      } else {
        try {
          const blob = await processImageFile(event.target.files[0]);
          const imageId = await saveImageBlob(blob);
          detail.imageIds = detail.imageIds || [];
          detail.imageIds.push(imageId);
          renderItemForm(true);
        } catch (error) {
          console.warn("Failed to process detail image", error);
          toast("图片处理失败，请换一张图片");
        }
      }
    }
    event.target.value = "";
  }
  if (event.target.id === "backup-file-input" && event.target.files?.[0]) {
    await handleImportFile(event.target.files[0]);
    event.target.value = "";
  }
});

function removeShortcutPointerListeners() {
  window.removeEventListener("pointermove", onShortcutPointerMove);
  window.removeEventListener("pointerup", onShortcutPointerUp);
  window.removeEventListener("pointercancel", onShortcutPointerCancel);
}

function cancelShortcutPress() {
  if (shortcutPress?.timer) {
    window.clearTimeout(shortcutPress.timer);
  }
  document.querySelectorAll(".shortcut-editor-item.dragging, .shortcut-editor-item.drag-target")
    .forEach((item) => item.classList.remove("dragging", "drag-target"));
  document.getElementById("shortcut-editor-list")?.classList.remove("sorting");
  removeShortcutPointerListeners();
  shortcutPress = null;
}

function onShortcutPointerMove(event) {
  const press = shortcutPress;
  if (!press || event.pointerId !== press.pointerId) {
    return;
  }
  const distance = Math.hypot(event.clientX - press.startX, event.clientY - press.startY);
  if (!press.longPressed) {
    if (distance > 6) {
      cancelShortcutPress();
    }
    return;
  }
  event.preventDefault();
  const candidates = [...document.querySelectorAll(".shortcut-editor-item:not(.dragging)")];
  let nearest = null;
  let nearestDistance = Infinity;
  for (const candidate of candidates) {
    const rect = candidate.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const candidateDistance = dx * dx + dy * dy;
    if (candidateDistance < nearestDistance) {
      nearestDistance = candidateDistance;
      nearest = candidate;
    }
  }
  if (!nearest) {
    return;
  }
  const targetIndex = Number(nearest.dataset.index);
  if (targetIndex === press.targetIndex) {
    return;
  }
  press.targetIndex = targetIndex;
  document.querySelectorAll(".shortcut-editor-item.drag-target")
    .forEach((item) => item.classList.remove("drag-target"));
  nearest.classList.add("drag-target");
}

function onShortcutPointerUp(event) {
  const press = shortcutPress;
  if (!press || event.pointerId !== press.pointerId) {
    return;
  }
  if (!press.longPressed) {
    cancelShortcutPress();
    return;
  }
  event.preventDefault();
  const editor = state.shortcutEditor;
  if (editor && press.targetIndex !== press.startIndex &&
      press.startIndex >= 0 && press.startIndex < editor.draft.length) {
    const [moved] = editor.draft.splice(press.startIndex, 1);
    const targetIndex = Math.min(Math.max(0, press.targetIndex), editor.draft.length);
    editor.draft.splice(targetIndex, 0, moved);
  }
  shortcutSuppressClickUntil = Date.now() + 260;
  cancelShortcutPress();
  renderItemForm(true);
}

function onShortcutPointerCancel(event) {
  if (shortcutPress && event.pointerId === shortcutPress.pointerId) {
    cancelShortcutPress();
  }
}

document.addEventListener("touchmove", (event) => {
  if (shortcutPress?.longPressed) {
    event.preventDefault();
  }
}, { passive: false });

$app.addEventListener("pointerdown", (event) => {
  const item = event.target.closest("[data-shortcut-item]");
  if (!item) {
    return;
  }
  cancelShortcutPress();
  const pointerId = event.pointerId;
  const startIndex = Number(item.dataset.index);
  shortcutPress = {
    item,
    pointerId,
    startIndex,
    targetIndex: startIndex,
    startX: event.clientX,
    startY: event.clientY,
    longPressed: false,
    timer: null
  };
  shortcutPress.timer = window.setTimeout(() => {
    if (!shortcutPress || shortcutPress.pointerId !== pointerId) {
      return;
    }
    shortcutPress.longPressed = true;
    shortcutPress.item.classList.add("dragging");
    document.getElementById("shortcut-editor-list")?.classList.add("sorting");
    try {
      shortcutPress.item.setPointerCapture?.(pointerId);
    } catch {
      // Synthetic pointer events may not have an active pointer to capture.
    }
    navigator.vibrate?.(10);
  }, 350);
  window.addEventListener("pointermove", onShortcutPointerMove, { passive: false });
  window.addEventListener("pointerup", onShortcutPointerUp);
  window.addEventListener("pointercancel", onShortcutPointerCancel);
});

$app.addEventListener("pointerdown", (event) => {
  const handle = event.target.closest('[data-action="drag-item"]');
  if (!handle) {
    return;
  }
  const itemId = handle.dataset.itemId;
  const card = handle.closest(".item-card");
  const item = currentTrip()?.items.find((entry) => entry.id === itemId);
  if (!card || !item || itemHasTime(item)) {
    return;
  }
  event.preventDefault();
  state.dragging = {
    itemId,
    startY: event.clientY,
    moved: false,
    targetId: null,
    valid: true,
    pointerId: event.pointerId,
    handle
  };
  card.classList.add("dragging");
  handle.setPointerCapture?.(event.pointerId);
  window.addEventListener("pointermove", onItemDragMove);
  window.addEventListener("pointerup", onItemDragEnd);
  window.addEventListener("pointercancel", onItemDragCancel);
});

if ($modalRoot) {
  $modalRoot.addEventListener("click", (event) => {
    const target = event.target.closest("[data-modal-action]");
    if (!target) {
      return;
    }
    const action = target.dataset.modalAction;
    if (action === "restore-draft") {
      restorePendingDraft();
    } else if (action === "discard-draft") {
      const draft = state.pendingDraft;
      if (draft?.kind === "item") {
        const trip = state.trips.find((entry) => entry.id === draft.tripId);
        const sourceItem = trip?.items.find((item) => item.id === draft.data.id) || null;
        discardUnsavedDraftImages(draft.data, sourceItem);
      }
      clearDraftSnapshot();
      state.pendingDraft = null;
      renderGlobalOverlays();
    } else if (action === "update-now") {
      const worker = pendingUpdateWorker;
      pendingUpdateWorker = null;
      reloadingForUpdate = true;
      renderGlobalOverlays();
      if (worker) {
        worker.postMessage({ type: "SKIP_WAITING" });
        window.setTimeout(() => {
          if (reloadingForUpdate) {
            window.location.reload();
          }
        }, 1500);
      } else {
        window.location.reload();
      }
    } else if (action === "update-later") {
      pendingUpdateWorker = null;
      renderGlobalOverlays();
    } else if (action === "close-image-viewer") {
      const isBackdrop = target.classList.contains("modal-backdrop");
      if (isBackdrop && event.target !== target) {
        return;
      }
      state.imageViewerId = null;
      renderGlobalOverlays();
    } else if (action === "cancel-global-confirm") {
      const isBackdrop = target.classList.contains("modal-backdrop");
      if (isBackdrop && event.target !== target) {
        return;
      }
      closeConfirmDialog();
    } else if (action === "confirm-global-confirm") {
      const callback = pendingConfirm?.onConfirm;
      pendingConfirm = null;
      renderGlobalOverlays();
      callback?.();
    }
  });
}

function updateItemDragPlacement(clientY) {
  if (!state.dragging) {
    return;
  }
  const drag = state.dragging;
  if (Math.abs(clientY - drag.startY) > 4) {
    drag.moved = true;
  }
  const cards = Array.from(document.querySelectorAll(".timeline-card:not(.dragging)"));
  let targetCard = null;
  let targetIndex = -1;
  for (let index = 0; index < cards.length; index++) {
    const card = cards[index];
    const rect = card.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    if (clientY < center) {
      targetCard = card;
      targetIndex = index;
      break;
    }
  }
  const aboveCard = targetCard
    ? cards[targetIndex - 1] || null
    : cards[cards.length - 1] || null;
  cards.forEach((card) => card.classList.remove("drop-before", "drop-after"));
  const targetId = targetCard ? targetCard.dataset.itemId : null;
  drag.targetId = targetId;
  drag.aboveId = aboveCard?.dataset.itemId || null;
  drag.valid = true;
  if (targetCard) {
    targetCard.classList.add("drop-before");
  }
  if (aboveCard) {
    aboveCard.classList.add("drop-after");
  }
}

function itemDragAutoScrollTick() {
  itemDragAutoScrollFrame = null;
  const drag = state.dragging;
  if (!drag || !drag.scrollDirection) {
    return;
  }
  const previousScrollY = window.scrollY;
  window.scrollBy(0, drag.scrollDirection * 14);
  if (window.scrollY === previousScrollY) {
    return;
  }
  updateItemDragPlacement(drag.lastClientY);
  itemDragAutoScrollFrame = requestAnimationFrame(itemDragAutoScrollTick);
}

function onItemDragMove(event) {
  if (!state.dragging) {
    return;
  }
  const drag = state.dragging;
  drag.lastClientY = event.clientY;
  updateItemDragPlacement(event.clientY);
  const edgeSize = 64;
  const direction = event.clientY < edgeSize
    ? -1
    : event.clientY > window.innerHeight - edgeSize
      ? 1
      : 0;
  drag.scrollDirection = direction;
  if (!direction && itemDragAutoScrollFrame !== null) {
    cancelAnimationFrame(itemDragAutoScrollFrame);
    itemDragAutoScrollFrame = null;
  } else if (direction && itemDragAutoScrollFrame === null) {
    itemDragAutoScrollFrame = requestAnimationFrame(itemDragAutoScrollTick);
  }
}

function finishItemDrag(cancelled) {
  if (!state.dragging) {
    return;
  }
  const drag = state.dragging;
  if (itemDragAutoScrollFrame !== null) {
    cancelAnimationFrame(itemDragAutoScrollFrame);
    itemDragAutoScrollFrame = null;
  }
  const card = document.querySelector(`.item-card[data-item-id="${drag.itemId}"]`);
  card?.classList.remove("dragging");
  document.querySelectorAll(".drop-before, .drop-after")
    .forEach((entry) => entry.classList.remove("drop-before", "drop-after"));
  drag.handle.releasePointerCapture?.(drag.pointerId);
  window.removeEventListener("pointermove", onItemDragMove);
  window.removeEventListener("pointerup", onItemDragEnd);
  window.removeEventListener("pointercancel", onItemDragCancel);
  if (drag.moved && !cancelled) {
    const trip = currentTrip();
    const item = trip.items.find((entry) => entry.id === drag.itemId);
    if (item) {
      const dayItems = trip.items.filter((entry) => entry.dayIndex === item.dayIndex);
      const placementSnapshot = new Map(dayItems.map((entry) => [
        entry.id,
        {
          anchorAfterId: entry.anchorAfterId,
          anchorBeforeId: entry.anchorBeforeId,
          gapLocked: entry.gapLocked,
          gapStartTime: entry.gapStartTime,
          gapEndTime: entry.gapEndTime,
          manualOrder: entry.manualOrder
        }
      ]));
      const moveResult = moveDayItemBefore(dayItems, item.id, drag.targetId);
      if (!moveResult) {
        state.dragging = null;
        return;
      }
      if (!saveState()) {
        for (const entry of dayItems) {
          Object.assign(entry, placementSnapshot.get(entry.id));
        }
        state.dragging = null;
        return;
      }
      state.dragMoved = true;
      window.setTimeout(() => {
        state.dragMoved = false;
      }, 80);
      renderTrip();
    }
  }
  state.dragging = null;
}

function onItemDragEnd() {
  finishItemDrag(false);
}

function onItemDragCancel() {
  finishItemDrag(true);
}

function openTripForm(tripId = null) {
  state.modeInfoOpen = false;
  state.memberModal = null;
  if (tripId) {
    const trip = state.trips.find((entry) => entry.id === tripId);
    if (!trip) {
      return;
    }
    state.tripForm = {
      editingTripId: trip.id,
      name: trip.name,
      startDate: trip.startDate,
      endDate: trip.endDate,
      mode: trip.mode || "plan",
      members: trip.members.map((member) => ({ ...member }))
    };
  } else {
    const today = localDateStr(new Date());
    state.tripForm = {
      editingTripId: null,
      name: "",
      startDate: today,
      endDate: today,
      mode: "plan",
      members: []
    };
  }
  state.view = "tripForm";
  render();
}

function syncTripFormFromDom() {
  if (!state.tripForm) {
    return;
  }
  const nameInput = document.getElementById("trip-form-name");
  const startInput = document.getElementById("trip-form-start");
  const endInput = document.getElementById("trip-form-end");
  if (nameInput) {
    state.tripForm.name = nameInput.value;
  }
  if (startInput) {
    state.tripForm.startDate = startInput.value;
  }
  if (endInput) {
    state.tripForm.endDate = endInput.value;
  }
}

function openMemberModal(context, mode, memberId) {
  const modalContext = context === "tripForm" ? "tripForm" : "members";
  if (modalContext === "tripForm") {
    if (!state.tripForm) {
      return;
    }
    syncTripFormFromDom();
  } else if (!currentTrip()) {
    return;
  }
  const members = modalContext === "tripForm" ? state.tripForm.members : currentTrip().members;
  const member = memberId ? members.find((entry) => entry.id === memberId) : null;
  state.modeInfoOpen = false;
  state.memberModal = {
    context: modalContext,
    mode: member ? "edit" : "add",
    memberId: member?.id || null,
    name: member?.name || ""
  };
  if (modalContext === "tripForm") {
    renderTripForm();
  } else {
    renderMembers();
  }
}

function closeMemberModal() {
  const context = state.memberModal?.context;
  state.memberModal = null;
  if (context === "tripForm") {
    renderTripForm();
  } else {
    renderMembers();
  }
}

function saveMemberModal() {
  const modal = state.memberModal;
  if (!modal) {
    return;
  }
  const input = document.getElementById("member-modal-name");
  const name = (input?.value ?? modal.name ?? "").trim();
  if (!name) {
    toast("请输入成员姓名");
    input?.focus();
    return;
  }

  if (modal.context === "tripForm") {
    if (!state.tripForm) {
      return;
    }
    if (modal.mode === "edit") {
      const member = state.tripForm.members.find((entry) => entry.id === modal.memberId);
      if (!member) {
        return;
      }
      member.name = name;
    } else {
      state.tripForm.members.push({ id: uid(), name, isSelf: false });
    }
    state.memberModal = null;
    renderTripForm();
    return;
  }

  const trip = currentTrip();
  if (!trip) {
    return;
  }
  if (modal.mode === "edit") {
    const member = memberById(trip, modal.memberId);
    if (!member) {
      return;
    }
    const previousName = member.name;
    member.name = name;
    if (!saveState()) {
      member.name = previousName;
      return;
    }
  } else {
    trip.members.push({ id: uid(), name, isSelf: false });
    if (!saveState()) {
      trip.members.pop();
      return;
    }
  }
  state.memberModal = null;
  renderMembers();
}

function removeTripFormMember(memberId) {
  syncTripFormFromDom();
  if (state.tripForm.editingTripId) {
    const trip = state.trips.find((entry) => entry.id === state.tripForm.editingTripId);
    if (trip && isMemberReferenced(trip, memberId)) {
      toast("该成员已有账单关联，不能删除");
      return;
    }
  }
  state.tripForm.members = state.tripForm.members.filter((member) => member.id !== memberId);
  renderTripForm();
}

function saveTripForm() {
  syncTripFormFromDom();
  const form = state.tripForm;
  if (!form.name.trim()) {
    toast("请填写旅行名称");
    return;
  }
  if (!form.startDate || !form.endDate || form.endDate < form.startDate) {
    toast("请检查起止日期");
    return;
  }
  if (form.members.length === 0) {
    toast("请至少添加一位成员");
    return;
  }
  if (form.members.some((member) => !member.name.trim())) {
    toast("成员姓名不能为空");
    return;
  }
  form.members.forEach((member) => {
    member.name = member.name.trim();
  });

  if (form.editingTripId) {
    const trip = state.trips.find((entry) => entry.id === form.editingTripId);
    if (!trip) {
      return;
    }
    const newDays = dayDates({ startDate: form.startDate, endDate: form.endDate }).length;
    if (trip.items.some((item) => item.dayIndex >= newDays)) {
      toast("新的日期范围无法容纳已有行程，请先调整行程日期");
      return;
    }
    const previousTrip = {
      name: trip.name,
      startDate: trip.startDate,
      endDate: trip.endDate,
      members: JSON.parse(JSON.stringify(trip.members))
    };
    const previousActiveDay = state.activeDay;
    trip.name = form.name.trim();
    trip.startDate = form.startDate;
    trip.endDate = form.endDate;
    trip.members = form.members.map((member) => ({ ...member }));
    state.activeDay = Math.min(state.activeDay, newDays - 1);
    if (!saveState()) {
      trip.name = previousTrip.name;
      trip.startDate = previousTrip.startDate;
      trip.endDate = previousTrip.endDate;
      trip.members = previousTrip.members;
      state.activeDay = previousActiveDay;
      renderTripForm();
      return;
    }
    clearDraftSnapshot();
    state.tripForm = null;
    state.modeInfoOpen = false;
    state.memberModal = null;
    state.view = "trip";
    render();
    return;
  }

  const tripId = uid();
  const trip = {
    id: tripId,
    shareId: tripId,
    name: form.name.trim(),
    startDate: form.startDate,
    endDate: form.endDate,
    mode: form.mode === "record" ? "record" : "plan",
    currentMemberId: null,
    members: form.members.map((member) => ({ ...member })),
    items: [],
    completedTransfers: []
  };
  const previousActiveTripId = state.activeTripId;
  state.trips.push(trip);
  state.activeTripId = trip.id;
  state.activeDay = 0;
  state.dayTabsScrollLeft = 0;
  if (!saveState()) {
    state.trips.pop();
    state.activeTripId = previousActiveTripId;
    renderTripForm();
    return;
  }
  clearDraftSnapshot();
  state.tripForm = null;
  state.modeInfoOpen = false;
  state.memberModal = null;
  state.view = "trip";
  render();
}

function createTrip() {
  saveTripForm();
}

function deleteMember(memberId) {
  const trip = currentTrip();
  if (!trip) {
    return;
  }
  if (isMemberReferenced(trip, memberId)) {
    toast("该成员已有账单关联，不能删除");
    return;
  }
  const index = trip.members.findIndex((member) => member.id === memberId);
  if (index < 0) {
    return;
  }
  openConfirmDialog({
    title: "删除成员",
    message: "确定删除这位成员吗？",
    confirmLabel: "删除",
    onConfirm: () => {
      const removedMember = trip.members[index];
      trip.members.splice(index, 1);
      if (!saveState()) {
        trip.members.splice(index, 0, removedMember);
        renderMembers();
        return;
      }
      renderMembers();
    }
  });
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  try {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloadingForUpdate) {
        reloadingForUpdate = false;
        window.location.reload();
      }
    });
    const registration = await navigator.serviceWorker.register("./sw.js");
    const showUpdateIfReady = (worker) => {
      if (worker && navigator.serviceWorker.controller) {
        pendingUpdateWorker = worker;
        renderGlobalOverlays();
      }
    };
    if (registration.waiting) {
      showUpdateIfReady(registration.waiting);
    }
    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      if (!worker) {
        return;
      }
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          showUpdateIfReady(worker);
        }
      });
    });
  } catch (error) {
    console.warn("Service worker registration failed", error);
  }
}

async function init() {
  const loadResult = loadState();
  shortcutPreferences = loadShortcutPreferences();
  if (loadResult.needsSave) {
    saveState();
  }
  state.pendingDraft = loadDraftSnapshot();
  try {
    if (typeof createCore === "function") {
      core = await createCore({
        locateFile: (path) => path.endsWith(".wasm") ? CORE_WASM_URL : path
      });
      coreReady = true;
    } else {
      throw new Error("createCore is not available");
    }
  } catch (error) {
    console.error(error);
    $app.innerHTML = `<div class="app-shell"><div class="page"><div class="empty">算账核心加载失败，请通过本地服务器访问此页面。</div></div></div>`;
    return;
  }
  render();
  if (startupNotice) {
    toast(startupNotice);
    startupNotice = null;
  }
  registerServiceWorker();
  if (navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

window.addEventListener("pagehide", () => {
  if (state.view === "item" || state.view === "tripForm") {
    persistDraftSnapshot();
  }
});

window.addEventListener("resize", () => {
  if (state.view === "trip") {
    layoutTripPageGeometry();
  }
});

if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    if (state.view === "trip") {
      layoutTripPageGeometry();
    }
  });
}

init();
