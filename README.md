# 译作档案

这是一个纯前端的翻译作品管理网站，可以按分类保存译作、编辑分类、导入文本、搜索作品，并导出/导入 JSON 备份。

## 使用方式

直接双击打开 `index.html` 即可使用。数据会保存在当前浏览器里。

## 部署到 Vercel

1. 新建一个 GitHub 仓库。
2. 把本文件夹里的 `index.html`、`styles.css`、`app.js`、`README.md` 上传到仓库根目录。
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

当前版本不需要后端，适合个人作品集和本机维护。由于数据保存在浏览器本地，换电脑或清理浏览器前请先点击“导出备份”。如果以后需要多人协作、账号登录、云端永久存储，可以在此基础上接入 Supabase、Vercel Blob 或数据库。
