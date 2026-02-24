/**
 * fix-paths.js
 * Post-build script: fixes Windows backslash paths in dist/index.html
 * and rewrites absolute asset paths to be relative for GitHub Pages subpath hosting.
 *
 * Run automatically via `postbuild` npm script.
 */

const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'dist');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('[fix-paths] dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');

// 1. Normalize any Windows backslashes to forward slashes
html = html.replace(/\\/g, '/');

// 2. If baseUrl is set in app.json, Expo Metro static export should already
//    prefix paths — but double-check that _expo/ references are relative.
//    Convert src="/_expo/ and href="/_expo/ to relative ./  equivalents.
html = html.replace(/src="\/_expo\//g, 'src="./_expo/');
html = html.replace(/href="\/_expo\//g, 'href="./_expo/');
html = html.replace(/src="\/assets\//g, 'src="./assets/');
html = html.replace(/href="\/assets\//g, 'href="./assets/');

// 3. Strip leading repo-name prefix if Expo doubled it (edge case)
const appJson = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'app.json'), 'utf8')
);
const baseUrl = appJson?.expo?.experiments?.baseUrl ?? '';
if (baseUrl) {
  const escaped = baseUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const doublePrefix = new RegExp(`${escaped}${escaped}`, 'g');
  html = html.replace(doublePrefix, baseUrl);
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('[fix-paths] dist/index.html paths fixed successfully.');
