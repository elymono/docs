---
title: 配置
description: loadConfig 的合并优先级、环境变量、TypeBox 校验与容器注入。
---

Elymono 的配置是一个**按优先级深合并的对象**，最后用 TypeBox schema 校验并冻结。它既可以由 `defineApp` 的 `configOptions` 自动加载，也可以单独调用 `loadConfig()`。

## 优先级（低 → 高）

```text
1. 内置默认          server.port = 3000, server.host = "0.0.0.0"
2. config/default.ts
3. config/<NODE_ENV>.ts        NODE_ENV 未设置时按 "development"
4. 环境变量          SERVER_PORT / SERVER_HOST（兼容 PORT / HOST）
5. options.overrides           defineApp({ config }) 也走这一层
```

合并规则（`deepMerge`）：

- 两边都是普通对象 → **递归合并**；
- 其它情况（标量、数组、`null`）→ 右边整体替换左边；
- 右边的值是 `undefined` → 忽略，不覆盖左边。

配置文件支持 `.ts`、`.js`、`.json`（Bun 原生解析），文件用 `export default` 导出对象；没有 `default` 导出时取模块命名空间对象。

## `config/default.ts` 与 `config/<env>.ts`

```ts title="apps/api/config/default.ts"
export default {
  server: { port: 3000, host: "0.0.0.0" },
  hello: { greeting: "Hello" },
  web: { origin: "http://localhost:3100" },
  database: { url: "./data/app.db" },
};
```

```ts title="apps/api/config/development.ts"
export default {
  hello: { greeting: "Hello from development" },
};
```

`configDir` 默认是 `'./config'`，**相对 `process.cwd()`** 解析，不是相对文件位置。所以从项目根目录运行时，`defineApp({ configOptions: { configDir: "./apps/api/config" } })` 或让进程在 `apps/api` 目录里跑（模板的 `dev` 脚本就是这样）。

## 环境变量

`loadConfig` 只识别两个前缀固定为 `SERVER_` 的变量：

| 变量 | 映射到 | 说明 |
|---|---|---|
| `SERVER_PORT` | `server.port` | `parseInt` |
| `SERVER_HOST` | `server.host` | 字符串 |
| `PORT` / `HOST` | 同上 | 兼容变量；`SERVER_*` 与会同时生效（后写的覆盖） |

其它环境变量（如 `AUTH_SECRET`、`WEB_ORIGIN`）不受 `loadConfig` 管理，由 `app.ts` 自己读 `process.env`。如果想让它们进配置对象，可以在 `config/*.ts` 里显式写 `process.env`。

## 规则校验：`schema`

```ts title="apps/api/src/config/schema.ts"
import { t } from "elysia";

export const AppConfigSchema = t.Object({
  server: t.Optional(
    t.Object({
      port: t.Optional(t.Number({ minimum: 0, maximum: 65535 })),
      host: t.Optional(t.String()),
    }),
  ),
  hello: t.Optional(t.Object({ greeting: t.Optional(t.String()) })),
  web: t.Optional(t.Object({ origin: t.Optional(t.String()) })),
  database: t.Optional(t.Object({ url: t.Optional(t.String()) })),
});
```

校验用的是 `typebox/value` 的 `Check` / `Errors`。注意 `t.Object` 默认拒绝未知字段，所以配置里出现的顶层键必须在 schema 里声明。校验失败抛 `ConfigValidationError`，它的 `errors: string[]` 是所有字段路径与原因的列表：

```text
Configuration validation failed:
  - /server/port: Expected number
  - /hello/greeting: Expected string
```

这一点在启动时尤其重要：`defineApp` 初始化失败会把状态置为 `failed` 并回滚，`listen()` 的调用者拿到这个错误。

## 用 `loadConfig` 单独加载

```ts
import { loadConfig } from "@elymono/core";

const { config, environment, sources } = await loadConfig({
  configDir: "./config",
  environment: "staging",      // 默认 process.env.NODE_ENV ?? "development"
  schema: AppConfigSchema,
  overrides: { server: { port: 4000 } },
});
// config:   Readonly<AppConfig>，深冻结
// environment: "staging"
// sources:  ['builtin-defaults', '/path/config/default', '/path/config/staging', 'env-vars', 'overrides']
```

返回值类型 `ConfigResult`：

| 字段 | 类型 | 说明 |
|---|---|---|
| `config` | `Readonly<AppConfig>` | 合并、校验后的配置，已冻结 |
| `environment` | `string` | 实际使用的环境名 |
| `sources` | `string[]` | 实际加载到的来源，按优先级顺序，便于诊断 |

`loadConfigSync(overrides?)` 已**废弃**：它只合并内置默认（读 `PORT`/`HOST`）+ overrides，不加载配置文件，新代码请用异步的 `loadConfig`。

## 配置怎么给模块用

`defineApp` 初始化时把合并好的配置以 `configKey`（默认 `'app.config'`）注册到 root 容器，所以：

```ts
import { defineProvider } from "@elymono/core";
import { LOGGER_KEY, type Logger } from "@elymono/logger";
import { APP_CONFIG_KEY, type AppConfig } from "../../config/schema.js";

export const helloServiceProvider = defineProvider({
  key: "hello.service",
  deps: [APP_CONFIG_KEY, LOGGER_KEY],
  useFactory: (resolver) => {
    const { get } = resolver as { get(key: string): unknown };
    const config = get(APP_CONFIG_KEY) as AppConfig;
    const logger = get(LOGGER_KEY) as Logger;
    const greeting = config.hello?.greeting ?? "Hello";
    /* … */
  },
});
```

`APP_CONFIG_KEY` 其实是模板 `src/config/schema.ts` 自己导出的常量 `'app.config'`，`AppConfig` 接口也是模板手写的类型视图；让配置的类型在图里唯一，是约定而不是强制。

## `defineApp` 的配置选项

```ts
defineApp({
  modules: [ /* … */ ],
  config: { server: { port: 4000 } },                    // 最高优先级 override
  configKey: "my.config",                               // 容器里配置的 key，默认 "app.config"
  configOptions: {
    configDir: "./config",
    environment: "production",
    schema: AppConfigSchema,
  },
});
```

`configOptions` 类型是 `Omit<ConfigLoadOptions, "overrides">`——override 统一走顶层的 `config` 字段。
