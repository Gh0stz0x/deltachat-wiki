// Run with bun scripts/update-client-stars.ts using an authenticated GitHub CLI.
import type { Client } from '../src/lib/clients';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const directory = new URL('../src/lib/clients/', import.meta.url);
const clients: Client[] = readdirSync(directory)
	.filter(file => file.endsWith('.json'))
	.map(file => JSON.parse(readFileSync(new URL(file, directory), 'utf8')));

const repos = [...new Set(clients.flatMap(({ source }) => {
	const url = new URL(source);
	return url.hostname === 'github.com' ? [url.pathname.split('/').slice(1, 3).join('/')] : [];
}))];

const fields = repos.map((repo, index) => {
	const [owner, name] = repo.split('/');
	return `repo${index}: repository(owner: "${owner}", name: "${name}") { stargazerCount pushedAt defaultBranchRef { target { ... on Commit { committedDate } } } latestRelease { publishedAt } }`;
});
const { data } = JSON.parse(execFileSync('gh', [
	'api', 'graphql', '-f', `query=query { ${fields.join('\n')} }`
], { encoding: 'utf8' }));

const stars = Object.fromEntries(repos.map((repo, index) => [repo, data[`repo${index}`].stargazerCount]));
const activity: Record<string, { pushed: string; committed?: string; released?: string; stars?: number }> = {};
for (const client of clients) {
	const url = new URL(client.source);
	const [, owner, repo, type, branch] = url.pathname.split('/');
	if (url.hostname === 'github.com') {
		const project = data[`repo${repos.indexOf(owner + '/' + repo)}`];
		// Lite shares ArcaneChat's repository, but only its own branch reflects its activity.
		if (type === 'tree') {
			const pushed = execFileSync('gh', ['api', `repos/${owner}/${repo}/commits/${branch}`,
				'--jq', '.commit.committer.date'], { encoding: 'utf8' }).trim();
			activity[client.slug] = { pushed, committed: pushed };
		} else {
			activity[client.slug] = {
				pushed: project.pushedAt,
				committed: project.defaultBranchRef?.target.committedDate,
				released: project.latestRelease?.publishedAt,
				stars: project.stargazerCount
			};
		}
	} else if (url.hostname === 'codeberg.org') {
		const get = (path: string) => JSON.parse(execFileSync('curl', ['-fsSL',
			`https://codeberg.org/api/v1/repos/${owner}/${repo}${path}`], { encoding: 'utf8' }));
		const committed = get('/commits?limit=1')[0].commit.committer.date;
		activity[client.slug] = {
			pushed: committed, committed,
			released: get('/releases/latest').published_at,
			stars: get('').stars_count
		};
	} else if (client.lastCommit) {
		activity[client.slug] = { pushed: client.lastCommit, committed: client.lastCommit };
	}
}
const snapshot = { date: new Date().toISOString().slice(0, 10), stars, activity };
writeFileSync(new URL('../src/lib/clientStars.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n');
