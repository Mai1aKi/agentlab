# CHANGELOG · AgentLab 的生长记录

## Day 49 — 2026-12-18

成本表清空：成本对比历史可一键清空。

- 清空模块（`src/agent/costClear.ts`）：纯函数——`clearableCostCount` 只数带 stats 对象的真实成本行，坏条目跳过、非数组按空计；`canClearRunCosts` 与之同口径；`clearRunCosts` 返回全新空历史且不改原历史；`formatCostClearLabel` 渲染带次数的按钮标签（无记录时明说暂无可清空）；`formatCostClearSummary` 渲染一行清空结果（清了几次、下次运行重新记录 / 无记录无需清空，坏计数消毒归零）
- 控制台（`src/main.ts`）：成本对比表标题在排序按钮旁新增「清空成本对比（X 次）」按钮，点击一键清空本会话成本历史、表格随即隐藏，状态栏报清掉的次数；排序模式与轨迹数据不变，下一次运行重新开始记录
- 单元测试新增 5 个（共 330 个）：可清空计数只数真实行与坏条目跳过与非数组按空、可用判定同口径、清空返回新空数组且不改原历史、按钮标签两态、一行汇总与坏计数消毒

## Day 48 — 2026-12-17

回放进度：轨迹回放时显示已播 / 总事件进度。

- 进度模块（`src/agent/replayControl.ts`）：纯函数——`replayProgress` 把回放状态算成已播 / 总数 / 还剩 / 四舍五入百分比，状态先走与状态机同一套消毒（位置不超总数、剩余不为负、百分比不超 100），空回放全零不除零；`formatReplayProgress` 渲染一行「回放进度：已播 X/Y（Z%）· 还剩 W 个」，空回放明说暂无事件。此前 Day 24 的状态行只有位置 / 总数，没有百分比、剩余数与进度条
- 控制台（`src/main.ts` + `index.html`）：回放控制行在状态文案后新增原生 `<progress>` 进度条与一行进度文案，每次 `renderReplayControls` 同步刷新——播放、暂停、单步与播完都实时跟进；回放状态机、定时器与轨迹数据不变
- 单元测试新增 3 个（共 325 个）：已播 / 总数与剩余与百分比取整（2/5 为 40%、1/3 为 33%、播完 100%）、坏状态消毒（位置超总数钳制、负数归零、空回放全零）、一行汇总与空回放文案

## Day 47 — 2026-12-16

模板搜索：示例模板可按关键词过滤。

- 搜索模块（`src/agent/templateSearch.ts`）：纯函数——`normalizeTemplateQuery` 把查询修剪、合并空白并小写化（非字符串回落空查询）；`templateSearchText` 为每个模板拼出可搜文本（id / 标签 / 提示词正文 / 占位符名）；`matchesTemplateSearch` 大小写不敏感地判断命中，空查询命中一切；`searchPromptTemplates` 按原序保留命中模板、不改原库；`formatTemplateSearchSummary` 渲染一行命中计数（未输入关键词 / 命中 X/Y / 无命中 / 空库四态）
- 控制台（`src/main.ts` + `index.html`）：提示词模板工具条新增关键词输入框与命中计数，输入即时过滤模板 chip（复用轨迹搜索的输入框样式），清空输入恢复整库；无命中时计数行明说换个关键词；chip 点击填入与占位符选中行为不变
- 单元测试新增 6 个（共 322 个）：查询消毒（修剪 / 合并空白 / 小写 / 非字符串回落）、可搜文本含 id 与标签与正文与占位符、大小写不敏感与空查询全命中、按原序保留且不改原库且无命中为空、按占位符名查找、一行汇总四态

## Day 46 — 2026-12-15

知识库导入清空：导入的自定义文档可一键清空。

- 清空模块（`src/agent/kbClear.ts`）：纯函数——`clearableCustomCount` 只数带可用文本（`content` / `text` 两种形状，与 Day 40 计数同口径）的导入文档，坏条目跳过、非数组按空计；`canClearCustomKnowledge` 与之同口径决定按钮是否可用；`formatKbClearLabel` 渲染带篇数的按钮标签（无导入时明说暂无可清空）；`formatKbClearSummary` 渲染一行清空结果（清了几篇、内置不受影响 / 没有导入无需清空，坏计数消毒归零）
- 存储与控制台（`src/agent/builtinTools.ts` + `src/main.ts` + `index.html` + `src/style.css`）：`clearCustomKnowledge` 改为返回实际清掉的篇数（旧调用方忽略返回值不受影响）；知识库计数行下方新增「清空导入文档（X 篇）」按钮，随 Day 40 计数同一刷新节奏更新——运行中 `kb_import` 导入后立刻可点、无导入时禁用并明说暂无；点击一键清掉全部导入文档，计数行同步归零、状态栏报清掉的篇数，内置笔记照常可检索；禁用态 chip 新增变淡样式
- ROADMAP 清单打勾后只剩 2 件未完成，按规则补 5 件新的小条目（Day 49–53：成本表清空 / 模板占位符计数 / 回放回到开头 / 知识库导入标题列表 / 轨迹筛选计数）
- 单元测试新增 8 个（共 316 个）：可清空计数两种形状、坏条目与非数组跳过、不改原列表、可用判定与按钮标签两态、一行汇总与坏计数消毒、真实导入两篇后一键清空（返回篇数、导入内容搜不到、内置仍可搜、空清返回 0）

## Day 45 — 2026-12-14

成本表排序：成本对比表可按耗时从高到低排序。

- 排序模块（`src/agent/costSort.ts`）：纯函数——`sortRunCostsByDuration` 按清洗后的耗时降序排、并列保持原先后、坏耗时按 0 沉底、非数组按空表计且不改原历史；`orderRunCosts` 按模式取行，坏模式回落时间顺序；`toggleCostSortMode` / `normalizeCostSortMode` 管模式切换，`formatCostSortLabel` / `formatCostSortSummary` 渲染按钮标签与当前顺序一行说明
- 控制台（`src/main.ts`）：成本对比表标题新增排序切换按钮，默认按运行先后，点击切到耗时从高到低（最慢的运行置顶）再点切回；排序只是视图，历史记录仍按时间顺序保存，合计行不变
- 单元测试新增 6 个（共 308 个）：降序且不改原数组、并列保序、坏耗时沉底、按模式取行与坏模式回落、模式归一与切换、标签与汇总两态

## Day 44 — 2026-12-13

轨迹事件计数：轨迹面板显示当前轨迹的事件总数。

- 计数模块（`src/agent/traceEventCount.ts`）：纯函数——`countTraceEvents` 只数带非空字符串 `type` 的真实事件，空条目 / 非对象 / 坏 `type` 一律跳过，非数组按空轨迹计 0，坏数据不会把总数撑出假数字；`hasTraceEvents` 与之同口径；`formatTraceEventCount` 渲染一行「轨迹事件：共 X 个」，空轨迹明说暂无
- 控制台（`src/main.ts` + `index.html`）：轨迹面板新增「轨迹事件」计数行，启动即显示，之后每条轨迹事件渲染时同步刷新——普通运行、多 Agent、评测台、导入回放与会话恢复都跟得上；计数是整条轨迹的总数，Day 16 筛选与 Day 19 搜索只隐藏条目、不缩减计数；轨迹数据与导出格式不变
- 单元测试新增 6 个（共 302 个）：整条轨迹计数、空轨迹为零、非数组按空计、坏条目跳过、不改原轨迹、一行汇总两态

## Day 43 — 2026-12-12

子 Agent 结果复制：子 Agent 小结可一键复制原文。

- 复制模块（`src/agent/subAgentCopy.ts`）：纯函数——`copyableSubAgentSummary` 只放行非空白的真实字符串且原样返回（Markdown 源码与首尾空白都不改写，复制的是子 Agent 小结原文而不是轨迹卡片上渲染的角色 / 耗时标注），空串 / 纯空白 / 非字符串一律返回 null，坏值不会把垃圾送上剪贴板；`canCopySubAgentSummary` 与之同口径；`normalizeSubAgentCopyRole` 把角色名修剪后用于标签，空白 / 非字符串回落「子 Agent」；`formatSubAgentCopyLabel` / `formatSubAgentCopySummary` 渲染带角色的按钮标签与一行汇总（已复制时带角色与字数、无内容时明说暂无）
- 控制台（`src/main.ts` + `src/style.css`）：轨迹面板的子 Agent 完成卡片下方新增小号「复制 <角色> 小结」按钮，点击走剪贴板 API 写入小结原文，成功后状态栏报已复制的角色与字数、失败时明说剪贴板不可用；子 Agent 开始卡片与空小结不带按钮；轨迹数据、分组回看与导出格式不变
- 单元测试新增 6 个（共 296 个）：小结原文原样（含 Markdown 与首尾空白）、空 / 纯空白 / 非字符串不可复制、可复制判定同口径、角色名修剪与坏角色回落、按钮标签带角色与无内容两态、一行汇总带角色与字数与无内容回落

## Day 42 — 2026-12-11

流式字数统计：流式回答在轨迹里标注已生成字数。

