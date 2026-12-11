# FDE 创业者工作台

Next.js 16 App Router、React 19、TypeScript、Tailwind 4、shadcn/ui 样式组件、Lucide、Supabase Auth/PostgreSQL/RLS、Vercel AI SDK。首页和移动端「找客户」直达粤访名录。企业、地区筛选、地图、行程和文章各有可分享的深链。PWA 提供安装、公开外壳和离线提示。

## 开发与部署

Node 22.13+。运行 `npm ci`，复制 `.env.example` 为 `.env.local`，执行 `npm run dev`。生产运行 `npm run build` 和 `npm start`。部署 Sites 时打包同一构建输出的 HTML、Next 静态资源及 Worker API。服务器读取 `SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY`；浏览器只接收此公开配置和网关就绪状态。密钥仅保存在部署环境。

## 共享数据库

新库按文件名依次执行 `supabase/migrations/`。导入 `supabase/catalog.sql` 与 `supabase/workbench-editorial.sql` 提供岗位、案例、开源方案、教学资料和有标记的演练项目。`supabase/seed.sql` 只供本地开发。企业站可使用同一项目和相同 RLS。发布审核、认证评级和正式兑换码签发由项目管理员完成。每个账号仅能维护本人的资料及查看本人使用记录。

写入日志时，配置随机高熵 `FDE_LOG_TOKEN`，只将其 SHA-256 摘要存入 `fde_private.server_credentials(purpose,digest)`，purpose 为 `usage`。服务端使用用户自身的 JWT 和这个受限写入凭据调用 `fde_record_usage`；无需 service-role 密钥。会员兑换走 `redeem_vip_code`，项目报名走 `apply_to_order`，数据库处理并发和等级检查。

名录的数据库副本可用 `node scripts/export-prospects.mjs | psql "$DATABASE_URL"` 从同一份公开档案重建。访客行程保存在本机，登录后可将本机行程并入本人账户。走访后台通过 Supabase 按身份读取行程、私有客户与跟进记录。旧粤访的私人备份可在「我的走访」导入。

正式部署域名应记录在 Supabase Auth 的 Site URL 与 Redirect URLs 中。启用邮箱确认的项目由用户自己完成邮箱验证。VIP 与认证工程师可用服务端流式诊断与陌拜方案，需配置自有兼容网关的 `OPENAI_API_BASE_URL`、`OPENAI_API_KEY` 和 `OPENAI_MODEL`。免费资料匹配与交互报价独立运行。

## 页面与数据

- 首页提供粤访企业名录、珠海企业名录、地图、走访行程、经验与方法、工具及实盘动态。
- 粤访保留原始企业 ID、证据行、地址核验口径与地图许可。全国目录和详情按省分片。项目大厅显示符合认证等级的脱敏条目。
- 工具包括人天报价、基于资料库的匹配、会员模型输出、开源方案与部署说明。
- 学习区渲染 Markdown。公开索引可展示高级标题及摘要，正文由数据库按当前用户 RLS 返回。
- 我的账户支持 Supabase 邮箱注册和登录、技术栈、VIP 兑换、工具历史和项目报名记录。

## GitHub 公开发行版

企业名录包含 56139 家带政府、交易所或公开地图出处的企业，仅保留企业名称、行政区、行业、公开标签、来源编号和有出处的地图点位。来源与地图署名见 public/atlas/sources.json。客户账户、拜访笔记、内部走访名单、生产配置及实际兑换码由部署方自行管理。
