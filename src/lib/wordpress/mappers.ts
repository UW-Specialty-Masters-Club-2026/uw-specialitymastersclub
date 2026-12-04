import type { Article, GalleryItem, HomepageContent, Newsletter, Partner, TeamMember, WordPressPage, WordPressPost } from "./types";
import { parseDataMarker, parseWordPressHtmlContent } from "./contentBlocks";
import type { SMCEvent } from "./types";

const stripHtml = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.textContent?.trim() || "";
};

const decodeHtml = (value: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(value, "text/html");
  return doc.body.textContent || value;
};

const formatArticleDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};

const getCategoryName = (post: WordPressPost) => {
  const termGroups = post._embedded?.["wp:term"] || [];
  for (const group of termGroups) {
    const firstCategory = group.find((term) => term.taxonomy === "category" && term.name);
    if (firstCategory?.name) {
      return firstCategory.name;
    }
  }

  return "Uncategorized";
};

const getAuthorAvatar = (post: WordPressPost, fallbackAvatar?: string) => {
  const author = post._embedded?.author?.[0];
  if (!author?.avatar_urls) {
    return fallbackAvatar || "https://api.dicebear.com/7.x/initials/svg?seed=SMC";
  }

  return author.avatar_urls["96"] || author.avatar_urls["48"] || Object.values(author.avatar_urls)[0] || fallbackAvatar || "https://api.dicebear.com/7.x/initials/svg?seed=SMC";
};

export const mapWordPressPostToArticle = (post: WordPressPost): Article => {
  const parsed = parseWordPressHtmlContent(post.content.rendered || "");

  const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;

  return {
    id: post.slug,
    title: decodeHtml(post.title.rendered || post.slug),
    subtitle: stripHtml(post.excerpt.rendered || "") || "",
    author: post._embedded?.author?.[0]?.name || parsed.meta.author || "SMC Contributor",
    authorAvatar: getAuthorAvatar(post, parsed.meta.authorAvatar),
    date: formatArticleDate(post.date),
    category: getCategoryName(post),
    heroImage: featuredImage || "",
    content: parsed.contentBlocks,
    colabLink: parsed.meta.colabLink,
  };
};

const getFeaturedMedia = (record: WordPressPost | WordPressPage) =>
  record._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "";

const getPostCategoryNames = (post: WordPressPost) =>
  (post._embedded?.["wp:term"] || []).flat().filter((term) => term.taxonomy === "category").map((term) => term.name || "");

export const mapWordPressPageToHomepage = (page: WordPressPage): HomepageContent | null =>
  parseDataMarker<HomepageContent>(page.content.rendered || "", "homepage");

export const mapWordPressPostToTeamMember = (post: WordPressPost): TeamMember | null => {
  const marker = parseDataMarker<Omit<TeamMember, "name" | "image"> & { image?: string }>(post.content.rendered || "", "team");
  if (!marker) return null;
  const role = marker.role ? decodeHtml(marker.role) : stripHtml(post.excerpt.rendered || "");
  const departments = marker.departments || [];
  const hasMarketingRole = /\bmarketing\s*&\s*communications\b/i.test(role);
  return {
    name: decodeHtml(post.title.rendered || post.slug),
    role,
    departments: hasMarketingRole && !departments.includes("marketing")
      ? [...departments, "marketing"]
      : departments,
    major: marker.major || "",
    image: getFeaturedMedia(post) || marker.image || null,
    linkedin: marker.linkedin || null,
    website: marker.website || null,
    isPlaceholder: Boolean(marker.isPlaceholder),
    isHead: Boolean(marker.isHead),
    index: Number.isFinite(marker.index) ? marker.index : undefined,
  };
};

// sites.uw.edu serves uploads through a redirect to its CDN, and that redirect
// has no CORS headers, so browsers stop pdf.js from following it. The CDN copy
// allows any origin, so point straight at it.
const UPLOADS_URL = "https://sites.uw.edu/smcommittee/files/";
const UPLOADS_CDN_URL = "https://bpb-us-e1.wpmucdn.com/sites.uw.edu/dist/a/41759/files/";

export const toDirectUploadUrl = (url: string) =>
  url.startsWith(UPLOADS_URL) ? UPLOADS_CDN_URL + url.slice(UPLOADS_URL.length) : url;

