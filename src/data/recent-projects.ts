/**
 * HOME PAGE — RECENT PROJECTS
 * -------------------------------------------------------------------------
 * 1. Order: Items appear on the Home page in the exact order listed below.
 *    Put the newest project at the TOP of `RECENT_PROJECTS` so it shows first.
 * 2. Images: Save your 4:5 Instagram poster inside:
 *      `public/images/homepage/recent-projects/`
 *    and reference it as:
 *      `/images/homepage/recent-projects/<filename>` (exact case-sensitive match).
 */

// TEMPLATE FOR A NEW PROJECT (copy, uncomment, and paste at the top of RECENT_PROJECTS):
// {
//   id: "new-project-slug",
//   avenue: "Club Service", // e.g., "Club Service", "Sports & Recreation", "Professional Development", "Community Service", "International Service"
//   date: "DD.MM.YYYY",
//   title: "Project Title",
//   description: "Short summary of the initiative.",
//   image: "/images/homepage/recent-projects/your-file.png",
// },

export interface RecentProjectItem {
  id: string;
  title: string;
  avenue: string;
  date: string;
  image: string;
  description: string;
}

export const RECENT_PROJECTS: RecentProjectItem[] = [
  {
    id: "ground-rules",
    title: "Ground Rules",
    avenue: "Sports & Recreation",
    date: "23.11.2026",
    image: "/images/homepage/recent-projects/ground-rules.png",
    description:
      "The Rotaract Clubs of Colombo Citadel and IIT came together for an indoor futsal match that brought plenty of energy, teamwork, and fellowship to the court.",
  },
  {
    id: "citadel-sajje",
    title: "Citadel Sajje",
    avenue: "Club Service",
    date: "23.11.2026",
    image: "/images/homepage/recent-projects/citadel-sajje.png",
    description:
      "A cultural fellowship initiative by the Rotaract Club of Colombo Citadel celebrating Sri Lankan traditions through live music, camaraderie, and shared experiences among club members.",
  },
  {
    id: "shuttleverse",
    title: "Shuttleverse",
    avenue: "Sports & Recreation",
    date: "14.11.2026",
    image: "/images/homepage/recent-projects/shuttleverse.png",
    description:
      "A team-building and recreational sports initiative held to foster camaraderie and spark friendly competition, serving as an early kickoff for upcoming RCL preparations.",
  },
  {
    id: "dcm-november",
    title: "DCM November",
    avenue: "Club Service",
    date: "14.11.2026",
    image: "/images/homepage/recent-projects/dcm-nov.png",
    description:
      "Hosted the November District Council Meeting on the 14th of November at Universal College Lanka(UCL), Rajagiriya, alongside the Rotaract Clubs of Colombo, Colombo Infinity and Edith Cowan University.",
  },
];
