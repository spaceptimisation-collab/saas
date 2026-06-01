import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "@/lib/site";

export async function GET(context) {
  const posts = (await getCollection("blog", (p) => !p.data.draft && p.data.lang === "fr")).sort(
    (a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf()
  );

  return rss({
    title: `${SITE.name} — Blog`,
    description: SITE.description.fr,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishDate,
      link: `/blog/${post.id}/`,
    })),
    customData: `<language>fr-FR</language>`,
  });
}
