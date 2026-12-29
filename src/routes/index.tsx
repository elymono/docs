import { createFileRoute, Link } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/lib/layout.shared";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <HomeLayout {...baseOptions()}>
      <div className="flex flex-col items-center justify-center text-center flex-1">
        <h1 className="font-semibold text-3xl mb-3">Elymono</h1>
        <p className="text-fd-muted-foreground max-w-xl mb-6">
          Based on Bun + Elysia 2 + InferDI backend framework: modules as data,
          dependencies declared, failures rolled back.
        </p>
        <Link
          to="/docs/$"
          params={{
            _splat: "",
          }}
          className="px-3 py-2 rounded-lg bg-fd-primary text-fd-primary-foreground font-medium text-sm mx-auto"
        >
          Read the docs
        </Link>
      </div>
    </HomeLayout>
  );
}
