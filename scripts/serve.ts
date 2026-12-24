/**
 * Local production-like server: serves the exported web app from dist/ and the API handlers,
 * the same layout Vercel uses (static files + /api functions). Used for e2e tests.
 *   npm run build:web && npm run serve
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { handleAssistant, handleProducts } from "../shared/http";

const root = join(process.cwd(), "dist");
const port = Number(process.env.PORT ?? 3600);
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".ico": "image/x-icon", ".svg": "image/svg+xml", ".ttf": "font/ttf" };

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  try {
    if (url.pathname === "/api/products" || url.pathname === "/api/assistant") {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const request = new Request(url, { method: req.method, headers: req.headers as Record<string, string>, body: ["GET", "HEAD"].includes(req.method ?? "GET") ? undefined : Buffer.concat(chunks) });
      const response = url.pathname === "/api/products" ? handleProducts(request) : await handleAssistant(request, process.env);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    let file = normalize(join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) throw new Error("bad path");
    if (!(await stat(file).catch(() => null))?.isFile()) file = join(root, "index.html");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(500).end("error");
  }
}).listen(port, () => console.log(`ShopSense on http://localhost:${port}`));
