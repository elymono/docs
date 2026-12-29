---
title: CLI（elymono）
description: elymono 的全部命令：创建项目、管理模块、开发、构建、迁移与诊断。
---

CLI 由 `@elymono/create-stack` 提供，可执行文件名是 **`elymono`**。在项目里它通过 root `package.json` 的 `devDependencies` 安装，用 `bun run <script>` 或 `bunx elymono <命令>` 调用。

```sh
bun create @elymono/stack my-app     # 用 create-stack 模板执行 elymono create
bunx elymono --help
bunx elymono --version
```

无参数运行会打印 banner 和命令提示。

## 项目管理

### `elymono create <name>`

见 [快速开始](/docs/getting-started#创建项目)。选项：`-t/--template`、`-s/--stack`、`-d/--database`、`--modules`、`--dir`、`--no-install`、`-y/--yes`。

### `elymono add <modules...>`

从 registry 安装一个或多个模块到当前项目。参数可以是逗号分隔或重复写：`elymono add tenancy billing`。选项：`--force`（覆盖已安装的同名模块）、`--no-install`（安装完不跑 `bun install`）。

### `elymono remove <modules...>`

从项目中移除模块，并更新 `modules.gen.ts` 与 `elymono.stack.json`。

### `elymono status`

打印当前项目信息：项目根、栈、数据库、已装模块与 provider 槽位（来自 `elymono.stack.json`）。

### `elymono doctor`

检查项目健康状态，给出 `✓` / `⚠` 列表：

- `elymono.stack.json` 与 `package.json` 是否存在、可解析；
- 每个已装领域模块包：`module.json` 有效、名字与目录一致、`server/src/index.ts` 存在（空壳模块会被指出，建议 `elymono add <mod> --force` 重装）、`requires` 声明依赖全部已装；
- `apps/api`、`apps/web`、`.env.example` 是否存在。

### `elymono list`

列出模板仓库里的模板、栈与可用模块：`elymono list [--registry <name>]`。

### `elymono version`

打印版本号（`--version` / `-V` 同效）。

## 生成与迁移

### `elymono gen [--check]`

重新生成派生文件：

- `apps/api/src/modules.gen.ts`：扫描 `modules/*/module.json`，按 `server.entry` 为每个领域模块包生成 import，汇总成 `modules` 数组（供 `app.ts` 的 `...installedModules` 使用）；
- `.env.example`：合并所有已装模块的 `env` 字段并分组生成（宿主变量 + 各模块变量）。

也就是说，一个模块包声明的 server/web 入口与依赖，靠 `gen` 接进应用骨架；同域前后端能一起生效，靠的就是这份清单驱动的接线。

`--check` 只比较不写入，不一致时退出码非 0，适合放 CI。

### `elymono migrate`

先运行 `drizzle-kit generate --config drizzle.config.ts`（在 `packages/db` 里找配置）生成 SQL 迁移到 `apps/api/drizzle/`，然后以子进程方式执行 `apps/api/src/migrate.ts`（或 `packages/db/src/migrate.ts`）把迁移应用到数据库。也可以直接 `bun run apps/api/src/migrate.ts` 只应用已有迁移。

## 开发与运行

### `elymono dev [entry]`

带热重载启动 API（`bun --watch`）。入口解析顺序：

1. 显式参数 `entry`（即使文件不存在也会报错，不会回退）；
2. 项目里的 `apps/api/src/index.ts`；
3. 项目根的 `src/index.ts`，再 `src/app.ts`。

入口解释器在 `apps/api` 目录运行（如果入口位于其中），这样 `configDir: './config'`、`./data/app.db` 等相对路径都对；其余情况在项目根运行。

### `elymono build [entry] [--compile]`

调用 `bun build` 打包入口到项目根的 `dist/`：

- 普通模式：`dist/<入口文件名>.js`（例如 `dist/index.js`）；
- `--compile`：编译成独立可执行文件 `dist/app`。

### `elymono start [entry]`

运行生产构建产物：优先 `dist/app`（编译版），否则 `bun dist/index.js` 之类的打包 JS；`entry` 可指定别的产物路径。

## 模板仓库环境变量

CLI 读取模板与 registry 时使用 `https://github.com/elymono/templates.git`（浅克隆到 `$XDG_CACHE_HOME/elymono/templates`，默认 `~/.cache/elymono/templates`）。本地开发时可以覆盖：

| 变量 | 作用 |
|---|---|
| `ELYMONO_TEMPLATES_REPO` | 换一个 git 仓库 URL |
| `ELYMONO_TEMPLATES_BRANCH` | 分支，默认 `main` |
| `ELYMONO_TEMPLATES_DIR` | 直接用本地目录（不克隆） |
