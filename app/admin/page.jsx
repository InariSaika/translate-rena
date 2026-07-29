"use client";

import { useMemo, useState } from "react";

const emptyWork = {
  id: "",
  categoryId: "",
  title: "",
  author: "",
  tags: "",
  summary: "",
  source: "",
  translation: "",
  featured: false,
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [data, setData] = useState(null);
  const [activeWorkId, setActiveWorkId] = useState("");
  const [draft, setDraft] = useState(emptyWork);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const activeWork = useMemo(
    () => data?.works?.find((work) => work.id === activeWorkId),
    [data, activeWorkId]
  );

  async function loadContent(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/content", {
      headers: { "x-admin-password": password },
      cache: "no-store",
    });
    const result = await response.json();
    setLoading(false);
    if (!response.ok) {
      setMessage(result.error || "无法进入后台。");
      return;
    }
    setData(result);
    const first = result.works[0];
    if (first) {
      setActiveWorkId(first.id);
      setDraft(workToDraft(first));
    }
  }

  function selectWork(work) {
    setActiveWorkId(work.id);
    setDraft(workToDraft(work));
  }

  function newWork() {
    const categoryId = data.categories[0]?.id || "";
    setActiveWorkId("");
    setDraft({ ...emptyWork, categoryId });
  }

  function saveWork(event) {
    event.preventDefault();
    const now = new Date().toISOString();
    const id = draft.id || crypto.randomUUID();
    const nextWork = {
      id,
      categoryId: draft.categoryId,
      title: draft.title.trim(),
      author: draft.author.trim(),
      tags: draft.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      summary: draft.summary.trim(),
      source: draft.source,
      translation: draft.translation,
      featured: draft.featured,
      createdAt: activeWork?.createdAt || now,
      updatedAt: now,
    };
    const exists = data.works.some((work) => work.id === id);
    setData({
      ...data,
      works: exists ? data.works.map((work) => (work.id === id ? nextWork : work)) : [nextWork, ...data.works],
    });
    setActiveWorkId(id);
    setDraft(workToDraft(nextWork));
    setMessage("作品已暂存，记得点击发布更新。");
  }

  function deleteWork() {
    if (!activeWorkId) return;
    if (!window.confirm("确定删除这篇作品吗？")) return;
    const works = data.works.filter((work) => work.id !== activeWorkId);
    setData({ ...data, works });
    const first = works[0];
    setActiveWorkId(first?.id || "");
    setDraft(first ? workToDraft(first) : emptyWork);
  }

  function updateCategory(id, field, value) {
    setData({
      ...data,
      categories: data.categories.map((category) => (category.id === id ? { ...category, [field]: value } : category)),
    });
  }

  function addCategory() {
    const category = {
      id: crypto.randomUUID(),
      name: "新分类",
      description: "",
      createdAt: new Date().toISOString(),
    };
    setData({ ...data, categories: [...data.categories, category] });
  }

  function removeCategory(id) {
    if (data.categories.length <= 1) {
      setMessage("至少保留一个分类。");
      return;
    }
    const category = data.categories.find((item) => item.id === id);
    const fallback = data.categories.find((item) => item.id !== id);
    const count = data.works.filter((work) => work.categoryId === id).length;
    const message = count
      ? `确定删除“${category.name}”吗？该分类下的 ${count} 个作品会移到“${fallback.name}”。`
      : `确定删除“${category.name}”吗？`;
    if (!window.confirm(message)) return;
    setData({
      ...data,
      categories: data.categories.filter((item) => item.id !== id),
      works: data.works.map((work) => (work.categoryId === id ? { ...work, categoryId: fallback.id } : work)),
    });
  }

  async function publish() {
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/content", {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    setLoading(false);
    setMessage(response.ok ? "已发布。Vercel 会在 GitHub 更新后重新部署公开网站。" : result.error || "发布失败。");
  }

  if (!data) {
    return (
      <main className="admin-login">
        <form className="login-card" onSubmit={loadContent}>
          <p className="eyebrow">Admin</p>
          <h1>作品集后台</h1>
          <p>这里是私人的编辑入口。公开网站不会显示后台按钮。</p>
          <label>
            后台密码
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
          </label>
          <button className="primary" disabled={loading} type="submit">
            {loading ? "进入中..." : "进入后台"}
          </button>
          {message ? <p className="form-message">{message}</p> : null}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-top">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>编辑作品集</h1>
        </div>
        <div className="admin-actions">
          <a href="/" target="_blank">查看公开页</a>
          <button onClick={publish} className="primary" disabled={loading} type="button">
            {loading ? "发布中..." : "发布更新"}
          </button>
        </div>
      </header>

      {message ? <p className="notice">{message}</p> : null}

      <section className="settings-panel">
        <h2>网站信息</h2>
        <div className="form-row two">
          <label>
            网站名称
            <input value={data.profile.siteName} onChange={(event) => setData({ ...data, profile: { ...data.profile, siteName: event.target.value } })} />
          </label>
          <label>
            小标题
            <input value={data.profile.kicker} onChange={(event) => setData({ ...data, profile: { ...data.profile, kicker: event.target.value } })} />
          </label>
        </div>
        <label>
          首页大标题
          <input value={data.profile.headline} onChange={(event) => setData({ ...data, profile: { ...data.profile, headline: event.target.value } })} />
        </label>
        <label>
          首页介绍
          <textarea rows="3" value={data.profile.intro} onChange={(event) => setData({ ...data, profile: { ...data.profile, intro: event.target.value } })} />
        </label>
        <label>
          关于标题
          <input value={data.profile.aboutTitle} onChange={(event) => setData({ ...data, profile: { ...data.profile, aboutTitle: event.target.value } })} />
        </label>
        <label>
          简介
          <textarea rows="4" value={data.profile.aboutText} onChange={(event) => setData({ ...data, profile: { ...data.profile, aboutText: event.target.value } })} />
        </label>
        <div className="form-row three">
          <label>
            语言方向
            <input value={data.profile.facts?.语言方向 || ""} onChange={(event) => setData({ ...data, profile: { ...data.profile, facts: { ...data.profile.facts, 语言方向: event.target.value } } })} />
          </label>
          <label>
            擅长领域
            <input value={data.profile.facts?.擅长领域 || ""} onChange={(event) => setData({ ...data, profile: { ...data.profile, facts: { ...data.profile.facts, 擅长领域: event.target.value } } })} />
          </label>
          <label>
            联系方式
            <input value={data.profile.facts?.联系方式 || ""} onChange={(event) => setData({ ...data, profile: { ...data.profile, facts: { ...data.profile.facts, 联系方式: event.target.value } } })} />
          </label>
        </div>
      </section>

      <section className="settings-panel">
        <div className="panel-title">
          <h2>分类</h2>
          <button onClick={addCategory} type="button">新增分类</button>
        </div>
        <div className="category-editor">
          {data.categories.map((category) => (
            <div className="category-row" key={category.id}>
              <input value={category.name} onChange={(event) => updateCategory(category.id, "name", event.target.value)} />
              <input value={category.description} onChange={(event) => updateCategory(category.id, "description", event.target.value)} />
              <button className="danger" onClick={() => removeCategory(category.id)} type="button">删除</button>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-layout">
        <aside className="admin-list">
          <div className="panel-title">
            <h2>作品</h2>
            <button onClick={newWork} type="button">新建作品</button>
          </div>
          <div className="work-list">
            {data.works.map((work) => (
              <button
                className={work.id === activeWorkId ? "active" : ""}
                key={work.id}
                onClick={() => selectWork(work)}
                type="button"
              >
                {work.title || "未命名作品"}
              </button>
            ))}
          </div>
        </aside>

        <form className="editor" onSubmit={saveWork}>
          <div className="form-row two">
            <label>
              标题
              <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required />
            </label>
            <label>
              分类
              <select value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })} required>
                {data.categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row two">
            <label>
              原作者 / 来源
              <input value={draft.author} onChange={(event) => setDraft({ ...draft, author: event.target.value })} />
            </label>
            <label>
              标签
              <input value={draft.tags} onChange={(event) => setDraft({ ...draft, tags: event.target.value })} />
            </label>
          </div>
          <label className="checkbox-row">
            <input checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} type="checkbox" />
            设为精选
          </label>
          <label>
            摘要
            <textarea rows="3" value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} />
          </label>
          <div className="form-row two">
            <label>
              原文
              <textarea rows="12" value={draft.source} onChange={(event) => setDraft({ ...draft, source: event.target.value })} />
            </label>
            <label>
              译文
              <textarea rows="12" value={draft.translation} onChange={(event) => setDraft({ ...draft, translation: event.target.value })} />
            </label>
          </div>
          <div className="form-actions">
            <button onClick={deleteWork} className="danger" type="button">删除</button>
            <button className="primary" type="submit">保存到草稿</button>
          </div>
        </form>
      </section>
    </main>
  );
}

function workToDraft(work) {
  return {
    ...work,
    tags: (work.tags || []).join(", "),
  };
}
