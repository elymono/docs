import { Link } from "@tanstack/react-router";
import logo from "@/assets/elymono-elysia-fox-avatar.jpg";

const badges = ["Bun", "Elysia 2", "InferDI", "TypeScript 原生"];

const install = "bun create @elymono/stack my-app";

export function HomeHero() {
  return (
    <section className="home-hero">
      <div className="home-badge">
        <span className="home-badge-dot" />
        v0.1 · 后端框架
      </div>

      <div className="home-logo-wrap">
        <img src={logo} alt="Elymono logo" className="home-logo" width={156} height={156} />
      </div>

      <h1 className="home-title">
        <span className="home-title-gradient">Elymono</span>
      </h1>

      <p className="home-tagline">
        把 <strong>Bun</strong>、<strong>Elysia 2</strong> 和 <strong>InferDI</strong> 组装成一个有始有终的后端框架。
        模块是纯数据，依赖靠声明，启动失败自动回滚。
      </p>

      <div className="home-actions">
        <Link
          to="/docs/$"
          params={{ _splat: "getting-started" }}
          className="home-btn home-btn-primary"
        >
          快速开始 <span aria-hidden>→</span>
        </Link>
        <Link to="/docs/$" params={{ _splat: "philosophy" }} className="home-btn home-btn-ghost">
          设计理念
        </Link>
        <a
          href="https://github.com/elymono/elymono"
          className="home-btn home-btn-ghost"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </div>

      <div className="home-install" role="group" aria-label="安装命令">
        <span className="home-install-prompt">$</span>
        <code>{install}</code>
      </div>

      <ul className="home-badges">
        {badges.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </section>
  );
}
