import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, applicationsTable, projectsTable, usersTable, organizationsTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/auth";
import {
  ListApplicationsQueryParams,
  ListApplicationsResponse,
  CreateApplicationBody,
  GetApplicationResponse,
  UpdateApplicationBody,
  UpdateApplicationResponse,
  WithdrawApplicationResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";
import { sendApplicationStatusEmail } from "../lib/email";

const router = Router();

async function enrichApplication(app: typeof applicationsTable.$inferSelect) {
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, app.studentId));
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, app.projectId));
  const orgName = project
    ? (await db.select().from(organizationsTable).where(eq(organizationsTable.id, project.orgId)))[0]?.name
    : null;

  return {
    ...app,
    studentName: student?.name ?? null,
    studentAvatar: student?.avatar ?? null,
    projectTitle: project?.title ?? null,
    orgName: orgName ?? null,
    createdAt: app.createdAt.toISOString(),
    updatedAt: app.updatedAt.toISOString(),
  };
}

// GET /applications
router.get("/applications", requireAuth, async (req, res): Promise<void> => {
  const query = ListApplicationsQueryParams.safeParse(req.query);
  let apps = await db.select().from(applicationsTable);

  if (query.success) {
    const { projectId, studentId, status } = query.data;
    if (projectId) apps = apps.filter((a) => a.projectId === projectId);
    if (studentId) apps = apps.filter((a) => a.studentId === studentId);
    if (status) apps = apps.filter((a) => a.status === status);
  }

  // Non-admins can only see their own applications or applications for their projects
  if (req.authUser!.role === "student") {
    apps = apps.filter((a) => a.studentId === req.authUser!.uid);
  }

  const enriched = await Promise.all(apps.map(enrichApplication));
  res.json(ListApplicationsResponse.parse(enriched));
});

// POST /applications
router.post("/applications", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Check for duplicate application
  const existing = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.studentId, req.authUser!.uid));
  const duplicate = existing.find((a) => a.projectId === parsed.data.projectId && a.status !== "withdrawn");
  if (duplicate) {
    res.status(400).json({ error: "You have already applied to this project" });
    return;
  }

  const [app] = await db
    .insert(applicationsTable)
    .values({
      id: randomUUID(),
      studentId: req.authUser!.uid,
      ...parsed.data,
    })
    .returning();

  const enriched = await enrichApplication(app);
  res.status(201).json(GetApplicationResponse.parse(enriched));
});

// GET /applications/:id
router.get("/applications/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, id));
  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const enriched = await enrichApplication(app);
  res.json(GetApplicationResponse.parse(enriched));
});

// PATCH /applications/:id — mentor/admin updates status
router.patch("/applications/:id", requireAuth, requireRole("mentor", "admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(applicationsTable)
    .set({ ...parsed.data })
    .where(eq(applicationsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  // Update project accepted count if accepted
  if (parsed.data.status === "accepted") {
    await db
      .update(projectsTable)
      .set({ acceptedCount: (await db.select().from(projectsTable).where(eq(projectsTable.id, updated.projectId)))[0]!.acceptedCount + 1 })
      .where(eq(projectsTable.id, updated.projectId));
  }

  const enriched = await enrichApplication(updated);

  // Fire-and-forget email notification to student
  if (parsed.data.status) {
    const [student] = await db.select().from(usersTable).where(eq(usersTable.id, updated.studentId));
    if (student?.email) {
      sendApplicationStatusEmail(
        student.email,
        student.name ?? "Student",
        enriched.projectTitle ?? "the project",
        parsed.data.status,
        parsed.data.reviewNote ?? null,
      ).catch(() => {});
    }
  }

  res.json(UpdateApplicationResponse.parse(enriched));
});

// POST /applications/:id/withdraw — student withdraws
router.post("/applications/:id/withdraw", requireAuth, requireRole("student"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, id));
  if (!app || app.studentId !== req.authUser!.uid) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const [updated] = await db
    .update(applicationsTable)
    .set({ status: "withdrawn" })
    .where(eq(applicationsTable.id, id))
    .returning();

  const enriched = await enrichApplication(updated!);
  res.json(WithdrawApplicationResponse.parse(enriched));
});

export default router;
