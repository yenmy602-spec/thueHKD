import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const configPath = path.join(root, "content-sources.json");
const config = JSON.parse(await fs.readFile(configPath, "utf8"));
const now = new Date();
const refresh = process.argv.includes("--refresh");
const renderOnly = process.argv.includes("--render-only");
const crawlerConfig = config.crawler || {};

const stopWords = new Set(["va", "ve", "cho", "cua", "the", "cac", "mot", "nhung", "trong", "voi", "tu"]);

function stripHtml(value = "") {
  return decodeHtml(value)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanHtml(value = "") {
  return decodeHtml(value)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
}

function decodeHtml(value = "") {
  const namedEntities = {
    aacute: "á", agrave: "à", atilde: "ã", acirc: "â", abreve: "ă",
    eacute: "é", egrave: "è", ecirc: "ê",
    iacute: "í", igrave: "ì",
    oacute: "ó", ograve: "ò", otilde: "õ", ocirc: "ô",
    uacute: "ú", ugrave: "ù",
    yacute: "ý",
    Aacute: "Á", Agrave: "À", Atilde: "Ã", Acirc: "Â", Abreve: "Ă",
    Eacute: "É", Egrave: "È", Ecirc: "Ê",
    Iacute: "Í", Igrave: "Ì",
    Oacute: "Ó", Ograve: "Ò", Otilde: "Õ", Ocirc: "Ô",
    Uacute: "Ú", Ugrave: "Ù",
    Yacute: "Ý",
    ndash: "-", mdash: "-", lsquo: "'", rsquo: "'", ldquo: '"', rdquo: '"'
  };
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&([a-zA-Z]+);/g, (match, name) => namedEntities[name] || match)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function normalizeText(value = "") {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function slugify(value = "") {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 86);
}

function limitText(value = "", max = 160) {
  const text = String(value).replace(/\s+/g, " ").trim();
  if (Array.from(text).length <= max) return text;
  const clipped = Array.from(text).slice(0, max).join("");
  return clipped.replace(/\s+\S*$/, "").replace(/[,:;/-]+$/, "").trim();
}

function safeIsoDate(value) {
  if (!value) return now.toISOString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return now.toISOString();
  return parsed.toISOString();
}

function absoluteUrl(url, base) {
  try {
    return new URL(url, base).href;
  } catch {
    return "";
  }
}

function canonicalUrl(url) {
  try {
    const next = new URL(url);
    next.hash = "";
    for (const key of [...next.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|zalo|ref|source)/i.test(key)) next.searchParams.delete(key);
    }
    return next.href.replace(/\/$/, "");
  } catch {
    return "";
  }
}

function sameHost(url, baseUrl) {
  try {
    return new URL(url).hostname.replace(/^www\./, "") === new URL(baseUrl).hostname.replace(/^www\./, "");
  } catch {
    return false;
  }
}

function hasBlockedExtension(url) {
  return /\.(jpg|jpeg|png|gif|webp|svg|pdf|doc|docx|xls|xlsx|zip|rar|mp4|mp3)(\?|$)/i.test(url);
}

function isLikelyIndexLink(link) {
  const value = normalizeText(`${link.title} ${link.url}`);
  return /(tin|tuc|chinh-sach|phap-luat|doanh-nghiep|kinh-te|thue|page|trang|p=|category|list)/.test(value);
}

function isLikelyArticleLink(link) {
  const url = normalizeText(link.url);
  const title = normalizeText(link.title);
  const pathBits = url.split("/").filter(Boolean);
  const last = pathBits.at(-1) || "";
  return (
    keywordScore(link) > 0 &&
    title.length >= 22 &&
    !isGenericPage(link) &&
    !/(\/$|\/wps\/portal$|\/webcenter\/portal$)/.test(url) &&
    (
      /\d{4}|\d{6,}|\.htm|\.html|chinh-sach|phap-luat|tin-tuc|news|vn\//.test(url) ||
      last.length > 28
    )
  );
}

function shouldCrawlLink(link, source, depth, maxDepth) {
  if (depth >= maxDepth) return false;
  if (!sameHost(link.url, source.url)) return false;
  if (hasBlockedExtension(link.url)) return false;
  if (/mailto:|tel:|javascript:/i.test(link.url)) return false;
  return keywordScore(link) > 0 || isLikelyIndexLink(link);
}

