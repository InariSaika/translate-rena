const storageKey = "translation-archive-v1";

const seedData = {
  categories: [
    {
      id: "cat-literature",
      name: "文学译稿",
      description: "小说、散文、诗歌与选段",
      createdAt: new Date().toISOString(),
    },
    {
      id: "cat-business",
      name: "商务与品牌",
      description: "提案、网页、产品文案",
      createdAt: new Date().toISOString(),
    },
    {
      id: "cat-subtitles",
      name: "字幕与口译",
      description: "字幕稿、听译稿与活动记录",
      createdAt: new Date().toISOString(),
    },
  ],
  works: [
    {
      id: crypto.randomUUID(),
      categoryId: "cat-literature",
      title: "示例：短篇小说节选",
      author: "原作者 / 来源",
      tags: ["英译中", "文学", "待润色"],
      summary: "这里可以记录作品背景、客户要求、发布地址或自己的翻译说明。",
      source: "Paste the source text here.",
      translation: "在这里粘贴或编辑你的译文。",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
};

let state = loadState();
let activeCategoryId = "all";
let activeWorkId = state.works[0]?.id || "";
let editingCategoryId = "";

const els = {
  categoryList: document.querySelector("#categoryList"),
  categorySelect: document.querySelector("#categorySelect"),
  workList: document.querySelector("#workList"),
  workForm: document.querySelector("#workForm"),
  workId: document.querySelector("#workId"),
  titleInput: document.querySelector("#titleInput"),
  authorInput: document.querySelector("#authorInput"),
  tagsInput: document.querySelector("#tagsInput"),
  summaryInput: document.querySelector("#summaryInput"),
  sourceInput: document.querySelector("#sourceInput"),
  translationInput: document.querySelector("#translationInput"),
  searchInput: document.querySelector("#searchInput"),
  sortSelect: document.querySelector("#sortSelect"),
  newWorkBtn: document.querySelector("#newWorkBtn"),
  newCategoryBtn: document.querySelector("#newCategoryBtn"),
  duplicateBtn: document.querySelector("#duplicateBtn"),
  deleteBtn: document.querySelector("#deleteBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  importInput: document.querySelector("#importInput"),
  textImportInput: document.querySelector("#textImportInput"),
  totalWorks: document.querySelector("#totalWorks"),
  totalCategories: document.querySelector("#totalCategories"),
  latestDate: document.querySelector("#latestDate"),
  pageTitle: document.querySelector("#pageTitle"),
  currentCategoryLabel: document.querySelector("#currentCategoryLabel"),
  categoryDialog: document.querySelector("#categoryDialog"),
  categoryForm: document.querySelector("#categoryForm"),
  categoryDialogTitle: document.querySelector("#categoryDialogTitle"),
  categoryNameInput: document.querySelector("#categoryNameInput"),
  categoryDescInput: document.querySelector("#categoryDescInput"),
  cancelCategoryBtn: document.querySelector("#cancelCategoryBtn"),
  deleteCategoryBtn: document.querySelector("#deleteCategoryBtn"),
  toast: document.querySelector("#toast"),
};

function loadState() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return structuredClone(seedData);
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.works)) {
      throw new Error("Invalid archive data.");
    }
    return parsed;
  } catch {
    return structuredClone(seedData);
  }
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

