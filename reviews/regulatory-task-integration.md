---
title: 监管任务接入 · 中文规格评审
subtitle: REG-LF-001 · r0 · 待评审，未批准实施
lang: zh
template: doc
theme: paper
mode: light
source: docs/specs/regulatory-task-integration.md
revision: r0
---

本页只展示规格，不替代规格。图示为预期行为，不代表系统已实现。

## A 这次要评审什么？

确认问题：业务要求与新增设计是否区分清楚？

```callout warn 业务已澄清，设计仍待评审
原监管端提交任务，Langflow 执行并提供查询。
本次配置一个方案，接口支持后续增加方案。
页面生成、打开和默认显示都不代表批准。
```

| 信息类别 | 当前状态 | 本页如何标识 |
| --- | --- | --- |
| 已确认要求 | R-01～R-09 有用户确认依据 | 预期行为，不是实现证据 |
| 新增设计 | D-01～D-05 待评审 | 路由、状态名、持久化方案均属草稿 |
| 已有代码事实 | F-01、F-02、F-05 已静态核对 | 通用能力与监管契约有差异 |
| 未验证假设 | H1：已有 Flow 产出两类结果 | 仍待实际 Flow 核对 |
| 未决事项 | B-01、B-02、B-03 未关闭 | G 面板保留编号与影响范围 |
| AI 建议 | 联调前再核实实际 Flow | 未变为批准或修改规格 |

输入：五轮业务确认与规格 r0。过程：评审设计和边界。结果：针对条目的明确反馈。

[当前规格原文](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md) · [业务确认记录](/home/huangpan/github_repo/langflow_test/langflow/docs/discovery/regulatory-task-integration.md) · [可编辑页面来源](/home/huangpan/github_repo/langflow_test/langflow/docs/reviews/regulatory-task-integration.md) · [来源与检查记录](/home/huangpan/github_repo/langflow_test/langflow/docs/reviews/regulatory-task-integration.review.json)

来源日期：2026-11-19。页面只对应 r0 的下列文件指纹。

`SHA-256: 517274760ba07b9ce30398f673af48ad62941217d2dfb3ed03b1bc3f298ff200`

规格变化后须重新生成本页；旧页面不能自动成为当前依据。

## B 多个 Flow，如何区分方案与任务？

确认问题：选择核验内容，会不会改变任务归属和编号范围？

依据：R-01～R-04、R-09；D-02、D-03 待评审。[规格第 2 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:25) · [规格第 4.1 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:55) · [规格第 6 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:153)。

```flow LR
统一调用身份 -> 监管任务: 谁提交
监管任务 -> 方案编码: scheme 选择什么
方案编码 -> 已有核验Flow: 平台配置映射
```

| 提交项 | 含义 | 示例，仅用于解释 |
| --- | --- | --- |
| scheme | 稳定方案编码，不是任务名 | medical_fee_check |
| external_task_id | 原监管系统的本次任务编号 | TASK-001 |
| task_name | 中文展示名称，不选 Flow | 示例医院十一月费用核验 |
| hospital_name | 一个任务对应一个医院 | 示例医院 |
| start_date | 北京时间开始日期 | 2026-11-01 |
| end_date | 北京时间结束日期，包含当天 | 2026-11-19 |

输入：六项参数和调用身份。过程：方案映射选择 Flow。结果：生成稳定的平台任务 ID。

同一身份可查询它提交到各方案的任务。外部任务编号跨方案唯一。
后续新增方案只扩展配置，不复用旧编号创建另一任务。

本次不建设多个业务 Flow、取数逻辑或方案管理界面。

## C 提交之后，如何取回结果？

确认问题：受理成功、执行完成、查询成功是否分得开？

依据：R-06、R-07；D-01、D-04、D-05 待评审。[规格第 4 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:53) · [规格第 5 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:128)。

```sequence num
participants: 原监管端, Langflow任务API, 后台执行
原监管端 -> Langflow任务API: POST 提交参数和身份
Langflow任务API -> Langflow任务API: 校验、去重并持久化关联
Langflow任务API --> 原监管端: 首次受理 202 与平台任务ID
Langflow任务API -> 后台执行: 派发已关联的任务
后台执行 --> Langflow任务API: 状态、结果和报告
Langflow任务API -> Langflow任务API: 适配并保存产物及终态
原监管端 -> Langflow任务API: GET 按平台任务ID查询
Langflow任务API --> 原监管端: 当前状态、产物或失败原因
```

