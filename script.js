const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#primary-nav");
const form = document.querySelector("#newsletter-form");
const latestArticles = document.querySelector("#latest-articles");
const adminPostStorageKey = "thkd_admin_posts";

function getSupabaseClient() {
  const config = window.SUPABASE_CONFIG;
  if (!window.supabase || !config?.url || !config?.anonKey) return null;
  if (!window.thkdSupabaseClient) {
    window.thkdSupabaseClient = window.supabase.createClient(config.url, config.anonKey);
  }
  return window.thkdSupabaseClient;
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Mở menu");
    }
  });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = form.elements.email.value.trim();
    const message = form.querySelector(".form-message");
    if (!email) {
      message.textContent = "Vui lòng nhập email.";
      return;
    }
    message.textContent = "Cảm ơn bạn, chúng tôi đã ghi nhận email.";
    form.reset();
  });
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

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 86);
}

function mapDbPost(post) {
  const publishedAt = post.published_at || post.updated_at || post.created_at;
  return {
    id: post.id,
    slug: post.slug,
    seoTitle: post.title,
    excerpt: post.excerpt,
    image: post.cover_image,
    sourceName: post.category || "Admin",
    status: post.status,
    publishedAt,
    updatedAt: post.updated_at || publishedAt,
    href: `admin-article.html?slug=${encodeURIComponent(post.slug)}`,
    sortTime: new Date(publishedAt || 0).getTime() || 0,
    fromSupabase: true
  };
}

async function loadSupabaseArticles() {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from("posts")
    .select("id,title,slug,excerpt,cover_image,category,status,published_at,created_at,updated_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(12);
  if (error) {
    console.warn("Không tải được bài viết từ Supabase:", error.message);
    return [];
  }
  return (data || []).map(mapDbPost);
}

function loadAdminArticles() {
  try {
    const posts = JSON.parse(localStorage.getItem(adminPostStorageKey) || "[]");
    if (!Array.isArray(posts)) return [];
    return posts
      .filter((post) => post.status === "published")
      .map((post) => ({
        id: post.id,
        seoTitle: post.title,
        excerpt: post.excerpt,
        image: post.image,
        sourceName: post.category || "Admin",
        status: "published",
        publishedAt: `${post.date || "1970-01-01"}T${post.time || "00:00"}:00`,
        updatedAt: `${post.date || "1970-01-01"}T${post.time || "00:00"}:00`,
        href: post.slug ? `admin-article.html?slug=${encodeURIComponent(post.slug)}` : `admin-article.html?id=${encodeURIComponent(post.id)}`,
        sortTime: new Date(`${post.date || "1970-01-01"}T${post.time || "00:00"}:00`).getTime() || 0,
        localAdmin: true
      }));
  } catch {
    return [];
  }
}

function uniqueArticles(articles) {
  const seen = new Set();
  return articles.filter((article) => {
    const key = article.id || article.slug || slugify(article.seoTitle || article.title);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function articleHref(article) {
  if (article.href) return article.href;
  if (article.slug) return `articles/${article.slug}.html`;
  return "admin-article.html";
}

function articleCard(article, index) {
  const image = article.image || `assets/article-${["tax-new", "laptop", "tax-calc", "faq"][index % 4]}.png`;
  const badge = article.fromSupabase
    ? '<span class="badge">Mới</span>'
    : article.localAdmin
      ? '<span class="badge">Admin</span>'
      : article.status === "draft"
        ? '<span class="badge">Nháp</span>'
        : index === 0
          ? '<span class="badge">Mới</span>'
          : "";
  const href = articleHref(article);
  const title = escapeHtml(article.seoTitle || article.title || "Bài viết");
  const excerpt = escapeHtml(article.excerpt || "Bài viết đang được cập nhật nội dung.");
  const sourceName = escapeHtml(article.sourceName || article.category || "Admin");

  return `
    <article class="article-card">
      ${badge}
      <a href="${escapeHtml(href)}" aria-label="${title}">
        <img src="${escapeHtml(image)}" width="216" height="126" alt="${title}" loading="lazy">
      </a>
      <div class="article-card__body">
        <h3><a href="${escapeHtml(href)}">${title}</a></h3>
        <p>${excerpt}</p>
        <div class="meta"><span>${formatDate(article.updatedAt || article.publishedAt || article.date)}</span><span>${sourceName}</span></div>
      </div>
    </article>
  `;
}

async function loadLatestArticles() {
  if (!latestArticles?.dataset.contentFeed) return;
  try {
    const response = await fetch(latestArticles.dataset.contentFeed, { cache: "no-store" });
    const feedArticles = response.ok ? await response.json() : [];
    const articles = uniqueArticles([
      ...await loadSupabaseArticles(),
      ...loadAdminArticles(),
      ...(Array.isArray(feedArticles) ? feedArticles : [])
    ]).sort((a, b) => {
      const aTime = a.sortTime || new Date(a.updatedAt || a.publishedAt || 0).getTime();
      const bTime = b.sortTime || new Date(b.updatedAt || b.publishedAt || 0).getTime();
      return bTime - aTime;
    });
    if (articles.length) latestArticles.innerHTML = articles.slice(0, 8).map(articleCard).join("");
  } catch (error) {
    console.warn("Không tải được danh sách bài viết:", error);
  }
}

loadLatestArticles();

window.addEventListener("storage", (event) => {
  if (event.key === adminPostStorageKey) loadLatestArticles();
});
