import type { MenuItem } from "@/layouts/default-layout/config/types";

const MainMenuConfig: Array<MenuItem> = [
  {
    heading: "dashboard",
    route: "/dashboard",
    keenthemesIcon: "abstract-31",
    bootstrapIcon: "abstract-31",
  },
  // {
  //   heading: "reels",
  //   route: "/reels/reels",
  //   keenthemesIcon: "abstract-29",
  //   bootstrapIcon: "abstract-29",
  // },

  {
    sectionTitle: "categories",
    route: "/categories",
    keenthemesIcon: "abstract-19",
    bootstrapIcon: "abstract-19",
    pages: [
      {
        heading: "categories",
        route: "/apps/categories/all",
      },
      {
        heading: "add",
        route: "/apps/categories/add",
      },
    ],
  },
  {
    sectionTitle: "products",
    route: "/products",
    keenthemesIcon: "abstract-23",
    bootstrapIcon: "abstract-23",
    pages: [
      {
        heading: "products",
        route: "/apps/products/all",
      },
      {
        heading: "add",
        route: "/apps/products/add",
      },
    ],
  },
  {
    sectionTitle: "offers",
    route: "/offers",
    keenthemesIcon: "abstract-24",
    bootstrapIcon: "abstract-24",
    pages: [
      {
        heading: "offers",
        route: "/apps/offers/all",
      },
      {
        heading: "add",
        route: "/apps/offers/add",
      },
    ],
  },
  {
    sectionTitle: "Home",
    route: "/Home",
    keenthemesIcon: "abstract-20",
    bootstrapIcon: "abstract-20",
    pages: [
      {
        heading: "productsHome",
        route: "/apps/productsHome/all",
      },
      {
        heading: "add",
        route: "/apps/productsHome/add",
      },
      {
        heading: "categoriesHome",
        route: "/apps/categoriesHome/all",
      },
      {
        heading: "add",
        route: "/apps/categoriesHome/add",
      },
    ],
  },
  // {
  //   sectionTitle: "sports",
  //   route: "/sports",
  //   keenthemesIcon: "abstract-23",
  //   bootstrapIcon: "abstract-23",
  //   pages: [
  //     {
  //       heading: "sports",
  //       route: "/apps/sports/all",
  //     },
  //     {
  //       heading: "addSports",
  //       route: "/apps/sports/addSports",
  //     },
  //   ],
  // },
  // {
  //   sectionTitle: "positions",
  //   route: "/positions",
  //   keenthemesIcon: "abstract-22",
  //   bootstrapIcon: "abstract-22",
  //   pages: [
  //     {
  //       heading: "positions",
  //       route: "/apps/positions/all",
  //     },
  //     {
  //       heading: "add",
  //       route: "/apps/positions/add",
  //     },
  //   ],
  // },

  // {
  //   sectionTitle: "reports",
  //   route: "/reports",
  //   keenthemesIcon: "abstract-24",
  //   bootstrapIcon: "abstract-24",
  //   pages: [
  //     {
  //       heading: "reports",
  //       route: "/apps/reports/all",
  //     },
  //     {
  //       heading: "messages",
  //       route: "/apps/messages/all",
  //     },
  //   ],
  // },
  // {
  //   heading: "users",
  //   route: "/users/users",
  //   keenthemesIcon: "abstract-28",
  //   bootstrapIcon: "abstract-27",
  //   sub: [
  //     {
  //       heading: "Users",
  //       route: "/users/users",
  //     },
  //   ],
  // },
  // {
  //   sectionTitle: "admins",
  //   route: "/admins",
  //   keenthemesIcon: "abstract-17",
  //   bootstrapIcon: "abstract-17",
  //   pages: [
  //     {
  //       sectionTitle: "admins",
  //       route: "/admins",
  //       keenthemesIcon: "abstract-16",
  //       sub: [
  //         {
  //           heading: "Admins",
  //           route: "/apps/admins/all",
  //         },
  //         {
  //           heading: "Roles",
  //           route: "/apps/roles/all",
  //         },
  //         {
  //           heading: "addAdmins",
  //           route: "/apps/admins/addAdmins",
  //         },
  //         {
  //           heading: "addRole",
  //           route: "/apps/admins/addRole",
  //         },
  //       ],
  //     },
  //   ],
  // },
  {
    heading: "contacts",
    route: "/apps/contacts/all",
    keenthemesIcon: "abstract-18",
    bootstrapIcon: "abstract-18",
  },
  {
    heading: "settings",
    route: "/apps/settings/all",
    keenthemesIcon: "abstract-29",
    bootstrapIcon: "abstract-29",
  },
];

export default MainMenuConfig;
