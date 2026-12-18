# WSL 用户技能明细

本表按安装目录列出 45 个 Codex 用户入口和 10 个 Agents 共享入口。按名字去重为 54 个技能。`archify` 在两个目录各有一份，常用包只选了 Codex 目录的那份。

仓库和上游声明名取自《WSL 技能盘点与个人使用分析》。提交或标签沿用盘点核实的引用，本地声明版本取自快照中的技能文件。标为“未核实”的版本仍可按全量包精确恢复，每项的 SHA-256 均保存在包内的 `manifest.json` 中。收录状态按“目录 + 本机名”匹配两包清单。[恢复说明](./README.md)

在这两个用户目录中，仅有本地来源记录的技能是 `fix-retrospective`。本次源目录共有一个文件，已按原字节保存，两种备份包也都包含它。[浏览完整目录](./local-skills/codex/fix-retrospective/)

★ 表示在盘点样本的 Codex 主会话中，这个同名技能被读取最多的可确认路径。只统计能定位到具体入口的成功读取或注入，同一轮重读只计一次。比较包含样本中的项目等其他路径；存在并列或未归属轮次足以改变第一名时不标星。样本截至 2026-12-17，覆盖 100 个主会话。Hermes 的原生次数单列，两种计数各自反映对应宿主的使用情况。

例如，`archify` 的 6 轮读取分别落在 Codex 用户目录（★ 4 轮）和 Agents 共享目录（2 轮）。`domain-modeling` 在 Codex 用户目录有 39 轮，Hermes 另记 8 次原生使用。[查看 Hermes 技能明细](./HERMES-SKILLS.md)

### 常用副本在项目目录的重名技能

下列技能在用户目录也有安装，但样本中读取最多的是项目路径。

| 本机名 | 实际使用的项目目录 | Codex 路径使用 |
| --- | --- | --- |
| `before-you-build` | `~/yingxiang/.agents/skills/before-you-build/` | ★ 1 轮 |
| `mcp-builder` | `~/yingxiang/.agents/skills/mcp-builder/` | ★ 4 轮 |
| `write-a-skill` | `~/yingxiang/.agents/skills/write-a-skill/` | ★ 1 轮 |

## Codex 用户技能（45 个入口）

安装目录为 `~/.codex/skills/`。常用包收录 18 个入口，用户全量包收录 45 个。