- 字数模块（`src/agent/streamCharCount.ts`）：纯函数——`countStreamChars` 按 Unicode 码点计字（emoji 与生僻字算一字而非两个 UTF-16 单元，空白算内容，非字符串计 0）；`normalizeStreamCharTotal` 消毒跨片段携带的累计值（有限非负数向下取整，其余回落 0，坏值不会把计数毒死）；`advanceStreamCharCount` 以一片推进累计并同时给出本片字数与已生成总数；`formatStreamCharCount` 渲染一行「本片 X 字 · 已生成 Y 字」标注
- 控制台（`src/main.ts`）：每张流式片段轨迹卡片在步数与片序后多一行字数标注，累计随片段到达逐片增长；新任务的 `user` 事件把累计清零，导入轨迹回放与会话恢复同样从首个 `user` 事件重新累计；流式气泡、轨迹数据与导出格式不变
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 44–48：轨迹事件计数、成本表排序、知识库导入清空、模板搜索、回放进度）
- 单元测试新增 6 个（共 290 个）：片段计字含空白、码点口径（emoji / 生僻字算一字）、非字符串计 0、累计值消毒、逐片推进累计与一行标注、坏累计值从零重启

## Day 41 — 2026-12-10

评测结果搜索：评测结果可按关键词只看命中的任务。

- 搜索模块（`src/agent/evalSearch.ts`）：纯函数——`normalizeEvalQuery` 把查询修剪、合并空白并小写化（非字符串回落空查询）；`evalResultSearchText` 为每条结果拼出可搜文本（任务 id / 提示词 / 期望与实际工具 / 通过·未通过文案 / 步数，超步数上限时带上上限文案）；`matchesEvalSearch` 大小写不敏感地判断命中，空查询命中一切；`searchEvalResults` 按原序保留命中任务、不改原批次；`formatEvalSearchSummary` 渲染一行命中计数（未输入关键词 / 命中 X/Y / 无命中 / 空批次四态）
- 控制台（`src/main.ts` + `index.html`）：评测聚焦行新增关键词输入框，输入即时过滤评测结果区，与 Day 29 的失败聚焦叠加（先聚焦、再搜索，两者都通过才显示）；有关键词时结果区多一行命中汇总，无命中时明说换个关键词；清空输入恢复整批；跑批报告气泡与评测报告导出不变，仍基于完整批次
- 单元测试新增 6 个（共 284 个）：查询消毒（修剪 / 合并空白 / 小写 / 非字符串回落）、可搜文本含 id 与提示词与工具与通过文案、大小写不敏感与空查询全命中、按原序保留且不改原批次且与失败聚焦叠加、超步数上限文案可搜、一行汇总四态

## Day 40 — 2026-12-09

知识库文档计数：控制台显示内置与导入文档的片段总数。

- 计数模块（`src/agent/kbCount.ts`）：纯函数——`countKbDocuments` 分别统计内置与导入两侧的文档数与片段数并给出合计，片段数走与检索索引同一套 `chunkText` 切分（`content` 与 `text` 两种文档形状都认），无可用文本的条目整条跳过、非数组一侧按空计，坏数据不会把计数撑出假数字
- 控制台（`src/main.ts` + `index.html`）：轨迹面板新增「知识库」计数行，启动即显示一行汇总（内置篇数 / 片段数 · 导入篇数 / 片段数 · 共计）；每条轨迹事件渲染时同步刷新，运行中经 `kb_import` 导入新文档后计数立刻跟上；检索行为与轨迹数据不变
- 单元测试新增 7 个（共 278 个）：两侧文档与片段计数及合计、长文档多片段切分口径、`text` 形状文档、坏条目与非数组跳过、空库全零、真实知识库计数与导入后增量、一行汇总两态

## Day 39 — 2026-12-08

轨迹导出文件名带日期：导出文件名带上当天日期方便归档。

- 文件名模块（`src/agent/traceExportName.ts`）：纯函数——`traceExportDateStamp` 把导出时刻渲染为 UTC 的 `YYYY-MM-DD`（与轨迹文件内的 ISO `exportedAt` 戳同口径，零填充），可接受 Date / ISO 字符串 / 时间戳，坏日期一律回落 epoch 日 `1970-01-01`，不会把 “Invalid Date” 写进文件名；`traceExportFileName` 拼出 `agentlab-trace-YYYY-MM-DD.json`；`formatTraceExportSummary` 渲染一行导出文件名说明
- 控制台（`src/main.ts`）：轨迹导出按钮的下载名改走 `traceExportFileName()`，同一天多次导出同名、跨天自动分开归档，不再互相覆盖同一个 `agentlab-trace.json`；状态栏同步报事件数与实际文件名；轨迹内容、导入回放与对话 / 评测导出文件名不变
- 单元测试新增 5 个（共 271 个）：Date 的 UTC 日期戳与零填充、ISO 字符串与时间戳同口径、带日期文件名拼接、坏日期回落 epoch 日、一行汇总与无参默认今天的文件名形状

## Day 38 — 2026-12-07

回答一键复制：最终回答气泡可一键复制原文。

- 复制模块（`src/agent/answerCopy.ts`）：纯函数——`copyableAnswerText` 只放行非空白的真实字符串且原样返回（Markdown 源码与首尾空白都不改写，复制的是模型原文而不是渲染后的 HTML），空串 / 纯空白 / 非字符串一律返回 null，坏值不会把垃圾送上剪贴板；`canCopyAnswer` 与之同口径；`formatAnswerCopyLabel` / `formatAnswerCopySummary` 渲染按钮标签与一行汇总（已复制时带字数、无内容时明说暂无）
- 控制台（`src/main.ts` + `src/style.css`）：助手气泡下方新增小号「复制回答」按钮，点击走剪贴板 API 写入原文，成功后状态栏报已复制字数、失败时明说剪贴板不可用；用户气泡与空回答不带按钮；流式回答定稿后同样补上按钮，会话恢复重绘的气泡也自带按钮
- 单元测试新增 5 个（共 266 个）：原文原样（含 Markdown 与首尾空白）、空 / 纯空白 / 非字符串不可复制、可复制判定同口径、按钮标签两态、一行汇总带字数与无内容回落

## Day 37 — 2026-12-06

轨迹自动滚动开关：轨迹回放时可暂停面板自动滚动。

- 自动滚动模块（`src/agent/traceAutoScroll.ts`）：纯函数——`normalizeAutoScroll` 默认开、只有显式 `false` 才关，缺失 / 非布尔等坏值一律回落开，坏配置不会把面板冻在意外状态；`shouldAutoScroll` 决定新轨迹条目是否滚动入视；`toggleAutoScroll` 先消毒再翻转；`formatAutoScrollSummary` 渲染一行开 / 关两态说明
- 控制台（`src/main.ts` + `index.html`）：回放控制行新增「自动滚动：开 / 关」切换按钮（`aria-pressed` 同步、悬停提示为一行汇总）；`addTrace` 只在开关打开时才 `scrollIntoView`，关掉后回放与实时运行的新条目都不再抢滚动，读者可停在早先步骤慢慢看；轨迹数据、筛选与搜索不变
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 39–43：轨迹导出文件名带日期 / 知识库文档计数 / 评测结果搜索 / 流式字数统计 / 子 Agent 结果复制）
- 单元测试新增 4 个（共 261 个）：默认开与只有显式 false 才关、是否滚动的判定、翻转（含坏值按开处理与来回翻转）、一行汇总两态与坏值回落

## Day 36 — 2026-12-05

知识库片段预览：kb_search 命中片段可展开看全文。

- 预览模块（`src/agent/kbPreview.ts`）：纯函数——`sanitizeKbPreviewChars` 只认正的有限数（小数向下取整），缺失 / 非正 / 非数字一律回落默认 60 字，坏配置不会把片段藏空；`makeKbPreview` 把片段拆成预览 / 全文两份（短片段原样通过、长片段截到上限加省略号、非字符串按空片段处理），全文永不改写，展开看到的就是模型实际收到的原文；`kbHitPreviewKey` 用「标题 + 1 起的片段号」给每个命中一个稳定键，坏标题回落占位；`toggleKbHitExpanded` / `isKbHitExpanded` 纯函数维护展开集合（不可变切换、空白键忽略）；`formatKbPreviewSummary` 渲染一行可展开 / 已完整显示两态
- 控制台（`src/main.ts`）：轨迹面板的 kb_search 工具结果先只显示 60 字预览与一行预览汇总，长结果下方带一个原生 `<details>`「展开看全文」，展开即见完整片段原文；短结果与其它工具结果、出错结果仍按原样整段显示，模型回喂与轨迹数据不变
- 单元测试新增 7 个（共 257 个）：上限消毒（取整 / 坏值回落默认）、短片段原样与恰达上限不截断、长片段截断加省略号且全文保留、非字符串按空片段、命中键 1 起与坏标题回落、展开集合不可变切换与空白键忽略、一行汇总两态、真实 kb_search 命中可预览且可展开回全文

## Day 35 — 2026-12-04

评测步数上限：评测任务可设最大步数，超限判未通过。

