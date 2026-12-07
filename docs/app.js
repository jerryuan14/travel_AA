"use strict";

const STORAGE_KEY = "travel_aa_state_v1";

const CATEGORIES = [
  { id: "play", name: "游玩", color: "#0f766e", presets: ["景点", "游乐园", "演唱会"], subPresets: ["门票", "观光车", "纪念品"] },
  { id: "transport", name: "交通", color: "#2563eb", presets: ["高铁", "飞机", "打车"], subPresets: [] },
  { id: "food", name: "餐饮", color: "#d97706", presets: ["早餐", "午餐", "晚餐"], subPresets: [] },
  { id: "shopping", name: "购物", color: "#db2777", presets: ["纪念品", "特产", "日用品"], subPresets: [] },
  { id: "hotel", name: "住宿", color: "#7c3aed", presets: ["酒店", "民宿", "青旅"], subPresets: [] }
];

const MEMBER_COLORS = ["#0f766e", "#2563eb", "#d97706", "#db2777", "#7c3aed", "#0891b2"];

const ICONS = {
  back: '<path d="m15 18-6-6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>'
};

const state = {
  trips: [],
  activeTripId: null,
  view: "list",
  activeDay: 0,
  draft: null
};

let core = null;
let coreReady = false;

const $app = document.getElementById("app");
const $toast = document.getElementById("toast");

function icon(name, size = 20) {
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

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.trips = Array.isArray(parsed.trips) ? parsed.trips : [];
    }
  } catch (error) {
    console.warn("Failed to load saved state", error);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, trips: state.trips }));
}

function currentTrip() {
  return state.trips.find((trip) => trip.id === state.activeTripId) || null;
}

function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) || CATEGORIES[0];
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
    return "未知成员";
  }
  return member.id === trip.currentMemberId ? "我" : member.name;
}

function formatDate(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatDay(dateStr, index) {
  return `DAY ${index + 1} · ${formatDate(dateStr)}`;
}

function dayDates(trip) {
  const start = new Date(`${trip.startDate}T00:00:00`);
  const end = new Date(`${trip.endDate}T00:00:00`);
  const dates = [];
  for (let current = new Date(start); current <= end; current.setDate(current.getDate() + 1)) {
    dates.push(current.toISOString().slice(0, 10));
  }
  return dates;
}

function fmtYuan(cents) {
  const value = typeof cents === "bigint" ? Number(cents) : Number(cents || 0);
  return (Math.round(value) / 100).toFixed(2);
}

function parseYuan(text) {
  const value = Number(text);
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.round(value * 100));
}

function expenseTotal(expense) {
  if (!coreReady) {
    return 0;
  }
  return Number(core.expenseTotalCents(expense.amountCents || 0, expense.amountMode === "perPerson" ? 1 : 0, expense.participantIds.length));
}

function expensePerPerson(expense) {
  if (!coreReady) {
    return 0;
  }
  return Number(core.expensePerPersonCents(expense.amountCents || 0, expense.amountMode === "perPerson" ? 1 : 0, expense.participantIds.length));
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

function newExpense(trip, category) {
  return {
    id: uid(),
    subName: "",
    amountCents: 0,
    amountMode: "total",
    participantIds: trip.members.map((member) => member.id),
    payerId: trip.currentMemberId || trip.members[0]?.id || null,
    status: "unpaid"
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
    startTime: "09:00",
    endTime: "",
    expenses: [newExpense(trip, category)]
  };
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
  } else if (state.view === "tripForm") {
    renderTripForm();
  }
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
      <div class="topbar"><h1>我的旅行</h1></div>
      <main class="page">
        ${trips || `<div class="empty">还没有旅行计划</div>`}
        <button class="btn primary block" data-action="new-trip">${icon("plus", 18)} 新建旅行</button>
      </main>
    </div>`;
}

function renderTripForm() {
  const today = new Date().toISOString().slice(0, 10);
  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <button class="icon-btn" data-action="back-list" aria-label="返回">${icon("back", 22)}</button>
        <h1>新建旅行</h1>
      </div>
      <main class="page">
        <div class="form-block">
          <label class="form-label" for="trip-name">旅行名称</label>
          <input class="input" id="trip-name" maxlength="30" placeholder="例如：南京三日游" />
        </div>
        <div class="form-block row">
          <div class="grow">
            <label class="form-label" for="trip-start">开始日期</label>
            <input class="input" id="trip-start" type="date" value="${today}" />
          </div>
          <div class="grow">
            <label class="form-label" for="trip-end">结束日期</label>
            <input class="input" id="trip-end" type="date" value="${today}" />
          </div>
        </div>
        <div class="form-block">
          <label class="form-label" for="self-name">本人是谁</label>
          <input class="input" id="self-name" maxlength="12" placeholder="先填写你的名字" />
        </div>
        <button class="btn primary block" data-action="create-trip">完成创建</button>
      </main>
    </div>`;
}

