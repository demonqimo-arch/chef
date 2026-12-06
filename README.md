# 年度最佳厨师（家庭排餐计划 + 食材保质期管理）

家庭自用的网页应用（PWA）：厨师规划某天要做的菜（自动沉淀成历史记录），全家可以记录采购的食材/调味料的保质期和数量，临期/过期的东西会在列表里靠前显示。全家开放访问，不设登录。

技术栈：React + Vite + TypeScript + Tailwind CSS + **GitHub 私有仓库（数据存储，网页前端直接读写，不经过 Worker）**，参考"行程管家网页版"验证过的方案。

## 功能

- **菜谱目录**：维护菜品库（菜名、分类、备注），分类可在界面里自由增删
- **排餐计划**：规划某天要做的菜（一天可排多个），日期一过自动变成历史记录
- **历史记录**：按日期倒序查看过去做过的菜，可按分类筛选
- **食材 / 调味料**：记录数量+单位、生产日期/保质期天数/到期日（三选二自动互算），临期/过期靠前显示并标红/标黄，支持一键删除和增减数量；分类同样可自由增删
- **可生食 / 开封后保质期**：给食材加一条或多条"额外日期信息"（通用机制，不只绑定鸡蛋），同样三选二自动互算
- **首页**：近期排餐计划 + 临期/过期食材提醒

不做的事（先保持简单）：登录鉴权、历史统计视图、小票OCR批量识别、离线缓存同步、随菜谱自动扣减库存、食材与菜品自动关联推荐。

## 本地运行

```bash
cd /home/daiq5/project/04-chef
npm install   # 第一次运行前执行一次即可
npm run dev
```

打开浏览器访问命令行提示的地址（默认 `http://localhost:5173/chef/`，注意带 `/chef/` 这段路径）。

本地开发需要在项目根目录建一个 `.env.local` 文件（已在 `.gitignore` 里，不会被提交）：

```
VITE_GITHUB_TOKEN=github_pat_xxx
```

令牌是细粒度 PAT，权限严格限定在 `chef-data` 这一个私有仓库（Contents 读写）。

## 线上部署

托管在 GitHub Pages（项目站点），用 GitHub Actions 自动构建部署（`.github/workflows/deploy.yml`）：每次 `git push` 到 `main` 分支会自动重新构建上线。

构建时用到的 `VITE_GITHUB_TOKEN` 存在本仓库的 **Settings → Secrets and variables → Actions** 里，跟本地的 `.env.local` 是分开配置的两份。

### 数据后端架构（前端直连 GitHub API，和"行程管家"同一套方案）

数据存成一个 JSON 文件（`data.json`），放在私有仓库 `demonqimo-arch/chef-data` 里。网页前端（`src/lib/githubApi.ts`）直接带着细粒度 PAT 调用 GitHub 的 Contents API 读写，PUT 时带上原文件的 `sha` 做乐观并发控制。

这个方案的安全取舍：令牌会打包进发布到网页上的 JS 文件里，理论上任何打开网页的人都能从源码里扒出令牌——这里本来就决定"开放访问、不设登录"，所以和登录保护没有冲突；真正的风险边界是令牌权限锁死在 `chef-data` 这一个私有仓库（Contents 读写），即使泄露，最坏情况也只是这一个仓库的数据被看到/改动。

## 目录结构

- `src/types/appData.ts` — 整个 App 的数据结构（菜品、排餐计划、食材、各自的可管理分类列表）
- `src/lib/githubApi.ts` — 对接 GitHub Contents API 的读写封装
- `src/lib/dataOps.ts` — 对 AppData 做增删改的纯函数（新增/编辑/删除菜品、排餐、食材等）
- `src/lib/dateMath.ts` — 生产日期/保质期天数/到期日 三选二互算
- `src/store/DataStore.tsx` — 用 TanStack Query 对接 GitHub 的真实数据读写，统一处理 sha 并发冲突
- `src/components/` — 分类管理、三选二日期输入、新增/编辑表单弹窗等可复用组件
- `src/views/` — 首页 / 排餐计划 / 菜谱目录 / 食材 / 历史记录 五个页面