图示是正常路径；派发与响应的先后不是接口保证。
轮询可能直接看到终态。后台归档不等待首次 GET。

| 接口草案 | 结果 |
| --- | --- |
| POST /api/v1/regulatory-tasks | 首次受理 202；相同请求重发 200 |
| GET /api/v1/regulatory-tasks/{task_id} | 本人任务 200；执行失败也可正常查询 |
| 查询他人或不存在的任务 | 404，不暴露其信息 |
| 查询存储故障 | 5xx，不把任务改成失败 |

输入：任务参数或平台 ID。过程：提交与轮询。结果：明确区分 API 故障和任务失败。

新任务若字段非法或方案未知，拒绝且不占编号。
方案映射不可用时不改跑其他 Flow。

## D 同一个编号再提交，会发生什么？

确认问题：响应丢失、执行失败、切换方案会不会重复执行？

依据：R-04、R-05；D-01、D-04 待评审。[规格第 4.2 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:61) · [规格第 5 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:128)。

| 输入场景 | 处理过程 | 预期结果 |
| --- | --- | --- |
| 相同编号、相同参数，响应曾丢失 | 读取原记录 | 原 ID，不再次执行 |
| 原任务已失败，原参数重发 | 读取原失败记录 | 原 ID，仍不重跑 |
| 相同编号，改 scheme | 比较原参数 | 409，原任务不变 |
| 相同编号，改中文任务名 | 名称也参与参数比较 | 409，不覆盖旧名称 |
| 并发提交相同编号和参数 | 唯一约束只允许一个受理者 | 一个任务、一次执行 |
| 并发同编号但不同参数 | 一个胜出，其余冲突 | 不合并两份不同参数 |
| 方案改绑或下线后重发旧任务 | 先读旧记录，不重新路由 | 保留原 ID 和已有产物 |
| 需要重新核验或另选方案 | 使用新的外部编号 | 新任务按当前配置执行 |

任务身份是“调用方 + 外部编号”。scheme 不隔开编号空间。
比较值包括方案、任务名、医院名和两项日期。

字符串按原值比较，不自动去空格或改大小写。
JSON 属性顺序不影响比较。以上细节属于 D-01 草案。

## E 什么才算执行完成？

确认问题：发现违规和缺少报告，为什么得到不同状态？

依据：R-07；D-05 待评审。[规格第 4.3 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:93) · [规格第 5 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:128)。

```state LR
[*] -> 已受理
已受理 -> 执行中: 开始执行
已受理 -> 失败: 无法派发
执行中 -> 完成: 两类产物合法且已保存
执行中 -> 失败: 执行异常、产物错误或中断
完成 -> [*]
失败 -> [*]
```

| 业务状态 | API 值 | 判断依据 |
| --- | --- | --- |
| 已受理 | accepted | 身份、参数与派发关联已落盘 |
| 执行中 | running | 已启动，或正在适配保存产物 |
| 完成 | completed | 结构化结果和报告文本均齐备 |
| 失败 | failed | 明确错误原因，保留已有产物 |

输入：执行结果与两类产物。过程：输出适配和校验。结果：保存业务终态。

发现违规，但两类产物合法齐备：完成。
Flow 正常结束，但报告缺失：失败，说明缺失原因。
空 JSON 是否合法由实际输出契约判断，不能只看真假值。

输入被拒绝不产生任务状态。终态不因重发或迟到事件倒退。
人工输入暂停尚待 B-02 核对，本图不新增审批分支。

## F 重启或清理后，哪些东西必须还在？

确认问题：执行记录被清理，会不会连任务编号和报告一起丢失？

依据：R-05、R-08；D-04、D-05 待评审。[规格第 5 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:128) · [规格第 6 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:153)。

```flow LR
受理并保存任务关联 -> 执行已关联的Job: 允许启动前先落盘
执行已关联的Job -> 保存业务产物与终态: 保护归档窗口
保存业务产物与终态 -> 查询历史任务: 不依赖Job一直保留
```

Job 是底层的一次流程执行记录。平台任务承担业务编号、归属和结果保留。

| 中断位置或变化 | 草案规定的处理 | 禁止行为 |
| --- | --- | --- |
| 受理事务未提交 | 不启动执行 | 先执行再补任务关联 |
| 已受理，尚未派发 | 对账并认领原 Job，或明确失败 | 猜测重试并新建 Job |
| 运行中的 worker 确认失联 | 可标记中断失败 | 自动重跑已开始任务 |
| 另一个 worker 重启 | 用租约和心跳判断存活 | 把活跃任务误判中断 |
| 产物尚未完成归档 | 保护唯一结果副本 | 提前清理底层 Job |
| 产物已归档，Job 后续清理 | 业务任务和已有结果仍可查 | 重发旧编号触发执行 |

