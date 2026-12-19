// AgentLab console: give the agent a task, watch its trace step by step.

import { Agent } from './agent/agent';
import { createDefaultRegistry } from './agent/builtinTools';
import {
  formatConversationMarkdown,
  type ConversationMessage,
} from './agent/conversationExport';
import { formatEvalReport, runEvalSuite, type EvalCaseResult, type EvalSummary } from './agent/eval';
import { formatEvalReportMarkdown } from './agent/evalExport';
import {
  filterEvalResults,
  formatEvalFocusSummary,
  normalizeEvalFocus,
  type EvalFocusMode,
} from './agent/evalFocus';
import { formatEvalSearchSummary, searchEvalResults } from './agent/evalSearch';
import { MockModel } from './agent/mockModel';
import { runMultiAgent } from './agent/multiAgent';
import { OpenAiCompatibleModel } from './agent/openaiModel';
import {
  clearSessionFrom,
  loadSessionFrom,
  saveSessionTo,
} from './agent/session';
import {
  recordRunCost,
  summarizeRunCosts,
  type RunCostEntry,
} from './agent/costComparison';
import {
  formatCostSortLabel,
  formatCostSortSummary,
  orderRunCosts,
  toggleCostSortMode,
  type CostSortMode,
} from './agent/costSort';
import {
  clearRunCosts,
  clearableCostCount,
  formatCostClearLabel,
  formatCostClearSummary,
} from './agent/costClear';
import {
  formatShortcutHint,
  resolveShortcutAction,
} from './agent/shortcuts';
import { formatBudgetAlert } from './agent/budget';
import {
  formatSubAgentGroup,
  formatSubAgentGroups,
  groupSubAgentEvents,
  isRoleCollapsed,
  toggleCollapsedRole,
  type SubAgentTraceEvent,
} from './agent/subAgentGroups';
import {
  compareRunSnapshots,
  findLatestSameTaskPair,
  formatRunComparison,
  recordRunSnapshot,
  type RunSnapshot,
} from './agent/runComparison';
import { formatPlanReview } from './agent/planReview';
import { computeRunStats, formatRunStats } from './agent/stats';
import { formatSubAgentCostSummary, includeSubAgentSteps } from './agent/subAgentCost';
import { formatSubAgentDuration } from './agent/subAgentTiming';
import { formatToolDuration } from './agent/toolTiming';
import { BUILTIN_PROMPT_TEMPLATES } from './agent/templates';
import {
  formatTemplateSearchSummary,
  searchPromptTemplates,
} from './agent/templateSearch';
import {
  advanceStreamCharCount,
  formatStreamCharCount,
} from './agent/streamCharCount';
import { preserveInterruptedStream } from './agent/streamTrace';
import {
  formatAutoScrollSummary,
  shouldAutoScroll,
  toggleAutoScroll,
} from './agent/traceAutoScroll';
import {
  copyableAnswerText,
  formatAnswerCopyLabel,
  formatAnswerCopySummary,
} from './agent/answerCopy';
import {
  copyableSubAgentSummary,
  formatSubAgentCopyLabel,
  formatSubAgentCopySummary,
} from './agent/subAgentCopy';
import { countKbDocuments, formatKbCountSummary } from './agent/kbCount';
import {
  canClearCustomKnowledge,
  formatKbClearLabel,
  formatKbClearSummary,
} from './agent/kbClear';
import { formatTraceEventCount } from './agent/traceEventCount';
import {
  KNOWLEDGE_BASE,
  clearCustomKnowledge,
  listCustomKnowledge,
} from './agent/builtinTools';
import { formatToolCallPreview } from './agent/toolPreview';
import { formatKbPreviewSummary, makeKbPreview } from './agent/kbPreview';
import { createReplay, parseTrace, serializeTrace } from './agent/trace';
import { traceExportFileName } from './agent/traceExportName';
import {
  createReplayState,
  formatReplayProgress,
  formatReplaySpeed,
  formatReplayStatus,
  normalizeReplaySpeed,
  pauseReplay,
  playReplay,
  replayIntervalMs,
  replayProgress,
  stepReplay,
  tickReplay,
  type ReplaySpeed,
  type ReplayState,
} from './agent/replayControl';
import {
  matchesTraceFilter,
  normalizeTraceFilter,
  traceEventCategory,
  type TraceFilter,
} from './agent/traceFilter';
import {
  formatTraceSearchSummary,
  matchesTraceSearch,
  normalizeTraceQuery,
  traceEventSearchText,
} from './agent/traceSearch';
import type { ChatModel, TraceEvent } from './agent/types';
import { initParticles } from './particles';
import { renderMarkdown } from './markdown';
import './style.css';

const bgCanvas = document.getElementById('bg-particles');
if (bgCanvas) initParticles(bgCanvas as HTMLCanvasElement);

const BYOK_KEY = 'agentlab-byok-v1';

const SAMPLES = [
  '计算 (18 + 26) * 3 - 7',
  '计算 3 + 4，现在几点了？',
  '现在几点了？',
  '什么是 RAG？',
  '多 Agent 协作：什么是 RAG',
  '评测台：跑一遍内置任务集',
  '介绍一下工具调用',
  '你好，你能做什么？',
];

