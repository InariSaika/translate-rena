import { NextResponse } from "next/server";
import { readPortfolio, validatePortfolio } from "../../../lib/portfolio";

const dataPath = process.env.GITHUB_DATA_PATH || "data/portfolio.json";

function unauthorized() {
  return NextResponse.json({ error: "密码不正确。" }, { status: 401 });
}

function checkPassword(request) {
  const password = request.headers.get("x-admin-password");
  return Boolean(process.env.ADMIN_PASSWORD) && password === process.env.ADMIN_PASSWORD;
}

function encodeBase64(value) {
  return Buffer.from(value, "utf8").toString("base64");
}

export async function GET(request) {
  if (!checkPassword(request)) return unauthorized();
  const data = await readPortfolio();
  return NextResponse.json(data);
}

export async function PUT(request) {
  if (!checkPassword(request)) return unauthorized();

  const data = await request.json();
  if (!validatePortfolio(data)) {
    return NextResponse.json({ error: "数据格式不正确。" }, { status: 400 });
  }

  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";

  if (!token || !owner || !repo) {
    return NextResponse.json(
      { error: "后台还没有配置 GitHub 写入权限。请在 Vercel 环境变量里设置 GITHUB_TOKEN、GITHUB_OWNER 和 GITHUB_REPO。" },
      { status: 500 }
    );
  }

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${dataPath}`;
  const current = await fetch(`${url}?ref=${branch}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (!current.ok) {
    return NextResponse.json({ error: "读取 GitHub 数据文件失败。" }, { status: 500 });
  }

  const currentJson = await current.json();
  const nextContent = `${JSON.stringify(data, null, 2)}\n`;
  const saved = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: `Update portfolio content ${new Date().toISOString()}`,
      content: encodeBase64(nextContent),
      sha: currentJson.sha,
      branch,
    }),
  });

  if (!saved.ok) {
    return NextResponse.json({ error: "写入 GitHub 失败，请检查 Token 权限。" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