function getMeta(html, name) {
  const patterns = [
    new RegExp(`<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+property=["']${name}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${name}["']`, "i")
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return decodeHtml(match[1]).trim();
  }

  return "";
}

function extractTitle(html) {
  return (
    getMeta(html, "og:title") ||
    stripHtml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "") ||
    stripHtml(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "")
  );
}

function extractDescription(html) {
  return (
    getMeta(html, "description") ||
    getMeta(html, "og:description") ||
    stripHtml(html.match(/<p[^>]*>([\s\S]{80,420}?)<\/p>/i)?.[1] || "")
  );
}

function extractTagBlocks(html, tagNames = ["h2", "h3", "p", "li"]) {
  const tags = tagNames.join("|");
  const regex = new RegExp(`<(${tags})\\b[^>]*>([\\s\\S]*?)<\\/\\1>`, "gi");
  const blocks = [];
  let match;

  while ((match = regex.exec(html))) {
    const tag = match[1].toLowerCase();
    const text = stripHtml(match[2]);
    if (!isUsefulContentLine(text)) continue;
    blocks.push({ tag, text });
  }

  return blocks;
}

function isUsefulContentLine(text = "") {
  const normalized = normalizeText(text);
  if (text.length < 45 && !/^h[23]$/.test(text)) return false;
  if (text.length > 900) return false;
  if (/^\s*(>>|>|xem\s+toan\s+bo|xem\s+chi\s+tiet|tai\s+ve|click|nguon:)/.test(normalized)) return false;
  if (/\d{1,2}:\d{2}\s+\d{1,2}\/\d{1,2}\/\d{4}/.test(normalized)) return false;
  if (/(dang nhap|dang ky|binh luan|chia se|facebook|zalo|copyright|lien he|xem them|tin lien quan|bai viet lien quan|quang cao|download|tai ung dung|doc them|co the ban quan tam)/.test(normalized)) return false;
  return /[a-zA-ZÀ-ỹ0-9]/.test(text);
}

function isBodySentence(text = "") {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 12) return false;
  if (words < 18 && !/[.!?:;]/.test(text)) return false;
  return isUsefulContentLine(text);
}