- 步数上限模块（`src/agent/evalStepLimit.ts`）：纯函数——`sanitizeEvalStepLimit` 只认正的有限数（小数向下取整），缺失 / 非正 / 非数字一律视为未设上限，坏配置不会把所有任务误判失败；`sanitizeEvalSteps` 把实际步数消毒为非负整数（坏值归零）；`isOverEvalStepLimit` 严格超过才算超限，恰好等于上限仍通过；`formatEvalStepLimitSummary` 渲染一行未设上限 / 未超 / 已超三态
- 评测评分（`src/agent/eval.ts`）：`EvalTask` 新增可选 `maxSteps`，`EvalCaseResult` 新增 `maxSteps` 与 `overStepLimit`；`evaluateRun` 改为工具调用全对且未超步数上限才算通过；内置 5 个任务各设上限（单工具 2 步、组合 3 步、直答 1 步，与演示模型的实际步数对齐）；跑批报告里超限任务的行尾标注「超过步数上限 X 步」
- 控制台与导出（`src/main.ts` + `src/agent/evalExport.ts`）：评测聚焦列表的超限任务同步标注超过的上限；评测报告 Markdown 的结果列对超限任务写明「未通过（超过步数上限 X 步）」，与工具答错的未通过区分开
- 单元测试新增 7 个（共 250 个）：上限消毒（取整 / 坏值视为未设）、步数消毒、恰达上限不算超与无上限不判超、工具全对但超限判未通过、未设 / 坏上限时只按工具判、一行汇总三态、内置任务都带上限且真实演示模型跑批仍全数通过且无一超限

## Day 34 — 2026-12-03

子 Agent 耗时统计：每个子 Agent 的完成事件标注本次耗时。

- 耗时模块（`src/agent/subAgentTiming.ts`）：复用 Day 20 工具计时的消毒 / 测量 / 格式化（坏值归零、小数取整、时钟倒退按 0 计）；`collectSubAgentDurations` 按轨迹顺序收集已完成子 Agent 的角色与耗时（只开始未完成的不算、无耗时字段的旧轨迹按 0 ms）；`formatSubAgentTimingSummary` 渲染一行各角色耗时汇总（无已完成子 Agent 时明说暂无）
- 类型与协作（`src/agent/types.ts` + `src/agent/multiAgent.ts`）：`subAgentDone` 事件新增可选 `durationMs`（旧轨迹仍合法）；`runMultiAgent` 新增可注入时钟参数（默认 `performance.now`），researcher 与 writer 各自从开始计时、完成事件带上本次耗时，事件顺序与小结文案不变
- 控制台与导出（`src/main.ts` + `src/agent/conversationExport.ts` + `src/agent/traceSearch.ts`）：轨迹面板的子 Agent 完成行在小结后标注「耗时 X ms」；对话导出同步标注（旧轨迹无此字段时不标注）；轨迹搜索的可搜文本带上 `durationMs` 数值
- 单元测试新增 6 个（共 243 个）：耗时消毒、起止测量与时钟倒退归零、一行格式化与缺失耗时回落、按序收集已完成耗时与旧事件 0 ms、一行汇总两态、注入时钟下 researcher 30 ms / writer 50 ms 分别钉住

## Day 33 — 2026-12-02

回放速度切换：轨迹回放可切换 0.5× / 1× / 2× 速度。

- 速度模块（`src/agent/replayControl.ts`）：纯函数——`REPLAY_SPEEDS` 只列 0.5 / 1 / 2 三档；`normalizeReplaySpeed` 把未知值（非数字 / 不支持的倍数）一律回落 1×，坏值既不会卡死也不会刷屏；`replayIntervalMs` 按基准间隔 350 ms 除以速度算定时器间隔（0.5× 为 700 ms、2× 为 175 ms）；`formatReplaySpeed` 渲染一行速度标签；Day 24 的回放状态形状不变
- 控制台（`src/main.ts` + `index.html`）：回放控制行新增 0.5× / 1× / 2× 三档切换按钮（当前档高亮）；播放中切换立即以新间隔重启定时器，暂停中切换只记下速度、下次播放生效；状态文案同步带上当前速度；单步前进与暂停 / 继续行为不变
- 单元测试新增 3 个（共 237 个）：三档清单与坏值回落 1×、按速度推导定时器间隔、一行速度标签与坏值回落

## Day 32 — 2026-12-01

多 Agent 成本汇总：子 Agent 的步数并入运行成本统计。

- 汇总模块（`src/agent/subAgentCost.ts`）：纯函数——`countSubAgentSteps` 数轨迹里已完成的子 Agent（每个 `subAgentDone` 算一步，只开始未完成的不算，其它事件不算）；`includeSubAgentSteps` 把子 Agent 步数并入一份 `RunStats` 返回新对象（不改入参，四个字段先消毒为非负整数，坏值不会漏进合并结果）；`formatSubAgentCostSummary` 渲染一行汇总（子 Agent 步数与并入后的总步数，无已完成子 Agent 时明说无成本并入）
- 控制台（`src/main.ts`）：多 Agent 运行结束时先用 Day 10 的 `computeRunStats` 从轨迹与实测耗时算基础成本，再并入子 Agent 步数，并以 `runStats` 轨迹事件发出——轨迹面板的运行成本行显示的是团队合并后的总步数，不再是误导性的 0；状态行同步带上子 Agent 成本汇总一行；普通单 Agent 运行的成本口径不变
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 34–38：子 Agent 耗时统计 / 评测步数上限 / 知识库片段预览 / 轨迹自动滚动开关 / 回答一键复制）
- 单元测试新增 6 个（共 234 个）：已完成子 Agent 逐步计数、只开始未完成不计数与空轨迹、并入步数且不改入参、坏统计字段消毒、一行汇总两态（已并入 / 无并入）、真实多 Agent 运行轨迹的基础步数 0 并入后为 2

## Day 31 — 2026-11-30

工具参数预览：工具调用在轨迹里先给一行参数摘要。

- 预览模块（`src/agent/toolPreview.ts`）：纯函数——`formatToolArgValue` 把单个参数值压成短文本（字符串折叠空白、数字 / 布尔 / null 直出、数组与对象走紧凑 JSON、undefined 与非有限数等坏值渲染为 `—`，每个值上限 24 字超出截断）；`formatToolCallPreview` 渲染一行 `工具名(参数=值, …)`（无参数明说「无参数」、空名回落「未知工具」、非对象参数袋按无参数处理，整行上限 80 字超出截断）；`collectToolCallPreviews` 按轨迹顺序收集每次模型回复里的全部工具调用预览（一轮多调用逐个一条）；`formatToolPreviewSummary` 渲染一行汇总（无工具调用时明说没有）
- 控制台（`src/main.ts`）：轨迹面板的模型工具调用条目在完整参数 JSON 代码块之前先给一行参数预览——工具名旁就是 `formatToolCallPreview` 的一行摘要，先扫一眼就知道这步要用什么参数调什么工具，要看全量参数再往下看原有 JSON 块；文本 / 计划回复与其它轨迹条目不变
- 单元测试新增 6 个（共 228 个）：参数值紧凑格式化与长值截断、一行预览的参数顺序、无参数明说与坏名 / 坏参数袋回落、整行上限截断、从轨迹按序逐个收集预览（含一轮多调用与文本回复跳过）、一行汇总与无调用明说

## Day 30 — 2026-11-29

流式中断保留：流式输出中断时保留已生成片段并标注未完成。

- 中断保留（`src/agent/streamTrace.ts`）：纯函数——`STREAM_INTERRUPTED_NOTE` 是中断标注文案（写明以上为未完成片段）；`preserveInterruptedStream` 把已生成文本原样保留、标注另起一行附在下方（空白也是流式内容、照样保留），还没生成任何片段（空串 / 非字符串）时返回空串、不编造内容；`formatInterruptedStreamSummary` 渲染一行摘要（已保留字数 / 没有已生成片段可保留）
- 控制台（`src/main.ts`）：运行出错时不再直接删掉流式气泡——已有片段时气泡改显示「已生成片段 + 中断标注」，并像正常流式回答一样记入对话记录与会话存档，随后的出错气泡照常出现；还没生成片段时仍按原行为移除空的气泡
- 单元测试新增 5 个（共 222 个）：中断片段原样保留并附未完成标注、无片段时不保留（空串 / 非字符串）、空白片段照样保留、一行摘要（有字数 / 无片段两态）、从轨迹片段拼出的文本同样可保留

## Day 29 — 2026-11-28

评测失败聚焦：评测结果可只看未通过任务。

- 聚焦模块（`src/agent/evalFocus.ts`）：纯函数——`EVAL_FOCUS_MODES` 列出全部 / 只看未通过两档；`normalizeEvalFocus` 把未知模式回落全部，坏模式不会把结果藏空；`countFailedEvalResults` 只数未通过任务；`filterEvalResults` 按档按原序保留结果并返回新数组、不改原批次；`formatEvalFocusSummary` 渲染一行摘要（全部档报总数与未通过数、失败档报只看未通过 X/Y、全部通过时明说暂无未通过、空批次明说先跑评测台）
- 控制台（`src/main.ts` + `index.html`）：轨迹面板新增「评测聚焦」两档切换与「评测聚焦」结果区——评测台跑批后逐条列出当前档的任务（✓/✗、提示词、实际工具与步数），切到「只看未通过」只剩失败任务，全部通过时只显示一行明说；还没跑过评测台时结果区隐藏；原跑批报告气泡与评测报告导出不变，仍基于完整批次
- 单元测试新增 6 个（共 217 个）：两档清单与标签、未知模式回落全部、未通过计数、失败档按原序只留失败且不改原批次、全部档与坏模式全保留与空批次、一行摘要四态（全部 / 失败聚焦 / 全部通过 / 空批次）

