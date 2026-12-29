import { Fragment, type ReactNode } from "react";

const modulesCode = `// 模块是纯数据描述符：不建连接、不起定时器
export const HelloModule = defineModule({
  name: "hello",
  imports: [LoggerModule],      // 声明依赖，框架负责排序
  providers: [helloServiceProvider],
  routes: createHelloRoutes,
});`;

const providerCode = `// Provider 声明依赖与释放协议
export const helloServiceProvider = defineProvider({
  key: HELLO_SERVICE_KEY,
  deps: [APP_CONFIG_KEY, LOGGER_KEY],
  useFactory: (resolver) => ({
    greet: (name) => \`\${greeting}, \${name}!\`,
    async [Symbol.asyncDispose]() { /* 释放 */ },
  }),
});`;

const appCode = `// 组合根：一个文件看懂整个应用
const app = defineApp({
  modules: [LoggerModule, HelloModule, DbModule, AuthModule],
  configOptions: { configDir: "./config", schema: AppConfigSchema },
});

await app.listen();   // 配置 → 排序 → 注册 → 路由 → onInit → 监听
await app.close();    // 逆序 onClose → 停止 → 释放容器`;

function highlight(code: string): ReactNode[] {
  const parts = code.split(/(\/\/.*|`[^`]*`|"[^"]*"|\b(?:export|const|imports|async|await)\b)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    if (p.startsWith("//")) {
      return (
        <span key={i} className="tok-comment">
          {p}
        </span>
      );
    }
    if (p.startsWith("`") || p.startsWith('"')) {
      return (
        <span key={i} className="tok-string">
          {p}
        </span>
      );
    }
    if (/^(export|const|imports|async|await)$/.test(p)) {
      return (
        <span key={i} className="tok-keyword">
          {p}
        </span>
      );
    }
    return <Fragment key={i}>{p}</Fragment>;
  });
}

const snippets = [
  { label: "module.ts", code: modulesCode },
  { label: "provider.ts", code: providerCode },
  { label: "app.ts", code: appCode },
];

export function HomeCode() {
  return (
    <section className="home-code" aria-label="代码示例">
      <div className="home-code-window">
        <div className="home-code-bar">
          <span className="home-code-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <div className="home-code-tabs">
            {snippets.map((s) => (
              <span key={s.label} className="home-code-tab">
                {s.label}
              </span>
            ))}
          </div>
        </div>
        <pre className="home-code-body">
          <code>
            {snippets.map((s, i) => (
              <Fragment key={s.label}>
                {i > 0 ? "\n\n" : null}
                {highlight(s.code)}
              </Fragment>
            ))}
          </code>
        </pre>
      </div>
    </section>
  );
}
