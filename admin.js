const STORAGE_KEY = "thkd_admin_posts";
const CATEGORY_KEY = "thkd_admin_categories";

const statusLabels = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  pending: "Chờ duyệt"
};

const statusClasses = {
  published: "status--published",
  draft: "status--draft",
  pending: "status--pending"
};

const tagClasses = [
  "tag--blue",
  "tag--green",
  "tag--purple",
  "tag--orange",
  "tag--cyan",
  "tag--amber"
];

const seedCategories = [
  "Tin tức thuế",
  "Hướng dẫn kê khai",
  "Kiến thức thuế",
  "Hỏi đáp",
  "Hóa đơn điện tử",
  "Chữ ký số",
  "Thủ tục hành chính"
];

const seedPosts = [
  {
    id: createId(),
    title: "Những điểm mới về thuế hộ kinh doanh từ 01/06/2024",
    category: "Tin tức thuế",
    author: "Admin",
    status: "published",
    views: 1246,
    date: "2024-05-20",
    time: "10:30",
    image: "assets/article-tax-new.png",
    excerpt: "Cập nhật những thay đổi quan trọng về chính sách thuế cho hộ kinh doanh.",
    content: "<h2>Những điểm cần nắm</h2><p>Bài viết tổng hợp các thay đổi quan trọng về chính sách thuế dành cho hộ kinh doanh, giúp chủ hộ rà soát nghĩa vụ kê khai và chuẩn bị hồ sơ đúng thời hạn.</p><ul><li>Kiểm tra doanh thu và phương pháp tính thuế đang áp dụng.</li><li>Đối chiếu thời điểm hiệu lực của quy định mới.</li><li>Lưu lại hóa đơn, chứng từ và thông tin đăng ký thuế.</li></ul>"
  },
  {
    id: createId(),
    title: "Hướng dẫn kê khai thuế hộ kinh doanh trên cổng Thuế điện tử",
    category: "Hướng dẫn kê khai",
    author: "Admin",
    status: "published",
    views: 856,
    date: "2024-05-18",
    time: "14:15",
    image: "assets/article-laptop.png",
    excerpt: "Các bước kê khai thuế trực tuyến cho hộ kinh doanh.",
    content: "<h2>Quy trình kê khai</h2><p>Hộ kinh doanh cần chuẩn bị mã số thuế, tài khoản giao dịch điện tử và thông tin doanh thu trước khi kê khai trên cổng Thuế điện tử.</p><ol><li>Đăng nhập hệ thống.</li><li>Chọn kỳ kê khai phù hợp.</li><li>Nhập chỉ tiêu doanh thu, thuế và gửi tờ khai.</li></ol>"
  },
  {
    id: createId(),
    title: "Cách tính thuế khoán cho hộ kinh doanh mới nhất",
    category: "Kiến thức thuế",
    author: "Admin",
    status: "published",
    views: 642,
    date: "2024-05-15",
    time: "09:20",
    image: "assets/article-tax-calc.png",
    excerpt: "Cách xác định doanh thu và tỷ lệ thuế khoán tham khảo.",
    content: "<h2>Cách xác định số thuế</h2><p>Thuế khoán thường được xác định dựa trên doanh thu tính thuế và tỷ lệ thuế theo ngành nghề. Chủ hộ nên lưu chứng từ doanh thu để đối chiếu khi cơ quan thuế yêu cầu.</p>"
  },
  {
    id: createId(),
    title: "10 câu hỏi thường gặp về thuế hộ kinh doanh",
    category: "Hỏi đáp",
    author: "Admin",
    status: "published",
    views: 1032,
    date: "2024-05-12",
    time: "16:45",
    image: "assets/article-faq.png",
    excerpt: "Giải đáp nhanh các vướng mắc phổ biến.",
    content: "<h2>Các câu hỏi phổ biến</h2><p>Nội dung này giải đáp nhanh những vướng mắc thường gặp về kê khai, hóa đơn điện tử, lệ phí môn bài và thay đổi thông tin đăng ký thuế.</p>"
  },
  {
    id: createId(),
    title: "Hóa đơn điện tử có bắt buộc với hộ kinh doanh không?",
    category: "Hóa đơn điện tử",
    author: "Admin",
    status: "draft",
    views: 0,
    date: "2024-05-10",
    time: "11:00",
    image: "assets/service-invoice.png",
    excerpt: "Các trường hợp hộ kinh doanh cần sử dụng hóa đơn điện tử.",
    content: "<h2>Khi nào cần hóa đơn điện tử?</h2><p>Hộ kinh doanh nên rà soát ngành nghề, phương thức bán hàng và yêu cầu của khách hàng để xác định việc sử dụng hóa đơn điện tử.</p>"
  },
  {
    id: createId(),
    title: "Chữ ký số cho hộ kinh doanh: Lợi ích và cách đăng ký",
    category: "Chữ ký số",
    author: "Admin",
    status: "draft",
    views: 0,
    date: "2024-05-08",
    time: "09:30",
    image: "assets/service-token.png",
    excerpt: "Khi nào hộ kinh doanh nên đăng ký chữ ký số.",
    content: "<h2>Lợi ích của chữ ký số</h2><p>Chữ ký số giúp hộ kinh doanh thực hiện kê khai, nộp thuế và ký chứng từ điện tử thuận tiện hơn.</p>"
  },
  {
    id: createId(),
    title: "Thay đổi thông tin đăng ký thuế hộ kinh doanh như thế nào?",
    category: "Thủ tục hành chính",
    author: "Admin",
    status: "pending",
    views: 0,
    date: "2024-05-05",
    time: "15:10",
    image: "assets/article-tax-new.png",
    excerpt: "Hồ sơ và quy trình thay đổi thông tin đăng ký thuế.",
    content: "<h2>Hồ sơ cần chuẩn bị</h2><p>Khi thay đổi thông tin đăng ký thuế, hộ kinh doanh cần chuẩn bị giấy tờ xác nhận thông tin mới và thực hiện cập nhật theo hướng dẫn của cơ quan thuế.</p>"
  }
];