const modelKindEl = document.getElementById('model-kind') as HTMLSelectElement;
const byokFields = document.getElementById('byok-fields') as HTMLDivElement;
const baseUrlEl = document.getElementById('base-url') as HTMLInputElement;
const modelNameEl = document.getElementById('model-name') as HTMLInputElement;
const apiKeyEl = document.getElementById('api-key') as HTMLInputElement;
const samplesEl = document.getElementById('samples') as HTMLDivElement;
const templatesEl = document.getElementById('templates') as HTMLDivElement;
const toolTogglesEl = document.getElementById('tool-toggles') as HTMLDivElement;
const chatEl = document.getElementById('chat') as HTMLDivElement;
const traceEl = document.getElementById('trace') as HTMLDivElement;
const inputEl = document.getElementById('task-input') as HTMLInputElement;
const runBtn = document.getElementById('run-btn') as HTMLButtonElement;
const statusEl = document.getElementById('status') as HTMLDivElement;
const exportTraceBtn = document.getElementById('export-trace-btn') as HTMLButtonElement;
const exportConversationBtn = document.getElementById(
  'export-conversation-btn',
) as HTMLButtonElement;
const exportEvalBtn = document.getElementById('export-eval-btn') as HTMLButtonElement | null;
const clearSessionBtn = document.getElementById('clear-session-btn') as HTMLButtonElement;
const importTraceBtn = document.getElementById('import-trace-btn') as HTMLButtonElement;
const importTraceFile = document.getElementById('import-trace-file') as HTMLInputElement;
const modelStatusEl = document.getElementById('model-status') as HTMLSpanElement;
const traceSummaryEl = document.getElementById('trace-summary') as HTMLSpanElement;
const costComparisonEl = document.getElementById('cost-comparison') as HTMLDivElement;
const runComparisonEl = document.getElementById('run-comparison') as HTMLDivElement | null;
const evalFocusEl = document.getElementById('eval-focus') as HTMLDivElement | null;
const evalSearchInputEl = document.getElementById('eval-search-input') as HTMLInputElement | null;
const subAgentGroupsEl = document.getElementById('subagent-groups') as HTMLDivElement | null;
const traceSearchInputEl = document.getElementById('trace-search-input') as HTMLInputElement | null;
const traceSearchCountEl = document.getElementById('trace-search-count') as HTMLSpanElement | null;
const traceEmptyEl = document.getElementById('trace-empty') as HTMLDivElement | null;
const replayControlsEl = document.getElementById('replay-controls') as HTMLDivElement | null;
const replayToggleBtn = document.getElementById('replay-toggle-btn') as HTMLButtonElement | null;
const replayStepBtn = document.getElementById('replay-step-btn') as HTMLButtonElement | null;
const replayStatusEl = document.getElementById('replay-status') as HTMLSpanElement | null;
const replayProgressEl = document.getElementById('replay-progress') as HTMLSpanElement | null;
const replayProgressBarEl = document.getElementById('replay-progress-bar') as HTMLProgressElement | null;
const traceAutoScrollBtn = document.getElementById('trace-autoscroll-btn') as HTMLButtonElement | null;
const kbCountEl = document.getElementById('kb-count') as HTMLDivElement | null;
const kbClearBtn = document.getElementById('kb-clear-btn') as HTMLButtonElement | null;
const traceEventCountEl = document.getElementById('trace-event-count') as HTMLDivElement | null;

/** Day 40 · Knowledge-base count: show how many built-in and
 *  imported documents (and chunks) kb_search actually searches.
 *  Refreshed on every trace event so a kb_import during a run is
 *  reflected as soon as its result lands. */
function renderKbCount(): void {
  const custom = listCustomKnowledge();
  if (kbCountEl) {
    kbCountEl.textContent = formatKbCountSummary(
      countKbDocuments(KNOWLEDGE_BASE, custom),
    );
  }
  // Day 46 · The clear button follows the same refresh: enabled
  // (with the count) only while imported documents exist.
  if (kbClearBtn) {
    kbClearBtn.textContent = formatKbClearLabel(custom);
    kbClearBtn.disabled = !canClearCustomKnowledge(custom);
  }
}
renderKbCount();

/** Day 46 · One click clears every imported document; built-in
 *  notes stay searchable and the count line refreshes at once. */
kbClearBtn?.addEventListener('click', () => {
  const cleared = clearCustomKnowledge();
  renderKbCount();
  statusEl.textContent = formatKbClearSummary(cleared);
});

/** Day 37 · Trace auto-scroll: on by default; turning it off keeps
 *  the panel where the reader left it during replay / live runs. */
let traceAutoScroll = true;

function renderTraceAutoScroll(): void {
  if (!traceAutoScrollBtn) return;
  traceAutoScrollBtn.textContent = traceAutoScroll ? '自动滚动：开' : '自动滚动：关';
  traceAutoScrollBtn.setAttribute('aria-pressed', String(traceAutoScroll));
  traceAutoScrollBtn.title = formatAutoScrollSummary(traceAutoScroll);
}

traceAutoScrollBtn?.addEventListener('click', () => {
  traceAutoScroll = toggleAutoScroll(traceAutoScroll);
  renderTraceAutoScroll();
});
renderTraceAutoScroll();

/** UI v6 · Progressive disclosure: secondary controls (prompt
 *  templates + tool toggles on the left, export / import / clear
 *  on the right) live behind a small toggle, collapsed by default,
 *  so the first screen only shows what a newcomer needs. */
function wireDisclosure(toggleId: string, panelId: string): void {
  const toggle = document.getElementById(toggleId) as HTMLButtonElement | null;
  const panel = document.getElementById(panelId) as HTMLElement | null;
  if (!toggle || !panel) return;
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  });
}
wireDisclosure('advanced-toggle', 'advanced-panel');
wireDisclosure('trace-tools-toggle', 'trace-tools-panel');

/** Cost history of this session's normal runs (Day 17): every
 *  finished run appends one row, rendered as a small comparison
 *  table under the trace actions. Eval-bench and multi-agent runs
 *  produce no RunStats, so they stay out of the table. */
let runCostHistory: RunCostEntry[] = [];

/** Day 45 · Cost table order: chronological by default, or
 *  duration-descending so the slowest run sits on top. Sorting is
 *  only a view — `runCostHistory` keeps chronological order. */
let costSortMode: CostSortMode = 'chronological';

