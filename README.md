# Pagespace

无主页的静态文章阅读站点。每篇文章独立存在，通过 `域名/slug` 直接访问。

## 快速开始

```bash
pnpm install
pnpm build
pnpm dev          # 本地预览 http://localhost:3000
```

## 目录结构

```
pagespace/
  articles/              # 写文章的地方
    hello-world.md
  build.mjs              # 构建脚本
  config.json            # 站点配置
  package.json
  dist/                  # 构建输出（自动生成）
    index.html           # 根页重定向
    hello-world/
      index.html
```

## 配置文件

编辑 `config.json`：

```json
{
  "redirectTarget": "https://example.com/hello-world",
  "siteName": "My Pagespace",
  "themeColor": "#42b983"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `redirectTarget` | string | 是 | 访问 `/` 时重定向的 URL |
| `siteName` | string | 是 | 页面标题后缀，显示为 `文章标题 - siteName` |
| `themeColor` | string | 是 | 主题色，CSS 颜色值（如 `#42b983`、`tomato`） |

## 文章格式

在 `articles/` 目录下创建 `.md` 文件：

```markdown
---
title: 文章标题
slug: my-article
---

正文内容...
```

### Frontmatter 字段

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 文章标题 |
| `slug` | 否 | URL 路径，不填则从标题自动生成 |

### Slug 生成规则

- 指定 `slug`：直接使用，自动转小写并移除特殊字符
- 未指定 `slug`：从 `title` 生成
  - 中文标题 → 拼音（如 `我的文章` → `wo-de-wen-zhang`）
  - 英文标题 → 小写连字符（如 `Hello World` → `hello-world`）
  - 混合标题 → 拼音 + 英文（如 `Hello 世界` → `hello-shi-jie`）

### 示例

```markdown
---
title: 部署指南
slug: deploy
---

# 部署指南

本文介绍如何部署到各平台...
```

访问地址：`https://your-domain.com/deploy`

---

```markdown
---
title: 快速开始
---

# 快速开始

自动生成 slug：kuai-shi-kai-shi
```

访问地址：`https://your-domain.com/kuai-shi-kai-shi`

## 命令

| 命令 | 说明 |
|------|------|
| `pnpm build` | 构建站点到 `dist/` |
| `pnpm dev` | 构建并启动本地服务器 |
| `pnpm clean` | 清理 `dist/` 目录 |

## 部署

本项目生成纯静态文件，可部署到任何静态托管平台。

### Cloudflare Pages

1. 推送代码到 GitHub
2. Cloudflare Dashboard → Pages → Create a project
3. 连接仓库
4. 设置：
   - Build command: `pnpm build`
   - Build output directory: `dist`
5. 部署

### Netlify

1. 连接仓库
2. 设置：
   - Build command: `pnpm build`
   - Publish directory: `dist`

或创建 `netlify.toml`：

```toml
[build]
  command = "pnpm build"
  publish = "dist"
```

### GitHub Pages

使用 GitHub Actions：

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install -g pnpm
      - run: pnpm install
      - run: pnpm build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

### Vercel

创建 `vercel.json`：

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist"
}
```

## Markdown 支持

支持标准 Markdown 语法：

- **粗体**、*斜体*、~~删除线~~
- [链接](https://example.com)
- 图片
- 代码块（带语法高亮）
- 表格
- 引用块
- 有序/无序列表
- 任务列表

## 许可

MIT