## Day 28 — 2026-11-27

双运行对比：同一任务两次运行的最终回答与成本并排回看。

- 对比模块（`src/agent/runComparison.ts`）：纯函数——`recordRunSnapshot` 把已完成运行（任务 + 最终回答 + 成本，复用 Day 17 的 `sanitizeRunStats` 消毒）不可变地追加进快照史（上限 20 条，空白任务忽略、任务文本折叠空白）；`findLatestSameTaskPair` 从末尾找最近一对同任务运行（返回较早/较晚一对，无则 null）；`compareRunSnapshots` 算有符号成本差（步数 / 工具调用 / 失败 / 耗时，均为第二次 − 第一次）与回答是否相同（trim 后比较）；`formatRunComparison` 渲染任务、两次回答、两次成本与一行差异结论，null 时明说暂无对比
- 控制台（`src/main.ts` + `index.html`）：普通运行结束后追加一条快照；成本表下方新增「双运行对比」区——有同任务一对时并排显示两次回答与成本及差异行，没有时隐藏；评测台与多 Agent 运行不产生快照、不进对比
- 单元测试新增 6 个（共 211 个）：任务规范化与不可变记录与空白忽略、快照史上限、最近同任务对查找与无对为 null、回答相同判定与有符号差值、并排格式化含差异行、null 占位文案

## Day 27 — 2026-11-26

评测报告导出：评测台跑批报告可一键导出为 Markdown。

- 导出模块（`src/agent/evalExport.ts`）：纯函数 `formatEvalReportMarkdown`——把一次跑批的结果与汇总渲染成一份独立 Markdown：标题 + 导出时间（可注入以便测试，坏时间回落 epoch 而不是打印 Invalid Date）、「汇总」小节（任务总数 / 正确数与正确率 / 总步数与平均步数 / 工具调用总数）、「逐任务结果」表格（逐行列提示词、期望工具、实际工具、步数与 ✓/✗ 结论，无工具时写「（无）」）；表格单元格消毒——竖线转义、换行压平，提示词里带 `|` 或换行也不会撑破表格；零结果时渲染明确占位行而不是空表
- 控制台（`src/main.ts` + `index.html`）：评测台跑批后把最近一次跑批结果存入会话内 `lastEvalBatch`；轨迹工具区新增「导出评测报告 Markdown」按钮，点击下载 `agentlab-eval-report.md` 并在状态栏报通过数；还没跑过评测台时只提示先运行一次，不下载空文件
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 29–33：评测失败聚焦 / 流式中断保留 / 工具参数预览 / 多 Agent 成本汇总 / 回放速度切换）
- 单元测试新增 5 个（共 205 个）：标题与注入时间与汇总行、逐任务表格的期望 vs 实际与通过结论与无工具渲染、零结果占位、单元格竖线转义与换行压平、坏导出时间回落 epoch

## Day 26 — 2026-11-25

子 Agent 分组回看：多 Agent 事件按角色分组折叠展示。

- 分组模块（`src/agent/subAgentGroups.ts`）：纯函数——`groupSubAgentEvents` 把一条轨迹里的 `subAgentStarted` / `subAgentDone` 事件按角色折叠成组（组按角色首次出现顺序、组内保持原序、其它事件忽略、不改原轨迹），每组计开始 / 完成条数；`toggleCollapsedRole` / `isRoleCollapsed` 纯函数维护折叠角色集合（空白 / 非字符串角色忽略）；`formatSubAgentGroup` / `formatSubAgentGroups` 渲染一行组摘要与总摘要（无子 Agent 事件时明说暂无）
- 控制台（`src/main.ts` + `index.html` + `src/style.css`）：轨迹面板上方新增「子 Agent 分组」回看区——每个角色一个原生 `<details>` 折叠块，默认折叠，摘要行写明角色与开始 / 完成条数，展开看该角色的开始指令与完成小结；新运行（新的 `user` 事件）与轨迹导入时分组重置，读者展开 / 折叠的选择在本次回看内保留；原有平铺轨迹条目不变
- 单元测试新增 6 个（共 200 个）：按角色分组与首次出现顺序与计数、交错同角色事件归一组且保持原序、无子 Agent 事件为空且不改原轨迹、折叠集合纯函数切换与坏角色忽略、单组一行摘要、总摘要与空摘要

## Day 25 — 2026-11-24

知识库命中高亮：kb_search 结果标注命中的知识片段出处。

- 出处标注模块（`src/agent/kbCitation.ts`）：纯函数——`matchedKbTerms` 用 Day 4 的 `tokenize` 找出查询词里真正出现在命中片段（标题 + 正文）中的词，去重、按词序、最多列 5 个（`MAX_CITED_TERMS`）；两字及以上词优先，单字只在没有更长命中时回落使用，避免单字汉字到处「命中」；`formatKbScore` 把相关度消毒为两位小数（非有限 / 负数 / 非数字归 0.00）；`formatKbHitSource` 渲染一行出处（文档标题 + 1 起的片段号 + 命中词 + 相关度，无命中词时明说不编造）；`formatKbHit` 把片段原文原样保留、出处另起一行附在下方——不在正文里塞高亮标记，免得模型引用时把标记一起抄走
- 内置工具（`src/agent/builtinTools.ts`）：`kb_search` 的每条命中改走 `formatKbHit` 渲染——轨迹面板、对话导出与模型回喂里看到的都是带出处的版本；无命中时的「没有找到」文案与命中排序、分数不变，内置与导入文档一视同仁
- 单元测试新增 8 个（共 194 个）：命中词去重与词序与上限、长词优先与单字回落、分数格式化与坏分数消毒、一行出处（片段号 1 起 / 无命中词明说）、片段原文不动只附出处行、经注册表 kb_search 命中带出处、导入文档命中标注的是实际命中的靠后片段（片段 3）而非永远片段 1

## Day 24 — 2026-11-23

回放控制：轨迹回放可暂停与单步前进，不再只能一口气播完。

- 回放控制模块（`src/agent/replayControl.ts`）：纯函数状态机——`createReplayState` 从暂停态起步（总数消毒：非正 / 非有限 / 非数字归零、小数向下取整）；`playReplay` / `pauseReplay` 只切换播放态不挪位置、已完成不能再播；`stepReplay` 恰好前进一步且步进必暂停、步过末尾是保持完成的空操作；`tickReplay` 只在播放中前进、最后一步落地自动转完成；`resetReplay` 回到开头暂停；`formatReplayStatus` 渲染一行进度（空 / 已暂停 / 播放中 / 已完成）
- 控制台（`src/main.ts` + `index.html`）：导入轨迹不再一口气全量重播——改走 Day 5 的 `createReplay` 步进器 + 350 ms 定时器逐条呈现；轨迹面板新增「回放控制」一行：暂停 / 继续按钮、单步前进按钮与进度文案；单步会先停掉定时器再前进一步；回放只影响面板呈现，`lastTrace` 与会话存档仍是完整轨迹
- 单元测试新增 6 个（共 186 个）：起步暂停与坏总数消毒、单步前进与步进暂停与末尾空操作、暂停 / 继续不挪位置、定时步进只在播放中前进且最后一步转完成、重置回开头且不改旧状态、一行进度文案（空 / 暂停 / 播放中 / 完成四态）

## Day 23 — 2026-11-22

成本预算提醒：单次运行步数或耗时超预算时在轨迹里标注。

- 预算模块（`src/agent/budget.ts`）：纯函数——`sanitizeBudget` 把部分 / 坏预算补全为完整预算（默认步数 6、耗时 3000 ms，低于运行时 maxSteps 熔断，是预警不是停止；非正 / 非有限 / 非数字一律回落默认、小数向下取整）；`evaluateBudget` 把运行统计与预算对照，恰好等于上限不算超、严格超过才算超，步数与耗时分别标注；`formatBudgetAlert` 渲染一行提醒（未超预算也明说步数与耗时的实际 / 上限）
- 类型与运行时（`src/agent/types.ts` + `src/agent/agent.ts`）：新增 `RunBudget` / `BudgetCheck` 类型与 `budgetAlert` 轨迹事件；运行时新增 `budget` 选项，运行结束（final 与熔断 stopped 两条出口）在 `runStats` 之后核算预算——仅超预算时才发 `budgetAlert` 事件，未超预算不发、行为不变；`RunResult.budgetCheck` 每轮都返回同一份核算结果
- 控制台与导出（`src/main.ts` + `src/agent/conversationExport.ts` + `src/agent/traceSearch.ts` + `src/agent/trace.ts`）：轨迹面板新增「预算提醒」一行展示超出的维度与数值；对话导出同步渲染提醒；轨迹搜索的可搜文本带上实际 / 上限的步数与耗时；轨迹导出 / 回放白名单放行新事件，会话恢复随之兼容
- 单元测试新增 6 个（共 180 个）：预算补全与坏值回落、恰好达上限不算超、步数 / 耗时分别超限的标注、一行格式化（未超与双超两种）、存根模型下超步数预算时在 runStats 与 final 之间发出提醒且导出往返不丢、未超预算时只返回核算不发事件