function renderTrip() {
  const trip = currentTrip();
  const dates = dayDates(trip);
  state.activeDay = Math.min(Math.max(0, state.activeDay), Math.max(0, dates.length - 1));
  const activeDate = dates[state.activeDay];
  const items = trip.items
    .filter((item) => item.dayIndex === state.activeDay)
    .slice()
    .sort((a, b) => (a.startTime || "99:99").localeCompare(b.startTime || "99:99"));

  const dayTabs = dates
    .map((date, index) => `<button class="day-tab ${index === state.activeDay ? "active" : ""}" data-action="set-day" data-day="${index}">${escapeHtml(formatDay(date, index))}</button>`)
    .join("");

  const timeline = items
    .map((item, index) => {
      const gap = index === 0 ? `<div class="timeline-gap"><button class="timeline-add" data-action="insert-item" data-day="${state.activeDay}" data-before="${item.id}" aria-label="在前面添加">${icon("plus", 12)}</button></div>` : "";
      return `${gap}${renderItemCard(trip, item)}`;
    })
    .join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <button class="icon-btn" data-action="back-list" aria-label="返回">${icon("back", 22)}</button>
        <h1>${escapeHtml(trip.name)}</h1>
      </div>
      <main class="page">
        <section class="trip-hero">
          <h2 class="trip-title">${escapeHtml(trip.name)}</h2>
          <div class="trip-date">${escapeHtml(formatDate(trip.startDate))} - ${escapeHtml(formatDate(trip.endDate))}</div>
          <div class="trip-actions">
            <button class="member-stack" data-action="open-members" aria-label="成员管理">
              ${trip.members.map((member, index) => `<span class="avatar" style="background:${memberColor(index)}">${escapeHtml(member.id === trip.currentMemberId ? "我" : member.name.slice(0, 1))}</span>`).join("")}
            </button>
            <button class="btn primary" data-action="open-settlement">${icon("wallet", 17)} 快来算账</button>
          </div>
        </section>
        <div class="day-tabs">${dayTabs}</div>
        <section class="timeline">
          ${timeline}
          <div class="timeline-gap"><button class="timeline-add" data-action="add-item" data-day="${state.activeDay}" aria-label="添加行程">${icon("plus", 12)}</button></div>
          <button class="btn block" data-action="add-item" data-day="${state.activeDay}">${icon("plus", 17)} 添加行程</button>
        </section>
      </main>
    </div>`;
}

function renderItemCard(trip, item) {
  const category = categoryById(item.categoryId);
  const paidState = itemPaidState(item);
  const total = itemTotal(item);
  const statusBadge = paidState === "paid"
    ? `<span class="badge">已支付</span>`
    : paidState === "partial"
      ? `<span class="badge amber">部分支付</span>`
      : `<span class="badge muted">未支付</span>`;

  const lines = item.expenses
    .map((expense) => {
      const totalCents = expenseTotal(expense);
      const perPerson = expensePerPerson(expense);
      const amountText = totalCents > 0
        ? `${fmtYuan(totalCents)}元`
        : expense.status === "paid"
          ? "免费"
          : "待定";
      const splitText = totalCents > 0
        ? `${fmtYuan(perPerson)}元/人 · ${expense.participantIds.length}人分摊 · ${memberName(trip, expense.payerId)}支付`
        : "";
      const label = category.id === "play" && expense.subName ? expense.subName : category.name;
      return `
        <div class="expense-line">
          <div>
            <div>${escapeHtml(label)}</div>
            <div class="split-text">${escapeHtml(splitText)}</div>
          </div>
          <div class="amount">${escapeHtml(amountText)}</div>
        </div>`;
    })
    .join("");

  return `
    <article class="item-card" data-action="edit-item" data-item-id="${item.id}">
      <div class="item-head">
        <div class="item-time">${escapeHtml(item.startTime || "")}${item.endTime ? ` - ${escapeHtml(item.endTime)}` : ""}</div>
        <div class="item-main">
          <div style="display:flex;align-items:center;gap:8px;justify-content:space-between">
            <span class="item-title">${escapeHtml(item.title || "未命名行程")}</span>
            ${statusBadge}
          </div>
          ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ""}
          <div style="margin-top:8px"><span class="badge" style="background:${category.color};color:#fff">${escapeHtml(category.name)}</span></div>
        </div>
      </div>
      ${lines}
    </article>`;
}

function renderItemForm() {
  const trip = currentTrip();
  const draft = state.draft;
  const category = categoryById(draft.categoryId);
  const isPlay = category.id === "play";
  const dates = dayDates(trip);
  const dayOptions = dates.map((date, index) => `<option value="${index}" ${draft.dayIndex === index ? "selected" : ""}>${escapeHtml(formatDay(date, index))}</option>`).join("");

  const categoryChips = CATEGORIES.map((cat) => `
    <button class="chip ${cat.id === draft.categoryId ? "active" : ""}" data-action="set-category" data-category="${cat.id}">${escapeHtml(cat.name)}</button>`).join("");

  const presetChips = category.presets.map((preset) => `
    <button class="chip" data-action="set-title" data-value="${escapeHtml(preset)}">${escapeHtml(preset)}</button>`).join("");

  const expenseEditors = draft.expenses
    .map((expense, index) => renderExpenseEditor(trip, draft, expense, index, isPlay))
    .join("");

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
          <div class="chip-row">${categoryChips}</div>
        </div>
        <div class="form-block">
          <label class="form-label" for="item-title">名称</label>
          <input class="input" id="item-title" maxlength="30" value="${escapeHtml(draft.title)}" placeholder="输入行程名称" />
          <div class="chip-row" style="margin-top:8px">${presetChips}</div>
        </div>
        <div class="form-block row">
          <div class="grow">
            <label class="form-label" for="item-day">日期</label>
            <select class="select" id="item-day">${dayOptions}</select>
          </div>
        </div>
        <div class="form-block row">
          <div class="grow">
            <label class="form-label" for="item-start">开始时间</label>
            <input class="input" id="item-start" type="time" value="${escapeHtml(draft.startTime || "")}" />
          </div>
          <div class="grow">
            <label class="form-label" for="item-end">结束时间</label>
            <input class="input" id="item-end" type="time" value="${escapeHtml(draft.endTime || "")}" />
          </div>
        </div>
        <div class="form-block">
          <label class="form-label" for="item-note">备注</label>
          <textarea class="textarea" id="item-note" maxlength="200" placeholder="预订信息、地址、提醒等">${escapeHtml(draft.note)}</textarea>
        </div>
        <div class="form-block">
          <label class="form-label">费用</label>
          ${expenseEditors}
          ${isPlay ? `<button class="btn block" data-action="add-expense">${icon("plus", 17)} 新增项目</button>` : ""}
        </div>
        <button class="btn primary block" data-action="save-item">完成</button>
        ${trip.items.some((item) => item.id === draft.id) ? `<button class="btn danger block" style="margin-top:10px" data-action="delete-item">${icon("trash", 17)} 删除这条行程</button>` : ""}
      </main>
    </div>`;
}

