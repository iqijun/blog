# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal blog built with Hexo (v8.1.1), a fast, simple and powerful static site generator. The blog uses a custom theme (`qijun`) and is published at https://blog.full-stacker.com.

## Architecture

- **Static Site Generator**: Hexo converts Markdown posts into static HTML
- **Theme**: custom `qijun` theme (`themes/qijun/`); the old Next v8 theme remains in `themes/next/` as a fallback
- **Content**: Blog posts in `source/_posts/` (123+ posts), primarily in Chinese
- **Deployment**: CI/CD via GitHub Actions to external repo `iqijun/iqijun.github.io`
- **Configuration Split**:
  - `_config.yml`: Main Hexo configuration (site metadata, directories, deployment)
  - `_config.qijun.yml`: personal settings for the qijun theme (`_config.next.yml` is for the old Next theme)

## Common Commands

```bash
# Development server (runs on port 4000)
hexo server
# or: hexo s

# Generate static files to public/
hexo generate
# or: hexo g

# Create new post
hexo new "Post Title"
# Creates file in source/_posts/ with front matter from scaffolds/post.md

# Create new draft
hexo new draft "Draft Title"

# Clean generated files and cache
hexo clean

# Deploy (configured for git deployment)
hexo deploy
# or: hexo d

# Generate and deploy
hexo g -d
```

## Content Structure

Posts use YAML front matter:
```yaml
---
title: Post Title
date: YYYY-MM-DD HH:mm:ss
updated: YYYY-MM-DD HH:mm:ss  # optional
url: /archives/XXX  # optional custom URL
categories: Category Name
tags: tag1 | tag2 | tag3
---
```

Categories and tags are pipe-separated (`|`) in existing posts.

## Deployment

The blog auto-deploys on pushes to `main` or `master`:
1. GitHub Actions runs `npm install` and `hexo generate`
2. Generated `public/` directory is pushed to `iqijun/iqijun.github.io` (master branch)
3. Requires `DEPLOY_KEY` secret configured in GitHub

To deploy manually: `hexo generate && hexo deploy`

## Theme Customization

The site uses a self-written theme, `qijun`, at `themes/qijun/` (EJS templates, plain CSS/JS, no build step). Defaults live in `themes/qijun/_config.yml`; personal settings (menu, profile, comments, stats) go in `_config.qijun.yml` at the root and override them.

- Layouts: `layout/` (`index`, `post`, `page`, `archive`, `tag`, `category`; partials in `_partial/`). The tags and categories index pages are `page.ejs` switching on front matter `type`.
- Styles: `source/css/main.css`. Colors/fonts/widths are CSS variables at the top; dark mode is `data-theme="dark"` on `<html>` (set before first paint in `head.ejs`).
- Behavior: `source/js/main.js` (theme toggle, search over `/search.xml`, code copy button, image lightbox, TOC highlight, utterances).
- Helpers: `scripts/helpers.js` (`post_summary`, `reading_minutes`, `group_by_year`, ...).
- Heading font is LXGW WenKai from a CDN (`font.heading_css`); it only ships weight 400, so headings use `font-synthesis: none`.
- Pitfall: Hexo's code highlighter emits bare classes (`.string`, `.tag`, `.title`), so never reuse those as global class names. Don't set `display:block` on `.line` (Hexo already emits `<br>` per line).
- `_config.yml` sets `updated_option: 'date'` so posts without `updated` don't show the build date as their update time. After changing `_config.yml`, run `hexo clean` (cached `db.json` keeps old values).

The old Next theme (`themes/next/`, `_config.next.yml`, `source/_data/*.njk`) is kept only as a fallback: set `theme: next` to switch back.

Local preview with screenshots: any headless Chrome works; pages are static, so `hexo server` plus Chrome DevTools Protocol is enough.

## Key Plugins

- `hexo-deployer-git`: Git-based deployment
- `hexo-generator-searchdb`: Local search functionality
- `hexo-word-counter`: Post word count and reading time
- `hexo-renderer-marked`: Markdown rendering
- `hexo-server`: Local development server