## Day 22 — 2026-11-21

流式轨迹：流式文本片段也记入轨迹面板，可回看生成过程。

- 流式轨迹模块（`src/agent/streamTrace.ts`）：纯函数——`normalizeStreamDelta` 只放行真实字符串（原样保留，空白也是内容）；`appendStreamDelta` 不可变地追加片段、空片段与非字符串跳过；`joinStreamDeltas` 把片段拼回全文；`collectStreamText` 从一条轨迹按序重建流式文本（无片段回落空串）；`formatStreamTraceSummary` 渲染一行片段数与总字数（无片段明说没有）
- 类型与运行时（`src/agent/types.ts` + `src/agent/agent.ts`）：新增 `textDelta` 轨迹事件（步号 / 全程到达序号 / 片段原文）；运行时仅在调用方提供了流式回调时才包装回调——每个非空片段先记为 `textDelta` 事件再原样转发，空片段只转发不入轨迹；没有流式回调时模型调用方式完全不变、不请求流式、不发此事件
- 控制台与导出（`src/main.ts` + `src/agent/conversationExport.ts` + `src/agent/traceSearch.ts` + `src/agent/traceFilter.ts` + `src/agent/trace.ts`）：轨迹面板新增「流式片段」一行展示步号、片序与片段原文；对话导出同步渲染片段；轨迹搜索的可搜文本带上步号 / 片序 / 片段原文；轨迹筛选把流式片段归入模型类；轨迹导出 / 回放白名单放行新事件，会话恢复随之兼容
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 24–28：回放控制 / 知识库命中高亮 / 子 Agent 分组回看 / 评测报告导出 / 双运行对比）
- 单元测试新增 7 个（共 174 个）：片段消毒、不可变追加与空片段跳过、片段拼回全文、从轨迹按序重建流式文本、一行摘要与空摘要、存根模型下片段逐个入轨迹且仍原样转发（含导出往返）、无流式回调时不请求流式且不发事件

## Day 21 — 2026-11-20

计划回看：运行结束后汇总计划清单的完成度。

- 回看模块（`src/agent/planReview.ts`）：纯函数——`summarizePlanReview` 把计划清单汇总为完成度（总数 / 已完成 / 未完成 / 四舍五入百分比 / 是否全部完成 / 按原序的未完成步标题），无计划或空计划回落零汇总、绝不 NaN 且不改原计划；`formatPlanReview` 渲染一行回看（无计划明说没有计划、全部完成标注 100%、未完成时列出剩余步标题）
- 类型与运行时（`src/agent/types.ts` + `src/agent/agent.ts`）：新增 `PlanReview` 类型与 `planReview` 轨迹事件；运行时在运行结束（final 与熔断 stopped 两条出口）前、且仅当本轮有计划时，先汇总并发出 `planReview` 事件，`RunResult.planReview` 同步返回同一份数字；无计划的运行不发此事件、行为不变
- 控制台与导出（`src/main.ts` + `src/agent/conversationExport.ts` + `src/agent/traceSearch.ts` + `src/agent/trace.ts`）：轨迹面板新增「计划回看」一行展示完成度；对话导出同步渲染回看行；轨迹搜索的可搜文本带上总数 / 完成 / 未完成 / 百分比与未完成标题；轨迹导出 / 回放白名单放行新事件，会话恢复随之兼容
- 单元测试新增 6 个（共 167 个）：无计划零汇总与文案、全部完成 100%、部分完成计数与百分比取整与未完成标题顺序且不改原计划、全部完成与部分完成的一行格式化、存根模型下只做一半的计划运行在 runStats 与 final 之前发出部分回看且与返回值一致；既有计划轨迹顺序断言同步加入 `planReview`

## Day 20 — 2026-11-19

工具调用计时：每个工具结果标注本次调用耗时。

- 计时模块（`src/agent/toolTiming.ts`）：纯函数——`sanitizeToolDuration` 把耗时消毒为非负整数毫秒（非数字 / 非有限 / 负数归零、小数向下取整，坏时钟不会产出离谱数字）；`measureToolDuration` 由起止两次时钟读数算耗时，时钟倒退按 0 计；`formatToolDuration` 渲染一行「耗时 X ms」，缺失耗时（Day 20 之前的旧轨迹）按 0 ms 渲染
- 类型与运行时（`src/agent/types.ts` + `src/agent/agent.ts`）：`toolResult` 轨迹事件新增可选 `durationMs`（可选是为了让旧轨迹导出 / 回放仍然合法）；运行时复用 Day 10 的可注入时钟 `now` 为每个工具调用计时——计时覆盖该调用的全部重试尝试，只有最终结果带上总耗时；被禁用的工具从未执行，耗时记 0 ms
- 控制台与导出（`src/main.ts` + `src/agent/conversationExport.ts` + `src/agent/traceSearch.ts`）：轨迹面板的每条工具结果在工具名旁标注「耗时 X ms」；对话导出的工具结果行同步标注耗时（旧轨迹无此字段时不标注）；轨迹搜索的可搜文本带上 `durationMs` 数值，按耗时数字也能命中
- 单元测试新增 6 个（共 161 个）：耗时消毒（取整 / 负数与非有限与非数字归零）、起止测量与时钟倒退归零、一行格式化与缺失耗时回落、注入时钟下单次调用耗时钉住且不影响整轮统计、多工具一轮里每个调用分别计时、禁用工具零执行且耗时 0 ms

## Day 19 — 2026-11-18

轨迹搜索：按关键词过滤轨迹事件，只看命中的步骤。

- 搜索模块（`src/agent/traceSearch.ts`）：纯函数——`normalizeTraceQuery` 把查询修剪、合并空白并小写化（非字符串回落空查询）；`traceEventSearchText` 为每类事件拼出可搜文本（事件类型 + 任务 / 模型回复文本 / 计划步骤 / 工具名与参数 JSON / 工具结果 / 子 Agent 文本 / 成本数字 / 最终与停止文本）；`matchesTraceSearch` 大小写不敏感地判断命中，空查询命中一切；`searchTraceEvents` 按原序保留命中事件、不改原轨迹；`formatTraceSearchSummary` 给控制台一行命中计数
- 控制台（`src/main.ts` + `index.html` + `src/style.css`）：轨迹面板在筛选行下方新增「轨迹搜索」一行——关键词输入框 + 命中计数；每条轨迹渲染时带上可搜文本，输入即时与 Day 16 的类别筛选叠加过滤（两者都通过才显示），新到的事件同样受当前关键词约束；搜索只影响面板显示，`lastTrace` 始终完整，导出与回放不受影响
- 单元测试新增 6 个（共 155 个）：查询消毒（修剪 / 合并空白 / 小写 / 非字符串回落）、工具名与参数与结果的可搜文本、大小写不敏感与空查询全命中、按原序保留命中且不改原轨迹、空查询全保留与无命中为空、摘要文案（无查询报总数 / 有查询报命中数）

## Day 18 — 2026-11-17

快捷键：Ctrl/Cmd+Enter 运行任务，Esc 清空输入。

- 快捷键模块（`src/agent/shortcuts.ts`）：纯函数——`resolveShortcutAction` 把一次按键映射为 `run` / `clear` / 无动作：Enter 运行（普通 Enter 保持原有行为，Ctrl+Enter 与 Cmd+Enter 同样运行，Alt+Enter 不触发），无修饰的 Esc 清空输入（Ctrl/Cmd/Alt+Esc 留给系统）；输入法组合中（`isComposing`）一律不触发，中文输入不会误跑误清；`formatShortcutHint` 给出控制台展示的快捷键提示文案，测试钉住的文案就是用户看到的文案
- 控制台（`src/main.ts` + `index.html`）：任务输入框的 keydown 改走 `resolveShortcutAction`——运行类按键先 `preventDefault` 再清空输入并运行，Esc 清空输入且原本有内容时在状态栏报「已清空输入」；输入框加 `title` 提示，输入区下方提示行新增由 `formatShortcutHint` 填入的快捷键说明
- 单元测试新增 6 个（共 149 个）：Ctrl/Cmd+Enter 运行、普通 Enter 运行与 Alt+Enter 不触发、无修饰 Esc 清空与修饰 Esc 不触发、普通打字与未知键无动作、输入法组合中不触发、提示文案钉住

## Day 17 — 2026-11-16

成本对比：多次运行的运行成本汇总成一张小表。

- 对比模块（`src/agent/costComparison.ts`）：纯函数——`recordRunCost` 把一次运行的成本追加进历史（返回新数组、不改原历史），只保留最近 10 次（`MAX_COST_ENTRIES`，上限配错回落默认值）；标签与成本入表前先消毒——`normalizeCostLabel` 修剪、合并空白、超 40 字截断、空标签按序号回落「运行 N」，`sanitizeRunStats` 把负数 / 非有限 / 小数成本归整为非负整数；`summarizeRunCosts` 汇总总步数 / 总工具调用 / 总失败 / 总耗时与平均步数 / 平均耗时（空历史全零、绝不 NaN）；`formatCostComparison` 渲染逐行 + 合计行的纯文本小表，空历史给明确占位行
- 控制台（`src/main.ts` + `index.html` + `src/style.css`）：普通运行结束后把本次 `result.stats` 记入会话内成本历史，并在轨迹面板动作区下方渲染「成本对比」小表——逐行列任务 / 步数 / 工具 / 失败 / 耗时，表尾给合计与平均；评测台与多 Agent 运行不产生 `RunStats`，不入表；刷新即清空（不入会话存档）
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 19–23：轨迹搜索 / 工具调用计时 / 计划回看 / 流式轨迹 / 成本预算提醒）
- 单元测试新增 6 个（共 143 个）：成本与标签消毒、不可变追加与入表消毒、只保留最近 N 次与坏上限回落、合计与平均数学与空历史全零、逐行 + 合计行格式化、空历史占位行