export const mapWordPressPostToNewsletter = (post: WordPressPost): Newsletter | null => {
  const marker = parseDataMarker<Partial<Newsletter>>(post.content.rendered || "", "newsletter");
  if (!marker) return null;
  return {
    id: post.id,
    slug: post.slug,
    title: decodeHtml(post.title.rendered || post.slug),
    volume: marker.volume || "",
    date: formatArticleDate(post.date),
    description: stripHtml(post.excerpt.rendered || ""),
    // Our own copy when we have one; otherwise the CDN copy, which allows cross-origin loads.
    pdfUrl: toDirectUploadUrl(preferLocalPdf(marker.pdfUrl || "")),
    highlights: marker.highlights || [],
  };
};

export const mapWordPressPostToGalleryItem = (post: WordPressPost): GalleryItem | null => {
  const marker = parseDataMarker<{ alt?: string }>(post.content.rendered || "", "gallery");
  const url = getFeaturedMedia(post);
  if (!marker || !url) return null;
  return { id: post.slug, caption: decodeHtml(post.title.rendered || post.slug), url, alt: marker.alt || decodeHtml(post.title.rendered || post.slug) };
};

export const mapWordPressPageToPartners = (page: WordPressPage): Partner[] =>
  parseDataMarker<Partner[]>(page.content.rendered || "", "partners") || [];

export const filterWordPressPostsByCategory = (posts: WordPressPost[], category: string) =>
  posts.filter((post) => getPostCategoryNames(post).includes(category));

const NON_ARTICLE_CATEGORIES = new Set(["smc-team", "smc-newsletter", "smc-gallery", "smc-events"]);

export const isWordPressEventPost = (post: WordPressPost) =>
  post.id === 219 || getPostCategoryNames(post).includes("smc-events");

const safeWebUrl = (value: unknown): string => {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
};

const eventDate = (value: unknown): string | undefined => {
  // Explicit offsets keep event times consistent for visitors in other timezones.
  if (typeof value !== "string" || !/T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return undefined;
  return Number.isNaN(Date.parse(value)) ? undefined : value;
};

export const mapWordPressPostToEvent = (post: WordPressPost): SMCEvent => {
  const html = post.content.rendered || "";
  const metadata = parseDataMarker<Partial<SMCEvent>>(html, "event");
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("[data-smc-marker], script, style").forEach((node) => node.remove());
  const startAt = eventDate(metadata?.startAt);
  const endAt = eventDate(metadata?.endAt);
  return {
    id: post.id,
    title: decodeHtml(post.title.rendered || post.slug),
    image: safeWebUrl(getFeaturedMedia(post)) || safeWebUrl(doc.querySelector("img")?.getAttribute("src")),
    summary: stripHtml(post.excerpt.rendered || "") || (doc.body.textContent?.trim() || "").slice(0, 280),
    startAt,
    endAt: startAt && endAt && Date.parse(endAt) >= Date.parse(startAt) ? endAt : undefined,
    location: typeof metadata?.location === "string" ? metadata.location : "",
    rsvpUrl: safeWebUrl(metadata?.rsvpUrl),
    postUrl: safeWebUrl(post.link) || (post.id === 219 ? "https://sites.uw.edu/smcommittee/2026/10/24/219/" : ""),
  };
};

export const filterWordPressArticlePosts = (posts: WordPressPost[]) =>
  posts.filter((post) => !isWordPressEventPost(post) && !getPostCategoryNames(post).some((category) => NON_ARTICLE_CATEGORIES.has(category)));

// PDFs on the UW WordPress host won't display inside our viewer, so use the copies served by this site.
const LOCAL_PDFS = new Set([
  "Specialty_Masters_Club_Newsletter_VOL_1.pdf",
  "Specialty_Masters_Club_Newsletter_VOL_2.pdf",
  "Specialty_Masters_Club_Newsletter_VOL_3.pdf",
  "Specialty_Masters_Club_Newsletter_VOL_4.pdf",
]);
function preferLocalPdf(url: string): string {
  const name = url.split("/").pop()?.split("?")[0] || "";
  return LOCAL_PDFS.has(name) ? `/newsletters/${name}` : url;
}
