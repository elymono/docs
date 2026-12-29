import { Link } from "@tanstack/react-router";

type Feature = {
  icon: string;
  title: string;
  body: string;
  to: "/docs/$";
  splat: string;
};

const features: Feature[] = [
  {
    icon: "▣",
    title: "模块即数据",
    body: "defineModule 只返回描述对象，导入它不会产生副作用。模块图能在测试里直接组装，不需要起 HTTP。",
    to: "/docs/$",
    splat: "modules",
  },
  {
    icon: "⇄",
    title: "依赖声明化",
    body: "模块用 imports 声明依赖，框架做拓扑排序；Provider 用 deps 声明依赖，容器负责解析。循环依赖启动即报错。",
    to: "/docs/$",
    splat: "providers",
  },
  {
    icon: "↺",
    title: "失败能回滚",
    body: "onInit 任一步失败，已初始化的模块逆序执行 onClose，容器释放所有 Symbol.asyncDispose 资源，状态回到 failed。",
    to: "/docs/$",
    splat: "lifecycle",
  },
  {
    icon: "⚙",
    title: "配置有优先级",
    body: "默认值 → config/default.ts → config/<env>.ts → 环境变量 → 程序化覆盖，然后 TypeBox 校验并冻结。",
    to: "/docs/$",
    splat: "config",
  },
  {
    icon: "✦",
    title: "不重造轮子",
    body: "路由和校验就是普通的 Elysia；容器、作用域和释放归 InferDI。Elymono 只管装配与生命周期。",
    to: "/docs/$",
    splat: "philosophy",
  },
  {
    icon: "⌘",
    title: "脚手架 + 模块",
    body: "elymono create 生成项目，elymono add 安装模块（如 tenancy），gen / migrate / doctor 管理派生文件与迁移。",
    to: "/docs/$",
    splat: "cli",
  },
];

export function HomeFeatures() {
  return (
    <section className="home-features" aria-label="核心特性">
      <div className="home-section-head">
        <h2>为什么是 Elymono</h2>
        <p>六件事，一个文件就能看懂。</p>
      </div>
      <div className="home-feature-grid">
        {features.map((f) => (
          <Link key={f.title} to={f.to} params={{ _splat: f.splat }} className="home-card">
            <span className="home-card-icon" aria-hidden>
              {f.icon}
            </span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