输入：持久任务、执行状态和故障位置。过程：对账与归档。结果：稳定身份和已有产物保留。

查询不重新执行，也不重新按当前方案选择 Flow。
本次不承诺 Flow 内所有外部副作用只发生一次。

## G 哪些问题还没有关闭？

确认问题：哪些是已知差异，哪些只影响后续局部联调？

依据：F-01～F-06、B-01～B-03。[规格第 7 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:161) · [规格第 9 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:197)。

| 问题编号 | 依据与影响 | 处理状态 |
| --- | --- | --- |
| F-01 确定差异 | 通用去重不覆盖失败；可能重跑 | 草案补业务唯一约束；未实现验证 |
| F-02 确定差异 | Job 清理和当前 Flow 依赖影响历史查询 | 草案补业务结果保留；未实现验证 |
| F-03 设计缺口 | 并发受理、关联未落盘可能重复执行 | 草案补事务边界；待评审与实现 |
| F-04 设计缺口 | 改绑方案后重发可能误路由 | 草案优先旧记录；待实现验证 |
| F-05 语义差异 | 通用任务失败返回 500；完成不保证两产物 | 草案区分查询与执行状态 |
| F-06 未验证风险 | 会话复用或人工输入影响任务隔离与完成 | 独立会话待评审；B-02 未核实 |
| B-01 / H1 | 缺实际 Flow 输入输出位置与样例 | 待核实；影响绑定、严格校验和 V-12 |
| B-02 | 人工输入及执行中自动重跑行为未知 | 待核实；只影响执行、恢复适配 |
| B-03 | D-01～D-05 尚无设计批准 | 待评审；不是业务需求重新采访 |

输入：已有审查结论。过程：逐项确认影响。结果：保留未决编号，不把建议标成修复完成。

```callout info 关于“必须现在核实吗”
B-01、B-02 不阻塞规格阅读和其余设计评审。
真实 Flow 联调与验收前，需核实或明确排除。
先用测试 Flow、限定无人干预执行是 AI 建议。
该建议尚未获批准，本页不据此修改 r0。
```

```callout info 展示核对
受理前校验拒绝，不创建任务。
受理后无法派发，任务可以失败。
本页区分这两个分支，未发现新增实质矛盾。
```

## H 怎样判断通过，怎样反馈？

确认问题：验收是否覆盖关键反例，反馈是否只影响指定内容？

依据：V-01～V-12、D-01～D-05。[规格第 8 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:174) · [规格第 10 节](/home/huangpan/github_repo/langflow_test/langflow/docs/specs/regulatory-task-integration.md:218)。

| 计划验证 | 观察方法 | 通过标准 |
| --- | --- | --- |
| V-01、V-02、V-05：输入与方案 | API 响应、Flow 输入和标记输出 | 正确 Flow、北京时间日期边界；非法请求不执行 |
| V-03、V-04：重发与并发 | 执行次数探针和唯一记录 | 原 ID 不变，不能只凭 ID 判断未重跑 |
| V-06：归属 | 两个身份与同用户换 key | 本人跨方案可查；他人不可查 |
| V-07、V-08：结果与错误 | 产物核对、故障注入 | 两产物才完成；失败原因可查询 |
| V-09～V-11：重启、清理 | 持久库、独立进程和真实清理路径 | 保留结果、不重复执行、不误杀活跃任务 |
| V-12：真实 Flow | 实际输入输出与脱敏样例 | 真实绑定可用；测试 Flow 不能代替此证据 |

输入：契约和受控故障。过程：功能、集成与异常验证。结果：实际证据，不能用计划替代。

所有 V 项均未执行。本页不声称功能、迁移或性能已通过。
未展开：完整错误码、字段校验细节、事务实现与全部测试步骤。
这些内容仍以规格原文为准，页面不新增任务计划。

反馈可使用各面板批注，再通过“回复”复制到对话。
请写清规格修订、面板和条目，例如：

```text
REG-LF-001 / r0 / 面板 D / D-01
意见：希望调整任务名变化时的处理。
范围：仅参数比较规则；不代表批准其他设计。
```

未发送的批注不算确认。打开页面和刷新不改变问题状态。
正式问题状态保存在本页来源，未决编号不会随面板调整删除。
明确反馈才作为评审输入；局部反馈不扩大为全规格批准。
