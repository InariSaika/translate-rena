# 翻译作品集

这是一个适合发布的作品集网站：

- `/` 是公开作品集，访客只能浏览作品和译者简介。
- `/category/分类id` 是分类详情页，会展示该分类下所有作品。
- `/work/作品id` 是作品详情页，会展示完整原文和译文，并保留换行。
- `/admin` 是后台编辑入口，需要密码。
- 后台点击“发布更新”后，会通过 GitHub API 修改仓库里的 `data/portfolio.json`。
- Vercel 监听到 GitHub 更新后会重新部署，公开网页随之更新。

## 部署到 Vercel

1. 新建 GitHub 仓库，把本文件夹里的所有文件上传到仓库根目录。
2. 在 Vercel 导入这个仓库。
3. Framework Preset 选择 `Next.js`。
4. 在 Vercel 的 Environment Variables 添加：

| 名称 | 用途 |
| --- | --- |
| `ADMIN_PASSWORD` | 进入 `/admin` 的后台密码 |
| `GITHUB_TOKEN` | GitHub fine-grained token，需要 Contents: Read and write 权限 |
| `GITHUB_OWNER` | GitHub 用户名或组织名 |
| `GITHUB_REPO` | 仓库名 |
| `GITHUB_BRANCH` | 分支名，通常是 `main` |
| `GITHUB_DATA_PATH` | 数据文件路径，默认 `data/portfolio.json` |

5. 部署完成后，把公开网址发给别人即可。后台地址是 `你的域名/admin`。

## 后台编辑流程

1. 打开 `/admin`。
2. 输入 `ADMIN_PASSWORD`。
3. 编辑网站信息、分类或作品。
4. 点击“保存到草稿”。
5. 点击“发布更新”。

首页每个分类只展示前 3 篇作品预览。访客点击分类可以查看该分类全部作品，点击作品可以查看完整版。

## 初始内容

公开作品集内容保存在 `data/portfolio.json`。第一次上线前，可以直接修改这个文件里的名字、简介、分类和示例作品。

## 注意

这个版本没有用户注册系统，只有一个后台密码。请不要把 `ADMIN_PASSWORD` 和 `GITHUB_TOKEN` 写进代码或公开仓库，只放在 Vercel 的环境变量里。
