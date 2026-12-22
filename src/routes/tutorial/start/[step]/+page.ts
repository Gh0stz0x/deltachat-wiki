export const prerender = true;

export function entries() {
	return ["step1", "step2", "step3", "step4"].map((step) => ({ step }));
}
