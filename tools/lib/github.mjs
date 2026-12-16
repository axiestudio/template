/**
 * Minimal GitHub REST client (Node stdlib fetch only).
 * Optional auth: GITHUB_TOKEN or GH_TOKEN in the environment — never commit it.
 * Optional disk cache under tools/.cache/github so repeat runs save quota.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";

export class GitHubError extends Error {
  constructor(message, { status = 0, resetAt = null } = {}) {
    super(message);
    this.name = "GitHubError";
    this.status = status;
    this.resetAt = resetAt;
  }
}

function tokenOf(opts = {}) {
  return opts.token || process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slugKey = (s) => String(s).replace(/[^a-zA-Z0-9_.-]+/g, "_").slice(0, 160);

async function readCache(cacheDir, key) {
  if (!cacheDir) return null;
  try {
    return await readFile(path.join(cacheDir, key), "utf8");
  } catch {
    return null;
  }
}

async function writeCache(cacheDir, key, text) {
  if (!cacheDir) return;
  try {
    await mkdir(cacheDir, { recursive: true });
    await writeFile(path.join(cacheDir, key), text, "utf8");
  } catch {
    /* cache is best-effort */
  }
}

function headers(opts, extra = {}) {
  const h = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "corbi-dashboard-pipeline",
    ...extra,
  };
  const token = tokenOf(opts);
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function fetchWithRetry(url, opts, accept) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: headers(opts, accept ? { Accept: accept } : {}) });
    if (res.ok) return res;
    const retryAfter = Number(res.headers.get("retry-after") || 0);
    const remaining = res.headers.get("x-ratelimit-remaining");
    const reset = res.headers.get("x-ratelimit-reset");
    const rateLimited = res.status === 429 || (res.status === 403 && remaining === "0");
    if (rateLimited && attempt < 2) {
      await sleep(Math.min(Math.max(retryAfter * 1000, 1000 * (attempt + 1)), 10000));
      continue;
    }
    const body = await res.text().catch(() => "");
    const resetAt = reset ? new Date(Number(reset) * 1000).toISOString() : null;
    throw new GitHubError(
      `GitHub ${res.status} for ${url}${rateLimited ? ` (rate limited; resets ${resetAt ?? "unknown"})` : ""}: ${body.slice(0, 300)}`,
      { status: res.status, resetAt },
    );
  }
  throw lastError ?? new GitHubError(`GitHub request failed: ${url}`);
}

export async function githubJson(apiPath, opts = {}) {
  const cacheKey = opts.cacheKey ? `${slugKey(opts.cacheKey)}.json` : null;
  if (cacheKey && !opts.noCache) {
    const hit = await readCache(opts.cacheDir, cacheKey);
    if (hit) return JSON.parse(hit);
  }
  const res = await fetchWithRetry(`${API}${apiPath}`, opts);
  const data = await res.json();
  if (cacheKey) await writeCache(opts.cacheDir, cacheKey, JSON.stringify(data));
  return data;
}

export async function searchRepos(query, opts = {}) {
  const perPage = opts.perPage ?? 25;
  const cacheKey = `search_${slugKey(query)}_${perPage}`;
  const data = await githubJson(
    `/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`,
    { ...opts, cacheKey },
  );
  return (data.items ?? []).map(normalizeRepo);
}

export function normalizeRepo(r) {
  return {
    slug: r.full_name,
    name: r.name,
    description: r.description ?? "",
    stars: r.stargazers_count ?? 0,
    forks: r.forks_count ?? 0,
    openIssues: r.open_issues_count ?? 0,
    license: r.license?.spdx_id ?? null,
    language: r.language ?? null,
    homepage: r.homepage || null,
    topics: r.topics ?? [],
    defaultBranch: r.default_branch ?? "main",
    pushedAt: r.pushed_at ?? null,
    updatedAt: r.updated_at ?? null,
    archived: Boolean(r.archived),
    fork: Boolean(r.fork),
    htmlUrl: r.html_url ?? null,
    why: null,
  };
}

export async function getRepo(slug, opts = {}) {
  const data = await githubJson(`/repos/${slug}`, { ...opts, cacheKey: `repo_${slugKey(slug)}` });
  return normalizeRepo(data);
}

export async function getTree(slug, branch, opts = {}) {
  const data = await githubJson(`/repos/${slug}/git/trees/${encodeURIComponent(branch)}?recursive=1`, {
    ...opts,
    cacheKey: `tree_${slugKey(slug)}_${slugKey(branch)}`,
  });
  const paths = (data.tree ?? []).filter((n) => n.type === "blob").map((n) => n.path);
  return { paths, truncated: Boolean(data.truncated) };
}

/** Fetch a raw text file; returns null on 404. */
export async function getRawText(slug, branch, filePath, opts = {}) {
  const cacheKey = `raw_${slugKey(`${slug}_${branch}_${filePath}`)}.txt`;
  if (!opts.noCache) {
    const hit = await readCache(opts.cacheDir, cacheKey);
    if (hit !== null) return hit;
  }
  const encoded = filePath.split("/").map(encodeURIComponent).join("/");
  let res;
  try {
    res = await fetchWithRetry(`${RAW}/${slug}/${branch}/${encoded}`, opts);
  } catch (err) {
    if (err instanceof GitHubError && err.status === 404) return null;
    throw err;
  }
  const text = await res.text();
  if (text.length > 512 * 1024) return text.slice(0, 512 * 1024);
  await writeCache(opts.cacheDir, cacheKey, text);
  return text;
}
