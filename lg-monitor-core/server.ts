import http from "node:http";
import { rotearApi } from "./src/routes/index.js";
import type { ControllerResponse } from "./src/controllers/auth.controller.js";

const PORT = Number(process.env.CORE_PORT ?? 3001);

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function createResponseAdapter(res: http.ServerResponse): ControllerResponse {
  let statusCode = 200;
  const adapter: ControllerResponse = {
    status(code: number) {
      statusCode = code;
      return adapter;
    },
    setHeader(name: string, value: string | string[]) {
      res.setHeader(name, value);
    },
    json(body: unknown) {
      res.statusCode = statusCode;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(body));
    },
  };
  return adapter;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);

  if (url.pathname === "/health") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  const rawBody =
    req.method === "POST" || req.method === "PUT" || req.method === "PATCH"
      ? await readBody(req)
      : undefined;

  const handled = await rotearApi(
    url.pathname,
    {
      method: req.method,
      body: rawBody,
      headers: {
        cookie: req.headers.cookie,
      },
    },
    createResponseAdapter(res)
  );

  if (!handled) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Rota não encontrada." }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`lg-monitor-core listening on http://127.0.0.1:${PORT}`);
});