## Day 16 — 2026-11-15

轨迹筛选：按事件类型筛选轨迹面板（只看工具 / 只看模型 / 全部）。

- 筛选模块（`src/agent/traceFilter.ts`）：纯函数——`TRACE_FILTERS` 列出全部 / 只看工具 / 只看模型三档；`traceEventCategory` 把事件归类（工具结果 / 重试 / 禁用归工具，模型回复归模型，其余归其它）；`matchesTraceFilter` 与 `filterTraceEvents` 按档保留事件并保持原序、不改原轨迹；`normalizeTraceFilter` 把未知值回落到全部，坏值不会把轨迹藏空
- 控制台（`src/main.ts` + `index.html` + `src/style.css`）：轨迹面板新增「轨迹筛选」一行三档 chip，当前档高亮；每条轨迹渲染时带上类别，切换筛选只隐藏 / 显示已渲染条目，新到的事件按当前档决定是否可见；筛选只影响面板显示，`lastTrace` 始终完整，导出与回放不受影响
- 单元测试新增 6 个（共 137 个）：三档清单与标签、工具 / 模型 / 其它归类、全部档原序全保留、工具档只留工具三类事件、模型档只留模型回复、未知筛选回落全部与空轨迹

## Day 15 — 2026-11-14

示例模板库：常用提示词模板一键填入，编辑后运行。

- 模板模块（`src/agent/templates.ts`）：纯数据 + 纯函数——`BUILTIN_PROMPT_TEMPLATES` 内置 5 个带 `{占位符}` 的模板（解释概念 / 计算表达式 / 计算 + 时间 / 对比两个概念 / 多 Agent 协作）；`findPromptTemplate` 按 id 查找（未知 id 返回 undefined）；`templatePlaceholders` 按序列出占位符名并去重；`fillPromptTemplate` 用修剪后的值填入占位符，没给值（或空值）的占位符原样保留，半成品提示词仍能看出还剩什么没改
- 控制台（`src/main.ts` + `index.html`）：新增「提示词模板」工具条——每个模板一个 chip，点击只把模板填进任务输入框并聚焦、自动选中第一个占位符供直接改写，状态栏提示「编辑后点运行」；模板不点击即跑，与上方点即运行的「示例任务」明确分工
- 单元测试新增 6 个（共 131 个）：内置库 id 唯一且标签 / 正文非空、每个模板至少一个可编辑占位符、按 id 查找与未知 id、占位符按序去重、填入值修剪、缺值 / 空值占位符原样保留

## Day 14 — 2026-11-13

会话恢复：对话与最近轨迹存 localStorage，刷新后可恢复。

- 会话模块（`src/agent/session.ts`）：纯函数快照格式——`serializeSession` 把对话气泡与最近一次轨迹连同保存时间打包为带版本号的 JSON；`parseSession` 校验版本、对话条目（只允许 user / assistant 文本）与轨迹事件（复用轨迹导出的事件白名单），无存档返回 null、损坏存档抛错；存储助手 `saveSessionTo` / `loadSessionFrom` / `clearSessionFrom` 只依赖最小的 get/set/remove 接口，加载时损坏存档按「无存档」处理、不让控制台启动崩掉
- 控制台（`src/main.ts` + `index.html`）：每次新气泡、流式回答定稿与轨迹导入回放后都把 `chatLog` + `lastTrace` 写进 localStorage（写入失败静默忽略，不影响运行）；启动时先读存档——有对话就逐条重绘气泡、逐条重放最近轨迹并在状态栏报恢复条数，不再自动跑示例；无存档才照旧跑计算示例。轨迹面板新增「清除会话存档」按钮，只删存档、不动当前屏幕
- 单元测试新增 6 个（共 125 个）：序列化往返、无存档为空、损坏 JSON / 错版本 / 无效对话条目 / 未知轨迹事件的拒绝、经存储后端的保存 / 加载 / 清除、损坏存档加载为无会话、空对话与空轨迹也是合法快照

## Day 13 — 2026-11-13

工具权限开关：控制台可禁用单个工具，运行时跳过并回喂原因。

- 权限模块（`src/agent/permissions.ts`）：纯函数——`normalizeDisabledTools` 把禁用名单消毒成查找集合（去空白、去空名、去重，未配置即空集）；`disabledToolResult` 生成回喂文本，带既有的 `Error:` 前缀并写明工具名与「已被用户禁用」的原因，模型（包括内置演示模型）会按普通工具失败处理它
- 运行时（`src/agent/agent.ts`）：新增选项 `disabledTools`；调用命中禁用名单时不执行、不重试（权限拒绝重试也没用），先发一条 `toolDisabled` 轨迹事件，再把原因作为该调用唯一的错误 `toolResult` 回喂；同轮其它未禁用工具照常执行，计划勾销与成本统计口径不变
- 类型与轨迹（`src/agent/types.ts` + `src/agent/trace.ts`）：新增 `toolDisabled` 轨迹事件，导出 / 回放白名单同步放行；对话导出（`src/agent/conversationExport.ts`）同步渲染「工具禁用」一行
- 控制台（`src/main.ts` + `index.html` + `src/style.css`）：新增「工具开关」工具条——每个工具一个开关 chip（开 / 关），禁用态变红变淡一眼可见；开关状态经 `disabledTools` 选项传给普通运行与评测台
- 单元测试新增 8 个（共 119 个）：名单消毒（修剪 / 去空 / 去重 / 空配置 / Set 输入）、回喂文本格式、禁用工具零执行且同轮其它工具照常、禁用原因回喂模型且不重试、无禁用时行为不变、演示模型把禁用原因带进最终回答、`toolDisabled` 轨迹导出 / 导入往返

## 2026-11-09 · UI 精修 v5（非 Day 更新）

按 Mike 点选的「完整 UI 精修」施工：① 修溢出——轨迹操作按钮改小号并允许换行，不再被面板边缘切掉；示例任务行右缘加渐隐，提示可横滑。② 轨迹紧凑化——卡片内边距/字号收紧，参数与结果代码块限高 132px 内部滚动；「运行成本」不再占一张卡，改挂轨迹标题栏右侧摘要。③ 对话列收成 780px 居中阅读列，气泡不再满屏漂。④ 顶栏加模型状态点：演示模型（灰）/ BYOK 未填项（橙，写明缺什么）/ BYOK 已就绪（绿，显示模型名）。⑤ 底部状态行单行省略，防长报错撑高；粒子再降一档（密度 24000→32000、上限 90→72、连线与点透明度下调）。

## Day 12 — 2026-11-09

对话导出：把整段对话与轨迹一并导出为 Markdown 文件。

- 导出模块（`src/agent/conversationExport.ts`）：纯函数 `formatConversationMarkdown`——把会话里全部可见气泡（用户 / 助手，按显示顺序）与最近一次运行的完整轨迹渲染成一份 Markdown：标题 + 导出时间、「## 对话」逐条标注角色、「## 运行轨迹（最近一次运行）」逐条编号，工具参数用 JSON 代码块、工具结果用代码块呈现，失败结果显式标注，运行成本复用 `formatRunStats` 一行格式；导出时间可注入以便测试；对话或轨迹为空时渲染明确的占位行，不留空白小节
- 控制台（`src/main.ts` + `index.html`）：新增会话级 `chatLog`——所有经 `addBubble` 显示的气泡按序记录，流式气泡（不走 `addBubble`）在运行结束时以最终文本补记；轨迹面板新增「导出对话 Markdown」按钮，下载 `agentlab-conversation.md`，状态栏报消息数与轨迹事件数；无内容时只提示先运行任务
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 14–18：会话恢复 / 示例模板库 / 轨迹筛选 / 成本对比 / 快捷键）
- 单元测试新增 6 个（共 111 个）：标题与导出时间与双小节、气泡顺序与角色标注、轨迹编号与工具参数/结果代码块与成本行、失败结果标注、空对话与空轨迹占位、文本回复与停止事件渲染

## Day 11 — 2026-11-08

工具失败重试：工具调用失败时按策略重试一次，并在轨迹里标注。