function getFilteredWorks() {
  const query = els.searchInput.value.trim().toLowerCase();
  let works = [...state.works];

  if (activeCategoryId !== "all") {
    works = works.filter((work) => work.categoryId === activeCategoryId);
  }

  if (query) {
    works = works.filter((work) => {
      const haystack = [
        work.title,
        work.author,
        work.summary,
        work.source,
        work.translation,
        ...(work.tags || []),
        getCategory(work.categoryId)?.name,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  const sortBy = els.sortSelect.value;
  if (sortBy === "titleAsc") {
    works.sort((a, b) => a.title.localeCompare(b.title, "zh-Hans-CN"));
  } else if (sortBy === "categoryAsc") {
    works.sort((a, b) =>
      (getCategory(a.categoryId)?.name || "").localeCompare(getCategory(b.categoryId)?.name || "", "zh-Hans-CN")
    );
  } else {
    works.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  return works;
}

function renderCategories() {
  const allCount = state.works.length;
  const buttons = [
    categoryButton({ id: "all", name: "全部作品" }, allCount),
    ...state.categories.map((category) => {
      const count = state.works.filter((work) => work.categoryId === category.id).length;
      return categoryButton(category, count);
    }),
  ];
  els.categoryList.innerHTML = buttons.join("");

  els.categorySelect.innerHTML = state.categories
    .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`)
    .join("");
}

function categoryButton(category, count) {
  const active = category.id === activeCategoryId ? " active" : "";
  const editButton =
    category.id === "all"
      ? ""
      : `<button class="category-edit" data-edit-category="${escapeHtml(category.id)}" type="button" title="编辑分类">编辑</button>`;
  return `
    <div class="category-row">
      <button class="category-item${active}" data-category="${escapeHtml(category.id)}" type="button">
        <span class="category-name">${escapeHtml(category.name)}</span>
        <span class="category-count">${count}</span>
      </button>
      ${editButton}
    </div>
  `;
}

function renderWorks() {
  const works = getFilteredWorks();
  if (!works.length) {
    els.workList.innerHTML = `<div class="empty">还没有匹配的作品。新建一篇，或者换个分类看看。</div>`;
    return;
  }

  els.workList.innerHTML = works
    .map((work) => {
      const category = getCategory(work.categoryId)?.name || "未分类";
      const active = work.id === activeWorkId ? " active" : "";
      const tags = (work.tags || []).slice(0, 4).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
      return `
        <button class="work-card${active}" data-work="${escapeHtml(work.id)}" type="button">
          <h4>${escapeHtml(work.title || "未命名作品")}</h4>
          <div class="meta-line">
            <span>${escapeHtml(category)}</span>
            <span>${formatDate(work.updatedAt)}</span>
          </div>
          ${tags ? `<div class="tag-row">${tags}</div>` : ""}
        </button>
      `;
    })
    .join("");
}

function renderEditor() {
  const work = getActiveWork();
  const firstCategoryId = state.categories[0]?.id || "";
  if (!work) {
    clearEditor(firstCategoryId);
    return;
  }

  els.workId.value = work.id;
  els.titleInput.value = work.title || "";
  els.categorySelect.value = work.categoryId || firstCategoryId;
  els.authorInput.value = work.author || "";
  els.tagsInput.value = (work.tags || []).join(", ");
  els.summaryInput.value = work.summary || "";
  els.sourceInput.value = work.source || "";
  els.translationInput.value = work.translation || "";
  els.deleteBtn.disabled = false;
  els.duplicateBtn.disabled = false;
}

function clearEditor(categoryId) {
  els.workId.value = "";
  els.titleInput.value = "";
  els.categorySelect.value = activeCategoryId === "all" ? categoryId : activeCategoryId;
  els.authorInput.value = "";
  els.tagsInput.value = "";
  els.summaryInput.value = "";
  els.sourceInput.value = "";
  els.translationInput.value = "";
  els.deleteBtn.disabled = true;
  els.duplicateBtn.disabled = true;
}

function renderOverview() {
  const activeCategory = getCategory(activeCategoryId);
  els.totalWorks.textContent = state.works.length;
  els.totalCategories.textContent = state.categories.length;
  els.latestDate.textContent = state.works.length
    ? formatDate([...state.works].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0].updatedAt)
    : "-";
  els.currentCategoryLabel.textContent = activeCategory ? activeCategory.name : "全部作品";
  els.pageTitle.textContent = activeCategory ? activeCategory.description || activeCategory.name : "你的翻译书架";
}

function render() {
  renderCategories();
  renderWorks();
  renderEditor();
  renderOverview();
}

function upsertWork(event) {
  event.preventDefault();
  if (!state.categories.length) {
    showToast("请先新建一个分类");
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
    showToast("先创建一个分类");
    return;
  }
  activeWorkId = "";
  clearEditor(state.categories[0].id);
  els.titleInput.focus();
}

function deleteWork() {
  const work = getActiveWork();
  if (!work) return;
  const ok = window.confirm(`确定删除《${work.title || "未命名作品"}》吗？`);
  if (!ok) return;
  state.works = state.works.filter((item) => item.id !== work.id);
  activeWorkId = getFilteredWorks()[0]?.id || state.works[0]?.id || "";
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
  els.categoryNameInput.focus();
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
    activeCategoryId = editingCategoryId;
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
  const ok = window.confirm(
    count
      ? `确定删除“${category.name}”吗？该分类下的 ${count} 个作品会移到“${fallback.name}”。`
      : `确定删除“${category.name}”吗？`
  );
  if (!ok) return;

  state.categories = state.categories.filter((item) => item.id !== category.id);
  state.works = state.works.map((work) =>
    work.categoryId === category.id ? { ...work, categoryId: fallback.id, updatedAt: new Date().toISOString() } : work
  );
  activeCategoryId = fallback.id;
  els.categoryDialog.close();
  saveState("分类已删除");
}

function exportData() {
  const payload = {
    ...state,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `translation-archive-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.categories) || !Array.isArray(data.works)) {
      throw new Error("Invalid data");
    }
    state = {
      categories: data.categories,
      works: data.works,
    };
    activeCategoryId = "all";
    activeWorkId = state.works[0]?.id || "";
    saveState("备份已导入");
  } catch {
    showToast("导入失败，请选择正确的备份文件");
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
  if (!els.titleInput.value.trim()) {
    els.titleInput.value = file.name.replace(/\.[^.]+$/, "");
  }
  showToast("文本已导入");
  event.target.value = "";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

els.categoryList.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-category]");
  if (editButton) {
    openCategoryDialog(editButton.dataset.editCategory);
    return;
  }

  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategoryId = button.dataset.category;
  activeWorkId = getFilteredWorks()[0]?.id || "";
  render();
});

els.workList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-work]");
  if (!button) return;
  activeWorkId = button.dataset.work;
  render();
});

els.workForm.addEventListener("submit", upsertWork);
els.newWorkBtn.addEventListener("click", createBlankWork);
els.newCategoryBtn.addEventListener("click", () => openCategoryDialog());
els.deleteBtn.addEventListener("click", deleteWork);
els.duplicateBtn.addEventListener("click", duplicateWork);
els.exportBtn.addEventListener("click", exportData);
els.importInput.addEventListener("change", importData);
els.textImportInput.addEventListener("change", importText);
els.searchInput.addEventListener("input", renderWorks);
els.sortSelect.addEventListener("change", renderWorks);
els.categoryForm.addEventListener("submit", saveCategory);
els.cancelCategoryBtn.addEventListener("click", () => els.categoryDialog.close());
els.deleteCategoryBtn.addEventListener("click", deleteCategory);

render();
