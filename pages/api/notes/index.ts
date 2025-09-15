// pages/api/notes/index.ts
import { PrismaClient } from "@prisma/client";
import { NextApiResponse } from "next";
import { authenticate, AuthRequest } from "@/utils/auth";

const prisma = new PrismaClient();

const handler = async (req: AuthRequest, res: NextApiResponse) => {
  const user = req.user!;
  const { method, body } = req;

  switch (method) {
    case "POST":
      const { title, content } = body;

      // Fetch tenant to check plan
      const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } });
      if (!tenant) return res.status(404).json({ error: "Tenant not found" });

      // Enforce FREE plan limit
      const noteCount = await prisma.note.count({ where: { tenantId: user.tenantId } });
      if (tenant.plan === "FREE" && noteCount >= 3) {
        return res.status(403).json({ error: "Free plan note limit reached" });
      }

      const note = await prisma.note.create({
        data: {
          title,
          content,
          tenantId: user.tenantId,
          userId: user.id,
        },
      });

      return res.status(201).json(note);

    case "GET":
      const notes = await prisma.note.findMany({ where: { tenantId: user.tenantId } });
      return res.status(200).json(notes);

    default:
      res.setHeader("Allow", ["POST", "GET"]);
      return res.status(405).json({ error: `Method ${method} not allowed` });
  }
};

export default authenticate(handler);