- 重试策略（`src/agent/retry.ts`）：纯函数 `resolveMaxToolRetries` 消毒重试次数配置——未配置默认重试 1 次、显式 0 关闭重试、负数 / 非有限值回落到默认值、小数向下取整，配错既不会误关重试也不会无限循环
- 运行时（`src/agent/agent.ts`）：新增选项 `maxToolRetries`（默认 1）；工具调用失败时按原参数重试，每次重试前先发一条 `toolRetry` 轨迹事件标注是第几次重试与上次的失败结果；只有最终结果（重试后的成功或最后一次失败）才截断并回喂给模型并记为唯一的 `toolResult`——中间失败不进模型历史，同一调用不会出现重复的工具消息
- 类型层（`src/agent/types.ts`）：新增 `toolRetry` 轨迹事件（调用 + 重试序号 + 上次失败结果）；轨迹导出 / 回放白名单（`src/agent/trace.ts`）同步放行，导出的轨迹回放时重试标注不丢
- 控制台（`src/main.ts`）：轨迹面板新增「工具重试」一行，展示工具名、第几次重试与上次失败原因
- 单元测试新增 6 个（共 105 个）：重试次数消毒（默认 / 显式 0 / 小数取整 / 负数与非有限回落）、失败一次后重试成功且轨迹标注、中间失败不回喂（模型只收到一条成功结果）、持续失败时只重试一次并回喂最终错误、成功调用不重试、`maxToolRetries: 0` 关闭重试

## Day 10 — 2026-11-06

运行成本统计：统计每轮的步数耗时与工具调用次数，轨迹面板可见。

- 统计模块（`src/agent/stats.ts`）：纯函数 `computeRunStats` 从轨迹本身推导成本——步数取模型回复的最大步号，工具调用与失败次数数 `toolResult` 事件，耗时由运行时传入并做消毒（负数 / 非有限值归零、小数向下取整，坏时钟不会产出离谱数字）；`formatRunStats` 渲染成一行「步数 · 工具调用 · 失败 · 耗时」
- 类型层（`src/agent/types.ts`）：新增 `RunStats` 与 `runStats` 轨迹事件；轨迹导出 / 回放白名单（`src/agent/trace.ts`）同步放行，导出的轨迹回放时成本行不丢
- 运行时（`src/agent/agent.ts`）：新增可注入时钟选项 `now`（默认 `performance.now`，测试可钉住耗时）；运行结束（final 与熔断 stopped 两条出口）前先算统计、发 `runStats` 事件，`RunResult.stats` 同步返回同一份数字
- 控制台（`src/main.ts`）：轨迹面板新增「运行成本」一行，展示步数、工具调用次数（含失败数）与耗时毫秒
- 单元测试新增 5 个（共 99 个）：轨迹推导步数/调用/失败、空轨迹与坏耗时归零、一行格式化、注入时钟下 Agent 返回统计且 `runStats` 在 final 之前、熔断停止时统计仍在 stopped 之前；既有 3 处轨迹顺序断言同步加入 `runStats`

## Day 9 — 2026-11-05

工具结果截断：超长工具输出自动截断并标注，避免撑爆上下文。

- 截断模块（`src/agent/truncate.ts`）：纯函数 `truncateToolResult`——结果不超过上限（默认 2000 字符）原样通过；超限时只保留前 N 字符并追加一行标注，写明原文总长度与省略的字符数，模型不会把残文误当全文；非正上限自动回落到默认值，配错也不会把结果清空
- 运行时（`src/agent/agent.ts`）：新增选项 `maxToolResultChars`（默认 2000）；每个工具结果在回喂给模型与写入轨迹之前都先过截断，轨迹面板看到的就是模型实际看到的版本，错误结果同样受此上限约束
- 单元测试新增 6 个（共 94 个）：短结果与恰达上限原样通过、超限截断并标注总数与省略数、默认上限与坏上限回落、存根模型实测模型收到的是截断标注版而非原文、短结果经运行时原样回喂

## Day 8 — 2026-11-04

流式输出：BYOK 模式下接入 streaming，回答逐字显示。

- 模型层（`src/agent/types.ts`）：`ChatModel.complete` 新增可选的 `onTextDelta` 回调——模型支持流式时逐片报告文本，返回的 `ModelReply` 形状不变，不带回调的模型与调用方完全不受影响
- BYOK 流式（`src/agent/openaiModel.ts`）：带回调时请求加 `stream: true`，按 SSE 逐行解析响应体（行缓冲，网络分片切断一行也能拼回）；纯函数 `parseStreamLine` 提取文本片段与工具调用片段，`[DONE]` / 角色开场块 / 坏 JSON 一律忽略；`consumeStream` 把文本片段即时喂给回调、工具调用参数按 index 分片拼装，最终仍返回原有的 text / toolCall / toolCalls 三种回复；无回调时走原一次性请求（`stream: false`），429/503 重试与错误原文透出不变
- 运行时（`src/agent/agent.ts`）：`AgentOptions.onTextDelta` 透传给模型，运行时本身不感知分片细节
- 控制台（`src/main.ts`）：流式片段先进一个纯文本气泡逐字增长，运行结束后换成最终回答的 Markdown 渲染；出错时移除残缺气泡再报错误；MockModel 不发片段，演示模式行为不变
- 单元测试新增 5 个（共 88 个）：SSE 行解析（文本 / 工具片段 / 噪声忽略）、跨网络分片的逐字回调与拼合回复、流式工具调用参数按 index 拼装、无回调时不带 stream 标记、Agent 把模型片段透传给运行回调

## Day 7 — 2026-11-03

评测台：内置任务集一键跑批，统计工具调用正确率与步数。

- 评测模块（`src/agent/eval.ts`）：`BUILTIN_EVAL_TASKS` 内置 5 个任务（计算 / 时钟 / 知识检索 / 组合多工具 / 无需工具直答），每个任务标注期望的工具调用序列；`extractCalledTools` 从轨迹按序取实际调用，`evaluateRun` 要求名称与顺序完全一致才算正确，`summarizeEval` 汇总正确率、总步数、平均步数与工具调用总次数，`formatEvalReport` 生成逐任务 ✓/✗ 的跑批报告
- 跑批入口（`runEvalSuite`）：运行函数可注入——控制台注入真实 Agent + MockModel（零 API 成本），测试可注入存根；任务按序逐个跑完再汇总
- 控制台（`src/main.ts`）：新增示例「评测台：跑一遍内置任务集」——点击即跑完整套内置任务，最终气泡是跑批报告，状态栏报工具调用正确率与平均步数；普通任务仍走原单 Agent 循环
- ROADMAP 清单只剩 2 件未完成，按规则补 5 件新的小条目（Day 9–13：工具结果截断 / 运行成本统计 / 工具失败重试 / 对话导出 / 工具权限开关）
- 单元测试新增 5 个（共 83 个）：调用提取与精确匹配评分、错序/缺失/多余调用判错、汇总数学、注入存根的跑批与报告格式、用真实 MockModel 跑内置任务集全对（正确率 100%、平均 2 步、共 5 次工具调用）

## 2026-11-03 · 助手消息渲染 Markdown（非 Day 更新）

真模型习惯用 Markdown 回答（标题/表格/代码块），此前气泡是纯文本直出，表格会被挤成一面墙。新增零依赖手写渲染器 `src/markdown.ts`（先转义再渲染，链接只允许 http(s)，防注入）：支持标题、粗斜体、行内代码、代码块、列表、引用、表格、分割线；仅助手气泡启用，用户消息保持原文。补 9 个单元测试。

## 2026-11-03 · BYOK 自动重试（非 Day 更新）

免费层级接口在高峰期常回 429/503（临时过载）：BYOK 请求遇到这两种状态码时自动退避重试（最多 3 次，延迟递增），不再一撞上就报错；持续过载才把服务商原文报错透出。补 2 个单元测试。

## 2026-11-03 · 错误信息透出服务商原文（非 Day 更新）

BYOK 报错不再只有光秃秃的 HTTP 状态码：模型接口返回非 200 时，把服务商响应体（截断 300 字）一并带进错误信息——是地址错、模型名错还是 Key 错，服务商自己会说清楚。补 1 个单元测试。

## Day 6 — 2026-11-02

多 Agent 协作：researcher 负责检索、writer 负责成文，主 Agent 调度。

- 协作模块（`src/agent/multiAgent.ts`）：主 Agent 调度——`delegateTasks` 把一个主题拆成两件子任务（researcher 先检索、writer 后成文，空主题不分派）；`composeDraft` 是 writer，只用 researcher 给的资料成文、没资料时直说找不到、不编造；`runMultiAgent` 按序跑 researcher → writer，检索函数可注入以便测试
- 轨迹（`src/agent/types.ts` + `src/agent/trace.ts`）：新增 `subAgentStarted`（角色 + 指令）与 `subAgentDone`（角色 + 小结）事件，导出 / 回放的事件白名单同步放行这两种新事件
- 控制台（`src/main.ts`）：新增示例「多 Agent 协作：什么是 RAG」——以该前缀开头的任务走协作模式：轨迹面板逐条展示两个子 Agent 的开始与完成，最终气泡是 writer 的短文，状态栏报 researcher 找到的资料条数；普通任务仍走原单 Agent 循环
- 单元测试新增 4 个（共 66 个）：分派顺序与空主题、writer 只凭资料成文与无资料时的直说、注入检索下 researcher→writer 的事件顺序与资料传递、用真实知识库检索 RAG 并拒绝空主题

## Day 5 — 2026-11-01

轨迹导出 / 回放：把一次运行的轨迹存为 JSON，可导入重播。