| 本机名 | 分类 | Codex 路径使用 | 上游原名 | GitHub 仓库 | 可确认的版本 | 常用包 | 用户全量包 | 作用与使用场景 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `answer-me-with-html` | 文档、展示与设计 | 10 轮 | `answer-me-with-html` | [qingyuna/answer-me-with-html](https://github.com/qingyuna/answer-me-with-html) | 未核实 | 是 | 是 | 把解释生成单页 HTML，适合演示流程或对照方案 |
| `api-design-principles` | 架构、数据与集成 | ★ 11 轮 | `api-design-principles` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 是 | 是 | 设计和评审 REST、GraphQL 契约，用于定义资源、接口和演进方式 |
| `archify` | 架构、数据与集成 | ★ 4 轮 | `archify` | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 技能声明 `2.14` · 包 `2.14.0` | 是 | 是 | 生成可浏览和导出的架构图，用于说明数据流、时序和状态变化 |
| `architecture-patterns` | 架构、数据与集成 | ★ 8 轮 | `architecture-patterns` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 是 | 是 | 选择分层、六边形或 DDD 架构，用于拆分服务和厘清依赖 |
| `before-you-build` | 产品、研究与领域建模 | 未定位到此路径 | `before-you-build` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 否 | 是 | 在投入开发前核对需求、价值和风险，用于 MVP 或重大功能立项 |
| `bmad` | 系统配置与技能管理 | 1 轮 | `bmad` | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 未核实 | 否 | 是 | 检查 BMad 安装、回答流程问题，选择下一步技能 |
| `bmad-deep-recon` | 产品、研究与领域建模 | 1 轮 | `bmad-deep-recon` | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 未核实 | 否 | 是 | 围绕行业、竞品或代码库做深入调研，形成决策材料 |
| `bmod-core-tools` | 系统配置与技能管理 | 未见读取 | `bmod-core-tools` | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 模块 `6.13.0-next` | 否 | 是 | BMad 模块元数据，供框架内部使用，说明文件要求勿直接调用 |
| `canvas-design` | 文档、展示与设计 | 未定位到此路径 | `canvas-design` | [anthropics/skills](https://github.com/anthropics/skills) | 未核实 | 否 | 是 | 制作 PNG 或 PDF 静态视觉作品，适合海报、封面和展示稿 |
| `design-system` | 文档、展示与设计 | ★ 1 轮 | `design-system` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 技能声明 `1.0.0` | 否 | 是 | 定义设计令牌与组件规范，用于统一多个页面或演示文稿 |
| `diagnose` | 开发、验证与交付 | ★ 70 轮 | `diagnose` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 是 | 是 | 复现、缩小范围并验证根因，适合故障和性能回归 |
| `domain-modeling` | 产品、研究与领域建模 | ★ 39 轮 | `domain-modeling` | [mattpocock/skills](https://github.com/mattpocock/skills) | [提交 `49dd158d1`](https://github.com/mattpocock/skills/tree/49dd158d1076134a641b33efb035946536778336) | 是 | 是 | 对齐业务术语与代码概念，用于维护词汇表和架构决策记录 |
| `Enterprise-Ontology-Modeling-Methods` | 产品、研究与领域建模 | ★ 13 轮 | `Enterprise-Ontology-Modeling-Methods` | [huangpan2507/Enterprise-Ontology-Modeling-Methods](https://github.com/huangpan2507/Enterprise-Ontology-Modeling-Methods) | [提交 `6b438946f`](https://github.com/huangpan2507/Enterprise-Ontology-Modeling-Methods/tree/6b438946f28febe865002ad689d5beb2a17fcb0c) | 是 | 是 | 查阅企业本体建模方法，用于梳理业务对象、关系、动作和 Agent 集成 |
| `find-skills` | 系统配置与技能管理 | ★ 4 轮 | `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) | 未核实 | 否 | 是 | 按需求发现可安装的技能，用于补齐现有能力 |
| `fix-retrospective` | 开发、验证与交付 | ★ 5 轮 | 未核实 | 上游未核实 · [本地快照](./local-skills/codex/fix-retrospective/) | 未核实 | 是 | 是 | 将故障、根因、修复和验证整理为中文 Obsidian 复盘 |
| `git-guardrails-claude-code` | 系统配置与技能管理 | 未定位到此路径 | `git-guardrails-claude-code` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 为 Claude Code 设置 Git 钩子，用于限制破坏性命令 |
| `grill-me` | 产品、研究与领域建模 | 未定位到此路径 | `grill-me` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 围绕方案逐项追问，用于找出尚未决定的问题 |
| `grill-with-docs` | 产品、研究与领域建模 | ★ 49 轮 | `grill-with-docs` | [mattpocock/skills](https://github.com/mattpocock/skills) | [提交 `49dd158d1`](https://github.com/mattpocock/skills/tree/49dd158d1076134a641b33efb035946536778336) | 是 | 是 | 把需求访谈与领域建模结合，在讨论中维护术语和决策记录 |
| `grilling` | 产品、研究与领域建模 | 42 轮 | `grilling` | [mattpocock/skills](https://github.com/mattpocock/skills) | [提交 `49dd158d1`](https://github.com/mattpocock/skills/tree/49dd158d1076134a641b33efb035946536778336) | 是 | 是 | 通过连续追问检验想法，用于压力测试方案或业务决策 |
| `handoff` | 开发、验证与交付 | 未定位到此路径 | `handoff` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 压缩当前上下文为交接文档，适合跨会话或跨人续做 |
| `humanizer` | 文档、展示与设计 | 未定位到此路径 | `humanizer` | [blader/humanizer](https://github.com/blader/humanizer) | 技能声明 `2.8.2` | 否 | 是 | 编辑生硬或模板化的文稿，适合对外发布前润色 |
| `hyperspec` | 开发、验证与交付 | 未定位到此路径 | `hyperspec` | [huangpan2507/HyperSpec](https://github.com/huangpan2507/HyperSpec) | 未核实 | 否 | 是 | 用 OpenSpec 与 Superpowers 串起规格、实现、审查和归档，适合完整功能迭代 |
| `implement` | 开发、验证与交付 | 1 轮 | `implement` | [mattpocock/skills](https://github.com/mattpocock/skills) | 未核实 | 否 | 是 | 根据规格或任务单实施改动，用于需求已明确的工程任务 |
| `improve-codebase-architecture` | 架构、数据与集成 | ★ 3 轮 | `improve-codebase-architecture` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 是 | 是 | 结合仓库术语和 ADR 寻找重构机会，用于降低模块耦合 |
| `json-canvas` | 文档、展示与设计 | 未定位到此路径 | `json-canvas` | [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | 未核实 | 否 | 是 | 创建或编辑 .canvas 文件，用于可视化笔记关系和流程 |
| `karpathy-coding` | 开发、验证与交付 | ★ 71 轮 | `andrej-karpathy-skill` | [duolahypercho/andrej-karpathy-skills](https://github.com/duolahypercho/andrej-karpathy-skills) | 未核实 | 是 | 是 | 写代码前说明假设、限定改动并设验收条件，用于控制变更范围 |
| `mcp-builder` | 架构、数据与集成 | 未定位到此路径 | `mcp-builder` | [anthropics/skills](https://github.com/anthropics/skills) | 未核实 | 是 | 是 | 设计 MCP 工具及服务端，把已有系统能力暴露给 Agent |
| `obsidian-markdown` | 文档、展示与设计 | ★ 8 轮 | `obsidian-markdown` | [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | 未核实 | 是 | 是 | 编写带双链、属性和提示块的笔记，适合长期保留技术文档 |
| `obsidian-vault` | 文档、展示与设计 | 未定位到此路径 | `obsidian-vault` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 搜索、编排和关联 Obsidian 笔记，适合整理项目知识库 |
| `postgresql-table-design` | 架构、数据与集成 | ★ 3 轮 | `postgresql-table-design` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 否 | 是 | 检查 PostgreSQL 数据类型、约束和索引，用于建表和模式评审 |
| `review` | 开发、验证与交付 | ★ 3 轮 | `review` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 是 | 是 | 对照仓库标准与原始需求审查差异，用于提交前发现偏差 |
| `saga-orchestration` | 架构、数据与集成 | 未定位到此路径 | `saga-orchestration` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 否 | 是 | 设计跨服务事务的步骤与补偿，用于部分失败后的恢复 |
| `setup-pre-commit` | 开发、验证与交付 | 未定位到此路径 | `setup-pre-commit` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 配置 Husky 和 lint-staged，把格式、类型或测试检查前移 |
| `spike` | 开发、验证与交付 | 1 轮 | `spike` | [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | 技能声明 `1.0.0` | 否 | 是 | 用可丢弃的小实验检验技术假设，用于低成本试错 |
| `tdd` | 开发、验证与交付 | ★ 5 轮 | `tdd` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 是 | 是 | 先写失败用例，再实现和重构，用于锁定功能或防止回归 |
| `temporal-python-testing` | 架构、数据与集成 | 未定位到此路径 | `temporal-python-testing` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 否 | 是 | 用 pytest、时间跳跃和回放验证 Temporal Python 工作流 |
| `to-issues` | 开发、验证与交付 | 未定位到此路径 | `to-issues` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 把规格拆成可独立领取的纵向切片，用于创建项目 issue |
| `to-spec` | 开发、验证与交付 | 4 轮 | `to-spec` | [mattpocock/skills](https://github.com/mattpocock/skills) | 未核实 | 是 | 是 | 把已经讨论清楚的需求整理成规格，用于建立交付基线 |
| `to-tickets` | 开发、验证与交付 | 1 轮 | `to-tickets` | [mattpocock/skills](https://github.com/mattpocock/skills) | 未核实 | 否 | 是 | 把工作拆为带阻塞依赖的任务单，用于安排实施次序 |
| `triage` | 开发、验证与交付 | 未定位到此路径 | `triage` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 按状态和角色分诊 issue，用于管理缺陷和待办队列 |
| `ui-styling` | 文档、展示与设计 | ★ 2 轮 | `ui-styling` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 技能声明 `1.0.0` | 否 | 是 | 用 shadcn/ui、Tailwind 等实现界面样式，适合前端组件落地 |
| `ui-ux-pro-max` | 文档、展示与设计 | 未定位到此路径 | `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 未核实 | 否 | 是 | 比较界面风格、配色、字体与图表，用于 Web 或移动端设计 |
| `using-superpowers` | 系统配置与技能管理 | ★ 109 轮 | `using-superpowers` | [obra/superpowers](https://github.com/obra/superpowers) | 未核实 | 是 | 是 | 会话开始时判断应加载哪些技能，适合用作任务入口 |
| `workflow-orchestration-patterns` | 架构、数据与集成 | 未定位到此路径 | `workflow-orchestration-patterns` | [wshobson/agents](https://github.com/wshobson/agents) | 未核实 | 否 | 是 | 设计 Temporal 持久工作流，用于长任务、活动拆分和状态管理 |
| `write-a-skill` | 系统配置与技能管理 | 未定位到此路径 | `write-a-skill` | [huangpan2507/skills](https://github.com/huangpan2507/skills) | 未核实 | 否 | 是 | 组织 SKILL.md 和配套资源，用于编写团队技能 |

## Agents 共享技能（10 个入口）

安装目录为 `~/.agents/skills/`。常用包收录 6 个入口，用户全量包收录 10 个。

| 本机名 | 分类 | Codex 路径使用 | 上游原名 | GitHub 仓库 | 可确认的版本 | 常用包 | 用户全量包 | 作用与使用场景 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `archify` | 架构、数据与集成 | 2 轮 | `archify` | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 技能声明 `2.14` · 包 `2.14.0` | 否 | 是 | 生成可浏览和导出的架构图，用于说明数据流、时序和状态变化 |
| `code-review` | 开发、验证与交付 | 未见读取 | `code-review` | [mattpocock/skills](https://github.com/mattpocock/skills) | [提交 `abeeaf956`](https://github.com/mattpocock/skills/tree/abeeaf95660ba9e8b7c753eb38f441ca707a8823) | 否 | 是 | 按代码标准和需求规格审查一组差异，用于共享技能目录中的审查流程 |
| `feature-spike` | 开发、验证与交付 | 未见读取 | `feature-spike` | [pdugan20/skills](https://github.com/pdugan20/skills) | 未核实 | 是 | 是 | 实现最小验证切片，用于决定一个功能是否值得投入生产开发 |
| `implement-spec` | 开发、验证与交付 | 未见读取 | `implement-spec` | [vinvcn/mattpocock-skills-zh-CN](https://github.com/vinvcn/mattpocock-skills-zh-CN) | [提交 `d97aa0788`](https://github.com/vinvcn/mattpocock-skills-zh-CN/tree/d97aa0788b120c9363ebddfd47b87618d9314c3e) | 否 | 是 | 在代码中实现已有规格与任务单，用于规格驱动交付 |
| `in-your-own-words` | 产品、研究与领域建模 | 3 轮 | `in-your-own-words` | [backnotprop/pstack](https://github.com/backnotprop/pstack) | 未核实 | 是 | 是 | 复述用户目标，用于开工前发现需求理解偏差 |
| `ppt-master` | 文档、展示与设计 | 7 轮 | `ppt-master` | [hugohe3/ppt-master](https://github.com/hugohe3/ppt-master) | [标签 `v6.11.0`](https://github.com/hugohe3/ppt-master/tree/v6.11.0) · 技能声明 `6.11.0` | 是 | 是 | 生成或修改可编辑 PPTX，适合把技术方案转成汇报材料 |
| `reframe` | 产品、研究与领域建模 | 2 轮 | `reframe` | [backnotprop/pstack](https://github.com/backnotprop/pstack) | 未核实 | 是 | 是 | 借用相邻领域的术语重新表述问题，用于校准方案描述 |
| `researchkit` | 产品、研究与领域建模 | 1 轮 | `researchkit` | [mimukit/skills](https://github.com/mimukit/skills) | 未核实 | 是 | 是 | 用有日期的一手资料比较技术选项，给出有依据的选型结论 |
| `sharpen` | 产品、研究与领域建模 | 4 轮 | `sharpen` | [backnotprop/pstack](https://github.com/backnotprop/pstack) | 未核实 | 是 | 是 | 加深任务提示的重点，用于改善问题定义并控制范围 |
| `wechat-article-extractor` | 文档、展示与设计 | 未定位到此路径 | `wechat-article-extractor` | [freestylefly/wechat-article-extractor-skill](https://github.com/freestylefly/wechat-article-extractor-skill) | 未核实 | 否 | 是 | 提取公众号文章的正文、作者和发布时间，用于资料整理 |
