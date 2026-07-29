# 翻译作品集

这是一个纯前端的翻译作品集网站。首页面向访客展示作品，管理面板用于维护分类和作品。

## 使用方式

直接双击打开 `index.html` 即可预览。点击右上角“管理”可以新增分类、作品、导入文本和导出数据。

公开发布时，访客看到的是 `content.js` 里的默认公开内容。你可以把自己的简介、分类和作品写进 `content.js`，也可以先在管理面板里编辑，再导出 `portfolio-data.json`，把里面的数据复制进 `content.js`。

## 部署到 Vercel

1. 新建一个 GitHub 仓库。
2. 把本文件夹里的 `index.html`、`styles.css`、`app.js`、`content.js`、`README.md` 上传到仓库根目录。
3. 在 Vercel 里导入这个仓库。
4. Framework Preset 选择 `Other`，Build Command 留空，Output Directory 留空或填 `.`。
5. 点击 Deploy。

## 部署到 GitHub Pages

1. 新建一个 GitHub 仓库。
2. 把本文件夹里的文件上传到仓库根目录。
3. 打开仓库 Settings -> Pages。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main` 和 `/root`，保存后等待发布。

## 注意

当前版本不需要后端，适合个人作品集。管理面板的编辑会先保存在当前浏览器里，不会自动写回 GitHub 或 Vercel。要让访客看到更新后的内容，需要把公开数据更新到 `content.js` 后重新部署。

如果以后需要在线登录后直接上传并发布，可以在此基础上接入 Supabase、Vercel Blob、GitHub API 或数据库。
