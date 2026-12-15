import { sidebarConfig as technicalGroups } from "./technical/sidebar";

export const sidebarConfig = [
    { title: "Introducción", slug: "servers/madmail/overview" },
    { title: "Primeros pasos", slug: "servers/madmail/getting-started" },
    { title: "Detalles técnicos", items: technicalGroups },
    { title: "Preguntas frecuentes", slug: "servers/madmail/faq" },
];
