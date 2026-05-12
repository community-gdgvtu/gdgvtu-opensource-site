import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, projectsTable, organizationsTable, usersTable } from "@workspace/db";
import { requireAuth, requireRole, optionalAuth } from "../middlewares/auth";
import {
  ListProjectsQueryParams,
  ListProjectsResponse,
  CreateProjectBody,
  GetProjectResponse,
  UpdateProjectBody,
  UpdateProjectResponse,
  DeleteProjectParams,
  ToggleProjectFeaturedResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router = Router();

async function enrichProject(project: typeof projectsTable.$inferSelect) {
  const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, project.orgId));
  const [mentor] = await db.select().from(usersTable).where(eq(usersTable.id, project.mentorId));
  return {
    ...project,
    orgName: org?.name ?? null,
    orgLogoUrl: org?.logoUrl ?? null,
    mentorName: mentor?.name ?? null,
    createdAt: project.createdAt.toISOString(),
  };
}

// GET /projects
router.get("/projects", optionalAuth, async (req, res): Promise<void> => {
  const query = ListProjectsQueryParams.safeParse(req.query);
  let projects = await db.select().from(projectsTable);

  if (query.success) {
    const { orgId, status, difficulty, search, tag } = query.data;
    if (orgId) projects = projects.filter((p) => p.orgId === orgId);
    if (status) projects = projects.filter((p) => p.status === status);
    if (difficulty) projects = projects.filter((p) => p.difficulty === difficulty);
    if (tag) projects = projects.filter((p) => p.tags.includes(tag));
    if (search) {
      const s = search.toLowerCase();
      projects = projects.filter(
        (p) => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s)
      );
    }
  }

  const enriched = await Promise.all(projects.map(enrichProject));
  res.json(ListProjectsResponse.parse(enriched));
});

// POST /projects
router.post("/projects", requireAuth, requireRole("mentor", "admin"), async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [project] = await db
    .insert(projectsTable)
    .values({
      id: randomUUID(),
      ...parsed.data,
      mentorId: req.authUser!.uid,
      techStack: parsed.data.techStack ?? [],
      tags: parsed.data.tags ?? [],
    })
    .returning();

  const enriched = await enrichProject(project);
  res.status(201).json(GetProjectResponse.parse(enriched));
});

// GET /projects/:id
router.get("/projects/:id", optionalAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  const enriched = await enrichProject(project);
  res.json(GetProjectResponse.parse(enriched));
});

// PATCH /projects/:id
router.patch("/projects/:id", requireAuth, requireRole("mentor", "admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(projectsTable)
    .set({ ...parsed.data })
    .where(eq(projectsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const enriched = await enrichProject(updated);
  res.json(UpdateProjectResponse.parse(enriched));
});

// DELETE /projects/:id
router.delete("/projects/:id", requireAuth, requireRole("mentor", "admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  res.sendStatus(204);
});

// POST /projects/:id/featured — admin only
router.post("/projects/:id/featured", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const [updated] = await db
    .update(projectsTable)
    .set({ isFeatured: !project.isFeatured })
    .where(eq(projectsTable.id, id))
    .returning();

  const enriched = await enrichProject(updated!);
  res.json(ToggleProjectFeaturedResponse.parse(enriched));
});

export default router;