function renderCostComparison(): void {
  if (runCostHistory.length === 0) {
    costComparisonEl.hidden = true;
    costComparisonEl.innerHTML = '';
    return;
  }
  const summary = summarizeRunCosts(runCostHistory);
  const rows = orderRunCosts(runCostHistory, costSortMode)
    .map(
      (entry, i) =>
        `<tr><td title="${escapeHtml(entry.label)}">${i + 1}. ${escapeHtml(entry.label)}</td>` +
        `<td>${entry.stats.steps}</td><td>${entry.stats.toolCalls}</td>` +
        `<td>${entry.stats.toolErrors}</td><td>${entry.stats.durationMs} ms</td></tr>`,
    )
    .join('');
  costComparisonEl.innerHTML =
    `<div class="cost-comparison-title">历次运行对比 · 最近 ${summary.runs} 次 · ${formatCostSortSummary(costSortMode)} ` +
    `<button type="button" id="cost-sort-toggle">${formatCostSortLabel(costSortMode)}</button> ` +
    `<button type="button" id="cost-clear">${formatCostClearLabel(runCostHistory)}</button></div>` +
    `<table><thead><tr><th>任务</th><th>步数</th><th>工具</th><th>失败</th><th>耗时</th></tr></thead>` +
    `<tbody>${rows}</tbody>` +
    `<tfoot><tr><td>合计 · 平均步数 ${summary.averageSteps.toFixed(1)} · 平均耗时 ${summary.averageDurationMs} ms</td>` +
    `<td>${summary.totalSteps}</td><td>${summary.totalToolCalls}</td>` +
    `<td>${summary.totalToolErrors}</td><td>${summary.totalDurationMs} ms</td></tr></tfoot></table>`;
  costComparisonEl.hidden = false;
  document
    .getElementById('cost-sort-toggle')
    ?.addEventListener('click', () => {
      costSortMode = toggleCostSortMode(costSortMode);
      renderCostComparison();
    });
  document
    .getElementById('cost-clear')
    ?.addEventListener('click', () => {
      const cleared = clearableCostCount(runCostHistory);
      runCostHistory = clearRunCosts(runCostHistory);
      renderCostComparison();
      statusEl.textContent = formatCostClearSummary(cleared);
    });
}

/** Day 28 · Finished normal-run snapshots (task + final answer +
 *  cost); when the same task has run twice, the latest pair is
 *  rendered side by side under the cost table. */
let runSnapshots: RunSnapshot[] = [];

function renderRunComparison(): void {
  if (!runComparisonEl) return;
  const pair = findLatestSameTaskPair(runSnapshots);
  if (!pair) {
    runComparisonEl.hidden = true;
    runComparisonEl.innerHTML = '';
    return;
  }
  const lines = formatRunComparison(compareRunSnapshots(pair[0], pair[1])).split('\n');
  runComparisonEl.innerHTML =
    `<div class="cost-comparison-title">${escapeHtml(lines[0])}</div>` +
    lines.slice(1).map((l) => `<div>${escapeHtml(l)}</div>`).join('');
  runComparisonEl.hidden = false;
}

/** The most recent run's trace, for export (Day 5). */
let lastTrace: TraceEvent[] = [];

/** Day 44 · Trace event count: the panel shows the current
 *  trace's total event count. Refreshed on every trace event;
 *  filtering / searching only hides items and never shrinks it. */
function renderTraceEventCount(): void {
  if (!traceEventCountEl) return;
  traceEventCountEl.textContent = formatTraceEventCount(lastTrace);
}
renderTraceEventCount();

/** Which trace events the panel currently shows (Day 16). Filtering
 *  only hides rendered items; `lastTrace` always keeps everything,
 *  so export and replay are unaffected. */
let traceFilter: TraceFilter = 'all';

/** Keyword narrowing the trace panel (Day 19). Combined with the
 *  Day 16 category filter: an event shows only when it passes
 *  both. Search only hides rendered items; `lastTrace` always
 *  keeps everything, so export and replay are unaffected. */
let traceSearchQuery = '';

function applyTraceFilter(): void {
  const query = normalizeTraceQuery(traceSearchQuery);
  let total = 0;
  let visible = 0;
  for (const child of Array.from(traceEl.children)) {
    const item = child as HTMLElement;
    total += 1;
    const category = item.dataset.category;
    const passesFilter = traceFilter === 'all' || category === traceFilter;
    const passesSearch =
      query === '' || (item.dataset.searchText ?? '').includes(query);
    item.hidden = !(passesFilter && passesSearch);
    if (!item.hidden) visible += 1;
  }
  if (traceSearchCountEl) {
    traceSearchCountEl.textContent = formatTraceSearchSummary(
      traceSearchQuery,
      visible,
      total,
    );
  }
  for (const btn of Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-trace-filter]'),
  )) {
    btn.setAttribute(
      'aria-pressed',
      String(normalizeTraceFilter(btn.dataset.traceFilter) === traceFilter),
    );
  }
}

traceSearchInputEl?.addEventListener('input', () => {
  traceSearchQuery = traceSearchInputEl.value;
  applyTraceFilter();
});

for (const btn of Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-trace-filter]'),
)) {
  btn.addEventListener('click', () => {
    traceFilter = normalizeTraceFilter(btn.dataset.traceFilter);
    applyTraceFilter();
  });
}

/** Every visible bubble this session, in order, for the Markdown
 *  conversation export (Day 12). */
const chatLog: ConversationMessage[] = [];

/** Tools the user has disabled in the console (Day 13). Passed to the
 *  Agent on every run; calls to a disabled tool are skipped and the
 *  reason is fed back to the model. */
const disabledTools = new Set<string>();

/** Friendly Chinese names for the tool toggles (UI v6): the raw
 *  spec names are developer jargon, so the chip shows what the
 *  tool does in plain words and keeps the spec name in the title. */
const TOOL_FRIENDLY_NAMES: Record<string, string> = {
  calculator: '计算器',
  clock: '时钟',
  kb_search: '知识库检索',
  kb_import: '知识库导入',
};

function renderToolToggles(): void {
  toolTogglesEl.innerHTML = '';
  for (const spec of createDefaultRegistry().listSpecs()) {
    const disabled = disabledTools.has(spec.name);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip tool-toggle';
    chip.setAttribute('aria-pressed', String(disabled));
    chip.textContent = `${TOOL_FRIENDLY_NAMES[spec.name] ?? spec.name} · ${disabled ? '关' : '开'}`;
    chip.title = `${spec.name}：${spec.description}（点击${disabled ? '启用' : '禁用'}）`;
    chip.addEventListener('click', () => {
      if (disabledTools.has(spec.name)) disabledTools.delete(spec.name);
      else disabledTools.add(spec.name);
      renderToolToggles();
    });
    toolTogglesEl.appendChild(chip);
  }
}
renderToolToggles();

