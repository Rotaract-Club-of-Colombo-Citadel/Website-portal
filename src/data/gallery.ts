/**
 * HOME PAGE — GALLERY (#CitadelSpirit)
 * -------------------------------------------------------------------------
 * 1. Save your project photos inside:
 *      `public/images/homepage/gallery/<project-folder>/`
 * 2. Reference every image with its exact case-sensitive path:
 *      `/images/homepage/gallery/<project-folder>/<filename>`
 * 3. Cards with more than 1 image in `images` automatically run a smooth
 *    crossfade slideshow; single-image cards stay static.
 */

// TEMPLATE FOR A NEW GALLERY CARD (copy, uncomment, and paste into GALLERY_ITEMS):
// {
//   id: "project-slug",
//   title: "Project Name",
//   category: "Community Service", // e.g., "Club Service", "Community Service", "Sports & Recreation", "International Service", "Professional Development"
//   caption: "Short one-line highlight of the moment.",
//   span: "square", // "large" (tall left), "wide" (wide top-right), or "square"
//   images: [
//     "/images/homepage/gallery/project-slug/photo-1.jpg",
//     "/images/homepage/gallery/project-slug/photo-2.jpg",
//   ],
// },

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  span: "large" | "wide" | "square";
  images: string[];
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "3rd-installation-ceremony",
    title: "3RD INSTALLATION CEREMONY",
    category: "Club Service",
    caption:
      "Celebrating leadership, legacy, and the dawn of a new Rotaract year.",
    span: "large",
    images: [
      "/images/homepage/gallery/3rd-installation-ceremony/Background.jpg",
      "/images/homepage/gallery/3rd-installation-ceremony/Background-2.jpg",
      "/images/homepage/gallery/3rd-installation-ceremony/Background-3.jpg",
      "/images/homepage/gallery/3rd-installation-ceremony/Background-4.jpg",
      "/images/homepage/gallery/3rd-installation-ceremony/Background-5.jpg",
    ],
  },
  {
    id: "citadel-sajje",
    title: "CITADEL SAJJE",
    category: "Club Service",
    caption:
      "Sri Lankan traditions, live music, and fellowship among members.",
    span: "wide",
    images: ["/images/homepage/gallery/citadel-sajje/Background.jpg"],
  },
  {
    id: "akurata-yamu",
    title: "AKURATA YAMU",
    category: "Community Service",
    caption:
      "Empowering students and supporting local education through hands-on outreach.",
    span: "square",
    images: [
      "/images/homepage/gallery/akurata-yamu/Main.jpg",
      "/images/homepage/gallery/akurata-yamu/Main-2.jpg",
      "/images/homepage/gallery/akurata-yamu/Main-3.jpg",
    ],
  },
  {
    id: "dcm-nov",
    title: "NOVEMBER DCM",
    category: "Club Service",
    caption: "Joint District Council Meeting fellowship at UCL, Rajagiriya.",
    span: "square",
    images: [
      "/images/homepage/gallery/dcm-nov/Main.jpg",
      "/images/homepage/gallery/dcm-nov/Main-2.jpg",
    ],
  },
  {
    id: "ground-rules",
    title: "GROUND RULES",
    category: "Sports and Recreation",
    caption:
      "Friendly indoor futsal match along with the Rotaract Club of IIT.",
    span: "wide",
    images: ["/images/homepage/gallery/ground-rules/Background.jpg"],
  },
  {
    id: "navigate",
    title: "NAVIGATE",
    category: "Professional Develeopment and PR",
    caption:
      "Creating an opportunity for young individuals to learn more about their future careers",
    span: "square",
    images: [
      "/images/homepage/gallery/navigate/Background.jpg",
      "/images/homepage/gallery/navigate/Main-2.jpg",
      "/images/homepage/gallery/navigate/Main.jpg",
    ],
  },
];
