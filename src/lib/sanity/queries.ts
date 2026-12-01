import { sanityClient } from "./client";
import type { SanityAbout, SanityHome, SanityLabItem, SanityProject } from "./types";

const PROJECT_FIELDS = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  description,
  descriptionEs,
  category,
  tags,
  tagsEs,
  cover,
  "coverVideoUrl": coverVideo.asset->url,
  coverOverlay,
  hero,
  heroBleed,
  "heroVideoUrl": heroVideo.asset->url,
  liveUrl,
  openLive,
  timeline,
  timelineEs,
  role,
  roleEs,
  team,
  teamEs,
  sections[]{
    label,
    labelEs,
    headline,
    headlineEs,
    body,
    bodyEs,
    stats,
    imagesLayout,
    mediaOrder,
    "images": images[]{..., alt},
    "videoUrl": video.asset->url,
    "videoCaption": video.caption,
    "video2Url": video2.asset->url
  }
`;

export const fetchProjects = () =>
  sanityClient.fetch<SanityProject[]>(
    `*[_type == "project" && hidden != true] | order(order asc) { ${PROJECT_FIELDS} }`,
  );

/** These projects in this order, hidden ones included (alternative layouts like /perfil) */
export const fetchProjectsBySlugs = (slugs: string[]) =>
  sanityClient
    .fetch<SanityProject[]>(`*[_type == "project" && slug.current in $slugs] { ${PROJECT_FIELDS} }`, { slugs })
    .then((list) => slugs.map((s) => list.find((p) => p.slug === s)).filter((p): p is SanityProject => !!p));

export const fetchProjectBySlug = (slug: string) =>
  sanityClient.fetch<SanityProject | null>(
    `*[_type == "project" && slug.current == $slug][0] { ${PROJECT_FIELDS} }`,
    { slug },
  );

export const fetchHome = () =>
  sanityClient.fetch<SanityHome | null>(`*[_type == "home" && _id == "home"][0] { heroTitle }`);

export const fetchAbout = () =>
  sanityClient.fetch<SanityAbout | null>(
    `*[_type == "about"][0] { photo, bio, services, location }`,
  );

export const fetchLabItems = () =>
  sanityClient.fetch<SanityLabItem[]>(
    `*[_type == "labItem"] | order(order asc) { _id, image, "aspect": image.asset->metadata.dimensions.aspectRatio, "videoUrl": video.asset->url, alt, caption }`,
  );
