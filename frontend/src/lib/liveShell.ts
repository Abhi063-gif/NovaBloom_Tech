/**
 * One prebuilt page per section that the worker fills in for a case study or article published after the last build.
 * The __nb_…__ marks are replaced in backend/src/livePages.ts; SHELL_SLUG must match the one there.
 */
export const SHELL_SLUG = "live-shell";
export const shellSeo = { title: "__nb_title__", description: "__nb_description__", image: "/__nb_image__", slug: "__nb_slug__" };
