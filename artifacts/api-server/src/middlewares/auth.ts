import type { Request, Response, NextFunction } from "express";
import { verifyFirebaseToken } from "../lib/firebase-admin";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export interface AuthUser {
  uid: string;
  email: string;
  role: string;
  isBanned: boolean;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or invalid Authorization header" });
    return;
  }

  const token = authorization.slice(7);
  try {
    const decoded = await verifyFirebaseToken(token);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, decoded.uid));

    if (!user) {
      res.status(401).json({ error: "User not found. Please register first." });
      return;
    }

    if (user.isBanned) {
      res.status(403).json({ error: "Your account has been banned." });
      return;
    }

    req.authUser = { uid: user.id, email: user.email, role: user.role, isBanned: user.isBanned };
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: `Access denied. Required role: ${roles.join(" or ")}` });
      return;
    }
    next();
  };
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    next();
    return;
  }

  const token = authorization.slice(7);
  try {
    const decoded = await verifyFirebaseToken(token);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, decoded.uid));
    if (user && !user.isBanned) {
      req.authUser = { uid: user.id, email: user.email, role: user.role, isBanned: user.isBanned };
    }
  } catch {
    // ignore — optional auth
  }
  next();
}
