import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const config = JSON.parse(await fs.readFile(path.join(root, "content-sources.json"), "utf8"));
const articles = JSON.parse(await fs.readFile(path.join(root, "data/articles.json"), "utf8"));
const indexPath = path.join(root, "index.html");
const html = await fs.readFile(indexPath, "utf8");

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
}

function imageFor(article, index) {
  return article.image || `assets/article-${["tax-new", "laptop", "tax-calc", "faq"][index % 4]}.png`;
}

function card(article, index) {
  const title = escapeHtml(article.seoTitle);
  const href = `articles/${article.slug}.html`;
  const badge = article.status === "draft" ? '<span class="badge">Nháp</span>' : index === 0 ? '<span class="badge">Mới</span>' : "";

  return `            <article class="article-card">
              ${badge}
              <a href="${href}" aria-label="${title}">
                <img src="${escapeHtml(imageFor(article, index))}" width="216" height="126" alt="${title}" loading="lazy">
              </a>
              <div class="article-card__body">
                <h3><a href="${href}">${title}</a></h3>
                <p>${escapeHtml(article.excerpt)}</p>
                <div class="meta"><span>${formatDate(article.updatedAt || article.publishedAt)}</span><span>${escapeHtml(article.sourceName)}</span></div>
              </div>
            </article>`;
}

const gridStart = html.indexOf('<div class="article-grid" id="latest-articles"');
const nextSection = html.indexOf('<section class="section services"', gridStart);
const gridOpenEnd = html.indexOf(">", gridStart) + 1;
const gridClose = html.lastIndexOf("</div>", nextSection);

if (gridStart === -1 || nextSection === -1 || gridOpenEnd === 0 || gridClose === -1) {
  throw new Error("Không tìm thấy block latest-articles trong index.html");
}

const homeLimit = config.output?.homeArticles || 4;
const cards = articles.slice(0, homeLimit).map(card).join("\n");
await fs.writeFile(indexPath, `${html.slice(0, gridOpenEnd)}\n${cards}\n          ${html.slice(gridClose)}`, "utf8");
console.log(`Rendered ${Math.min(articles.length, homeLimit)} bài lên trang chủ`);
