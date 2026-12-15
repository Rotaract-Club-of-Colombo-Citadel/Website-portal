/**
 * HOME PAGE — BOARD MEMBER OF THE QUARTER
 * -------------------------------------------------------------------------
 * 1. Drop future quarter 4:5 Instagram artwork into:
 *      `public/images/homepage/member-of-the-quarter/`
 *    using filenames `2nd-quarter.png`, `3rd-quarter.png`, `4th-quarter.png`.
 * 2. Update the corresponding quarter entry below with the member's name,
 *    board role, exact image path, and set `isPlaceholder: false`.
 */

// TEMPLATE FOR UPDATING A QUARTER (replace the matching quarter object below):
// {
//   id: "q2",
//   quarter: "2ND QUARTER",
//   name: "RTR. FULL NAME",
//   role: "BOARD ROLE",
//   image: "/images/homepage/member-of-the-quarter/2nd-quarter.png",
//   isPlaceholder: false,
// },

export interface QuarterHonoree {
  id: string;
  quarter: string;
  name: string;
  role: string;
  image: string;
  isPlaceholder: boolean;
}

export const BOARD_MEMBERS_OF_THE_QUARTER: QuarterHonoree[] = [
  {
    id: "q1",
    quarter: "1ST QUARTER",
    name: "RTR. HESARA THEBUWANAARACHCHI",
    role: "EDITOR",
    image: "/images/homepage/member-of-the-quarter/1st-quarter.png",
    isPlaceholder: false,
  },
  {
    id: "q2",
    quarter: "2ND QUARTER",
    name: "TO BE ANNOUNCED",
    role: "COMING SOON",
    image: "/images/homepage/member-of-the-quarter/2nd-quarter.png",
    isPlaceholder: true,
  },
  {
    id: "q3",
    quarter: "3RD QUARTER",
    name: "TO BE ANNOUNCED",
    role: "COMING SOON",
    image: "/images/homepage/member-of-the-quarter/3rd-quarter.png",
    isPlaceholder: true,
  },
  {
    id: "q4",
    quarter: "4TH QUARTER",
    name: "TO BE ANNOUNCED",
    role: "COMING SOON",
    image: "/images/homepage/member-of-the-quarter/4th-quarter.png",
    isPlaceholder: true,
  },
];