const state = {
  posts: load(STORAGE_KEY, seedPosts),
  categories: load(CATEGORY_KEY, seedCategories),
  query: "",
  category: "",
  status: "",
  author: "",
  date: "",
  page: 1,
  pageSize: 10,
  selected: new Set()
};

const els = {
  body: document.querySelector("#posts-body"),
  search: document.querySelector("#post-search"),
  categoryFilter: document.querySelector("#category-filter"),
  statusFilter: document.querySelector("#status-filter"),
  authorFilter: document.querySelector("#author-filter"),
  dateFilter: document.querySelector("#date-filter"),
  filterButton: document.querySelector(".filter-button"),
  clearButton: document.querySelector(".clear-button"),
  selectAll: document.querySelector(".admin-table thead input[type='checkbox']"),
  footerText: document.querySelector(".table-footer > span"),
  pageCurrent: document.querySelector("[data-page-current]"),
  pageSize: document.querySelector("#page-size"),
  stats: document.querySelectorAll(".stat-card"),
  postModal: document.querySelector("[data-modal='post']"),
  categoryModal: document.querySelector("[data-modal='categories']"),
  postForm: document.querySelector("#post-form"),
  postContent: document.querySelector("#post-content"),
  categoryForm: document.querySelector("#category-form"),
  categoryList: document.querySelector("#category-list"),
  toast: document.querySelector("#admin-toast")
};

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `post-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getSupabaseClient() {
  const config = window.SUPABASE_CONFIG;
  if (!window.supabase || !config?.url || !config?.anonKey) return null;
  if (!window.thkdSupabaseClient) {
    window.thkdSupabaseClient = window.supabase.createClient(config.url, config.anonKey);
  }
  return window.thkdSupabaseClient;
}

function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Ä‘/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 86);
}

function postPublishedAt(post) {
  return `${post.date || new Date().toISOString().slice(0, 10)}T${post.time || "00:00"}:00`;
}

function mapPostToDb(post) {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug || slugify(post.title),
    excerpt: post.excerpt || "",
    content: post.content || "",
    cover_image: post.image || "",
    category: post.category || "",
    status: post.status || "draft",
    views: Number(post.views || 0),
    published_at: post.status === "published" ? postPublishedAt(post) : null,
    updated_at: new Date().toISOString()
  };
}

function mapDbToPost(row) {
  const date = new Date(row.published_at || row.updated_at || row.created_at || Date.now());
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category || "",
    author: "Admin",
    status: row.status || "draft",
    views: Number(row.views || 0),
    date: Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10),
    time: Number.isNaN(date.getTime()) ? "08:00" : date.toTimeString().slice(0, 5),
    image: row.cover_image || "assets/article-tax-new.png",
    excerpt: row.excerpt || "",
    content: row.content || ""
  };
}

async function loadFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return false;

  const [postsResult, categoriesResult] = await Promise.all([
    client.from("posts").select("id,title,slug,excerpt,content,cover_image,category,status,views,published_at,created_at,updated_at").order("updated_at", { ascending: false }),
    client.from("categories").select("name").order("name", { ascending: true })
  ]);

  if (postsResult.error) {
    console.warn("Không tải được posts từ Supabase:", postsResult.error.message);
    return false;
  }

  state.posts = (postsResult.data || []).map(mapDbToPost);
  if (!categoriesResult.error && Array.isArray(categoriesResult.data) && categoriesResult.data.length) {
    state.categories = categoriesResult.data.map((item) => item.name).filter(Boolean);
  }
  return true;
}

async function signInSupabaseAdmin() {
  const client = getSupabaseClient();
  if (!client) {
    toast("Chưa tải được Supabase client.");
    return false;
  }
  const email = prompt("Email admin Supabase");
  if (!email) return false;
  const password = prompt("Mật khẩu admin Supabase");
  if (!password) return false;
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    toast(`Đăng nhập lỗi: ${error.message}`);
    return false;
  }
  toast("Đã đăng nhập Supabase admin.");
  await loadFromSupabase();
  save();
  render();
  return true;
}

async function syncPostToSupabase(post) {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from("posts").upsert(mapPostToDb(post), { onConflict: "id" });
  if (error) {
    console.warn("Không lưu được bài viết lên Supabase:", error.message);
    toast(`Supabase lỗi: ${error.message}`);
  }
}

async function deletePostFromSupabase(id) {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.from("posts").delete().eq("id", id);
  if (error) {
    console.warn("Không xóa được bài viết trên Supabase:", error.message);
    toast(`Supabase lỗi: ${error.message}`);
  }
}

async function syncCategoriesToSupabase() {
  const client = getSupabaseClient();
  if (!client) return;
  const rows = state.categories.map((name) => ({ name, slug: slugify(name) }));
  const { error } = await client.from("categories").upsert(rows, { onConflict: "slug" });
  if (error) console.warn("Không đồng bộ danh mục lên Supabase:", error.message);
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.posts));
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(state.categories));
}

function formatNumber(value) {
  return new Intl.NumberFormat("vi-VN").format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function filteredPosts() {
  const query = normalize(state.query);
  return state.posts
    .filter((post) => !query || normalize(`${post.title} ${post.category} ${post.author}`).includes(query))
    .filter((post) => !state.category || post.category === state.category)
    .filter((post) => !state.status || post.status === state.status)
    .filter((post) => !state.author || post.author === state.author)
    .filter((post) => !state.date || post.date === state.date)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
}

function renderOptions() {
  const authors = [...new Set(state.posts.map((post) => post.author).filter(Boolean))].sort();
  els.categoryFilter.innerHTML = `<option value="">-- Danh mục --</option>${state.categories.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("")}`;
  els.statusFilter.innerHTML = `<option value="">-- Trạng thái --</option>${Object.entries(statusLabels).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}`;
  els.authorFilter.innerHTML = `<option value="">-- Tác giả --</option>${authors.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("")}`;
  document.querySelector("#post-category").innerHTML = state.categories.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("");
  els.categoryFilter.value = state.category;
  els.statusFilter.value = state.status;
  els.authorFilter.value = state.author;
}

function renderStats() {
  const total = state.posts.length;
  const published = state.posts.filter((post) => post.status === "published").length;
  const draft = state.posts.filter((post) => post.status === "draft").length;
  const views = state.posts.reduce((sum, post) => sum + Number(post.views || 0), 0);
  const pending = state.posts.filter((post) => post.status === "pending").length;
  const values = [total, published, draft, views, pending];
  els.stats.forEach((card, index) => {
    const strong = card.querySelector("strong");
    if (strong) strong.textContent = formatNumber(values[index]);
  });
}

function renderTable() {
  const items = filteredPosts();
  const totalPages = Math.max(1, Math.ceil(items.length / state.pageSize));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * state.pageSize;
  const pageItems = items.slice(start, start + state.pageSize);

  els.body.innerHTML = pageItems.length
    ? pageItems.map(renderRow).join("")
    : `<tr><td colspan="8"><div class="empty-state">Không có bài viết phù hợp với bộ lọc.</div></td></tr>`;

  const visibleIds = pageItems.map((post) => post.id);
  els.selectAll.checked = visibleIds.length > 0 && visibleIds.every((id) => state.selected.has(id));
  els.selectAll.indeterminate = visibleIds.some((id) => state.selected.has(id)) && !els.selectAll.checked;

  const from = items.length ? start + 1 : 0;
  const to = Math.min(start + state.pageSize, items.length);
  els.footerText.textContent = `Hiển thị ${from} đến ${to} của ${items.length} kết quả`;
  els.pageCurrent.textContent = state.page;
  document.querySelector("[data-page='prev']").disabled = state.page <= 1;
  document.querySelector("[data-page='next']").disabled = state.page >= totalPages;
}

function renderRow(post) {
  const categoryClass = tagClasses[Math.abs(hashCode(post.category)) % tagClasses.length];
  return `
    <tr data-id="${post.id}">
      <td><input type="checkbox" data-action="select" aria-label="Chọn bài viết" ${state.selected.has(post.id) ? "checked" : ""}></td>
      <td><div class="post-title"><img src="${escapeHtml(post.image)}" alt=""><span>${escapeHtml(post.title)}</span></div></td>
      <td><span class="tag ${categoryClass}">${escapeHtml(post.category)}</span></td>
      <td><div class="author"><span class="avatar avatar--sm">${escapeHtml(post.author.slice(0, 1).toUpperCase())}</span><span><strong>${escapeHtml(post.author)}</strong><small>Quản trị viên</small></span></div></td>
      <td><button class="status ${statusClasses[post.status]}" data-action="toggle-status" type="button">${statusLabels[post.status]}</button></td>
      <td>${formatNumber(post.views)}</td>
      <td>${formatDate(post.date)}<br><small>${escapeHtml(post.time)}</small></td>
      <td>
        <div class="row-actions">
          <button data-action="edit" aria-label="Sửa"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/></svg></button>
          <button data-action="duplicate" aria-label="Sao chép"><svg viewBox="0 0 24 24"><path d="M8 8h11v11H8V8ZM5 5h11"/></svg></button>
          <button data-action="delete" class="danger" aria-label="Xóa"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg></button>
        </div>
      </td>
    </tr>`;
}

function hashCode(value) {
  return String(value).split("").reduce((hash, char) => ((hash << 5) - hash + char.charCodeAt(0)) | 0, 0);
}

function renderCategories() {
  els.categoryList.innerHTML = state.categories
    .map((category) => {
      const used = state.posts.filter((post) => post.category === category).length;
      return `<div class="category-item"><span>${escapeHtml(category)} <small>${used} bài</small></span><button type="button" data-category="${escapeHtml(category)}">Xóa</button></div>`;
    })
    .join("");
}

function render() {
  renderOptions();
  renderStats();
  renderTable();
  renderCategories();
}

function openPostModal(post = null) {
  const form = els.postForm;
  form.reset();
  document.querySelector("#post-modal-title").textContent = post ? "Sửa bài viết" : "Thêm bài viết mới";
  document.querySelector("#post-id").value = post?.id || "";
  document.querySelector("#post-title").value = post?.title || "";
  document.querySelector("#post-image").value = post?.image || "assets/article-tax-new.png";
  document.querySelector("#post-category").value = post?.category || state.categories[0] || "";
  document.querySelector("#post-status").value = post?.status || "draft";
  document.querySelector("#post-author").value = post?.author || "Admin";
  document.querySelector("#post-views").value = post?.views ?? 0;
  document.querySelector("#post-date").value = post?.date || new Date().toISOString().slice(0, 10);
  document.querySelector("#post-time").value = post?.time || "08:00";
  document.querySelector("#post-excerpt").value = post?.excerpt || "";
  els.postContent.innerHTML = post?.content || "<p>Nhập nội dung bài viết tại đây...</p>";
  openModal(els.postModal);
}

function openModal(modal) {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModals() {
  document.querySelectorAll(".admin-modal").forEach((modal) => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  });
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => els.toast.classList.remove("is-visible"), 2200);
}

function collectPostForm() {
  return {
    id: document.querySelector("#post-id").value || createId(),
    title: document.querySelector("#post-title").value.trim(),
    image: document.querySelector("#post-image").value,
    slug: slugify(document.querySelector("#post-title").value.trim()),
    category: document.querySelector("#post-category").value,
    status: document.querySelector("#post-status").value,
    author: document.querySelector("#post-author").value.trim() || "Admin",
    views: Number(document.querySelector("#post-views").value || 0),
    date: document.querySelector("#post-date").value,
    time: document.querySelector("#post-time").value,
    excerpt: document.querySelector("#post-excerpt").value.trim(),
    content: sanitizeEditorHtml(els.postContent.innerHTML)
  };
}

function sanitizeEditorHtml(html = "") {
  const template = document.createElement("template");
  template.innerHTML = html;
  const allowedTags = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "H2", "H3", "BLOCKQUOTE", "A", "DIV"]);
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_ELEMENT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!allowedTags.has(node.tagName)) {
      node.replaceWith(...node.childNodes);
      return;
    }
    [...node.attributes].forEach((attribute) => {
      const keepHref = node.tagName === "A" && attribute.name === "href";
      const keepTarget = node.tagName === "A" && attribute.name === "target";
      const keepRel = node.tagName === "A" && attribute.name === "rel";
      if (!keepHref && !keepTarget && !keepRel) node.removeAttribute(attribute.name);
    });
    if (node.tagName === "A") {
      const href = node.getAttribute("href") || "";
      if (!/^https?:\/\//i.test(href) && !href.startsWith("#")) node.removeAttribute("href");
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener");
    }
  });
  return template.innerHTML.trim() || "<p>Nội dung đang được cập nhật.</p>";
}

function applyFilters() {
  state.query = els.search.value.trim();
  state.category = els.categoryFilter.value;
  state.status = els.statusFilter.value;
  state.author = els.authorFilter.value;
  state.date = els.dateFilter.value;
  state.page = 1;
  state.selected.clear();
  renderTable();
}

document.addEventListener("click", (event) => {
  const editorButton = event.target.closest("[data-editor-command]");
  if (editorButton) {
    const command = editorButton.dataset.editorCommand;
    const value = editorButton.dataset.editorValue || null;
    els.postContent.focus();
    if (command === "createLink") {
      const href = prompt("Nhập liên kết (https://...)");
      if (!href) return;
      document.execCommand(command, false, href);
    } else {
      document.execCommand(command, false, value);
    }
    return;
  }

  const actionTarget = event.target.closest("[data-action]");
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  const row = actionTarget.closest("tr");
  const id = row?.dataset.id;
  const post = state.posts.find((item) => item.id === id);

  if (action === "create-post") openPostModal();
  if (action === "open-categories") openModal(els.categoryModal);
  if (action === "close-modal") closeModals();
  if (action === "edit" && post) openPostModal(post);

  if (action === "duplicate" && post) {
    const copiedPost = {
      ...post,
      id: createId(),
      title: `${post.title} (bản sao)`,
      slug: slugify(`${post.title} ban sao ${Date.now()}`),
      status: "draft",
      views: 0
    };
    state.posts.unshift(copiedPost);
    save();
    syncPostToSupabase(copiedPost);
    render();
    toast("Đã sao chép bài viết.");
  }

  if (action === "delete" && post) {
    if (!confirm(`Xóa bài viết "${post.title}" khỏi dữ liệu admin trên trình duyệt này?`)) return;
    state.posts = state.posts.filter((item) => item.id !== id);
    state.selected.delete(id);
    save();
    deletePostFromSupabase(id);
    render();
    toast("Đã xóa bài viết.");
  }

  if (action === "toggle-status" && post) {
    post.status = post.status === "published" ? "draft" : post.status === "draft" ? "pending" : "published";
    save();
    syncPostToSupabase(post);
    render();
    toast(`Đã chuyển trạng thái: ${statusLabels[post.status]}.`);
  }

  if (actionTarget.dataset.editorCommand) {
    const command = actionTarget.dataset.editorCommand;
    const value = actionTarget.dataset.editorValue || null;
    els.postContent.focus();
    if (command === "createLink") {
      const href = prompt("Nhập liên kết (https://...)");
      if (!href) return;
      document.execCommand(command, false, href);
    } else {
      document.execCommand(command, false, value);
    }
  }

  if (action === "select" && id) {
    actionTarget.checked ? state.selected.add(id) : state.selected.delete(id);
    renderTable();
  }
});

document.querySelector("[data-page='prev']").addEventListener("click", () => {
  state.page = Math.max(1, state.page - 1);
  renderTable();
});

document.querySelector("[data-page='next']").addEventListener("click", () => {
  state.page += 1;
  renderTable();
});

els.pageSize.addEventListener("change", () => {
  state.pageSize = Number(els.pageSize.value);
  state.page = 1;
  renderTable();
});

els.selectAll.addEventListener("change", () => {
  const pageIds = filteredPosts()
    .slice((state.page - 1) * state.pageSize, state.page * state.pageSize)
    .map((post) => post.id);
  pageIds.forEach((id) => (els.selectAll.checked ? state.selected.add(id) : state.selected.delete(id)));
  renderTable();
});

els.filterButton.addEventListener("click", applyFilters);
els.search.addEventListener("input", applyFilters);
els.categoryFilter.addEventListener("change", applyFilters);
els.statusFilter.addEventListener("change", applyFilters);
els.authorFilter.addEventListener("change", applyFilters);
els.dateFilter.addEventListener("change", applyFilters);

els.clearButton.addEventListener("click", () => {
  els.search.value = "";
  els.categoryFilter.value = "";
  els.statusFilter.value = "";
  els.authorFilter.value = "";
  els.dateFilter.value = "";
  applyFilters();
  toast("Đã xóa bộ lọc.");
});

els.postForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const post = collectPostForm();
  if (!post.title || !post.category || !post.date || !post.time) {
    toast("Vui lòng nhập đủ thông tin bắt buộc.");
    return;
  }
  const index = state.posts.findIndex((item) => item.id === post.id);
  if (index >= 0) {
    state.posts[index] = post;
    toast("Đã cập nhật bài viết.");
  } else {
    state.posts.unshift(post);
    toast("Đã thêm bài viết mới.");
  }
  save();
  syncPostToSupabase(post);
  closeModals();
  render();
});

els.categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#category-name");
  const value = input.value.trim();
  if (!value) return;
  if (state.categories.some((item) => normalize(item) === normalize(value))) {
    toast("Danh mục đã tồn tại.");
    return;
  }
  state.categories.push(value);
  input.value = "";
  save();
  syncCategoriesToSupabase();
  render();
  toast("Đã thêm danh mục.");
});

els.categoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  const category = button.dataset.category;
  const used = state.posts.some((post) => post.category === category);
  if (used) {
    toast("Không thể xóa danh mục đang có bài viết.");
    return;
  }
  if (!confirm(`Xóa danh mục "${category}"?`)) return;
  state.categories = state.categories.filter((item) => item !== category);
  save();
  syncCategoriesToSupabase();
  render();
  toast("Đã xóa danh mục.");
});

document.querySelector(".nav-group button").addEventListener("click", () => {
  document.querySelector(".nav-group").classList.toggle("is-open");
});

document.querySelector(".collapse-button").addEventListener("click", () => {
  document.body.classList.toggle("sidebar-collapsed");
});

document.querySelector(".icon-button").addEventListener("click", () => {
  document.body.classList.toggle("sidebar-open");
});

document.querySelector(".admin-user").addEventListener("click", () => {
  signInSupabaseAdmin();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModals();
});

async function initAdmin() {
  const loaded = await loadFromSupabase();
  if (loaded) {
    save();
    toast("Đã kết nối Supabase.");
  }
  render();
}

initAdmin();
