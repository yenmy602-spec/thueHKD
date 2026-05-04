const STORAGE_KEY = "thkd_admin_posts";
const articleRoot = document.querySelector("#admin-article");
const params = new URLSearchParams(location.search);
const postId = params.get("id");
const postSlug = params.get("slug");

function getSupabaseClient() {
  const config = window.SUPABASE_CONFIG;
  if (!window.supabase || !config?.url || !config?.anonKey) return null;
  if (!window.thkdSupabaseClient) {
    window.thkdSupabaseClient = window.supabase.createClient(config.url, config.anonKey);
  }
  return window.thkdSupabaseClient;
}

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

function mapDbPost(post) {
  const publishedAt = post.published_at || post.updated_at || post.created_at;
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    image: post.cover_image,
    category: post.category,
    status: post.status,
    views: post.views || 0,
    author: "Admin",
    publishedAt
  };
}

async function loadSupabasePost() {
  const client = getSupabaseClient();
  if (!client || !postSlug) return null;
  const { data, error } = await client
    .from("posts")
    .select("id,title,slug,excerpt,content,cover_image,category,status,views,published_at,created_at,updated_at")
    .eq("slug", postSlug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    console.warn("Không tải được bài viết từ Supabase:", error.message);
    return null;
  }
  return data ? mapDbPost(data) : null;
}

function loadLocalPost() {
  try {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(posts)) return null;
    return posts.find((post) => post.id === postId || post.slug === postSlug) || null;
  } catch {
    return null;
  }
}

function renderNotFound() {
  articleRoot.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="index.html">Trang chủ</a>
      <span>›</span>
      <a href="index.html#news">Kiến thức</a>
      <span>›</span>
      <span>Không tìm thấy</span>
    </nav>
    <span class="article-tag">Bài viết</span>
    <h1>Không tìm thấy bài viết</h1>
    <div class="article-summary">
      <p>Bài viết chưa được xuất bản, đã bị xóa hoặc không có trong cơ sở dữ liệu.</p>
    </div>
    <p><a class="btn btn--primary" href="index.html#news">Quay về trang chủ</a></p>
  `;
}

function renderPost(post) {
  document.title = `${post.title} | Thuế Hộ Kinh Doanh`;
  const publishedAt = post.publishedAt || `${post.date || "1970-01-01"}T${post.time || "00:00"}:00`;
  const content = post.content || `<p>${escapeHtml(post.excerpt || "Nội dung đang được cập nhật.")}</p>`;
  articleRoot.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="index.html">Trang chủ</a>
      <span>›</span>
      <a href="index.html#news">Kiến thức</a>
      <span>›</span>
      <span>${escapeHtml(post.category || "Bài viết")}</span>
    </nav>
    <span class="article-tag">${escapeHtml(post.category || "Bài viết")}</span>
    <h1>${escapeHtml(post.title)}</h1>
    <div class="article-meta">
      <span class="author-avatar">${escapeHtml((post.author || "A").slice(0, 1).toUpperCase())}</span>
      <span>Bởi ${escapeHtml(post.author || "Admin")}</span>
      <span>${formatDate(publishedAt)}</span>
      <span>${Number(post.views || 0).toLocaleString("vi-VN")} lượt xem</span>
    </div>
    ${post.image ? `<img class="admin-article-cover" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}">` : ""}
    <div class="article-summary">
      <p>${escapeHtml(post.excerpt || "Bài viết được biên tập từ trang quản trị.")}</p>
    </div>
    <section class="article-section admin-article-content">${content}</section>
  `;
}

async function initArticle() {
  const post = await loadSupabasePost() || loadLocalPost();
  if (!post || post.status !== "published") renderNotFound();
  else renderPost(post);
}

initArticle();
