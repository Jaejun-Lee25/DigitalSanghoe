import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { User } from "@shared/schema";

// Simple session-based auth middleware
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

// Get current user middleware
export async function getCurrentUser(req: Request, res: Response, next: NextFunction) {
  if (req.session?.userId) {
    try {
      const user = await storage.getUser(req.session.userId);
      req.user = user;
    } catch (error) {
      console.error("Error fetching current user:", error);
    }
  }
  next();
}

// Simple password validation (in production, use bcrypt)
export function hashPassword(password: string): string {
  // For demo purposes - in production use bcrypt
  return password; // Store as plain text for now
}

export function validatePassword(password: string, hashedPassword: string): boolean {
  // For demo purposes - in production use bcrypt compare
  return password === hashedPassword;
}

// Session type extension
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

// Request type extension
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}