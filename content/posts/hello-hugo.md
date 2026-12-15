---
title: "用 Hugo 与 GitHub Pages 搭建极简个人博客"
date: 2026-12-14T18:00:00+08:00
draft: false
slug: "hello-hugo"
summary: "记录从零搭建这个静态博客的设计取舍：为什么选择 Hugo、如何组织文章与想法流，以及基于 GitHub Discussions 的 Giscus 评论接入。"
tags: ["Hugo", "博客", "GitHub Pages"]
toc: true
comments: true
---

搭建一个个人博客最容易陷入的误区，是花太多时间折腾复杂主题、动态后端或花哨动效，最后反而疏于写作。

这一次我选择了回归简单：**纯 Markdown 写作 + Hugo 毫秒级静态构建 + GitHub Actions 自动部署**。

## 为什么选择 Hugo

相比基于 Node.js 或 Ruby 的静态站生成器，Hugo 的优势非常直接：

- **单一二进制、构建极快**：无需维护庞大依赖树，数百篇文章也能在毫秒内完成渲染。
- **结构清晰**：内容（`content/`）、模板（`layouts/`）与静态资源（`assets/`）分层明确，长期维护心智负担极低。
- **原生能力完备**：内置 Chroma 代码高亮、目录生成、分类标签、RSS 与 JSON 索引输出。

> 好的工具应该隐身在文字背后，让你打开编辑器就能直接进入表达状态。

## 写作与目录约定

本站将内容清晰地拆分为两个栏目，兼顾长文沉淀与短思考：

| 栏目 | 目录路径 | 适用场景 |
| :--- | :--- | :--- |
| **文章（Posts）** | `content/posts/` | 完整的开发笔记、技术总结、教程复盘 |
| **想法（Thoughts）** | `content/thoughts/` | 几句话的灵感、读书摘录、阶段性观察 |

日常新增内容只需要一条命令：

```bash
# 新建一篇技术文章
hugo new posts/my-first-note.md

# 新建一条短想法
hugo new thoughts/2026-12-14-idea.md

# 本地实时预览（含草稿）
hugo server -D
```

## 代码高亮与可读性

代码块默认由 Hugo 内置的 Chroma 渲染，并根据页面浅色 / 深色模式自动切换配色方案：

```go
package main

import "fmt"

func main() {
	notes := []string{"Write clearly", "Ship simply", "Keep learning"}
	for i, note := range notes {
		fmt.Printf("%d. %s\n", i+1, note)
	}
}
```

## 评论与自动化部署

1. **GitHub Actions 自动发布**：推送到 `main` 分支后，工作流会自动构建并部署到 `https://<username>.github.io/`。
2. **Giscus 评论系统**：基于 GitHub Discussions，纯静态无后端，并会跟随页面右上角的亮 / 暗主题按钮实时同步切换配色。

接下来，就可以把这里交给真正的记录与思考了。