- 轨迹模块（`src/agent/trace.ts`）：纯函数——`serializeTrace`（带 `version: 1` 与 `exportedAt` 的导出格式）、`parseTrace`（校验 JSON / 版本 / events 数组 / 事件类型，未知类型直接拒绝）、`createReplay`（逐步步进器：current / next / reset / done）与 `replayTrace`（按序全量回放）
- 控制台（`src/main.ts` + `index.html`）：轨迹面板新增「导出轨迹 JSON」与「导入并回放」——导出把最近一次运行的轨迹下载为 `agentlab-trace.json`，导入校验后清空面板并逐条重播，不重新调用模型或工具；导入失败只在状态栏提示原因
- 单元测试新增 4 个（共 62 个）：序列化往返、无效 JSON / 错版本 / 未知事件的拒绝、步进器的顺序与重置、全量回放顺序

## 2026-11-01 · 环境粒子背景（非 Day 更新）

按 Mike 的要求加「一直在动」的背景粒子，但保持高级感的克制：全屏 Canvas 上只有低透明度的中性色微粒缓慢漂移，近邻之间连一条几乎看不见的细线；无彩色、无光晕。粒子在面板后方（对话区透出），标签页切走时自动暂停，系统开启「减少动态效果」时只画一帧静态图。新增 `src/particles.ts`（含可测的粒子生成/步进纯函数）与 3 个单元测试。

## Day 4 — 2026-10-31

RAG 工具升级：文档切分 + TF-IDF 检索替换关键词匹配，知识库可导入自定义文本。

- RAG 模块（`src/agent/rag.ts`）：纯函数——`tokenize`（英文词整体保留含尾随 `+`、中文按单字 + bigram 切分）、`chunkText`（按段落 → 句子打包切分，超长句带 overlap 硬切）、`createTfIdfIndex`（逐片段建 TF-IDF 向量 + 平滑 IDF，查询走余弦相似度，低于阈值视为无证据）
- 检索层（`src/agent/builtinTools.ts`）：kb_search 改为片段级 TF-IDF 检索（`searchKnowledgeChunks` 返回带分数的片段），删除旧的关键词 + bigram 打分；`searchKnowledgeBase` 保留条目级接口，由片段命中去重映射回条目
- 自定义导入：新增 `kb_import` 工具与 `importKnowledgeDocument` / `clearCustomKnowledge` / `listCustomKnowledge` API——导入的文本与内置 6 篇笔记进同一索引、同样切分检索；空标题 / 空正文会被拒绝
- 单元测试新增 13 个（共 55 个）：切分（段落 / 句子打包 / 带重叠硬切）、TF-IDF 的 TF 排序与 IDF 稀有词命中、无重叠查询为空、导入文档的后段片段可检索、经注册表 kb_import → kb_search 全链路

## Day 3 — 2026-10-30

Planner-Executor：先让模型产出计划清单，再逐步执行并勾销。

- 计划模块（`src/agent/planner.ts`）：纯函数清单——`createPlan`（去空白步、全部待办）、`completeStep`（不可变地勾销一步）、`nextPending` / `isPlanComplete`、`formatPlan`（`[ ]` / `[x]` 渲染）
- 类型层（`src/agent/types.ts`）：`ModelReply` 新增 `plan` 变体；助手消息可带 `plan` 步标题；轨迹新增 `planCreated`（计划全文）与 `planStepDone`（勾销的步号与标题）事件
- 运行时（`src/agent/agent.ts`）：收到 plan 回复先记录计划并继续循环；之后每个工具调用执行完毕才勾销下一个待办步（先做完、后勾销，不预勾）；`RunResult.plan` 返回最终清单，未做完的步保持 pending；系统提示同步说明可先给计划
- MockModel：一句话含多件事时先回计划清单（每步对应一个待执行的工具调用），下一轮再按原多工具逻辑一并执行；单件事不列计划，原有行为不变
- 控制台轨迹面板：模型计划与 `planCreated` 展示清单，`planStepDone` 展示「第 N 步已完成」
- 单元测试新增 5 个（共 42 个）：计划清单的创建/纯函数勾销/格式化、存根模型的计划→执行→逐个勾销轨迹顺序、MockModel 组合问法的计划全勾销

## 2026-10-30 · 仓库维护（工作流自检）

完成一次仓库工作流自检：新建并关闭 issue #1 验证 issue 流程，并用 PR 合并本文档小记。功能不变。

## 2026-10-30 · UI 视觉改版（非 Day 更新）

控制台三版视觉：v2 深空毛玻璃 + 渐变光晕；v3 按 Mike「高级感」要求改近黑中性色 + 发丝线 + 素白气泡（Linear / Vercel 式克制）；v4 再按「布局不够高级、也不合理」重做结构——应用壳布局：模型选择收进顶栏、BYOK 改为按需展开的细条、对话列（示例工具条 + 独立滚动的消息区 + 钉底输入区）与右侧整高轨迹检查器，页面本身不再滚动。功能不变（仅 HTML 结构 + CSS）。同日修复 BYOK 在浏览器里必然失败的 bug：全局 fetch 未绑定就存进模型、调用时 this 指向模型实例，浏览器抛 Illegal invocation（Node 不挑 this，单测一直没测出来）——改为 fetch.bind(globalThis)，并补了接收者严格的回归测试，又用真实浏览器 + 假 API 服务端到端验了工具调用往返。

## Day 2 — 2026-10-29

记忆压缩：对话变长时自动摘要早期消息，给上下文窗口瘦身。

- 记忆模块（`src/agent/memory.ts`）：确定性提取式摘要（无额外模型调用）——每条被折叠消息贡献一条「角色: 片段」，工具调用/结果显式点名，摘要长度有上限；`compressHistory` 纯函数负责切分
- 运行时（`src/agent/agent.ts`）：新增选项 `maxHistoryMessages`（默认 24）/ `keepRecentMessages`（默认 10）/ `summarize`（可自定义折叠函数）；每步调用模型前检查，非系统消息超限就把早期消息折成一条 `【记忆摘要】` 系统消息，最近消息逐字保留
- 切分安全：保留尾巴的开头若是孤儿工具结果（其调用已被折叠），会把该结果一并折进摘要，避免给模型留下无主的结果
- 轨迹与控制台：新增 `memoryCompressed` 轨迹事件（折叠条数 / 保留条数 / 摘要全文），控制台轨迹面板同步展示「记忆压缩」一步
- 单元测试新增 7 个（共 36 个）：摘要生成与截断、超限切分、孤儿工具结果保护、跨轮运行时压缩与不压缩短对话

## Day 1 — 2026-10-28

一轮多工具：模型在同一轮里可以一次发出多个工具调用。

- 类型层（`src/agent/types.ts`）：`ModelReply` 新增 `toolCalls` 变体；助手消息可用 `toolCalls` 携带整批调用（`toolCall` 保留兼容，镜像第一个）
- 运行时（`src/agent/agent.ts`）：一轮的多个调用记为一条助手消息，按顺序逐个执行、逐个产生 `toolResult` 轨迹事件，全部结果回喂后模型才再次发言；系统提示同步改为允许多调用
- MockModel：能识别一句话里的多件事——例如「计算 3 + 4，现在几点了？」会在同一轮同时发出 calculator + clock，并把两份结果拼成最终回答
- BYOK（`src/agent/openaiModel.ts`）：OpenAI 响应的多个 `tool_calls` 映射为 `toolCalls` 回复（单个仍用原 `toolCall` 形状）；内部消息转回 OpenAI 格式时完整还原整批调用
- 控制台轨迹面板：一轮多工具时逐个列出每个工具名与参数；示例新增「计算 3 + 4，现在几点了？」
- 单元测试新增 3 个（共 29 个）：运行时顺序执行多调用并按 call id 回喂、MockModel 组合问法一轮双工具、BYOK 多 `tool_calls` 映射

## Day 0 — 2026-10-28

AgentLab 出生。今天落成的地基：

- 工程脚手架：TypeScript（strict）+ Vite + Vitest，零运行时依赖；GitHub Actions 跑测试并自动部署 GitHub Pages
- Agent 运行时（`src/agent/agent.ts`）：ReAct 式循环——模型每轮或给最终回答、或请求一次工具调用；工具结果回喂；maxSteps 熔断；全程记录结构化轨迹事件（user / modelReply / toolResult / final / stopped）
- 工具系统（`src/agent/tools.ts`）：注册表 + 执行前参数校验（必填与类型），工具异常转为错误结果回喂，不让运行时崩掉
- 内置工具（`src/agent/builtinTools.ts`）：
  - calculator：手写词法 + 递归下降的表达式求值器（不用 eval），支持括号与一元负号
  - clock：当前时间
  - kb_search：内置 6 篇 AI/CS 短文（RAG、Agent/ReAct、工具调用、Embedding、B+ 树、提示词工程），bigram + 关键词打分检索
- 模型层（`ChatModel` 接口）：
  - MockModel：确定性规则模型——识别算式/时间/知识问题并分别派给三个工具，能零成本演示与测试
  - OpenAiCompatibleModel：BYOK，OpenAI 兼容 chat/completions + function calling，含内部消息 ↔ OpenAI 格式的双向映射
- 轨迹控制台：任务输入与示例、对话气泡、右侧轨迹面板逐步展示模型决策与工具参数/结果；BYOK 设置只存浏览器 localStorage
- 单元测试：求值器、工具校验、知识检索、Agent 循环（含死循环熔断与多轮历史）、BYOK 协议映射
