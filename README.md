# DUNCAN 外语学习网站（AI 驱动的多语种备考与在线刷题平台）

> 面向中文学习者打造的 **AI 外语考试练习、真实考纲模拟与多语种刷题平台**：全面支持 **英语学习（雅思 IELTS / 托福 TOEFL iBT）**、**日语能力考（JLPT N1–N5）**、**汉语水平考试（HSK）**、**歌德学院德语（Goethe-Zertifikat）**、**韩语（TOPIK）**、**西班牙语（DELE）** 与 **阿拉伯语（TOAFL）** 等 8 大国际语言考试。

**[打开静态界面在线演示](https://duncan-maker117.github.io/labas-zh/)** · [近期界面截图与更新说明](静态演示.md) · [服务器上线部署指南](deploy/上线部署指南.md) · [网站功能地图](01_项目资料/02_当前功能/网站功能地图.md) · [国内版精简清单](01_项目资料/03_国内版精简/精简清单与回退.md) · [验收记录](01_项目资料/04_检查与建议/验收记录.md)

---

## 核心定位与主流程

主线流程：**注册登录 → 刷公开固定题库或 AI 考纲出题 → 自由组卷 → 沉浸式计时模考 → 成绩统计、错题复盘与学习分析**。

无论你是冲刺 **雅思阅读 7.5+ / 托福 iBT 100+** 的英语学习者，还是准备 **JLPT / TOPIK / 德语歌德 / HSK / DELE / TOAFL** 的多语种考生，都可以用一套中文界面系统化完成日常刷题、AI 专项出题与全真模考训练。

---

## 真实实操界面预览（2026-12 最新实拍）

### 1. 首页展示 & 内嵌真实功能实操预览
首页结合个人 IP 形象与真实业务界面快照，未登录即可直观了解 AI 出题、题库组卷与沉浸式模拟考场效果：

| 首页主视觉与个人 IP 形象 | 首页内嵌真实界面：定制组卷 & 沉浸式模考 |
| :---: | :---: |
| ![DUNCAN 首页主视觉](docs/home.png) | ![DUNCAN 首页实操预览卡片](docs/landing-previews.png) |

| 首页内嵌真实界面：AI 真实考纲出题预览 | 登录页与中文交互体验 |
| :---: | :---: |
| ![DUNCAN 首页 AI 出题实操预览](docs/landing-ai-preview.png) | ![DUNCAN 登录页](docs/login.png) |

### 2. 真实应用功能页面

| 学习概览与每日配额看板 | AI 考试出题中心（8 大语种 + 真实题量/分数段） |
| :---: | :---: |
| ![学习概览](docs/dashboard.png) | ![AI 考试出题](docs/generate.png) |

| 8 大考试多难度公开练习套题 | 中国 / 世界双地图实时学习广场 |
| :---: | :---: |
| ![公开练习套题](docs/packages.png) | ![双地图学习广场](docs/community.png) |

| 三档会员阶梯、额度说明与扫码开通 | 移动端响应式适配 |
| :---: | :---: |
| ![会员中心](docs/pricing.png) | <img src="docs/mobile.png" alt="移动端首页预览" width="260" /> |

---

## 核心功能亮点

1. **8 大权威语言考试 & 真实考纲预设**
   - 覆盖 **IELTS Academic（雅思学术类）**、**TOEFL iBT（托福）**、**JLPT（日语 N5–N1）**、**HSK（汉语 1–6 级）**、**Goethe-Zertifikat（歌德德语 A1–C2）**、**TOPIK（韩语 I/II）**、**DELE（西班牙语 A1–C2）**、**TOAFL（阿拉伯语）**。
   - 内置官方 5 档分数段难度、各科目真题题量与计时预设（如雅思阅读单篇 13 题 / 全科 40 题、托福整卷、单科专项或全科模考），并按语种提供专属中文出题主题。
2. **公开精选固定题库 + 自定义智能组卷**
   - 仓库内自带可幂等导入的 **83 道全难度精选公开题目与 16 套公开练习套题**（覆盖 8 大考试多个题型与难度），支持免费体验用户每日限量畅刷与会员无限次刷题。
   - 用户自建题目和套题支持 **公开 / 私密一键切换**，公开套题可供社区其他学习者直接练习与收藏。
3. **双引擎 AI 出题与主观评估**
   - 支持 **平台统一 AI 额度**（即开即用，支持会员每日次数与赠送 Tokens 额度控制）以及 **个人自备 OpenAI 兼容 API Key**（设置页加密保存，不限制平台每日次数）。
   - 支持单题、多题、长阅读材料及多题型组卷生成，提供服务端实时任务队列、进度跟踪与失败返还预留额度机制。
4. **中国 / 世界双地图学习广场**
   - 学习广场支持切换 **中国省级地图** 与 **世界地图**，支持考生主动填写所在城市、开启自习专注计时并查看在线备考学友动态，严格保护隐私（绝不采集或暴露真实 IP）。
5. **完整中文管理后台与会员体系**
   - 后台管理涵盖用户权限、精选推荐、AI 生成任务、积分与兑换码、三档阶梯会员配置（月度 / 半年备考卡 / 年度畅学卡）、内容审核与平台公告，支持微信 / 支付宝收款码展示与人工开通流程。

---

## 技术栈（Monorepo 全栈架构）

- **前端（Frontend）**：React 19 + Vite + TanStack Router + TanStack Query + shadcn/ui + Tailwind CSS + ECharts（中国/世界双地图）
- **后端（Backend）**：Bun + Hono + tRPC（端到端类型安全 API）+ Better Auth（身份认证与邮箱验证）
- **数据库与缓存（Database & Queue）**：PostgreSQL + Drizzle ORM（含完整版本化迁移 `packages/db/src/migrations`）+ Redis（任务队列与频率限制）
- **AI 模块（AI Pipeline）**：统一兼容 OpenAI 接口规范的提示词、考纲预设、Zod 结构化校验与分步自检流水线

## 目录结构

- `apps/web`：前端应用（路由、真实页面视图、本地化文案、二维码与 IP 形象静态资源）
- `apps/server`：后端服务入口（Hono、tRPC 路由挂载、CORS 与 Redis/DB 生命周期管理）
- `packages/api`：核心业务接口、权限与会员配额策略（Entitlement）、AI 任务队列与公开题库导入脚本
- `packages/ai`：8 大考试目录、真题题量与分数段预设（`exam-presets.ts`）、分步生成流水线与结构校验
- `packages/db`：Drizzle PostgreSQL 数据表结构、SQL 迁移文件与种子数据
- `packages/auth`：Better Auth 身份认证与管理员权限配置
- `packages/ui`：共享 shadcn/ui 组件库与设计令牌
- `deploy`：生产环境 Docker Compose（支持标准版与宝塔面板反代版）、数据库自动备份脚本与上线指南
- `docs`：GitHub Pages 静态演示页面与最新实拍界面截图

---

## 本地运行与检查

> 本地运行需要 **Bun 1.3+**、**PostgreSQL** 和 **Redis**（仓库内 `packages/db/docker-compose.yml` 提供本地依赖一键启动）。

```bash
# 1. 安装依赖
bun install

# 2. 启动本地数据库与缓存（或自行配置 apps/server/.env 中的数据库连接）
bun run db:start

# 3. 执行数据库迁移并导入精选公开题库
bun run db:migrate
bun --cwd=packages/api src/scripts/import-public-bank.ts

# 4. 启动前后端开发服务（前端默认 3001，后端默认 3000）
bun run dev

# 5. 类型检查、测试与生产构建
bun run check-types
bun test
bun run build
```

生产环境上线（香港 / 海外轻量服务器 + 宝塔面板 HTTPS 反代）完整步骤请查看：[deploy/上线部署指南.md](deploy/上线部署指南.md)。

---

## 开源许可与致谢

- 版权与开源协议：本项目基于 [LICENSE](LICENSE)（AGPL-3.0）开源。
- 上游致谢：基于 `rogasper/labas-bahasa` 源码进行深度中文适配、多语种真题考纲化改造与功能扩展。

---

## Keywords / 关键词索引

`外语学习` `英语学习` `雅思 IELTS` `托福 TOEFL iBT` `日语学习 JLPT` `汉语水平考试 HSK` `德语歌德考试 Goethe-Zertifikat` `韩语 TOPIK` `西班牙语 DELE` `阿拉伯语 TOAFL` `AI出题` `AI刷题` `模拟考试系统` `在线题库` `language-learning` `exam-practice` `ai-quiz-generator` `ielts` `toefl` `jlpt` `hsk` `topik` `react` `hono` `trpc` `drizzle-orm` `postgresql` `bun`
