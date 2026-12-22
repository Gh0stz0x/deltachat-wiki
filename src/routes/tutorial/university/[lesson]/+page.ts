import { lessonIds } from "$lib/tutorial/university-lessons.js";
import type { PageLoad } from "./$types";

export const prerender = true;

export function entries() {
	return [...lessonIds].map((lesson) => ({ lesson }));
}

export const load: PageLoad = ({ params }) => {
	return { lesson: params.lesson };
};
