// Run with Bun and an authenticated GitHub CLI. No package install required.
import type { Client } from '../src/lib/clients';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = promisify(execFile);
const directory = new URL('../src/lib/clients/', import.meta.url);
const clients: Client[] = readdirSync(directory).sort()
	.filter(file => file.endsWith('.json'))
	.map(file => JSON.parse(readFileSync(new URL(file, directory), 'utf8')));
const wiki = 'themadorg/deltachat-wiki';
const projects = clients.map(({ slug, source }) => {
	const url = new URL(source);
	const [, owner, name, type, ...rest] = url.pathname.split('/');
	return { slug, host: url.hostname, repo: owner + '/' + name, branch: type === 'tree' ? rest.join('/') : '' };
});

async function github() {
	const repos = [...new Set([wiki, ...projects.filter(p => p.host === 'github.com').map(p => p.repo)])];
	const fields = repos.map((repo, i) => {
		const [owner, name] = repo.split('/');
		const refs = projects.filter(p => p.repo === repo && p.branch).map(p =>
			`branch: ref(qualifiedName: ${JSON.stringify('refs/heads/' + p.branch)}) { target { ... on Commit { oid committedDate } } }`);
		return `repo${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
			stargazerCount pushedAt latestRelease { publishedAt }
			defaultBranchRef { target { ... on Commit { oid committedDate messageHeadline } } }
			${refs.join('\n')}
		}`;
	});
	const { stdout } = await run('gh', ['api', 'graphql', '-f', `query=query { ${fields.join('\n')} }`]);
	const { data } = JSON.parse(stdout);
	return Object.fromEntries(repos.map((repo, i) => [repo, data['repo' + i]]));
}

async function codeberg(repo: string) {
	async function get(path: string) {
		const response = await fetch('https://codeberg.org/api/v1/repos/' + repo + path, {
			signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'deltachat.wiki daily stats' }
		});
		if (response.status === 404 && path === '/releases/latest') return null;
		if (!response.ok) throw Error(`Codeberg ${repo}${path}: ${response.status}`);
		return response.json();
	}
	const [info, [head], release] = await Promise.all([get(''), get('/commits?limit=1'), get('/releases/latest')]);
	const committed = head.commit.committer.date;
	return { pushed: committed, committed, sha: head.sha, released: release?.published_at, stars: info.stars_count };
}

async function sourcehut(repo: string) {
	const dir = mkdtempSync(join(tmpdir(), 'wiki-stats-'));
	try {
		await run('git', ['clone', '--quiet', '--depth=1', '--no-checkout', 'https://git.sr.ht/' + repo, dir]);
		const { stdout } = await run('git', ['-C', dir, 'log', '-1', '--format=%H %cI']);
		const [sha, committed] = stdout.trim().split(' ');
		return { pushed: committed, committed, sha };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const output = new URL('../src/lib/clientStars.json', import.meta.url);
const githubData = github();
const entries = await Promise.all(projects.map(async ({ slug, host, repo, branch }) => {
	if (host === 'codeberg.org') return [slug, await codeberg(repo)];
	if (host === 'git.sr.ht') return [slug, await sourcehut(repo)];
	if (host !== 'github.com') throw Error('Unsupported host: ' + host);
	const project = (await githubData)[repo];
	const head = (branch ? project.branch : project.defaultBranchRef).target;
	return [slug, {
		pushed: branch ? head.committedDate : project.pushedAt,
		committed: head.committedDate, sha: head.oid,
		released: branch ? undefined : project.latestRelease?.publishedAt,
		stars: branch ? undefined : project.stargazerCount
	}];
}));
const data = await githubData;
const stars = Object.fromEntries(Object.keys(data).map(repo => [repo, data[repo].stargazerCount]));
const head = data[wiki].defaultBranchRef.target;
// A stats-only push must not trigger another change on the next run.
const previous = JSON.parse(readFileSync(output, 'utf8'));
const revision = head.messageHeadline === 'chore(stats): refresh project activity' && previous.wiki
	? previous.wiki : { sha: head.oid, committed: head.committedDate };
const snapshot = {
	date: new Date().toISOString().slice(0, 10),
	wiki: { sha: revision.sha, committed: revision.committed, stars: stars[wiki] },
	stars, activity: Object.fromEntries(entries)
};
writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Updated ${entries.length} clients and ${wiki} in ${Math.round(performance.now())} ms`);
