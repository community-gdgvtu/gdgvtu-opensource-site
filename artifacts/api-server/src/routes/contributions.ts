import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, contributionsTable, usersTable, projectsTable, pointTransactionsTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/auth";
import {
  ListContributionsQueryParams,
  ListContributionsResponse,
  CreateContributionBody,
  GetContributionResponse,
  ReviewContributionBody,
  ReviewContributionResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";
import { sendContributionReviewEmail } from "../lib/email";

const router = Router();

async function enrichContribution(c: typeof contributionsTable.$inferSelect) {
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, c.studentId));
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, c.projectId));
  return {
    ...c,
    studentName: student?.name ?? null,
    studentAvatar: student?.avatar ?? null,
    projectTitle: project?.title ?? null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

// GET /contributions
router.get("/contributions", requireAuth, async (req, res): Promise<void> => {
  const query = ListContributionsQueryParams.safeParse(req.query);
  let contribs = await db.select().from(contributionsTable);

  if (query.success) {
    const { studentId, projectId, status } = query.data;
    if (studentId) contribs = contribs.filter((c) => c.studentId === studentId);
    if (projectId) contribs = contribs.filter((c) => c.projectId === projectId);
    if (status) contribs = contribs.filter((c) => c.status === status);
  }

  if (req.authUser!.role === "student") {
    contribs = contribs.filter((c) => c.studentId === req.authUser!.uid);
  }

  const enriched = await Promise.all(contribs.map(enrichContribution));
  res.json(ListContributionsResponse.parse(enriched));
});

// POST /contributions
router.post("/contributions", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const parsed = CreateContributionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [contrib] = await db
    .insert(contributionsTable)
    .values({
      id: randomUUID(),
      studentId: req.authUser!.uid,
      ...parsed.data,
    })
    .returning();

  const enriched = await enrichContribution(contrib);
  res.status(201).json(GetContributionResponse.parse(enriched));
});

// GET /contributions/:id
router.get("/contributions/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [contrib] = await db.select().from(contributionsTable).where(eq(contributionsTable.id, id));
  if (!contrib) {
    res.status(404).json({ error: "Contribution not found" });
    return;
  }
  const enriched = await enrichContribution(contrib);
  res.json(GetContributionResponse.parse(enriched));
});

// POST /contributions/:id/review — mentor approves/rejects and awards points
router.post("/contributions/:id/review", requireAuth, requireRole("mentor", "admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = ReviewContributionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(contributionsTable).where(eq(contributionsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Contribution not found" });
    return;
  }

  const [updated] = await db
    .update(contributionsTable)
    .set({
      status: parsed.data.status,
      pointsAwarded: parsed.data.pointsAwarded ?? null,
      reviewNote: parsed.data.reviewNote ?? null,
    })
    .where(eq(contributionsTable.id, id))
    .returning();

  // Award points if approved
  if (parsed.data.status === "approved" && parsed.data.pointsAwarded && parsed.data.pointsAwarded > 0) {
    const points = parsed.data.pointsAwarded;
    // Record transaction
    await db.insert(pointTransactionsTable).values({
      id: randomUUID(),
      userId: existing.studentId,
      amount: points,
      reason: `Contribution approved: ${existing.title}`,
      contributionId: id,
      awardedBy: req.authUser!.uid,
    });

    // Update user points
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, existing.studentId));
    if (user) {
      await db
        .update(usersTable)
        .set({ points: user.points + points })
        .where(eq(usersTable.id, existing.studentId));
    }
  }

  const enriched = await enrichContribution(updated!);

  // Fire-and-forget email notification to student
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, existing.studentId));
  if (student?.email) {
    sendContributionReviewEmail(
      student.email,
      student.name ?? "Student",
      existing.title,
      enriched.projectTitle ?? "the project",
      parsed.data.status,
      parsed.data.pointsAwarded ?? null,
      parsed.data.reviewNote ?? null,
    ).catch(() => {});
  }

  res.json(ReviewContributionResponse.parse(enriched));
});

export default router;
