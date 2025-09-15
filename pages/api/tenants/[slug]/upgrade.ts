import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../../lib/prisma";
import { getTokenFromHeader, verifyToken } from "../../../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }

  const token = getTokenFromHeader(req);
  if (!token) return res.status(401).json({ error: "Missing token" });

  const decoded = await verifyToken(token);
  if (!decoded) return res.status(401).json({ error: "Invalid token" });

  if (decoded.role !== "ADMIN") {
    return res.status(403).json({ error: "Only Admins can upgrade tenant" });
  }

  const { slug } = req.query;
  if (!slug || Array.isArray(slug)) {
    return res.status(400).json({ error: "Invalid tenant slug" });
  }

  const tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });

  const updatedTenant = await prisma.tenant.update({
    where: { slug },
    data: { plan: "PRO" },
  });

  return res.status(200).json(updatedTenant);
}


