import jwt from "jsonwebtoken";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

// ----------------- TYPES -----------------
export interface TokenPayload {
  id: string;
  tenantId: string;
  role: "ADMIN" | "MEMBER";
}

// ----------------- SIGN TOKEN -----------------
export function signToken(payload: TokenPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

// ----------------- VERIFY TOKEN -----------------
export async function verifyToken(token: string) {
  try {
    const data = jwt.verify(token, JWT_SECRET) as TokenPayload;

    if (!data.id) return null;

    // find user and attach tenant
    const user = await prisma.user.findUnique({
      where: { id: data.id },
      include: { tenant: true },
    });

    if (!user) return null;

    // return normalized shape
    return {
      id: user.id,
      email: user.email,
      role: user.role as "ADMIN" | "MEMBER",
      tenantId: user.tenantId,
      tenant: user.tenant,
    };
  } catch (e) {
    return null;
  }
}

// ----------------- EXTRACT TOKEN FROM HEADER -----------------
export function getTokenFromHeader(req: { headers?: { authorization?: string } }) {
  const h = req.headers?.authorization || "";
  const parts = h.split(" ");
  if (parts.length === 2 && parts[0] === "Bearer") {
    return parts[1];
  }
  return null;
}
