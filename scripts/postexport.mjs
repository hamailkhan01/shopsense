// Adds link-preview (Open Graph) tags to the exported web app so shared links show a picture.
import { readFile, writeFile } from "node:fs/promises";

const file = "dist/index.html";
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const base = host ? `https://${host}` : "";
const title = "ShopSense – AI shopping assistant app (React Native)";
const desc = "Cross-platform shopping app with an AI assistant that searches the catalog, respects your budget and only recommends products in stock.";
const tags = [
  `<meta property="og:type" content="website">`,
  `<meta property="og:title" content="${title}">`,
  `<meta property="og:description" content="${desc}">`,
  base && `<meta property="og:url" content="${base}">`,
  base && `<meta property="og:image" content="${base}/og.png">`,
  `<meta property="og:image:width" content="1200">`,
  `<meta property="og:image:height" content="630">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  base && `<meta name="twitter:image" content="${base}/og.png">`,
]
  .filter(Boolean)
  .join("\n");
const html = await readFile(file, "utf8");
if (!html.includes("og:title")) await writeFile(file, html.replace("</head>", `${tags}\n</head>`));
console.log(`Open Graph tags added${base ? ` for ${base}` : " (no deploy URL, image tag skipped)"}`);
