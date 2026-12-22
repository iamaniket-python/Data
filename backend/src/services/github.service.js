import { ApiError } from '../utils/http.js';

const HOUR = 3_600_000;
let cache = null;

async function call(url, options = {}) {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(url, {
    ...options,
    headers: { 'User-Agent': 'portfolio-api', ...(token && { Authorization: `Bearer ${token}` }) },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response.json();
}

async function load(username) {
  const base = `https://api.github.com/users/${encodeURIComponent(username)}`;
  const [user, repos] = await Promise.all([call(base), call(`${base}/repos?per_page=100&sort=updated`)]);

  // The contribution calendar needs a token.
  let contributions = null;
  if (process.env.GITHUB_TOKEN) {
    const result = await call('https://api.github.com/graphql', {
      method: 'POST',
      body: JSON.stringify({
        query: `query($login: String!) { user(login: $login) { contributionsCollection {
          contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`,
        variables: { login: username },
      }),
    });
    contributions = result.data?.user?.contributionsCollection.contributionCalendar ?? null;
  }

  return {
    profileUrl: user.html_url,
    publicRepos: user.public_repos,
    followers: user.followers,
    stars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    repositories: repos.filter((r) => !r.fork).slice(0, 6).map((r) => ({
      name: r.name, description: r.description, url: r.html_url,
      language: r.language, stars: r.stargazers_count,
    })),
    contributions,
  };
}

// Cached for an hour. If GitHub fails or rate limits us, old data is served.
export async function getGithubStats(username) {
  if (cache?.username === username && Date.now() - cache.at < HOUR) return cache.data;
  try {
    cache = { username, at: Date.now(), data: await load(username) };
  } catch (error) {
    console.error(error.message);
    if (cache?.username !== username) throw new ApiError(503, 'GitHub data is unavailable');
    cache.at = Date.now() - HOUR + 300_000; // retry in 5 minutes
  }
  return cache.data;
}
