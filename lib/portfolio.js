import fs from "node:fs/promises";
import path from "node:path";

const dataPath = path.join(process.cwd(), "data", "portfolio.json");

export async function readPortfolio() {
  const raw = await fs.readFile(dataPath, "utf8");
  return JSON.parse(raw);
}

export function validatePortfolio(data) {
  if (!data || typeof data !== "object") return false;
  if (!data.profile || typeof data.profile !== "object") return false;
  if (!Array.isArray(data.categories)) return false;
  if (!Array.isArray(data.works)) return false;
  return true;
}
