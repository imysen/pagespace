import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { pinyin } from 'pinyin-pro';

const ARTICLES_DIR = 'articles';
const DIST_DIR = 'dist';

// Load config
const config = JSON.parse(fs.readFileSync('config.json', 'utf-8'));

// Generate slug from Chinese title using pinyin
function generateSlug(title) {
  const pinyinStr = pinyin(title, { toneType: 'none', type: 'string', separator: '-' });
  const slug = pinyinStr
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
  if (!slug) {
    throw new Error(`Cannot generate slug from title "${title}". Please specify a slug in frontmatter.`);
  }
  return slug;
}

// HTML template
function template({ title, htmlContent, config }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - ${config.siteName}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/docsify@4/lib/themes/vue.css">
  <style>
    :root {
      --theme-color: ${config.themeColor};
    }
    body {
      display: flex;
      justify-content: center;
      padding-top: 2rem;
      padding-bottom: 4rem;
    }
    .markdown-section {
      max-width: 800px;
      width: 100%;
      padding: 0 1.5rem;
    }
  </style>
</head>
<body>
  <div class="markdown-section">
${htmlContent}
  </div>
</body>
</html>`;
}

// Root redirect page
function redirectTemplate(config) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=${config.redirectTarget}">
  <link rel="canonical" href="${config.redirectTarget}">
  <title>Redirecting...</title>
</head>
<body>
  <p>Redirecting to <a href="${config.redirectTarget}">${config.redirectTarget}</a></p>
</body>
</html>`;
}

// Main build
try {
  // Clean dist
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR);

  // Read articles
  if (!fs.existsSync(ARTICLES_DIR)) {
    fs.mkdirSync(ARTICLES_DIR);
    console.log(`Created ${ARTICLES_DIR}/ directory. Add markdown files there.`);
    process.exit(0);
  }

  const files = fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.md'));
  if (files.length === 0) {
    console.log('No markdown files found in articles/');
    process.exit(0);
  }

  const slugMap = new Map();
  const results = [];

  for (const file of files) {
    const filePath = path.join(ARTICLES_DIR, file);
    const raw = fs.readFileSync(filePath, 'utf-8');

    // Parse frontmatter
    const { data, content } = matter(raw);
    if (!data.title) {
      throw new Error(`Missing 'title' in frontmatter: ${file}`);
    }

    // Determine slug
    const slug = data.slug ? data.slug.toLowerCase().replace(/[^a-z0-9-]/g, '') : generateSlug(data.title);

    // Check slug conflict
    if (slugMap.has(slug)) {
      throw new Error(`Slug conflict: "${slug}" is used by both "${slugMap.get(slug)}" and "${file}"`);
    }
    slugMap.set(slug, file);

    // Convert markdown to HTML
    const htmlContent = marked.parse(content);

    // Generate page
    const page = template({ title: data.title, htmlContent, config });

    // Write to dist
    const outDir = path.join(DIST_DIR, slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), page);

    results.push({ file, slug });
  }

  // Generate root redirect
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), redirectTemplate(config));

  // Summary
  console.log(`\npagespace build complete:`);
  console.log(`  ${results.length} article(s) processed`);
  for (const { file, slug } of results) {
    console.log(`  dist/${slug}/index.html <- ${file}`);
  }
  console.log();

} catch (err) {
  console.error(`\nBuild failed: ${err.message}\n`);
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  process.exit(1);
}
