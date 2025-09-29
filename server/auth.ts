import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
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

// Secure password hashing using bcrypt
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12; // Strong salt rounds for security
  return await bcrypt.hash(password, saltRounds);
}

export async function validatePassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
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