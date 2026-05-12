import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, usersTable, pointTransactionsTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/auth";
import {
  GetLeaderboardQueryParams,
  GetLeaderboardResponse,
  ListPointTransactionsResponse,
  AwardPointsBody,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router = Router();

// GET /points/leaderboard
router.get("/points/leaderboard", async (req, res): Promise<void> => {
  const query = GetLeaderboardQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 20) : 20;

  const students = await db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.points))
    .limit(limit);

  const leaderboard = students
    .filter((u) => u.role === "student")
    .map((u, i) => ({
      rank: i + 1,
      userId: u.id,
      name: u.name,
      avatar: u.avatar ?? null,
      points: u.points,
      contributionsCount: 0,
      githubUsername: u.githubUsername ?? null,
      university: u.university ?? null,
    }));

  res.json(GetLeaderboardResponse.parse(leaderboard));
});

// GET /points/transactions
router.get("/points/transactions", requireAuth, async (req, res): Promise<void> => {
  const txns = await db
    .select()
    .from(pointTransactionsTable)
    .where(eq(pointTransactionsTable.userId, req.authUser!.uid))
    .orderBy(desc(pointTransactionsTable.createdAt));

  res.json(
    ListPointTransactionsResponse.parse(
      txns.map((t) => ({ ...t, createdAt: t.createdAt.toISOString() }))
    )
  );
});

// POST /points/award — admin only
router.post("/points/award", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const parsed = AwardPointsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, parsed.data.userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [txn] = await db
    .insert(pointTransactionsTable)
    .values({
      id: randomUUID(),
      userId: parsed.data.userId,
      amount: parsed.data.amount,
      reason: parsed.data.reason,
      awardedBy: req.authUser!.uid,
    })
    .returning();

  await db
    .update(usersTable)
    .set({ points: user.points + parsed.data.amount })
    .where(eq(usersTable.id, parsed.data.userId));

  res.status(201).json({ ...txn, createdAt: txn.createdAt.toISOString() });
});

export default router;