// Restore BYOK settings (key stays in this browser's localStorage only).
try {
  const saved = JSON.parse(localStorage.getItem(BYOK_KEY) ?? 'null') as {
    baseUrl?: string;
    model?: string;
    apiKey?: string;
  } | null;
  if (saved) {
    if (saved.baseUrl) baseUrlEl.value = saved.baseUrl;
    if (saved.model) modelNameEl.value = saved.model;
    if (saved.apiKey) apiKeyEl.value = saved.apiKey;
  }
} catch {
  // ignore corrupt saved settings
}

function currentModel(): ChatModel {
  if (modelKindEl.value === 'byok') {
    localStorage.setItem(
      BYOK_KEY,
      JSON.stringify({ baseUrl: baseUrlEl.value, model: modelNameEl.value, apiKey: apiKeyEl.value }),
    );
    return new OpenAiCompatibleModel({
      baseUrl: baseUrlEl.value.trim() || 'https://api.openai.com/v1',
      apiKey: apiKeyEl.value.trim(),
      model: modelNameEl.value.trim() || 'gpt-4o-mini',
    });
  }
  return new MockModel();
}

/** Top-bar model status: a glanceable readiness signal next to the
 *  model picker — demo, BYOK ready, or BYOK incomplete (and why). */
function syncModelStatus(): void {
  if (modelKindEl.value !== 'byok') {
    modelStatusEl.dataset.state = 'mock';
    modelStatusEl.textContent = '演示模型 · 零成本';
    return;
  }
  const missing: string[] = [];
  if (!baseUrlEl.value.trim()) missing.push('地址');
  if (!modelNameEl.value.trim()) missing.push('模型名');
  if (!apiKeyEl.value.trim()) missing.push('Key');
  if (missing.length === 0) {
    modelStatusEl.dataset.state = 'ready';
    modelStatusEl.textContent = `BYOK · ${modelNameEl.value.trim()}`;
  } else {
    modelStatusEl.dataset.state = 'warn';
    modelStatusEl.textContent = `BYOK · 未填${missing.join('/')}`;
  }
}

modelKindEl.addEventListener('change', () => {
  byokFields.hidden = modelKindEl.value !== 'byok';
  syncModelStatus();
});
for (const el of [baseUrlEl, modelNameEl, apiKeyEl]) {
  el.addEventListener('input', syncModelStatus);
}
syncModelStatus();

/** Persist the visible conversation + the most recent trace so a
 *  refresh restores them (Day 14). Storage failures (quota, private
 *  mode) must never break a run, so they are swallowed here. */
function persistSession(): void {
  try {
    saveSessionTo(localStorage, chatLog, lastTrace);
  } catch {
    // ignore: the console still works without a saved session
  }
}

/** Day 38 · One-click copy on answer bubbles: the button copies
 *  the original answer text (not the rendered HTML) via the
 *  clipboard API and reports the outcome in the status line. */
function addAnswerCopyButton(bubble: HTMLDivElement, text: string): void {
  const copyText = copyableAnswerText(text);
  if (copyText === null) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip chip-sm answer-copy-btn';
  btn.textContent = formatAnswerCopyLabel(copyText);
  btn.title = formatAnswerCopySummary(copyText);
  btn.addEventListener('click', () => {
    void navigator.clipboard
      .writeText(copyText)
      .then(() => {
        statusEl.textContent = formatAnswerCopySummary(copyText);
      })
      .catch(() => {
        statusEl.textContent = '复制失败：浏览器剪贴板不可用。';
      });
  });
  bubble.appendChild(btn);
}

/** Day 43 · One-click copy on sub-agent done cards: the button
 *  copies the sub-agent's summary verbatim (not the role /
 *  duration annotation around it) via the clipboard API and
 *  reports the outcome in the status line. */
function addSubAgentCopyButton(card: HTMLDivElement, role: string, summary: string): void {
  const copyText = copyableSubAgentSummary(summary);
  if (copyText === null) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip chip-sm subagent-copy-btn';
  btn.textContent = formatSubAgentCopyLabel(role, copyText);
  btn.title = formatSubAgentCopySummary(role, copyText);
  btn.addEventListener('click', () => {
    void navigator.clipboard
      .writeText(copyText)
      .then(() => {
        statusEl.textContent = formatSubAgentCopySummary(role, copyText);
      })
      .catch(() => {
        statusEl.textContent = '复制失败：浏览器剪贴板不可用。';
      });
  });
  card.appendChild(btn);
}

