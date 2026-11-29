import type { Request } from "express";
import type { AuditActor, AuditRequestContext } from "../types/audit";
import type { AuthSession } from "../types/auth";

export const getAuditRequestContext = (
  req: Request,
): AuditRequestContext => {
  return {
    ip: req.ip,
    userAgent: req.get("user-agent"),
    requestId: req.requestId,
  };
};

export const getAuditActor = (
  session: AuthSession | undefined,
  email?: string | null,
): AuditActor | undefined => {
  if (!session) {
    return undefined;
  }

  return {
    id: session.userId,
    role: session.role,
    // The session snapshots the database email on every request so audit
    // rows always identify the human behind the action.
    email: email ?? session.email,
  };
};
