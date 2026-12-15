import snapshot from './clientStars.json';
import type { Client } from './clients';

const activity: Record<string, { pushed: string; committed?: string; released?: string; stars?: number }> = snapshot.activity;
const maxStars = Math.max(1, ...Object.values(activity).map(item => item.stars ?? 0));

const inactivityCutoff = new Date(snapshot.date);
inactivityCutoff.setUTCFullYear(inactivityCutoff.getUTCFullYear() - 2);

export function lastClientUpdate(client: Client) {
	const project = activity[client.slug];
	return project?.committed ?? client.lastCommit ?? project?.pushed;
}

export function isInactiveClient(client: Client) {
	const lastCommit = lastClientUpdate(client);
	return lastCommit !== undefined && Date.parse(lastCommit) < inactivityCutoff.getTime();
}

// Use the snapshot date so offline and server-rendered lists agree.
function freshness(date: string | undefined, halfLifeDays: number) {
	if (!date) return 0;
	const days = Math.max(0, Date.parse(snapshot.date) - Date.parse(date)) / 86_400_000;
	return 2 ** (-days / halfLifeDays);
}

function score(client: Client) {
	const project = activity[client.slug];
	if (!project) return 0;
	const points = 50 * freshness(project.pushed, 90)
		+ 35 * Math.log1p(project.stars ?? 0) / Math.log1p(maxStars)
		+ 15 * freshness(project.released, 180);
	return client.status === 'archived' || client.status === 'historical' ? points - 101 : points;
}

export function rankClients(clients: Client[]) {
	return clients.map(client => ({ client, points: score(client) }))
		.sort((a, b) => b.points - a.points)
		.map(({ client }) => client);
}
