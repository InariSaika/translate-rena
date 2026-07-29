const storageKey = "translation-portfolio-v2";

let state = loadState();
let activeCategoryId = "all";
let activeWorkId = state.works[0]?.id || "";
let editingCategoryId = "";

const els = {
  siteName: document.querySelector("#siteName"),
  heroKicker: document.querySelector("#heroKicker"),
  heroTitle: document.querySelector("#heroTitle"),
  heroIntro: document.querySelector("#heroIntro"),
  aboutTitle: document.querySelector("#aboutTitle"),
  aboutText: document.querySelector("#aboutText"),
  profileList: document.querySelector("#profileList"),
  statWorks: document.querySelector("#statWorks"),
  statCategories: document.querySelector("#statCategories"),
  statWords: document.querySelector("#statWords"),
  categoryTabs: document.querySelector("#categoryTabs"),
  workGrid: document.querySelector("#workGrid"),
  searchInput: document.querySelector("#searchInput"),
  adminToggle: document.querySelector("#adminToggle"),
  adminPanel: document.querySelector("#adminPanel"),
  adminWorkList: document.querySelector("#adminWorkList"),
  workForm: document.querySelector("#workForm"),
  workId: document.querySelector("#workId"),
  titleInput: document.querySelector("#titleInput"),
  categorySelect: document.querySelector("#categorySelect"),
  authorInput: document.querySelector("#authorInput"),
  tagsInput: document.querySelector("#tagsInput"),
  summaryInput: document.querySelector("#summaryInput"),
  sourceInput: document.querySelector("#sourceInput"),
  translationInput: document.querySelector("#translationInput"),
  newWorkBtn: document.querySelector("#newWorkBtn"),
  newCategoryBtn: document.querySelector("#newCategoryBtn"),
  duplicateBtn: document.querySelector("#duplicateBtn"),
  deleteBtn: document.querySelector("#deleteBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  importInput: document.querySelector("#importInput"),
  textImportInput: document.querySelector("#textImportInput"),
  workDialog: document.querySelector("#workDialog"),
  closeWorkDialog: document.querySelector("#closeWorkDialog"),
  dialogCategory: document.querySelector("#dialogCategory"),
  dialogTitle: document.querySelector("#dialogTitle"),
  dialogSummary: document.querySelector("#dialogSummary"),
  dialogTags: document.querySelector("#dialogTags"),
  dialogSource: document.querySelector("#dialogSource"),
  dialogTranslation: document.querySelector("#dialogTranslation"),
  categoryDialog: document.querySelector("#categoryDialog"),
  categoryForm: document.querySelector("#categoryForm"),
  categoryDialogTitle: document.querySelector("#categoryDialogTitle"),
  categoryNameInput: document.querySelector("#categoryNameInput"),
  categoryDescInput: document.querySelector("#categoryDescInput"),
  deleteCategoryBtn: document.querySelector("#deleteCategoryBtn"),
  cancelCategoryBtn: document.querySelector("#cancelCategoryBtn"),
  toast: document.querySelector("#toast"),
};

function loadState() {
  const raw = localStorage.getItem(storageKey);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.categories) && Array.isArray(parsed.works)) return parsed;
    } catch {
      localStorage.removeItem(storageKey);
    }
  }
  return structuredClone(window.PORTFOLIO_DATA);
}