function renderBubble(role: 'user' | 'assistant', text: string): void {
  const div = document.createElement('div');
  div.className = `bubble ${role}`;
  // Assistant replies are Markdown (real models answer in it); the
  // renderer escapes first, so this innerHTML is safe. User text stays
  // literal.
  if (role === 'assistant') div.innerHTML = renderMarkdown(text);
  else div.textContent = text;
  if (role === 'assistant') addAnswerCopyButton(div, text);
  chatEl.appendChild(div);
  div.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function addBubble(role: 'user' | 'assistant', text: string): void {
  chatLog.push({ role, text });
  renderBubble(role, text);
  persistSession();
}

/** Day 26 · Sub-agent grouped review: sub-agent events of the
 *  current trace, folded per role into collapsed <details> blocks
 *  above the trace. A new run (a fresh `user` event) resets the
 *  groups; the flat trace items below stay exactly as before. */
let subAgentEvents: SubAgentTraceEvent[] = [];
let collapsedSubAgentRoles: string[] = [];

/** Day 42 · Stream character count: characters streamed so far in
 *  the current trace, so each fragment card can annotate the
 *  running total. A new run (a fresh `user` event, including the
 *  first event of an imported replay) resets it to zero. */
let streamCharsSoFar = 0;

function renderSubAgentGroups(): void {
  if (!subAgentGroupsEl) return;
  const groups = groupSubAgentEvents(subAgentEvents);
  if (groups.length === 0) {
    subAgentGroupsEl.hidden = true;
    subAgentGroupsEl.innerHTML = '';
    return;
  }
  subAgentGroupsEl.innerHTML =
    `<div class="cost-comparison-title">${escapeHtml(formatSubAgentGroups(groups))}</div>` +
    groups
      .map((group) => {
        const lines = group.events
          .map((e) =>
            e.type === 'subAgentStarted'
              ? `<div class="subagent-group-line">开始：${escapeHtml(e.instruction)}</div>`
              : `<div class="subagent-group-line">完成：${escapeHtml(e.summary)}</div>`,
          )
          .join('');
        const open = isRoleCollapsed(collapsedSubAgentRoles, group.role) ? '' : ' open';
        return `<details data-subagent-role="${escapeHtml(group.role)}"${open}><summary>${escapeHtml(formatSubAgentGroup(group))}</summary>${lines}</details>`;
      })
      .join('');
  subAgentGroupsEl.hidden = false;
  for (const details of Array.from(subAgentGroupsEl.querySelectorAll<HTMLDetailsElement>('details[data-subagent-role]'))) {
    details.addEventListener('toggle', () => {
      const role = details.dataset.subagentRole ?? '';
      const shouldBeCollapsed = !details.open;
      if (isRoleCollapsed(collapsedSubAgentRoles, role) !== shouldBeCollapsed) {
        collapsedSubAgentRoles = toggleCollapsedRole(collapsedSubAgentRoles, role);
      }
    });
  }
}

function addTrace(event: TraceEvent): void {
  renderKbCount();
  renderTraceEventCount();
  if (event.type === 'user') {
    subAgentEvents = [];
    collapsedSubAgentRoles = [];
    streamCharsSoFar = 0;
    renderSubAgentGroups();
  } else if (event.type === 'subAgentStarted' || event.type === 'subAgentDone') {
    if (!subAgentEvents.some((e) => e.role === event.role)) {
      collapsedSubAgentRoles = toggleCollapsedRole(collapsedSubAgentRoles, event.role);
    }
    subAgentEvents = [...subAgentEvents, event];
    renderSubAgentGroups();
  }
  if (traceEmptyEl) traceEmptyEl.hidden = true;
  const div = document.createElement('div');
  div.className = 'trace-item';
  div.dataset.category = traceEventCategory(event);
  div.dataset.searchText = traceEventSearchText(event).toLowerCase();
  if (!matchesTraceFilter(event, traceFilter) || !matchesTraceSearch(event, traceSearchQuery)) div.hidden = true;
  switch (event.type) {
    case 'user':
      traceSummaryEl.textContent = '';
      div.innerHTML = `<span class="t-tag user">任务</span> ${escapeHtml(event.content)}`;
      break;
    case 'modelReply':
      if (event.reply.type === 'text') {
        div.innerHTML = `<span class="t-tag model">步骤 ${event.step} · 模型</span> 直接回复（不调工具）`;
      } else if (event.reply.type === 'plan') {
        div.innerHTML =
          `<span class="t-tag model">步骤 ${event.step} · 模型</span> 先制定计划` +
          `<pre>${escapeHtml(event.reply.steps.map((s, i) => `${i + 1}. [ ] ${s}`).join('\n'))}</pre>`;
      } else {
        const calls = event.reply.type === 'toolCalls' ? event.reply.calls : [event.reply.call];
        div.innerHTML =
          `<span class="t-tag model">步骤 ${event.step} · 模型</span> 决定调用工具 ` +
          calls
            .map(
              (c) =>
                `<code>${escapeHtml(c.name)}</code> ${escapeHtml(formatToolCallPreview(c))}` +
                `<pre>${escapeHtml(JSON.stringify(c.args, null, 2))}</pre>`,
            )
            .join('');
      }
      break;
    case 'toolResult': {
      // Day 36 · kb_search hits are shown as a short preview first;
      // a long result can be expanded in place to the full fragment
      // text (the original result is kept untouched inside <details>).
      const kbPreview =
        event.call.name === 'kb_search' && !event.isError ? makeKbPreview(event.result) : null;
      div.innerHTML =
        `<span class="t-tag ${event.isError ? 'error' : 'tool'}">工具结果</span> ` +
        `<code>${escapeHtml(event.call.name)}</code> ${escapeHtml(formatToolDuration(event.durationMs))}` +
        (kbPreview && kbPreview.truncated
          ? `<div>${escapeHtml(formatKbPreviewSummary(kbPreview))}</div><pre>${escapeHtml(kbPreview.preview)}</pre>` +
            `<details><summary>展开看全文</summary><pre>${escapeHtml(kbPreview.fullText)}</pre></details>`
          : `<pre>${escapeHtml(event.result)}</pre>`);
      break;
    }
    case 'toolRetry':
      div.innerHTML =
        `<span class="t-tag error">工具重试</span> ` +
        `<code>${escapeHtml(event.call.name)}</code> 第 ${event.attempt} 次重试（上次失败：${escapeHtml(event.result)}）`;
      break;
    case 'toolDisabled':
      div.innerHTML =
        `<span class="t-tag error">工具禁用</span> ` +
        `<code>${escapeHtml(event.call.name)}</code> 已被禁用，本次调用跳过（${escapeHtml(event.result)}）`;
      break;
    case 'planCreated':
      div.innerHTML =
        `<span class="t-tag tool">计划</span> 共 ${event.steps.length} 步，开始逐步执行` +
        `<pre>${escapeHtml(event.steps.map((s, i) => `${i + 1}. [ ] ${s}`).join('\n'))}</pre>`;
      break;
    case 'planStepDone':
      div.innerHTML = `<span class="t-tag final">勾销计划</span> 第 ${event.index + 1} 步已完成：${escapeHtml(event.title)}`;
      break;
    case 'subAgentStarted':
      div.innerHTML = `<span class="t-tag model">子 Agent</span> ${escapeHtml(event.role)} 开始：${escapeHtml(event.instruction)}`;
      break;
    case 'subAgentDone':
      div.innerHTML = `<span class="t-tag final">子 Agent</span> ${escapeHtml(event.role)} 完成：${escapeHtml(event.summary)} · ${escapeHtml(formatSubAgentDuration(event.durationMs))}`;
      addSubAgentCopyButton(div, event.role, event.summary);
      break;
    case 'memoryCompressed':
      div.innerHTML =
        `<span class="t-tag tool">记忆压缩</span> 早期 ${event.summarizedCount} 条已摘要，保留最近 ${event.keptCount} 条` +
        `<pre>${escapeHtml(event.summary)}</pre>`;
      break;
    case 'planReview':
      div.innerHTML = `<span class="t-tag final">计划回看</span> ${escapeHtml(formatPlanReview(event.review))}`;
      break;
    case 'textDelta': {
      const streamCount = advanceStreamCharCount(streamCharsSoFar, event.delta);
      streamCharsSoFar = streamCount.totalChars;
      div.innerHTML =
        `<span class="t-tag model">流式片段</span> 第 ${event.step} 步 · 第 ${event.index + 1} 片 · ${escapeHtml(formatStreamCharCount(streamCount))}` +
        `<pre>${escapeHtml(event.delta)}</pre>`;
      break;
    }
    case 'runStats':
      // Run cost lives in the trace header summary, not as another
      // card competing with the steps (UI polish v5).
      traceSummaryEl.textContent = formatRunStats(event.stats);
      return;
    case 'budgetAlert':
      div.innerHTML = `<span class="t-tag error">预算提醒</span> ${escapeHtml(formatBudgetAlert(event.check))}`;
      break;
    case 'final':
      div.innerHTML = `<span class="t-tag final">完成</span> 已生成最终回答`;
      break;
    case 'stopped':
      div.innerHTML = `<span class="t-tag error">停止</span> ${escapeHtml(event.reason)}`;
      break;
  }
  traceEl.appendChild(div);
  applyTraceFilter();
  if (shouldAutoScroll(traceAutoScroll)) {
    div.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
}

/** Day 27 · The most recent eval-bench batch, kept so its report
 *  can be exported as Markdown after the run. Null until the bench
 *  has run once in this session. */
let lastEvalBatch: { results: EvalCaseResult[]; summary: EvalSummary } | null = null;

/** Day 29 · Eval failure focus: which slice of the last bench batch
 *  the panel shows — everything, or only the tasks that failed. */
let evalFocusMode: EvalFocusMode = 'all';

/** Day 41 · Eval result search: keyword narrowing the focused
 *  slice of the last batch; blank shows the whole slice. */
let evalSearchQuery = '';

function renderEvalFocus(): void {
  if (!evalFocusEl) return;
  for (const btn of Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-eval-focus]'),
  )) {
    btn.setAttribute(
      'aria-pressed',
      String(normalizeEvalFocus(btn.dataset.evalFocus) === evalFocusMode),
    );
  }
  if (!lastEvalBatch) {
    evalFocusEl.hidden = true;
    evalFocusEl.innerHTML = '';
    return;
  }
  const focused = filterEvalResults(lastEvalBatch.results, evalFocusMode);
  const visible = searchEvalResults(focused, evalSearchQuery);
  const lines = visible.map(
    (r) =>
      `<div>${r.correct ? '✓' : '✗'} ${escapeHtml(r.id)}：「${escapeHtml(r.prompt)}」工具 ${escapeHtml(r.actualTools.join(' + ') || '（无）')} · ${r.steps} 步${r.overStepLimit ? ` · 超过步数上限 ${r.maxSteps} 步` : ''}</div>`,
  );
  const searchLine = evalSearchQuery.trim()
    ? `<div>${escapeHtml(formatEvalSearchSummary(focused, evalSearchQuery))}</div>`
    : '';
  const emptyLine =
    visible.length === 0 && evalSearchQuery.trim()
      ? '<div>没有命中的任务，换个关键词试试。</div>'
      : '';
  evalFocusEl.innerHTML =
    `<div class="cost-comparison-title">${escapeHtml(formatEvalFocusSummary(lastEvalBatch.results, evalFocusMode))}</div>` +
    searchLine +
    lines.join('') +
    emptyLine;
  evalFocusEl.hidden = false;
}