function renderExpenseEditor(trip, draft, expense, index, isPlay) {
  const category = categoryById(draft.categoryId);
  const subPresets = category.subPresets.map((preset) => `
    <button class="chip" data-action="set-subname" data-expense="${index}" data-value="${escapeHtml(preset)}">${escapeHtml(preset)}</button>`).join("");
  const participants = trip.members
    .map((member, memberIndex) => {
      const active = expense.participantIds.includes(member.id);
      return `<button class="participant-chip ${active ? "active" : ""}" data-action="toggle-participant" data-expense="${index}" data-member="${member.id}"><span class="avatar" style="width:22px;height:22px;font-size:11px;background:${memberColor(memberIndex)}">${escapeHtml(member.id === trip.currentMemberId ? "我" : member.name.slice(0, 1))}</span>${escapeHtml(memberName(trip, member.id))}</button>`;
    })
    .join("");
  const payerOptions = trip.members.map((member) => `<option value="${member.id}" ${expense.payerId === member.id ? "selected" : ""}>${escapeHtml(memberName(trip, member.id))}</option>`).join("");

  return `
    <section class="expense-editor" data-expense-editor="${index}">
      ${isPlay ? `
        <div class="expense-editor-head">
          <input class="input" data-field="subName" data-expense="${index}" value="${escapeHtml(expense.subName)}" placeholder="子项目名称" />
          <button class="icon-btn" data-action="remove-expense" data-expense="${index}" aria-label="删除子项目">${icon("x", 18)}</button>
        </div>
        <div class="chip-row" style="margin-top:8px">${subPresets}</div>` : ""}
      <div class="row">
        <input class="input grow" data-field="amount" data-expense="${index}" inputmode="decimal" value="${expense.amountCents ? (expense.amountCents / 100).toFixed(2) : ""}" placeholder="0.00" />
        <span class="muted">元</span>
        <div class="segmented">
          <button class="${expense.amountMode === "total" ? "active" : ""}" data-action="set-mode" data-expense="${index}" data-mode="total">总价</button>
          <button class="${expense.amountMode === "perPerson" ? "active" : ""}" data-action="set-mode" data-expense="${index}" data-mode="perPerson">人均</button>
        </div>
      </div>
      <div class="participant-row">${participants}</div>
      <div class="row">
        <select class="select grow" data-field="payerId" data-expense="${index}">${payerOptions}</select>
        <div class="segmented">
          <button class="${expense.status === "paid" ? "active" : ""}" data-action="set-status" data-expense="${index}" data-status="paid">已支付</button>
          <button class="${expense.status === "unpaid" ? "active" : ""}" data-action="set-status" data-expense="${index}" data-status="unpaid">未支付</button>
        </div>
      </div>
    </section>`;
}

