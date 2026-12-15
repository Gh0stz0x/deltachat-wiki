import { sidebarConfig as technicalGroups } from "./technical/sidebar";

export const sidebarConfig = [
    { title: "Введение", slug: "servers/madmail/overview" },
    { title: "Начало работы", slug: "servers/madmail/getting-started" },
    { title: "Техническая информация", items: technicalGroups },
    { title: "FAQ", slug: "servers/madmail/faq" },
];