for (const btn of Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-eval-focus]'),
)) {
  btn.addEventListener('click', () => {
    evalFocusMode = normalizeEvalFocus(btn.dataset.evalFocus);
    renderEvalFocus();
  });
}

evalSearchInputEl?.addEventListener('input', () => {
  evalSearchQuery = evalSearchInputEl.value;
  renderEvalFocus();
});

let running = false;
async function runTask(text: string): Promise<void> {
  const task = text.trim();
  if (!task || running) return;
  running = true;
  runBtn.disabled = true;
  addBubble('user', task);
  // Day 7 · Evaluation bench: a "评测台…" task runs the built-in task
  // set once through the demo model and reports tool-call accuracy.
  if (task.startsWith('评测台')) {
    const started = performance.now();
    lastTrace = [];
    try {
      lastTrace.push({ type: 'user', content: task });
      addTrace({ type: 'user', content: task });
      const suite = await runEvalSuite(async (prompt) => {
        const bench = new Agent(new MockModel(), createDefaultRegistry(), { disabledTools });
        return bench.run(prompt);
      });
      lastEvalBatch = { results: suite.results, summary: suite.summary };
      renderEvalFocus();
      const report = formatEvalReport(suite.results, suite.summary);
      lastTrace.push({ type: 'final', content: report });
      addTrace({ type: 'final', content: report });
      addBubble('assistant', report);
      statusEl.textContent = `评测台 · 工具调用正确率 ${Math.round(suite.summary.toolCallAccuracy * 100)}% · 平均 ${suite.summary.averageSteps.toFixed(1)} 步/任务 · 耗时 ${(performance.now() - started).toFixed(0)} ms`;
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      addBubble('assistant', `运行出错：${message}`);
      statusEl.textContent = `出错：${message}`;
    } finally {
      running = false;
      runBtn.disabled = false;
    }
    return;
  }
  // Day 6 · Multi-agent mode: a "多 Agent 协作：<主题>" task is handled
  // by the coordinator (researcher retrieves, writer composes) instead
  // of the single-agent loop.
  const teamPrefix = '多 Agent 协作：';
  if (task.startsWith(teamPrefix)) {
    const topic = task.slice(teamPrefix.length).trim();
    const started = performance.now();
    lastTrace = [];
    try {
      const emitTeam = (event: TraceEvent) => {
        lastTrace.push(event);
        addTrace(event);
      };
      emitTeam({ type: 'user', content: task });
      const team = await runMultiAgent(topic, emitTeam);
      // Day 32 · Sub-agent steps roll into the run cost: emit a
      // runStats event whose step count includes each completed
      // sub-agent, so the cost panel shows the team's real total.
      const teamStats = includeSubAgentSteps(
        computeRunStats(lastTrace, performance.now() - started),
        lastTrace,
      );
      emitTeam({ type: 'runStats', stats: teamStats });
      emitTeam({ type: 'final', content: team.draft });
      addBubble('assistant', team.draft);
      statusEl.textContent = `多 Agent 协作 · researcher 找到 ${team.findings.length} 条资料 · writer 已成文 · ${formatSubAgentCostSummary(lastTrace, teamStats)} · 耗时 ${(performance.now() - started).toFixed(0)} ms`;
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      addBubble('assistant', `运行出错：${message}`);
      statusEl.textContent = `出错：${message}`;
    } finally {
      running = false;
      runBtn.disabled = false;
    }
    return;
  }
  const model = currentModel();
  // Day 8 · Streaming: BYOK text arrives fragment by fragment — show it
  // in a live bubble (plain text while streaming), then swap in the
  // Markdown rendering of the final answer when the run completes.
  const stream: { el: HTMLDivElement | null; text: string } = { el: null, text: '' };
  const agent = new Agent(model, createDefaultRegistry(), {
    disabledTools,
    onTextDelta: (delta) => {
      stream.text += delta;
      if (!stream.el) {
        stream.el = document.createElement('div');
        stream.el.className = 'bubble assistant';
        chatEl.appendChild(stream.el);
      }
      stream.el.textContent = stream.text;
      stream.el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    },
  });
  const started = performance.now();
  lastTrace = [];
  try {
    const result = await agent.run(task, (event) => {
      lastTrace.push(event);
      addTrace(event);
    });
    runCostHistory = recordRunCost(runCostHistory, task, result.stats);
    renderCostComparison();
    runSnapshots = recordRunSnapshot(runSnapshots, task, result.finalText, result.stats);
    renderRunComparison();
    if (stream.el) {
      // The streamed bubble never went through addBubble, so record
      // its final text in the chat log here (Day 12).
      chatLog.push({ role: 'assistant', text: result.finalText });
      persistSession();
      stream.el.innerHTML = renderMarkdown(result.finalText);
      addAnswerCopyButton(stream.el, result.finalText);
    } else addBubble('assistant', result.finalText);
    statusEl.textContent = `模型：${model.name} · 步数：${result.steps} · 耗时 ${(performance.now() - started).toFixed(0)} ms`;
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    // Day 30 · Interrupted streaming: keep whatever already streamed
    // instead of deleting the bubble — mark it as unfinished and
    // record it in the chat log like a finished streamed bubble.
    const preserved = preserveInterruptedStream(stream.text);
    if (stream.el && preserved !== '') {
      stream.el.textContent = preserved;
      chatLog.push({ role: 'assistant', text: preserved });
      persistSession();
    } else {
      stream.el?.remove();
    }
    addBubble('assistant', `运行出错：${message}`);
    statusEl.textContent = `出错：${message}（检查 BYOK 设置或网络）`;
  } finally {
    running = false;
    runBtn.disabled = false;
  }
}

