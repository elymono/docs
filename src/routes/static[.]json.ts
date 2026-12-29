import { createFileRoute } from "@tanstack/react-router";
import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

const search = createFromSource(source, {
  language: "multilingual",
});

export const Route = createFileRoute("/static.json")({
  server: {
    handlers: {
      GET: async () => {
        const res = await search.staticGET();
        // 预渲染时把响应体落盘为 /static.json，运行时从这里读
        return new Response(res.body, {
          headers: {
            ...res.headers,
            "content-disposition": 'attachment; filename="static.json"',
          },
        });
      },
    },
  },
});
