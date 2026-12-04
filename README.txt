校园留言墙 · Cloudflare Pages Advanced Mode

文件：
- _worker.js：Pages Advanced Mode 后端和内嵌前端。
- _routes.json：Pages Functions 路由配置（本项目采用 _worker.js Advanced Mode，部署时按 Cloudflare 文档要求放在输出目录）。

重要：
1. 本项目必须通过 Cloudflare Pages Git integration 部署；Cloudflare Dashboard 的 Direct Upload 不支持 Pages Functions。
2. Pages 项目中需要重新配置 D1 绑定：变量名 DB，选择现有数据库 wuzhongmessageboard。
3. Pages 项目中需要重新配置加密 Secret：ADMIN_PASSWORD。不要将密码写进代码或提交到 GitHub。
4. 不要删除或重置原 D1 数据库，也不要停用原 Worker，直到新站测试通过。
5. 本版本沿用原始 Worker 的账号逻辑。普通学生输入学号即可建立学生会话，并不能证明真实身份；不要把学号当作身份验证。