exportTraceBtn.addEventListener('click', () => {
  if (lastTrace.length === 0) {
    statusEl.textContent = '暂无可导出的轨迹，先运行一次任务。';
    return;
  }
  const blob = new Blob([serializeTrace(lastTrace)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = traceExportFileName();
  a.click();
  URL.revokeObjectURL(url);
  statusEl.textContent = `已导出轨迹：${lastTrace.length} 个事件 · ${a.download}`;
});

exportConversationBtn.addEventListener('click', () => {
  if (chatLog.length === 0 && lastTrace.length === 0) {
    statusEl.textContent = '暂无可导出的对话，先运行一次任务。';
    return;
  }
  const blob = new Blob([formatConversationMarkdown(chatLog, lastTrace)], {
    type: 'text/markdown',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agentlab-conversation.md';
  a.click();
  URL.revokeObjectURL(url);
  statusEl.textContent = `已导出对话 Markdown：${chatLog.length} 条消息 · ${lastTrace.length} 个轨迹事件`;
});

exportEvalBtn?.addEventListener('click', () => {
  if (!lastEvalBatch) {
    statusEl.textContent = '暂无可导出的评测报告，先运行一次评测台。';
    return;
  }
  const blob = new Blob(
    [formatEvalReportMarkdown(lastEvalBatch.results, lastEvalBatch.summary)],
    { type: 'text/markdown' },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agentlab-eval-report.md';
  a.click();
  URL.revokeObjectURL(url);
  statusEl.textContent = `已导出评测报告 Markdown：${lastEvalBatch.summary.passed}/${lastEvalBatch.summary.total} 个任务通过`;
});

clearSessionBtn.addEventListener('click', () => {
  try {
    clearSessionFrom(localStorage);
    statusEl.textContent = '已清除保存的会话存档，刷新后将重新开始。';
  } catch {
    statusEl.textContent = '清除会话存档失败：浏览器存储不可用。';
  }
});

// Day 24 · Replay control: an imported trace plays back on a
// timer instead of all at once, so it can be paused, resumed and
// stepped one event at a time. The pure replayControl state owns
// position / playing / done; this block owns only the timer.
let replayState: ReplayState | null = null;
let replayStepper: ReturnType<typeof createReplay> | null = null;
let replayTimer: ReturnType<typeof setInterval> | null = null;
// Day 33 · Playback speed: 0.5× / 1× / 2×, default 1×. The pure
// replayControl helpers own normalization and the interval math;
// this block only restarts the timer when the speed changes.
let replaySpeed: ReplaySpeed = 1;

function renderReplayControls(): void {
  if (!replayControlsEl || !replayState) return;
  renderTraceAutoScroll();
  replayControlsEl.hidden = false;
  if (replayStatusEl) {
    replayStatusEl.textContent = `${formatReplayStatus(replayState)} · ${formatReplaySpeed(replaySpeed)}`;
  }
  // Day 48 · Replay progress: shown / total, percent and a bar,
  // refreshed on every render so play, pause and single-step all
  // move it; the pure replayProgress helper owns the math.
  if (replayProgressEl) replayProgressEl.textContent = formatReplayProgress(replayState);
  if (replayProgressBarEl) replayProgressBarEl.value = replayProgress(replayState).percent;
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-replay-speed]')) {
    btn.setAttribute('aria-pressed', String(normalizeReplaySpeed(Number(btn.dataset.replaySpeed)) === replaySpeed));
  }
  if (replayToggleBtn) {
    replayToggleBtn.textContent = replayState.playing ? '暂停' : '继续';
    replayToggleBtn.disabled = replayState.done;
  }
  if (replayStepBtn) replayStepBtn.disabled = replayState.done;
}

function stopReplayTimer(): void {
  if (replayTimer !== null) {
    clearInterval(replayTimer);
    replayTimer = null;
  }
}

function startReplayTimer(): void {
  stopReplayTimer();
  replayTimer = setInterval(() => {
    if (!replayState || !replayStepper || !replayState.playing) return;
    const event = replayStepper.next();
    if (event !== undefined) addTrace(event);
    replayState = tickReplay(replayState);
    if (replayState.done) stopReplayTimer();
    renderReplayControls();
  }, replayIntervalMs(replaySpeed));
}

for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-replay-speed]')) {
  btn.addEventListener('click', () => {
    replaySpeed = normalizeReplaySpeed(Number(btn.dataset.replaySpeed));
    if (replayState?.playing) startReplayTimer();
    renderReplayControls();
  });
}

replayToggleBtn?.addEventListener('click', () => {
  if (!replayState || replayState.done) return;
  replayState = replayState.playing ? pauseReplay(replayState) : playReplay(replayState);
  if (replayState.playing) startReplayTimer();
  else stopReplayTimer();
  renderReplayControls();
});

replayStepBtn?.addEventListener('click', () => {
  if (!replayState || !replayStepper || replayState.done) return;
  stopReplayTimer();
  const event = replayStepper.next();
  if (event !== undefined) addTrace(event);
  replayState = stepReplay(replayState);
  renderReplayControls();
});

importTraceBtn.addEventListener('click', () => importTraceFile.click());
importTraceFile.addEventListener('change', () => {
  const file = importTraceFile.files?.[0];
  importTraceFile.value = '';
  if (!file) return;
  void file.text().then((text) => {
    try {
      const events = parseTrace(text);
      stopReplayTimer();
      traceEl.innerHTML = '';
      subAgentEvents = [];
      collapsedSubAgentRoles = [];
      renderSubAgentGroups();
      lastTrace = [...events];
      replayStepper = createReplay(events);
      replayState = playReplay(createReplayState(events.length));
      persistSession();
      renderReplayControls();
      startReplayTimer();
      statusEl.textContent = `已导入轨迹，开始回放：${events.length} 个事件（可暂停 / 单步）`;
    } catch (e) {
      statusEl.textContent = `导入失败：${e instanceof Error ? e.message : String(e)}`;
    }
  });
});

for (const sample of SAMPLES) {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'chip';
  chip.textContent = sample;
  chip.addEventListener('click', () => void runTask(sample));
  samplesEl.appendChild(chip);
}

// Day 15 · Prompt templates: clicking one only fills the input —
// the user edits the {placeholders} first, then runs it. Templates
// never run on click (that is what the sample tasks above do).
// Day 47 · Template search: the keyword box filters which chips
// are shown; a blank query shows the whole library again.
const templateSearchInputEl = document.getElementById(
  'template-search-input',
) as HTMLInputElement | null;
const templateSearchCountEl = document.getElementById(
  'template-search-count',
) as HTMLSpanElement | null;
function renderTemplates(query: string): void {
  templatesEl.replaceChildren();
  for (const template of searchPromptTemplates(BUILTIN_PROMPT_TEMPLATES, query)) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = template.label;
    chip.title = template.prompt;
    chip.addEventListener('click', () => {
      inputEl.value = template.prompt;
      inputEl.focus();
      // Select the first placeholder so editing starts right there.
      const start = template.prompt.indexOf('{');
      const end = template.prompt.indexOf('}');
      if (start >= 0 && end > start) inputEl.setSelectionRange(start, end + 1);
      statusEl.textContent = `已填入模板「${template.label}」，编辑后点运行。`;
    });
    templatesEl.appendChild(chip);
  }
  if (templateSearchCountEl) {
    templateSearchCountEl.textContent = formatTemplateSearchSummary(
      BUILTIN_PROMPT_TEMPLATES,
      query,
    );
  }
}
renderTemplates('');
templateSearchInputEl?.addEventListener('input', () => {
  renderTemplates(templateSearchInputEl.value);
});