function saveState(message) {
  localStorage.setItem(storageKey, JSON.stringify(state));
  render();
  if (message) showToast(message);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function getCategory(id) {
  return state.categories.find((category) => category.id === id);
}

function getActiveWork() {
  return state.works.find((work) => work.id === activeWorkId);
}

function publicWorks() {
  const query = els.searchInput.value.trim().toLowerCase();
  return state.works
    .filter((work) => activeCategoryId === "all" || work.categoryId === activeCategoryId)
    .filter((work) => {
      if (!query) return true;
      return [
        work.title,
        work.author,
        work.summary,
        work.source,
        work.translation,
        getCategory(work.categoryId)?.name,
        ...(work.tags || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    })
    .sort((a, b) => (b.featured === true) - (a.featured === true) || new Date(b.updatedAt) - new Date(a.updatedAt));
}

function renderProfile() {
  const profile = state.profile || {};
  els.siteName.textContent = profile.siteName || "翻译作品集";
  els.heroKicker.textContent = profile.kicker || "Portfolio";
  els.heroTitle.textContent = profile.headline || "翻译作品集";
  els.heroIntro.textContent = profile.intro || "";
  els.aboutTitle.textContent = profile.aboutTitle || "关于译者";
  els.aboutText.textContent = profile.aboutText || "";
  els.profileList.innerHTML = Object.entries(profile.facts || {})
    .map(([key, value]) => `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd>`)
    .join("");
}

function renderStats() {
  const words = state.works.reduce((sum, work) => sum + countWords(work.translation), 0);
  els.statWorks.textContent = state.works.length;
  els.statCategories.textContent = state.categories.length;
  els.statWords.textContent = words.toLocaleString("zh-CN");
}

function renderTabs() {
  const tabs = [
    { id: "all", name: "全部", count: state.works.length },
    ...state.categories.map((category) => ({
      ...category,
      count: state.works.filter((work) => work.categoryId === category.id).length,
    })),
  ];
  els.categoryTabs.innerHTML = tabs
    .map(
      (tab) => `
        <button class="${tab.id === activeCategoryId ? "active" : ""}" data-category="${escapeHtml(tab.id)}" type="button">
          ${escapeHtml(tab.name)} ${tab.count}
        </button>
      `
    )
    .join("");
}

function renderWorks() {
  const works = publicWorks();
  if (!works.length) {
    els.workGrid.innerHTML = `<div class="empty">还没有匹配的公开作品。</div>`;
    return;
  }
  els.workGrid.innerHTML = works
    .map((work) => {
      const category = getCategory(work.categoryId)?.name || "未分类";
      const tags = (work.tags || []).slice(0, 4).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
      return `
        <article class="work-card" data-work="${escapeHtml(work.id)}" tabindex="0">
          <div>
            <div class="card-meta">
              <span>${escapeHtml(category)}</span>
              <span>${escapeHtml(work.author || "")}</span>
            </div>
            <h3>${escapeHtml(work.title || "未命名作品")}</h3>
            <p>${escapeHtml(work.summary || "打开查看原文与译文。")}</p>
          </div>
          <div class="tag-row">${tags}</div>
        </article>
      `;
    })
    .join("");
}

function renderAdmin() {
  els.categorySelect.innerHTML = state.categories
    .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`)
    .join("");

  els.adminWorkList.innerHTML = state.works
    .map(
      (work) => `
        <button class="admin-work ${work.id === activeWorkId ? "active" : ""}" data-admin-work="${escapeHtml(work.id)}" type="button">
          ${escapeHtml(work.title || "未命名作品")}
        </button>
      `
    )
    .join("");

  renderEditor();
}

function renderEditor() {
  const work = getActiveWork();
  if (!work) {
    clearEditor();
    return;
  }
  els.workId.value = work.id;
  els.titleInput.value = work.title || "";
  els.categorySelect.value = work.categoryId || state.categories[0]?.id || "";
  els.authorInput.value = work.author || "";
  els.tagsInput.value = (work.tags || []).join(", ");
  els.summaryInput.value = work.summary || "";
  els.sourceInput.value = work.source || "";
  els.translationInput.value = work.translation || "";
  els.deleteBtn.disabled = false;
  els.duplicateBtn.disabled = false;
}

function clearEditor() {
  els.workId.value = "";
  els.titleInput.value = "";
  els.categorySelect.value = activeCategoryId === "all" ? state.categories[0]?.id || "" : activeCategoryId;
  els.authorInput.value = "";
  els.tagsInput.value = "";
  els.summaryInput.value = "";
  els.sourceInput.value = "";
  els.translationInput.value = "";
  els.deleteBtn.disabled = true;
  els.duplicateBtn.disabled = true;
}

function render() {
  renderProfile();
  renderStats();
  renderTabs();
  renderWorks();
  renderAdmin();
}

function openWork(workId) {
  const work = state.works.find((item) => item.id === workId);
  if (!work) return;
  const category = getCategory(work.categoryId)?.name || "未分类";
  els.dialogCategory.textContent = category;
  els.dialogTitle.textContent = work.title || "未命名作品";
  els.dialogSummary.textContent = work.summary || "";
  els.dialogTags.innerHTML = (work.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
  els.dialogSource.textContent = work.source || "未填写原文。";
  els.dialogTranslation.textContent = work.translation || "未填写译文。";
  els.workDialog.showModal();
}

function upsertWork(event) {
  event.preventDefault();
  if (!state.categories.length) {
    openCategoryDialog();
    return;
  }
  const now = new Date().toISOString();
  const id = els.workId.value || crypto.randomUUID();
  const existing = state.works.find((work) => work.id === id);
  const work = {
    id,
    categoryId: els.categorySelect.value,
    title: els.titleInput.value.trim(),
    author: els.authorInput.value.trim(),
    tags: els.tagsInput.value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    summary: els.summaryInput.value.trim(),
    source: els.sourceInput.value,
    translation: els.translationInput.value,
    featured: existing?.featured || false,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  if (existing) {
    state.works = state.works.map((item) => (item.id === id ? work : item));
  } else {
    state.works.unshift(work);
  }
  activeWorkId = id;
  saveState("作品已保存");
}

function createBlankWork() {
  if (!state.categories.length) {
    openCategoryDialog();
    return;
  }
  activeWorkId = "";
  clearEditor();
  els.titleInput.focus();
}

function deleteWork() {
  const work = getActiveWork();
  if (!work) return;
  if (!window.confirm(`确定删除《${work.title || "未命名作品"}》吗？`)) return;
  state.works = state.works.filter((item) => item.id !== work.id);
  activeWorkId = state.works[0]?.id || "";
  saveState("作品已删除");
}

function duplicateWork() {
  const work = getActiveWork();
  if (!work) return;
  const now = new Date().toISOString();
  const clone = {
    ...work,
    id: crypto.randomUUID(),
    title: `${work.title || "未命名作品"} 副本`,
    createdAt: now,
    updatedAt: now,
  };
  state.works.unshift(clone);
  activeWorkId = clone.id;
  saveState("已复制作品");
}

function openCategoryDialog(categoryId = "") {
  editingCategoryId = categoryId;
  const category = getCategory(categoryId);
  els.categoryDialogTitle.textContent = category ? "编辑分类" : "新建分类";
  els.categoryNameInput.value = category?.name || "";
  els.categoryDescInput.value = category?.description || "";
  els.deleteCategoryBtn.hidden = !category;
  els.categoryDialog.showModal();
}

function saveCategory(event) {
  event.preventDefault();
  const name = els.categoryNameInput.value.trim();
  if (!name) return;
  if (editingCategoryId) {
    state.categories = state.categories.map((category) =>
      category.id === editingCategoryId
        ? { ...category, name, description: els.categoryDescInput.value.trim() }
        : category
    );
  } else {
    const category = {
      id: crypto.randomUUID(),
      name,
      description: els.categoryDescInput.value.trim(),
      createdAt: new Date().toISOString(),
    };
    state.categories.push(category);
    activeCategoryId = category.id;
  }
  els.categoryDialog.close();
  saveState("分类已保存");
}

function deleteCategory() {
  const category = getCategory(editingCategoryId);
  if (!category) return;
  if (state.categories.length <= 1) {
    showToast("至少保留一个分类");
    return;
  }
  const fallback = state.categories.find((item) => item.id !== category.id);
  const count = state.works.filter((work) => work.categoryId === category.id).length;
  const message = count
    ? `确定删除“${category.name}”吗？该分类下的 ${count} 个作品会移到“${fallback.name}”。`
    : `确定删除“${category.name}”吗？`;
  if (!window.confirm(message)) return;
  state.categories = state.categories.filter((item) => item.id !== category.id);
  state.works = state.works.map((work) => (work.categoryId === category.id ? { ...work, categoryId: fallback.id } : work));
  activeCategoryId = fallback.id;
  els.categoryDialog.close();
  saveState("分类已删除");
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "portfolio-data.json";
  link.click();
  URL.revokeObjectURL(url);
}

async function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.categories) || !Array.isArray(data.works)) throw new Error("Invalid data");
    state = data;
    activeCategoryId = "all";
    activeWorkId = state.works[0]?.id || "";
    saveState("数据已导入");
  } catch {
    showToast("导入失败，请选择正确的数据文件");
  } finally {
    event.target.value = "";
  }
}

async function importText(event) {
  const file = event.target.files[0];
  if (!file) return;
  const text = await file.text();
  const target = els.translationInput.value.trim() ? els.sourceInput : els.translationInput;
  target.value = text;
  if (!els.titleInput.value.trim()) els.titleInput.value = file.name.replace(/\.[^.]+$/, "");
  showToast("文本已导入");
  event.target.value = "";
}

function countWords(text = "") {
  const compact = text.replace(/\s+/g, "");
  const cjk = compact.match(/[\u4e00-\u9fff]/g)?.length || 0;
  const latin = text.match(/[A-Za-z0-9]+/g)?.length || 0;
  return cjk + latin;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

els.categoryTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategoryId = button.dataset.category;
  renderTabs();
  renderWorks();
});

els.workGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-work]");
  if (card) openWork(card.dataset.work);
});

els.workGrid.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const card = event.target.closest("[data-work]");
  if (card) openWork(card.dataset.work);
});

els.adminWorkList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-admin-work]");
  if (!button) return;
  activeWorkId = button.dataset.adminWork;
  renderAdmin();
});

els.adminToggle.addEventListener("click", () => {
  const next = els.adminPanel.hidden;
  els.adminPanel.hidden = !next;
  document.body.classList.toggle("admin-open", next);
  if (next) els.adminPanel.scrollIntoView({ behavior: "smooth" });
});

els.searchInput.addEventListener("input", renderWorks);
els.closeWorkDialog.addEventListener("click", () => els.workDialog.close());
els.workForm.addEventListener("submit", upsertWork);
els.newWorkBtn.addEventListener("click", createBlankWork);
els.newCategoryBtn.addEventListener("click", () => openCategoryDialog());
els.duplicateBtn.addEventListener("click", duplicateWork);
els.deleteBtn.addEventListener("click", deleteWork);
els.exportBtn.addEventListener("click", exportData);
els.importInput.addEventListener("change", importData);
els.textImportInput.addEventListener("change", importText);
els.categoryForm.addEventListener("submit", saveCategory);
els.deleteCategoryBtn.addEventListener("click", deleteCategory);
els.cancelCategoryBtn.addEventListener("click", () => els.categoryDialog.close());

render();
