import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, usersTable, pointTransactionsTable, applicationsTable, contributionsTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import {
  GetMeResponse,
  UpdateMeBody,
  UpdateMeResponse,
  CreateUserBody,
  GetUserByIdResponse,
  GetUserStatsResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";
import { sendWelcomeEmail } from "../lib/email";

const router = Router();

// POST /users — register/upsert user after Firebase auth
router.post("/users", async (req, res): Promise<void> => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { firebaseUid, email, name, avatar, role } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.id, firebaseUid));
  if (existing.length > 0) {
    res.status(201).json(existing[0]);
    return;
  }

  const [user] = await db
    .insert(usersTable)
    .values({
      id: firebaseUid,
      email,
      name,
      avatar: avatar ?? null,
      role: role ?? "student",
      skills: [],
    })
    .returning();

  // Fire-and-forget welcome email for new users
  if (user.email) {
    sendWelcomeEmail(user.email, user.name ?? "there").catch(() => {});
  }

  res.status(201).json(user);
});

// GET /users/me
router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.authUser!.uid));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(GetMeResponse.parse({ ...user, createdAt: user.createdAt.toISOString() }));
});

// PATCH /users/me
router.patch("/users/me", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateMeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ ...parsed.data })
    .where(eq(usersTable.id, req.authUser!.uid))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json(UpdateMeResponse.parse({ ...updated, createdAt: updated.createdAt.toISOString() }));
});

// GET /users/:id
router.get("/users/:id", optionalAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(GetUserByIdResponse.parse({ ...user, createdAt: user.createdAt.toISOString() }));
});

// GET /users/:id/stats
router.get("/users/:id/stats", optionalAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const contributions = await db.select().from(contributionsTable).where(eq(contributionsTable.studentId, id));
  const applications = await db.select().from(applicationsTable).where(eq(applicationsTable.studentId, id));

  // Rank: count students with more points
  const allStudents = await db
    .select({ points: usersTable.points })
    .from(usersTable);
  const rank = allStudents.filter((u) => u.points > user.points).length + 1;

  const recentTxns = await db
    .select()
    .from(pointTransactionsTable)
    .where(eq(pointTransactionsTable.userId, id))
    .orderBy(desc(pointTransactionsTable.createdAt))
    .limit(10);

  const recentActivity = recentTxns.map((t) => ({
    type: "points",
    description: t.reason,
    points: t.amount,
    createdAt: t.createdAt.toISOString(),
  }));

  res.json(
    GetUserStatsResponse.parse({
      userId: id,
      totalPoints: user.points,
      rank,
      contributionsCount: contributions.length,
      approvedContributions: contributions.filter((c) => c.status === "approved").length,
      applicationsCount: applications.length,
      acceptedApplications: applications.filter((a) => a.status === "accepted").length,
      recentActivity,
    })
  );
});

export default router;
