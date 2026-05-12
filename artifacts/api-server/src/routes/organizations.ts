import { Router } from "express";
import { eq, ilike, or } from "drizzle-orm";
import { db, organizationsTable, projectsTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/auth";
import {
  ListOrganizationsQueryParams,
  ListOrganizationsResponse,
  CreateOrganizationBody,
  GetOrganizationResponse,
  UpdateOrganizationBody,
  UpdateOrganizationResponse,
  ApproveOrganizationBody,
  ApproveOrganizationResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";
import { sql } from "drizzle-orm";

const router = Router();

// GET /organizations
router.get("/organizations", async (req, res): Promise<void> => {
  const query = ListOrganizationsQueryParams.safeParse(req.query);
  const status = query.success ? query.data.status : undefined;
  const search = query.success ? query.data.search : undefined;

  let orgs = await db.select().from(organizationsTable);

  if (status) orgs = orgs.filter((o) => o.status === status);
  if (search) {
    const s = search.toLowerCase();
    orgs = orgs.filter(
      (o) => o.name.toLowerCase().includes(s) || o.description.toLowerCase().includes(s)
    );
  }

  // Attach project count
  const withCounts = await Promise.all(
    orgs.map(async (org) => {
      const projects = await db.select().from(projectsTable).where(eq(projectsTable.orgId, org.id));
      return { ...org, projectCount: projects.length, createdAt: org.createdAt.toISOString() };
    })
  );

  res.json(ListOrganizationsResponse.parse(withCounts));
});

// POST /organizations
router.post("/organizations", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateOrganizationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [org] = await db
    .insert(organizationsTable)
    .values({
      id: randomUUID(),
      ...parsed.data,
      mentorIds: [req.authUser!.uid],
      tags: parsed.data.tags ?? [],
    })
    .returning();

  res.status(201).json({ ...org, projectCount: 0, createdAt: org.createdAt.toISOString() });
});

// GET /organizations/:id
router.get("/organizations/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, id));
  if (!org) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }
  const projects = await db.select().from(projectsTable).where(eq(projectsTable.orgId, id));
  res.json(GetOrganizationResponse.parse({ ...org, projectCount: projects.length, createdAt: org.createdAt.toISOString() }));
});

// PATCH /organizations/:id
router.patch("/organizations/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateOrganizationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(organizationsTable)
    .set({ ...parsed.data })
    .where(eq(organizationsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  const projects = await db.select().from(projectsTable).where(eq(projectsTable.orgId, id));
  res.json(UpdateOrganizationResponse.parse({ ...updated, projectCount: projects.length, createdAt: updated.createdAt.toISOString() }));
});

// POST /organizations/:id/approve — admin only
router.post("/organizations/:id/approve", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = ApproveOrganizationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(organizationsTable)
    .set({ status: parsed.data.action, rejectionReason: parsed.data.reason ?? null })
    .where(eq(organizationsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  const projects = await db.select().from(projectsTable).where(eq(projectsTable.orgId, id));
  res.json(ApproveOrganizationResponse.parse({ ...updated, projectCount: projects.length, createdAt: updated.createdAt.toISOString() }));
});

export default router;
