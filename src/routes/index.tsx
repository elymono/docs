import { createFileRoute, Link } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { HomeCode } from "@/components/home/code";
import { HomeFeatures } from "@/components/home/features";
import { HomeHero } from "@/components/home/hero";
import { baseOptions } from "@/lib/layout.shared";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="home-page flex flex-col">
        <div className="home-backdrop" aria-hidden>
          <div className="home-grid" />
          <div className="home-glow home-glow-a" />
          <div className="home-glow home-glow-b" />
        </div>
        <HomeHero />
        <HomeCode />
        <HomeFeatures />
        <footer className="home-footer">
          <p>
            Elymono · Bun + Elysia 2 + InferDI ·{" "}
            <Link to="/docs/$" params={{ _splat: "" }}>
              docs
            </Link>{" "}
            ·{" "}
            <a href="/llms.txt" target="_blank" rel="noreferrer">
              llms.txt
            </a>
          </p>
        </footer>
      </main>
    </HomeLayout>
  );
}