function renderSettlement() {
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
      const participantVector = new core.IntVector();
      for (const id of expense.participantIds) {
        const index = trip.members.findIndex((member) => member.id === id);
        if (index >= 0) {
          participantVector.push_back(index);
        }
      }
      expenseVector.push_back({
        categoryIndex,
        timelineIndex: item.dayIndex,
        payerIndex: trip.members.findIndex((member) => member.id === expense.payerId),
        amountCents: expense.amountCents || 0,
        amountMode: expense.amountMode === "perPerson" ? 1 : 0,
        participantIndices: participantVector,
        paid: expense.status === "paid"
      });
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
      return `
        <div class="table-row">
          <div><strong>${escapeHtml(memberName(trip, member.id))}</strong></div>
          <div>${fmtYuan(paidCents[index])}</div>
          <div>${fmtYuan(shouldPayCents[index])}</div>
        </div>
        <div class="table-row" style="padding-top:2px">
          <div class="muted">剩余待结</div>
          <div></div>
          <div>${remainingText}</div>
        </div>`;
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
      <div><button class="btn" data-action="mark-transfer" data-from="${transfer.fromIndex}" data-to="${transfer.toIndex}" data-amount="${transfer.amountCents}">标记已转</button></div>
    </div>`).join("");

  const completedRows = trip.completedTransfers.map((transfer, index) => `
    <div class="table-row">
      <div>${escapeHtml(memberName(trip, transfer.fromId))} 转给 ${escapeHtml(memberName(trip, transfer.toId))}</div>
      <div>${fmtYuan(Number(transfer.amountCents))}</div>
      <div><button class="btn ghost" data-action="undo-transfer" data-index="${index}">撤销</button></div>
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
          <div class="table-row head"><div>成员</div><div>原始差额</div><div>已付</div></div>
          ${rows}
          ${settled ? `<div class="empty">已结清，没有待转账项目</div>` : ""}
        </div>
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
          <div class="table-row head"><div>成员</div><div>已付</div><div>应付</div></div>
          ${originalRows}
        </details>
      </main>
    </div>`;
}

function renderMembers() {
  const trip = currentTrip();
  const rows = trip.members
    .map((member, index) => {
      const referenced = isMemberReferenced(trip, member.id);
      return `
        <div class="member-row">
          <span class="avatar" style="background:${memberColor(index)}">${escapeHtml(member.id === trip.currentMemberId ? "我" : member.name.slice(0, 1))}</span>
          <div class="name">
            ${escapeHtml(member.name)}
            ${member.id === trip.currentMemberId ? `<span class="muted">（本人）</span>` : ""}
            <div class="muted">${referenced ? "已有账单关联" : "未参与账单"}</div>
          </div>
          <button class="btn" data-action="rename-member" data-member="${member.id}">改名</button>
          ${member.id !== trip.currentMemberId ? `<button class="btn ghost" data-action="set-self" data-member="${member.id}">设为我</button>` : ""}
          <button class="icon-btn" data-action="delete-member" data-member="${member.id}" aria-label="删除成员">${icon("trash", 18)}</button>
        </div>`;
    })
    .join("");

  $app.innerHTML = `
    <div class="app-shell">
      <div class="topbar"><button class="icon-btn" data-action="back-trip" aria-label="返回">${icon("back", 22)}</button><h1>成员</h1></div>
      <main class="page">
        <div class="form-block">${rows}</div>
        <div class="form-block row">
          <input class="input grow" id="new-member-name" maxlength="12" placeholder="新成员名字" />
          <button class="btn primary" data-action="add-member">${icon("plus", 17)} 添加</button>
        </div>
      </main>
    </div>`;
}

function isMemberReferenced(trip, memberId) {
  for (const item of trip.items) {
    for (const expense of item.expenses) {
      if (expense.payerId === memberId || expense.participantIds.includes(memberId)) {
        return true;
      }
    }
  }
  return trip.completedTransfers.some((transfer) => transfer.fromId === memberId || transfer.toId === memberId);
}

function buildExpenseInputs(trip) {
  return [];
}

function openItemForm(itemId, dayIndex) {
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
  }
  state.draft = draft;
  state.view = "item";
  render();
}

function saveDraftItem() {
  const trip = currentTrip();
  const draft = state.draft;
  if (!trip || !draft) {
    return;
  }
  if (!draft.title.trim()) {
    toast("请填写行程名称");
    return;
  }
  if (draft.startTime && draft.endTime && draft.startTime > draft.endTime) {
    toast("结束时间不能早于开始时间");
    return;
  }
  for (const expense of draft.expenses) {
    if (expense.status === "paid" && expense.amountCents > 0 && (!expense.payerId || expense.participantIds.length === 0)) {
      toast("已支付的项目需要付款人和至少一位分摊人");
      return;
    }
  }
  const category = categoryById(draft.categoryId);
  if (category.id !== "play" && draft.expenses.length > 1) {
    draft.expenses = draft.expenses.slice(0, 1);
  }
  for (const expense of draft.expenses) {
    if (!expense.subName) {
      expense.subName = category.id === "play" ? "" : category.name;
    }
  }

  const index = trip.items.findIndex((item) => item.id === draft.id);
  if (index >= 0) {
    trip.items[index] = draft;
  } else {
    trip.items.push(draft);
  }
  saveState();
  state.draft = null;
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
  render();
}

function addExpense() {
  const trip = currentTrip();
  const category = categoryById(state.draft.categoryId);
  state.draft.expenses.push(newExpense(trip, category));
  render();
}

function removeExpense(index) {
  if (state.draft.expenses.length <= 1) {
    toast("至少保留一个费用项目");
    return;
  }
  state.draft.expenses.splice(index, 1);
  render();
}

function markTransfer(fromIndex, toIndex, amount) {
  const trip = currentTrip();
  const fromId = trip.members[fromIndex]?.id;
  const toId = trip.members[toIndex]?.id;
  if (!fromId || !toId) {
    return;
  }
  trip.completedTransfers.push({ id: uid(), fromId, toId, amountCents: amount, completedAt: Date.now() });
  saveState();
  renderSettlement();
}

function undoTransfer(index) {
  const trip = currentTrip();
  trip.completedTransfers.splice(index, 1);
  saveState();
  renderSettlement();
}

$app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) {
    return;
  }
  const action = target.dataset.action;
  const trip = currentTrip();

  if (action === "new-trip") {
    state.view = "tripForm";
    render();
  } else if (action === "back-list") {
    state.view = "list";
    render();
  } else if (action === "create-trip") {
    createTrip();
  } else if (action === "open-trip") {
    state.activeTripId = target.dataset.tripId;
    state.activeDay = 0;
    state.view = "trip";
    render();
  } else if (action === "delete-trip") {
    if (window.confirm("删除这个旅行及其全部账单？")) {
      state.trips = state.trips.filter((item) => item.id !== target.dataset.tripId);
      if (state.activeTripId === target.dataset.tripId) {
        state.activeTripId = state.trips[0]?.id || null;
      }
      saveState();
      render();
    }
  } else if (action === "set-day") {
    state.activeDay = Number(target.dataset.day);
    render();
  } else if (action === "open-members") {
    state.view = "members";
    render();
  } else if (action === "open-settlement") {
    state.view = "settlement";
    render();
  } else if (action === "back-trip") {
    state.view = "trip";
    render();
  } else if (action === "add-item" || action === "insert-item") {
    openItemForm(null, Number(target.dataset.day));
  } else if (action === "edit-item") {
    openItemForm(target.dataset.itemId, state.activeDay);
  } else if (action === "cancel-item") {
    state.draft = null;
    state.view = "trip";
    render();
  } else if (action === "save-item") {
    saveDraftItem();
  } else if (action === "delete-item") {
    if (window.confirm("删除这条行程？")) {
      const itemId = state.draft.id;
      trip.items = trip.items.filter((item) => item.id !== itemId);
      state.draft = null;
      saveState();
      state.view = "trip";
      render();
    }
  } else if (action === "set-category") {
    setCategory(target.dataset.category);
  } else if (action === "set-title") {
    state.draft.title = target.dataset.value;
    const input = document.getElementById("item-title");
    if (input) {
      input.value = target.dataset.value;
    }
  } else if (action === "add-expense") {
    addExpense();
  } else if (action === "remove-expense") {
    removeExpense(Number(target.dataset.expense));
  } else if (action === "set-mode") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.amountMode = target.dataset.mode;
    render();
  } else if (action === "set-status") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.status = target.dataset.status;
    render();
  } else if (action === "set-subname") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    expense.subName = target.dataset.value;
    const input = state.draft.expenses.length ? document.querySelector(`[data-field="subName"][data-expense="${target.dataset.expense}"]`) : null;
    if (input) {
      input.value = target.dataset.value;
    }
  } else if (action === "toggle-participant") {
    const expense = state.draft.expenses[Number(target.dataset.expense)];
    const memberId = target.dataset.member;
    if (expense.participantIds.includes(memberId)) {
      expense.participantIds = expense.participantIds.filter((id) => id !== memberId);
    } else {
      expense.participantIds.push(memberId);
    }
    render();
  } else if (action === "mark-transfer") {
    markTransfer(Number(target.dataset.from), Number(target.dataset.to), Number(target.dataset.amount));
  } else if (action === "undo-transfer") {
    undoTransfer(Number(target.dataset.index));
  } else if (action === "add-member") {
    addMember();
  } else if (action === "rename-member") {
    renameMember(target.dataset.member);
  } else if (action === "set-self") {
    trip.currentMemberId = target.dataset.member;
    saveState();
    render();
  } else if (action === "delete-member") {
    deleteMember(target.dataset.member);
  }
});

$app.addEventListener("change", (event) => {
  const field = event.target.dataset.field;
  const expenseIndex = event.target.dataset.expense;
  if (field && expenseIndex !== undefined && state.draft?.expenses[Number(expenseIndex)]) {
    const expense = state.draft.expenses[Number(expenseIndex)];
    if (field === "amount") {
      expense.amountCents = parseYuan(event.target.value);
    } else if (field === "payerId") {
      expense.payerId = event.target.value || null;
    } else if (field === "subName") {
      expense.subName = event.target.value;
    }
    return;
  }
  if (state.view === "item" && state.draft) {
    if (event.target.id === "item-title") {
      state.draft.title = event.target.value;
    } else if (event.target.id === "item-day") {
      state.draft.dayIndex = Number(event.target.value);
    } else if (event.target.id === "item-start") {
      state.draft.startTime = event.target.value;
    } else if (event.target.id === "item-end") {
      state.draft.endTime = event.target.value;
    } else if (event.target.id === "item-note") {
      state.draft.note = event.target.value;
    }
  }
});

function createTrip() {
  const name = document.getElementById("trip-name").value.trim();
  const startDate = document.getElementById("trip-start").value;
  const endDate = document.getElementById("trip-end").value;
  const selfName = document.getElementById("self-name").value.trim();
  if (!name) {
    toast("请填写旅行名称");
    return;
  }
  if (!startDate || !endDate || endDate < startDate) {
    toast("请检查起止日期");
    return;
  }
  if (!selfName) {
    toast("请填写本人是谁");
    return;
  }
  const memberId = uid();
  const trip = {
    id: uid(),
    name,
    startDate,
    endDate,
    currentMemberId: memberId,
    members: [{ id: memberId, name: selfName, isSelf: true }],
    items: [],
    completedTransfers: []
  };
  state.trips.push(trip);
  state.activeTripId = trip.id;
  state.activeDay = 0;
  saveState();
  state.view = "trip";
  render();
}

function addMember() {
  const input = document.getElementById("new-member-name");
  const name = input.value.trim();
  if (!name) {
    toast("请填写成员名字");
    return;
  }
  currentTrip().members.push({ id: uid(), name, isSelf: false });
  saveState();
  renderMembers();
}

function renameMember(memberId) {
  const member = memberById(currentTrip(), memberId);
  if (!member) {
    return;
  }
  const name = window.prompt("新名字", member.name);
  if (name && name.trim()) {
    member.name = name.trim();
    saveState();
    renderMembers();
  }
}

function deleteMember(memberId) {
  const trip = currentTrip();
  if (memberId === trip.currentMemberId) {
    toast("请先把本人切换给其他成员");
    return;
  }
  if (isMemberReferenced(trip, memberId)) {
    toast("该成员已有账单关联，不能删除");
    return;
  }
  trip.members = trip.members.filter((member) => member.id !== memberId);
  saveState();
  renderMembers();
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("Service worker registration failed", error));
  }
}

async function init() {
  loadState();
  try {
    if (typeof createCore === "function") {
      core = await createCore();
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
  registerServiceWorker();
}

init();