runBtn.addEventListener('click', () => {
  const value = inputEl.value;
  inputEl.value = '';
  void runTask(value);
});
// Day 18 · Keyboard shortcuts: Ctrl/Cmd+Enter (and plain Enter)
// runs the task, Esc clears the input. The decision lives in the
// pure resolveShortcutAction helper, so IME compositions and
// modified Escapes never fire by accident.
const shortcutHintEl = document.getElementById('shortcut-hint');
if (shortcutHintEl) shortcutHintEl.textContent = formatShortcutHint();
inputEl.addEventListener('keydown', (e) => {
  const action = resolveShortcutAction(e);
  if (action === 'run') {
    e.preventDefault();
    const value = inputEl.value;
    inputEl.value = '';
    void runTask(value);
  } else if (action === 'clear') {
    e.preventDefault();
    const hadText = inputEl.value.length > 0;
    inputEl.value = '';
    if (hadText) statusEl.textContent = '已清空输入。';
  }
});

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// First paint: restore the saved session if there is one (Day 14) —
// bubbles and the last trace come back without re-running anything.
// With nothing saved, run the calculator sample so the trace is
// visible.
const restoredSession = loadSessionFrom(localStorage);
if (restoredSession && restoredSession.chat.length > 0) {
  for (const message of restoredSession.chat) {
    chatLog.push(message);
    renderBubble(message.role, message.text);
  }
  lastTrace = [...restoredSession.trace];
  for (const event of lastTrace) addTrace(event);
  statusEl.textContent = `已恢复上次会话：${restoredSession.chat.length} 条消息 · ${lastTrace.length} 个轨迹事件`;
} else {
  void runTask(SAMPLES[0]);
}
