import type { RequestHandler } from "express";
import { findRevokedTokenByHash } from "../repositories/revoked-token-repository";
import { findUserAuthorizationById } from "../repositories/user-repository";
import type { AuthTokenPayload } from "../types/auth";
import { AppError } from "../utils/app-error";
import { verifyAuthToken } from "../utils/jwt";
import { hashToken } from "../utils/token";

const createSessionError = (
  code = "INVALID_SESSION",
  message = "Tu sesión no es válida o ya expiró. Inicia sesión nuevamente.",
): AppError => {
  return new AppError({
    statusCode: 401,
    code,
    message,
  });
};

const getBearerToken = (authorization: string | undefined): string | null => {
  if (!authorization) {
    return null;
  }

  const parts = authorization.trim().split(/\s+/);
  const scheme = parts[0];
  const token = parts[1];

  if (
    parts.length !== 2 ||
    scheme?.toLowerCase() !== "bearer" ||
    token === undefined
  ) {
    return null;
  }

  return token;
};

const createAuthenticate = (allowRevokedToken: boolean): RequestHandler => {
  return async (req, _res, next): Promise<void> => {
    try {
      const token = getBearerToken(req.headers.authorization);

      if (!token) {
        throw createSessionError(
          "AUTHENTICATION_REQUIRED",
          "Debes iniciar sesión para acceder a este recurso.",
        );
      }

      let tokenPayload: AuthTokenPayload;

      try {
        tokenPayload = verifyAuthToken(token);
      } catch {
        throw createSessionError();
      }

      const [revokedToken, user] = await Promise.all([
        findRevokedTokenByHash(hashToken(token)),
        findUserAuthorizationById(tokenPayload.userId),
      ]);

      if (revokedToken && !allowRevokedToken) {
        throw createSessionError(
          "SESSION_REVOKED",
          "Esta sesión ya fue cerrada. Inicia sesión nuevamente.",
        );
      }

      if (!user) {
        throw createSessionError();
      }

      if (!user.isActive) {
        throw new AppError({
          statusCode: 403,
          code: "ACCOUNT_INACTIVE",
          message:
            "Tu cuenta está desactivada. Contacta a un administrador para reactivarla.",
        });
      }

      if (
        user.passwordChangedAt !== null &&
        tokenPayload.issuedAt.getTime() < user.passwordChangedAt.getTime()
      ) {
        throw createSessionError(
          "SESSION_INVALIDATED",
          "Esta sesión ya no es válida porque la contraseña cambió. Inicia sesión nuevamente.",
        );
      }

      req.auth = {
        ...tokenPayload,
        role: user.role,
        token,
        mustChangePassword: user.mustChangePassword,
        email: user.email,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const authenticate = createAuthenticate(false);

// Logout is idempotent: a token already in the blocklist still identifies its
// own session, so repeating logout can return 200 without exposing data.
export const authenticateForLogout = createAuthenticate(true);
