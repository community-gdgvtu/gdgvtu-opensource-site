import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import {
  GetGithubActivityParams,
  GetGithubActivityResponse,
  VerifyGithubPrBody,
  VerifyGithubPrResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

async function githubFetch(url: string) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "CampusSummerOfCode/1.0",
  };
  if (GITHUB_TOKEN) headers["Authorization"] = `token ${GITHUB_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  return res.json();
}

// GET /github/activity/:username
router.get("/github/activity/:username", requireAuth, async (req, res): Promise<void> => {
  const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;

  try {
    const [userData, events] = await Promise.all([
      githubFetch(`https://api.github.com/users/${username}`),
      githubFetch(`https://api.github.com/users/${username}/events/public?per_page=30`),
    ]) as [any, any[]];

    const commitCount = events.filter((e: any) => e.type === "PushEvent").reduce((acc: number, e: any) => acc + (e.payload?.commits?.length ?? 0), 0);
    const prCount = events.filter((e: any) => e.type === "PullRequestEvent").length;

    const recentEvents = events.slice(0, 15).map((e: any) => ({
      type: e.type,
      repo: e.repo?.name ?? "unknown",
      description: e.payload?.commits?.[0]?.message ?? e.payload?.pull_request?.title ?? null,
      createdAt: e.created_at ?? new Date().toISOString(),
    }));

    res.json(
      GetGithubActivityResponse.parse({
        username,
        totalCommits: commitCount,
        totalPRs: prCount,
        totalRepos: userData.public_repos ?? 0,
        followers: userData.followers ?? 0,
        recentEvents,
      })
    );
  } catch (err) {
    req.log.warn({ err, username }, "Failed to fetch GitHub activity");
    res.status(400).json({ error: "Failed to fetch GitHub activity. Check the username." });
  }
});

// POST /github/verify-pr
router.post("/github/verify-pr", requireAuth, async (req, res): Promise<void> => {
  const parsed = VerifyGithubPrBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prUrl } = parsed.data;
  // Parse GitHub PR URL: https://github.com/owner/repo/pull/123
  const match = prUrl.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
  if (!match) {
    res.status(400).json({ error: "Invalid GitHub PR URL format" });
    return;
  }

  const [, owner, repo, prNumber] = match;

  try {
    const pr = await githubFetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`) as any;
    res.json(
      VerifyGithubPrResponse.parse({
        title: pr.title,
        state: pr.state,
        merged: pr.merged ?? false,
        url: pr.html_url,
        author: pr.user?.login ?? null,
        additions: pr.additions ?? 0,
        deletions: pr.deletions ?? 0,
      })
    );
  } catch (err) {
    req.log.warn({ err, prUrl }, "Failed to verify PR");
    res.status(400).json({ error: "Failed to verify PR. Make sure it exists and is public." });
  }
});

export default router;
