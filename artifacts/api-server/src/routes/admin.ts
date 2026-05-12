import { Router } from "express";
import { eq, sql, desc } from "drizzle-orm";
import {
  db,
  usersTable,
  organizationsTable,
  projectsTable,
  applicationsTable,
  contributionsTable,
  pointTransactionsTable,
  programConfigTable,
} from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/auth";
import {
  GetAdminStatsResponse,
  ListAdminUsersQueryParams,
  ListAdminUsersResponse,
  UpdateUserRoleBody,
  UpdateUserRoleResponse,
  ToggleUserBanResponse,
  GetProgramConfigResponse,
  UpdateProgramConfigBody,
  UpdateProgramConfigResponse,
} from "@workspace/api-zod";

const router = Router();

// GET /admin/stats
router.get("/admin/stats", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const [users, orgs, projects, applications, contributions, txns] = await Promise.all([
    db.select().from(usersTable),
    db.select().from(organizationsTable),
    db.select().from(projectsTable),
    db.select().from(applicationsTable),
    db.select().from(contributionsTable),
    db.select().from(pointTransactionsTable),
  ]);

  const totalPointsAwarded = txns.reduce((sum, t) => sum + t.amount, 0);
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  res.json(
    GetAdminStatsResponse.parse({
      totalUsers: users.length,
      totalStudents: users.filter((u) => u.role === "student").length,
      totalMentors: users.filter((u) => u.role === "mentor").length,
      totalOrgs: orgs.length,
      totalProjects: projects.length,
      totalApplications: applications.length,
      totalContributions: contributions.length,
      totalPointsAwarded,
      pendingOrgs: orgs.filter((o) => o.status === "pending").length,
      pendingApplications: applications.filter((a) => a.status === "pending").length,
      recentSignups: users.filter((u) => u.createdAt > oneWeekAgo).length,
    })
  );
});

// GET /admin/users
router.get("/admin/users", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const query = ListAdminUsersQueryParams.safeParse(req.query);
  let users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));

  if (query.success) {
    const { role, search } = query.data;
    if (role) users = users.filter((u) => u.role === role);
    if (search) {
      const s = search.toLowerCase();
      users = users.filter((u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }
  }

  const page = query.success ? (query.data.page ?? 1) : 1;
  const pageSize = 20;
  const total = users.length;
  const paginated = users.slice((page - 1) * pageSize, page * pageSize);

  res.json(
    ListAdminUsersResponse.parse({
      users: paginated.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })),
      total,
      page,
      pageSize,
    })
  );
});

// PATCH /admin/users/:id/role
router.patch("/admin/users/:id/role", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateUserRoleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ role: parsed.data.role })
    .where(eq(usersTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json(UpdateUserRoleResponse.parse({ ...updated, createdAt: updated.createdAt.toISOString() }));
});

// POST /admin/users/:id/ban — toggle ban
router.post("/admin/users/:id/ban", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ isBanned: !user.isBanned })
    .where(eq(usersTable.id, id))
    .returning();

  res.json(ToggleUserBanResponse.parse({ ...updated!, createdAt: updated!.createdAt.toISOString() }));
});

// GET /admin/program
router.get("/admin/program", async (req, res): Promise<void> => {
  let [config] = await db.select().from(programConfigTable).where(eq(programConfigTable.id, "main"));

  if (!config) {
    // Insert default
    const [inserted] = await db
      .insert(programConfigTable)
      .values({ id: "main" })
      .returning();
    config = inserted;
  }

  res.json(GetProgramConfigResponse.parse({ ...config, createdAt: config.createdAt.toISOString() }));
});

// PATCH /admin/program
router.patch("/admin/program", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const parsed = UpdateProgramConfigBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let [existing] = await db.select().from(programConfigTable).where(eq(programConfigTable.id, "main"));
  if (!existing) {
    const [inserted] = await db.insert(programConfigTable).values({ id: "main" }).returning();
    existing = inserted;
  }

  const [updated] = await db
    .update(programConfigTable)
    .set({ ...parsed.data })
    .where(eq(programConfigTable.id, "main"))
    .returning();

  res.json(UpdateProgramConfigResponse.parse({ ...updated!, createdAt: updated!.createdAt.toISOString() }));
});

export default router;
