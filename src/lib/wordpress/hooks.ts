import { useQuery } from "@tanstack/react-query";
import { fetchAllWordPressPosts, fetchWordPressPageBySlug, fetchWordPressPostBySlug } from "./client";
import { getWordPressReadConfig } from "./config";
import { applyTeamPositions, compareTeamMemberIndex } from "./teamOrder";
import type { TeamMember } from "./types";
import { isWordPressEventPost, mapWordPressPostToEvent } from "./mappers";
import { localNewsletters } from "@/data/newsletters";
import { filterWordPressArticlePosts, filterWordPressPostsByCategory, mapWordPressPageToHomepage, mapWordPressPageToPartners, mapWordPressPostToArticle, mapWordPressPostToGalleryItem, mapWordPressPostToNewsletter, mapWordPressPostToTeamMember } from "./mappers";

const missingConfigError =
  "WordPress API is not configured. Set VITE_WP_API_BASE_URL (and optional VITE_WP_POSTS_ENDPOINT).";

export const useWordPressArticlesQuery = () =>
  useQuery({
    queryKey: ["wordpress", "articles"],
    queryFn: async () => {
      const config = getWordPressReadConfig();
      if (!config) {
        throw new Error(missingConfigError);
      }

      const posts = await fetchAllWordPressPosts(config);
      return filterWordPressArticlePosts(posts).map(mapWordPressPostToArticle);
    },
  });

export const useWordPressArticleBySlugQuery = (slug?: string) =>
  useQuery({
    queryKey: ["wordpress", "article", slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const config = getWordPressReadConfig();
      if (!config) {
        throw new Error(missingConfigError);
      }

      const post = await fetchWordPressPostBySlug(config, slug || "");
      return post ? mapWordPressPostToArticle(post) : null;
    },
  });

const useWordPressCategoryQuery = <T>(category: string, mapper: (post: import("./types").WordPressPost) => T | null) =>
  useQuery({
    queryKey: ["wordpress", "category", category],
    queryFn: async () => {
      const config = getWordPressReadConfig();
      if (!config) throw new Error(missingConfigError);
      const posts = filterWordPressPostsByCategory(await fetchAllWordPressPosts(config), category);
      return posts.map(mapper).filter((value): value is T => value !== null);
    },
  });

export const useWordPressHomepageQuery = () => useQuery({
  queryKey: ["wordpress", "page", "smc-homepage"],
  queryFn: async () => {
    const config = getWordPressReadConfig();
    if (!config) throw new Error(missingConfigError);
    const page = await fetchWordPressPageBySlug(config, "smc-homepage");
    return page ? mapWordPressPageToHomepage(page) : null;
  },
});

export const useWordPressTeamQuery = () => useQuery({
  queryKey: ["wordpress", "category", "smc-team"],
  queryFn: async () => {
    const config = getWordPressReadConfig();
    if (!config) throw new Error(missingConfigError);
    const members = filterWordPressPostsByCategory(await fetchAllWordPressPosts(config), "smc-team")
      .map((post) => ({ id: post.id, member: mapWordPressPostToTeamMember(post) }))
      .filter((entry): entry is { id: number; member: TeamMember } => entry.member !== null);
    return applyTeamPositions(members, (entry) => entry.id)
      .map((entry) => entry.member)
      .sort(compareTeamMemberIndex);
  },
});
export const useWordPressEventsQuery = () => useQuery({
  queryKey: ["wordpress", "events"],
  queryFn: async () => {
    const config = getWordPressReadConfig();
    if (!config) throw new Error(missingConfigError);
    return (await fetchAllWordPressPosts(config)).filter(isWordPressEventPost).map(mapWordPressPostToEvent);
  },
});
export const useWordPressNewslettersQuery = () =>
  useQuery({
    queryKey: ["wordpress", "category", "smc-newsletter"],
    queryFn: async () => {
      const config = getWordPressReadConfig();
      if (!config) throw new Error(missingConfigError);
      const posts = filterWordPressPostsByCategory(await fetchAllWordPressPosts(config), "smc-newsletter");
      const wpNewsletters = posts
        .map(mapWordPressPostToNewsletter)
        .filter((value): value is NonNullable<typeof value> => value !== null);
      const wpSlugs = new Set(wpNewsletters.map((n) => n.slug));
      return [...localNewsletters.filter((n) => !wpSlugs.has(n.slug)), ...wpNewsletters];
    },
  });
export const useWordPressGalleryQuery = () => useWordPressCategoryQuery("smc-gallery", mapWordPressPostToGalleryItem);

export const useWordPressNewsletterBySlugQuery = (slug?: string) => useQuery({
  queryKey: ["wordpress", "newsletter", slug],
  enabled: Boolean(slug),
  queryFn: async () => {
    const config = getWordPressReadConfig();
    if (!config) throw new Error(missingConfigError);
    const post = await fetchWordPressPostBySlug(config, slug || "");
    if (post) return mapWordPressPostToNewsletter(post);
    return localNewsletters.find((n) => n.slug === slug) || null;
  },
});

export const useWordPressPartnersQuery = () => useQuery({
  queryKey: ["wordpress", "page", "smc-partners"],
  queryFn: async () => {
    const config = getWordPressReadConfig();
    if (!config) throw new Error(missingConfigError);
    const page = await fetchWordPressPageBySlug(config, "smc-partners");
    return page ? mapWordPressPageToPartners(page) : [];
  },
});
