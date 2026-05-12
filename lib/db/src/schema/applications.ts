import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const applicationsTable = pgTable("applications", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  projectId: text("project_id").notNull(),
  status: text("status").notNull().default("pending"), // pending | under_review | accepted | rejected | withdrawn
  coverLetter: text("cover_letter").notNull(),
  proposalUrl: text("proposal_url"),
  githubRepoUrl: text("github_repo_url"),
  reviewNote: text("review_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertApplicationSchema = createInsertSchema(applicationsTable).omit({ createdAt: true, updatedAt: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applicationsTable.$inferSelect;
