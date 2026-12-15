# Personal Static Blog (Hugo + GitHub Pages + Giscus)

一个极简耐看的个人静态博客，基于 **Hugo Extended** 构建，内置「文章」与「想法」双栏目、亮/暗主题切换、浮动目录、代码一键复制、本地全文搜索与 **Giscus** 评论系统，通过 **GitHub Actions** 自动部署至 `<username>.github.io`。

## 目录结构

```text
.
├── .github/workflows/hugo.yml  # GitHub Pages 自动构建与部署工作流
├── archetypes/                 # 新建文章/想法的 Markdown 模板
├── assets/
│   ├── css/main.css            # Paper & Ink 极简样式（含亮/暗双主题与代码高亮）
│   └── js/main.js              # 主题切换、Giscus 同步、代码复制、静态搜索
├── content/
│   ├── posts/                  # 开发与学习长文
│   ├── thoughts/               # 静态想法与短随笔
│   ├── projects.md             # 个人作品集页面（数据来自 data/projects.toml）
│   ├── about.md                # 关于页
│   ├── archives.md             # 归档页
│   └── search.md               # 搜索页
├── data/
│   └── projects.toml           # 个人作品集清单
├── layouts/                    # 自定义 Hugo 模板（无外部主题 submodule 依赖）
└── hugo.toml                   # 站点与 Giscus 核心配置
```

## 快速上线步骤（GitHub 用户名部署）

### 1. 修改站点配置

编辑 `hugo.toml`，将 `<your-github-username>` 替换为你的 GitHub 用户名，并按需修改标题与简介：

```toml
baseURL = "https://zuixi.github.io/"
title = "Zuixi's Notes"

[params]
  author = "Zuixi"
  github = "https://github.com/Zuixi"
```

### 2. 配置 Giscus 评论

1. 在 GitHub 上创建仓库 `Zuixi.github.io`（需为 **Public**）。
2. 进入仓库 **Settings → General → Features**，勾选开启 **Discussions**。
3. 安装 [Giscus GitHub App](https://github.com/apps/giscus) 并授权给该仓库。
4. 打开 [giscus.app/zh-CN](https://giscus.app/zh-CN)，填入 `Zuixi/Zuixi.github.io` 并选择分类（推荐 `Announcements`），复制生成的 `data-repo-id`、`data-category-id`，粘贴到 `hugo.toml` 的 `[params.giscus]` 中：

```toml
[params.giscus]
  enable = true
  repo = "Zuixi/Zuixi.github.io"
  repoId = "R_kgDOxxxxxxx"
  category = "Announcements"
  categoryId = "DIC_kwDOxxxxxxx"
```

### 3. 开启 GitHub Pages 自动部署

1. 将代码推送到 `Zuixi.github.io` 仓库的 `main` 分支：
   ```bash
   git remote add origin https://github.com/Zuixi/Zuixi.github.io.git
   git push -u origin main
   ```
2. 进入仓库 **Settings → Pages → Build and deployment**，将 **Source** 选择为 **GitHub Actions**。
3. 触发一次工作流（或再次 push）后，等待约 1 分钟即可访问 `https://zuixi.github.io/`。

## 日常本地写作

```bash
# 本地预览（支持热重载）
hugo server -D

# 新建一篇开发/学习文章
hugo new posts/my-topic.md

# 新建一条静态想法
hugo new thoughts/my-idea.md

# 生产构建检查
hugo --gc --minify
```
