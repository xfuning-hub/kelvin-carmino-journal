# Cloudflare Pages 祝福与旅记

Pages 部署需要 D1 数据库。项目中的 Node/SQLite 服务仍可用于本地运行。
以下步骤适用于使用 Git 构建或 Wrangler 部署的 Cloudflare Pages 项目。

1. 在 Cloudflare 创建 D1 数据库，名称可用 `winter-camino`。
2. 对该数据库执行根目录的 `schema.sql`。例如在项目目录运行
   `npx wrangler d1 execute winter-camino --remote --file=./schema.sql`。
3. 在 Pages 项目的设置中添加 D1 绑定，变量名必须为 `JOURNAL_DB`，
   并选择刚创建的数据库。生产和预览环境分别配置。
4. 添加加密环境变量 `CAMINO_ADMIN_TOKEN`，使用随机生成的长令牌。
   令牌只填入 Cloudflare 的秘密变量设置，管理员在网站管理区输入。
5. Pages 构建命令设为 `node build-pages.cjs`，输出目录设为
   `pages-public`，重新部署。仓库根目录的 `functions/` 由 Pages 构建。
   使用 Wrangler 时在仓库根目录运行 `node build-pages.cjs` 后执行
   `npx wrangler pages deploy pages-public --project-name <项目名称>`。
6. 打开部署后的站点，提交一条测试祝福并刷新。访问
   `/api/journal/messages` 应返回 JSON 数组。若返回 503，请检查绑定和表结构。

本地 SQLite 数据不会自动上传。可先在本地管理区导出 JSON，再在云端管理区合并导入。
请先保留原始备份。图片原文件需要随站点发布，导入照片关联时会检查文件名。
新增或重命名 `photo/` 中的照片后，需同步更新 `cloudflare-journal.mjs` 中的文件列表。
如站点部署在其他平台，需为该平台配置兼容的服务端接口和持久化数据库。
静态托管无法直接执行 Pages Functions。
