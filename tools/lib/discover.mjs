/**
 * Discovery: merge GitHub search results (top stars) with the curated seed
 * list. Discovery is sorted by live stars; curated extras are appended.
 */
import { readFile } from "node:fs/promises";
import { searchRepos } from "./github.mjs";

export async function loadJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

export async function discoverCandidates({ queries, curated, limit = 10, source = "both", ...opts }) {
  const bySlug = new Map();
  const errors = [];
  const add = (repo, why) => {
    const key = repo.slug.toLowerCase();
    const existing = bySlug.get(key);
    if (existing) {
      if (why && !existing.why.includes(why)) existing.why.push(why);
      return existing;
    }
    const entry = { slug: repo.slug, why: why ? [why] : [], hintStars: repo.stars ?? 0, hint: repo };
    bySlug.set(key, entry);
    return entry;
  };

  if (source !== "curated") {
    for (const { name, q } of queries.queries ?? []) {
      try {
        const results = await searchRepos(q, { perPage: queries.perQuery ?? 25, ...opts });
        for (const repo of results) {
          if (repo.archived || repo.fork) continue;
          add(repo, name);
        }
      } catch (err) {
        errors.push({ phase: `search:${name}`, message: err.message });
      }
    }
  }

  const discovered = [...bySlug.values()].sort((a, b) => b.hintStars - a.hintStars);

  if (source !== "discover") {
    for (const entry of curated.repos ?? []) add({ slug: entry.slug, stars: 0 }, `curated:${entry.why}`);
  }

  let candidates;
  if (source === "curated") {
    candidates = [...bySlug.values()];
  } else if (source === "discover") {
    candidates = discovered;
  } else {
    candidates = [...discovered];
    for (const entry of bySlug.values()) {
      if (!candidates.includes(entry)) candidates.push(entry);
    }
  }

  if (candidates.length === 0 && errors.length > 0) {
    throw new Error(`Discovery found nothing. Errors: ${errors.map((e) => e.message).join(" | ")}`);
  }
  return { candidates: candidates.slice(0, limit), errors };
}