function candidateContentRegions(html) {
  const cleaned = cleanHtml(html);
  const regions = [];
  const regionRegexes = [
    /<article\b[^>]*>([\s\S]*?)<\/article>/gi,
    /<main\b[^>]*>([\s\S]*?)<\/main>/gi,
    /<(?:div|section)\b[^>]*(?:class|id)=["'][^"']*(?:article|detail|content|body|news|post|entry|main|fck|cms)[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|section)>/gi
  ];

  for (const regex of regionRegexes) {
    let match;
    while ((match = regex.exec(cleaned))) {
      regions.push(match[1]);
    }
  }

  regions.push(cleaned);
  return regions;
}

function extractArticleContent(html, title = "") {
  const regions = candidateContentRegions(html)
    .map((region) => {
      const blocks = extractTagBlocks(region);
      const text = blocks.map((block) => block.text).join(" ");
      const score = text.length + keywordScore({ title, description: text, url: "" }) * 500;
      return { blocks, text, score };
    })
    .filter((region) => region.blocks.length >= 3)
    .sort((a, b) => b.score - a.score);

  const best = regions[0] || { blocks: [], text: "" };
  const seen = new Set();
  const blocks = best.blocks.filter((block) => {
    const key = normalizeText(block.text).slice(0, 120);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const paragraphs = blocks.filter((block) => block.tag === "p").map((block) => block.text);
  const headings = blocks.filter((block) => /^h[23]$/.test(block.tag)).map((block) => block.text);
  const bullets = blocks.filter((block) => block.tag === "li").map((block) => block.text);

  return {
    headings: headings.slice(0, 8),
    paragraphs: paragraphs.slice(0, 14),
    bullets: bullets.slice(0, 12),
    text: best.text,
    wordCount: best.text.split(/\s+/).filter(Boolean).length
  };
}

function extractPublishedDate(html) {
  return (
    getMeta(html, "article:published_time") ||
    html.match(/datetime=["']([^"']+)["']/i)?.[1] ||
    ""
  );
}

function extractLinks(html, baseUrl) {
  const links = [];
  const regex = /<a\b[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  while ((match = regex.exec(html))) {
    const url = absoluteUrl(match[1], baseUrl);
    const title = stripHtml(match[2]);
    if (!url || !title || title.length < 18) continue;
    links.push({ title, url });
  }

  return links;
}

function keywordScore(item) {
  const haystack = normalizeText(`${item.title} ${item.description || ""} ${item.url}`);
  return config.keywords.reduce((score, keyword) => {
    return haystack.includes(normalizeText(keyword)) ? score + 1 : score;
  }, 0);
}

function isGenericPage(article) {
  const title = normalizeText(article.originalTitle || article.title || "");
  const url = article.sourceUrl || article.url || "";
  return (
    title.includes("trang thong tin dien tu cua cuc thue") ||
    title === "thue viet nam" ||
    /^https?:\/\/(www\.)?gdt\.gov\.vn\/?$/.test(url)
  );
}

function selectKeywords(title, description) {
  const words = normalizeText(`${title} ${description}`)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));
  return [...new Set(words)].slice(0, 8);
}

function makeSeoTitle(title) {
  const cleanTitle = title.replace(/\s+/g, " ").trim();
  if (/hộ kinh doanh|ho kinh doanh/i.test(cleanTitle)) return limitText(cleanTitle, 68);
  return `${limitText(cleanTitle, 48)} cho hộ kinh doanh`;
}

function makeExcerpt(title, description) {
  const base = description || title;
  return `Tóm tắt nhanh điểm cần lưu ý về ${limitText(base.toLowerCase(), 130)}. Bài viết bổ sung checklist áp dụng cho hộ kinh doanh.`;
}

function rewriteParagraph(text = "") {
  return limitText(
    text
      .replace(/\s+/g, " ")
      .replace(/^>\s*>?\s*/g, "")
      .replace(/^\(?[^)]{0,40}\)\s*-\s*/i, "")
      .replace(/^theo\s+/i, "Theo thông tin nguồn, "),
    260
  );
}

function contentLead(content, description, title) {
  const firstUseful = content.paragraphs?.find((item) => item.length > 90) || description || title;
  return firstUseful;
}

function makeDraftContent(article, source) {
  const topic = article.title.replace(/[.!?]+$/g, "");
  const sourceName = source.name;
  const content = article.content || { paragraphs: [], headings: [], bullets: [] };
  const mainPoints = content.paragraphs
    .map(rewriteParagraph)
    .filter((item) => isBodySentence(item) && keywordScore({ title: item, description: "", url: "" }) > 0)
    .slice(0, 4);
  const detailPoints = [...content.bullets, ...content.paragraphs.slice(4, 12)]
    .map(rewriteParagraph)
    .filter((item) => isBodySentence(item) && keywordScore({ title: item, description: "", url: "" }) > 0)
    .slice(0, 6);
  const sourceHeadings = content.headings.filter((item) => isUsefulContentLine(item)).slice(0, 4);
  const hasRealContent = mainPoints.length >= 2;

  return [
    {
      heading: "Tóm tắt nhanh",
      body: hasRealContent
        ? [
            `Từ nội dung nguồn ${sourceName}, vấn đề chính của bài là "${topic}". Dưới đây là bản biên tập lại theo hướng dễ áp dụng cho hộ kinh doanh.`,
            ...mainPoints.slice(0, 2)
          ]
        : [
            `Bài viết này tổng hợp lại thông tin đáng chú ý từ ${sourceName} về "${topic}" theo góc nhìn dành cho hộ kinh doanh.`,
            "Nội dung được biên tập lại thành các ý dễ hành động: việc cần kiểm tra, hồ sơ nên chuẩn bị, thời điểm cần lưu ý và câu hỏi thường gặp."
          ]
    },
    {
      heading: "Hộ kinh doanh cần chú ý gì?",
      body: [
        ...(sourceHeadings.length ? [`Các ý chính trong nguồn gồm: ${sourceHeadings.join("; ")}.`] : []),
        ...(detailPoints.length ? detailPoints.slice(0, 3) : [
          "Kiểm tra quy định áp dụng cho ngành nghề, phương pháp kê khai và kỳ tính thuế hiện tại trước khi thực hiện thủ tục.",
          "Đối chiếu doanh thu, hóa đơn, chứng từ thanh toán và thông tin đăng ký thuế để tránh sai lệch khi kê khai.",
          "Nếu có hoạt động bán hàng online, kinh doanh qua sàn hoặc nền tảng số, nên rà soát thêm nghĩa vụ đăng ký, kê khai và nộp thuế điện tử."
        ])
      ]
    },
    {
      heading: "Checklist thực hiện",
      list: [
        "Lưu lại đường dẫn nguồn chính thức để đối chiếu khi cần.",
        ...detailPoints.slice(0, 4),
        "Xác định nhóm đối tượng áp dụng: hộ khoán, hộ kê khai, cá nhân kinh doanh hoặc kinh doanh nền tảng số.",
        "Chuẩn bị mã số thuế, doanh thu từng kỳ, hóa đơn và chứng từ liên quan.",
        "Trao đổi với chuyên viên thuế khi thông tin nguồn có nhiều trường hợp ngoại lệ."
      ].filter((item, index, list) => list.findIndex((next) => normalizeText(next) === normalizeText(item)) === index).slice(0, 7)
    },
    {
      heading: "FAQ SEO",
      faq: [
        {
          question: "Hộ kinh doanh có nên áp dụng ngay thông tin trong bài gốc không?",
          answer: "Nên kiểm tra phạm vi áp dụng, thời điểm hiệu lực và tình trạng thực tế của hộ kinh doanh trước khi áp dụng."
        },
        {
          question: "Khi nào cần tư vấn thêm?",
          answer: "Khi có doanh thu nhiều nguồn, bán hàng trên nền tảng số, thay đổi ngành nghề, thay đổi địa điểm hoặc có vướng mắc về hóa đơn."
        }
      ]
    }
  ];
}

function renderSections(sections) {
  return sections
    .map((section) => {
      const body = section.body?.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n") || "";
      const list = section.list?.map((item) => `<li>${escapeHtml(item)}</li>`).join("\n") || "";
      const faq = section.faq
        ?.map((item) => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`)
        .join("\n") || "";
      return `<section class="article-section"><h2>${escapeHtml(section.heading)}</h2>${body}${list ? `<ul>${list}</ul>` : ""}${faq}</section>`;
    })
    .join("\n");
}

function renderSourceContent(article) {
  const sourceContent = article.sourceContent || {};
  const paragraphs = [...(sourceContent.paragraphs || []), ...(sourceContent.bullets || [])]
    .map((item) => String(item || "").replace(/\s+/g, " ").trim())
    .filter((item) => isBodySentence(item))
    .filter((item, index, list) => {
      const key = normalizeText(item).slice(0, 160);
      return list.findIndex((next) => normalizeText(next).slice(0, 160) === key) === index;
    })
    .slice(0, 12);

  if (!paragraphs.length) {
    return `<section class="article-section">
            <h2>Nội dung bài viết</h2>
            <p>${escapeHtml(article.sections?.[0]?.body?.[1] || article.excerpt || "Nội dung đang được cập nhật từ nguồn tham khảo.")}</p>
            <div class="legal-note"><strong>Nguồn tham khảo:</strong> <a href="${article.sourceUrl}" rel="nofollow noopener" target="_blank">${escapeHtml(article.sourceName)}</a>.</div>
          </section>`;
  }

  const headings = (sourceContent.headings || [])
    .map((item) => String(item || "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 3);

  return `<section class="article-section article-source-content">
            <h2>Nội dung bài viết</h2>
            ${headings.length ? `<div class="source-headings">${headings.map((item) => `<h3>${escapeHtml(item)}</h3>`).join("")}</div>` : ""}
            ${paragraphs.map((item) => `<p>${escapeHtml(item)}</p>`).join("\n")}
            <div class="legal-note"><strong>Nguồn tham khảo:</strong> <a href="${article.sourceUrl}" rel="nofollow noopener" target="_blank">${escapeHtml(article.sourceName)}</a>.</div>
          </section>`;
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderArticlePage(article) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.seoTitle,
    description: article.metaDescription,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: "Thuế Hộ Kinh Doanh" },
    publisher: { "@type": "Organization", name: "Thuế Hộ Kinh Doanh" },
    mainEntityOfPage: `${config.siteUrl}/articles/${article.slug}.html`,
    isBasedOn: article.sourceUrl
  };
  const related = [
    ["Cách đăng ký hộ kinh doanh online mới nhất 2024", "assets/article-tax-new.png"],
    ["Hướng dẫn kê khai thuế hộ kinh doanh trên cổng Thuế điện tử", "assets/article-laptop.png"],
    ["10 câu hỏi thường gặp về thuế hộ kinh doanh", "assets/article-faq.png"],
    ["So sánh hộ kinh doanh và doanh nghiệp", "assets/article-tax-calc.png"]
  ];

  return `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(article.seoTitle)}</title>
    <meta name="description" content="${escapeHtml(article.metaDescription)}">
    <meta name="robots" content="${article.status === "published" ? "index, follow" : "noindex, follow"}">
    <link rel="canonical" href="${config.siteUrl}/articles/${article.slug}.html">
    <link rel="stylesheet" href="../styles.css">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>
  </head>
  <body>
    <header class="site-header article-header">
      <div class="topbar">
        <div class="container topbar__inner">
          <div class="topbar__left">
            <a href="tel:19001234"><span class="icon" aria-hidden="true">☎</span>1900 1234</a>
            <a href="mailto:support@thuehokinhdoanh.vn"><span class="icon" aria-hidden="true">✉</span>support@thuehokinhdoanh.vn</a>
          </div>
          <nav class="topbar__nav" aria-label="Liên kết phụ">
            <span><span class="icon" aria-hidden="true">◷</span>Thứ 2 - Thứ 7: 8:00 - 17:30</span>
            <a href="../index.html#why">Giới thiệu</a>
            <a href="../index.html#contact">Liên hệ</a>
          </nav>
        </div>
      </div>
      <div class="mainbar">
        <div class="container mainbar__inner">
          <a class="brand" href="../index.html" aria-label="Trang chủ Thuế Hộ Kinh Doanh">
            <img class="brand__image" src="../assets/brand-header.png" width="241" height="52" alt="Thuế Hộ Kinh Doanh">
          </a>
          <nav class="primary-nav article-nav" aria-label="Menu chính">
            <a href="../index.html">Trang chủ</a>
            <a href="../index.html#tax">Thuế hộ kinh doanh</a>
            <a href="../index.html#services">Hóa đơn điện tử</a>
            <a href="../index.html#services">Chữ ký số</a>
            <a href="../index.html#news">Kiến thức</a>
            <a class="search-button" href="../index.html#news" aria-label="Tìm kiếm">⌕</a>
          </nav>
        </div>
      </div>
    </header>

    <main class="article-page">
      <div class="container article-layout">
        <article class="article-detail">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Trang chủ</a>
            <span>›</span>
            <a href="../index.html#tax">Thuế hộ kinh doanh</a>
            <span>›</span>
            <span>${escapeHtml(limitText(article.seoTitle, 48))}</span>
          </nav>
          <span class="article-tag">Thuế hộ kinh doanh</span>
          <h1>${escapeHtml(article.seoTitle)}</h1>
          <div class="article-meta">
            <span class="author-avatar">A</span>
            <span>Bởi Admin</span>
            <span>${formatDate(article.updatedAt || article.publishedAt)}</span>
            <span>1.256 lượt xem</span>
            <span>8 phút đọc</span>
            <span class="share-inline">Chia sẻ: <b>f</b><b>Zalo</b><b>↗</b></span>
          </div>
          <div class="article-summary">
            <p>${escapeHtml(article.excerpt)}</p>
            <img src="../assets/service-invoice.png" width="120" height="140" alt="" loading="lazy" aria-hidden="true">
          </div>
          ${renderSourceContent(article)}
          <section class="article-cta">
            <div>
              <h2>Bạn cần tư vấn chi tiết về thuế hộ kinh doanh?</h2>
              <p>Đội ngũ chuyên viên của chúng tôi sẵn sàng hỗ trợ miễn phí.</p>
            </div>
            <a class="btn btn--primary" href="../index.html#contact">Tư vấn miễn phí ngay</a>
          </section>
          <section class="article-section faq-block">
            <h2>Câu hỏi thường gặp</h2>
            ${(article.sections?.[3]?.faq || []).map((item) => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("")}
            <details><summary>Không nộp thuế hộ kinh doanh có bị phạt không?</summary><p>Có thể bị xử phạt nếu thuộc diện phải kê khai, nộp thuế nhưng chậm hoặc không thực hiện đúng hạn.</p></details>
          </section>
          <section class="related-posts">
            <div class="section__head">
              <h2>Bài viết liên quan</h2>
              <a class="view-all" href="../index.html#news">Xem tất cả</a>
            </div>
            <div class="related-grid">
              ${related.map(([title, image]) => `<a class="related-card" href="../index.html#news"><img src="../${image}" width="180" height="105" alt="${escapeHtml(title)}" loading="lazy"><strong>${escapeHtml(title)}</strong><small>15/05/2024</small></a>`).join("")}
            </div>
          </section>
        </article>

        <aside class="article-sidebar" aria-label="Thông tin hỗ trợ">
          <section class="sidebar-card sidebar-services">
            <h2>Dịch vụ hỗ trợ hộ kinh doanh</h2>
            <p>Giải pháp trọn gói - Nhanh chóng - Tiết kiệm</p>
            <div class="sidebar-service"><img src="../assets/service-invoice.png" alt="" width="70" height="86"><div><strong>Hóa đơn điện tử</strong><small>Đăng ký nhanh, sử dụng dễ dàng, tiết kiệm chi phí</small><a href="../index.html#services">Tìm hiểu ngay</a></div></div>
            <div class="sidebar-service"><img src="../assets/service-token.png" alt="" width="72" height="62"><div><strong>Chữ ký số</strong><small>Ký số nhanh chóng, bảo mật cao, hợp pháp 100%</small><a href="../index.html#services">Tìm hiểu ngay</a></div></div>
            <div class="sidebar-service"><img src="../assets/service-advisor.png" alt="" width="70" height="74"><div><strong>Tư vấn thuế</strong><small>Tư vấn miễn phí, hỗ trợ 1-1 bởi chuyên gia</small><a href="../index.html#contact">Liên hệ ngay</a></div></div>
          </section>
          <section class="sidebar-card consult-card">
            <h2>Đăng ký tư vấn miễn phí</h2>
            <p>Để lại thông tin, chuyên viên sẽ gọi lại cho bạn trong <strong>5 phút</strong>.</p>
            <input type="text" placeholder="Họ và tên">
            <input type="tel" placeholder="Số điện thoại">
            <textarea placeholder="Nội dung bạn cần tư vấn"></textarea>
            <button type="button">Đăng ký ngay</button>
            <small>Cam kết bảo mật thông tin khách hàng</small>
          </section>
          <section class="sidebar-card">
            <h2>Bài viết nổi bật</h2>
            ${related.slice(0, 3).map(([title, image], index) => `<a class="featured-post" href="../index.html#news"><img src="../${image}" width="76" height="56" alt="${escapeHtml(title)}" loading="lazy"><span><strong>${escapeHtml(title)}</strong><small>${index === 0 ? "20/05/2024" : "15/05/2024"}</small></span></a>`).join("")}
          </section>
          <section class="sidebar-card support-card">
            <h2>Bạn cần hỗ trợ?</h2>
            <p>Đội ngũ chuyên viên của chúng tôi luôn sẵn sàng hỗ trợ bạn</p>
            <a href="tel:19001234">1900 1234 <small>Thứ 2 - Thứ 7: 8:00 - 17:30</small></a>
            <a href="mailto:support@thuehokinhdoanh.vn">support@thuehokinhdoanh.vn</a>
            <a href="../index.html#contact">Chat với chúng tôi <small>Hỗ trợ online 24/7</small></a>
          </section>
        </aside>
      </div>
    </main>
  </body>
</html>`;
}

function articleImage(article, index) {
  if (article.image) return article.image;
  return `assets/article-${["tax-new", "laptop", "tax-calc", "faq"][index % 4]}.png`;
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

function renderHomeArticleCard(article, index) {
  const badge = article.status === "draft" ? '<span class="badge">Nháp</span>' : index === 0 ? '<span class="badge">Mới</span>' : "";
  const image = articleImage(article, index);
  const title = escapeHtml(article.seoTitle);
  const href = `articles/${article.slug}.html`;

  return `            <article class="article-card">
              ${badge}
              <a href="${href}" aria-label="${title}">
                <img src="${escapeHtml(image)}" width="216" height="126" alt="${title}" loading="lazy">
              </a>
              <div class="article-card__body">
                <h3><a href="${href}">${title}</a></h3>
                <p>${escapeHtml(article.excerpt)}</p>
                <div class="meta"><span>${formatDate(article.updatedAt || article.publishedAt)}</span><span>${escapeHtml(article.sourceName)}</span></div>
              </div>
            </article>`;
}

async function updateHomePage(articles) {
  const indexPath = path.join(root, "index.html");
  let html;

  try {
    html = await fs.readFile(indexPath, "utf8");
  } catch {
    return;
  }

  const gridStart = html.indexOf('<div class="article-grid" id="latest-articles"');
  const nextSection = html.indexOf('<section class="section services"', gridStart);
  if (gridStart === -1 || nextSection === -1) return;

  const gridOpenEnd = html.indexOf(">", gridStart) + 1;
  const gridClose = html.lastIndexOf("</div>", nextSection);
  if (gridOpenEnd === 0 || gridClose === -1) return;

  const homeLimit = config.output.homeArticles || 4;
  const cards = articles.slice(0, homeLimit).map(renderHomeArticleCard).join("\n");
  const nextHtml = `${html.slice(0, gridOpenEnd)}\n${cards}\n          ${html.slice(gridClose)}`;
  await fs.writeFile(indexPath, nextHtml, "utf8");
}

async function fetchText(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), crawlerConfig.requestTimeoutMs || 9000);
  const response = await fetch(url, {
    signal: controller.signal,
    headers: {
      "user-agent": "ThueHoKinhDoanhContentBot/1.0 (+https://thuehokinhdoanh.vn)",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
    }
  });
  clearTimeout(timer);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.text();
}

async function loadExisting(dataFile) {
  try {
    return JSON.parse(await fs.readFile(path.join(root, dataFile), "utf8"));
  } catch {
    return [];
  }
}

async function collectCandidates() {
  const candidates = [];

  for (const source of config.sources) {
    const maxPages = source.maxPages || crawlerConfig.defaultMaxPages || 20;
    const maxDepth = source.maxDepth || crawlerConfig.defaultMaxDepth || 1;
    const maxCandidates = source.maxCandidates || crawlerConfig.defaultMaxCandidates || 50;
    const seeds = (source.seeds?.length ? source.seeds : [source.url]).map((url) => canonicalUrl(url)).filter(Boolean);
    const queue = seeds.map((url) => ({ url, depth: 0 }));
    const visited = new Set();
    const sourceCandidates = new Map();

    try {
      while (queue.length && visited.size < maxPages && sourceCandidates.size < maxCandidates) {
        const current = queue.shift();
        const currentUrl = canonicalUrl(current.url);
        if (!currentUrl || visited.has(currentUrl) || !sameHost(currentUrl, source.url)) continue;
        visited.add(currentUrl);

        let html;
        try {
          html = await fetchText(currentUrl);
        } catch {
          continue;
        }

        const pageLinks = extractLinks(html, currentUrl)
          .map((link) => ({ ...link, url: canonicalUrl(link.url), source, foundAt: currentUrl }))
          .filter((link) => link.url && sameHost(link.url, source.url));

        for (const link of pageLinks) {
          if (isLikelyArticleLink(link)) {
            const previous = sourceCandidates.get(link.url);
            const score = keywordScore(link) + Math.max(0, 4 - current.depth);
            if (!previous || score > previous.score) {
              sourceCandidates.set(link.url, { ...link, score });
            }
          }

          if (shouldCrawlLink(link, source, current.depth, maxDepth) && !visited.has(link.url)) {
            queue.push({ url: link.url, depth: current.depth + 1 });
          }
        }
      }

      const links = [...sourceCandidates.values()]
        .sort((a, b) => b.score - a.score || (a.source.priority || 99) - (b.source.priority || 99))
        .slice(0, maxCandidates);

      candidates.push(...links);
      console.log(`OK ${source.name}: crawl ${visited.size} trang, ${links.length} link phù hợp`);
    } catch (error) {
      console.warn(`SKIP ${source.name}: ${error.message}`);
    }
  }

  return candidates
    .sort((a, b) => b.score - a.score || (a.source.priority || 99) - (b.source.priority || 99))
    .filter((item, index, list) => list.findIndex((next) => next.url === item.url) === index);
}

async function enrichCandidate(candidate) {
  const html = await fetchText(candidate.url);
  const title = extractTitle(html) || candidate.title;
  const description = extractDescription(html);
  const content = extractArticleContent(html, title);
  const lead = contentLead(content, description, title);
  const published = extractPublishedDate(html);
  const image = getMeta(html, "og:image");

  return {
    originalTitle: title,
    seoTitle: makeSeoTitle(title),
    slug: slugify(title),
    excerpt: makeExcerpt(title, lead),
    metaDescription: limitText(makeExcerpt(title, lead), 158),
    keywords: selectKeywords(title, `${description} ${content.text}`),
    image,
    sourceName: candidate.source.name,
    sourceUrl: candidate.url,
    sourceContent: {
      wordCount: content.wordCount,
      headings: content.headings,
      paragraphs: content.paragraphs.slice(0, 14),
      bullets: content.bullets.slice(0, 12)
    },
    status: "draft",
    publishedAt: safeIsoDate(published),
    updatedAt: now.toISOString(),
    sections: makeDraftContent({ title, description, content }, candidate.source)
  };
}

const dataFile = config.output.dataFile;
const articleDir = path.join(root, config.output.articleDir);
await fs.mkdir(path.dirname(path.join(root, dataFile)), { recursive: true });
await fs.mkdir(articleDir, { recursive: true });

const existing = await loadExisting(dataFile);
if (renderOnly) {
  for (const article of existing) {
    await fs.writeFile(path.join(articleDir, `${article.slug}.html`), renderArticlePage(article), "utf8");
  }
  await updateHomePage(existing);
  console.log(`Rendered ${existing.length} bài hiện có`);
  process.exit(0);
}
const seen = refresh ? new Set() : new Set(existing.map((item) => item.sourceUrl));
const candidates = await collectCandidates();
const fresh = [];

for (const candidate of candidates) {
  if (seen.has(candidate.url)) continue;
  try {
    const article = await enrichCandidate(candidate);
    if (!article.slug || keywordScore({ ...article, title: article.originalTitle }) === 0) continue;
    fresh.push(article);
  } catch (error) {
    console.warn(`SKIP article ${candidate.url}: ${error.message}`);
  }
}

const merged = [...fresh, ...(refresh ? [] : existing)]
  .filter((item) => !isGenericPage(item))
  .filter((item, index, list) => list.findIndex((next) => next.sourceUrl === item.sourceUrl || next.slug === item.slug) === index)
  .slice(0, config.output.maxArticles);

if (merged.length === 0 && existing.length > 0) {
  await updateHomePage(existing);
  console.log(`Done: 0 bài mới, giữ ${existing.length} bài hiện có trong ${dataFile}`);
  process.exit(0);
}

for (const article of merged) {
  await fs.writeFile(path.join(articleDir, `${article.slug}.html`), renderArticlePage(article), "utf8");
}

await fs.writeFile(path.join(root, dataFile), `${JSON.stringify(merged, null, 2)}\n`, "utf8");
await updateHomePage(merged);
console.log(`Done: ${fresh.length} bài mới, tổng ${merged.length} bài trong ${dataFile}`);
