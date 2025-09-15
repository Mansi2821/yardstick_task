// utils/auth.ts
import { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";

export interface AuthRequest extends NextApiRequest {
  user?: {
    id: string;
    role: "ADMIN" | "MEMBER";
    tenantId: string;
  };
}

interface JwtPayload {
  userId: string;
  role: "ADMIN" | "MEMBER";
  tenantId: string;
  iat?: number;
  exp?: number;
}

export const authenticate = (
  handler: (req: AuthRequest, res: NextApiResponse) => Promise<void>
) => {
  return async (req: AuthRequest, res: NextApiResponse): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader)
        return res.status(401).json({ error: "Missing Authorization header" });

      const token = authHeader.split(" ")[1];
      if (!token) return res.status(401).json({ error: "Missing token" });

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

      req.user = {
        id: decoded.userId,
        role: decoded.role,
        tenantId: decoded.tenantId,
      };

      await handler(req, res); // ✅ must await
    } catch (err) {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
};
