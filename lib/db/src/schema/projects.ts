import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const projectsTable = pgTable("projects", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  mentorId: text("mentor_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  techStack: text("tech_stack").array().notNull().default([]),
  tags: text("tags").array().notNull().default([]),
  difficulty: text("difficulty").notNull().default("medium"), // easy | medium | hard
  slots: integer("slots").notNull().default(1),
  acceptedCount: integer("accepted_count").notNull().default(0),
  status: text("status").notNull().default("draft"), // draft | open | closed
  isFeatured: boolean("is_featured").notNull().default(false),
  githubRepo: text("github_repo"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ createdAt: true, updatedAt: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
