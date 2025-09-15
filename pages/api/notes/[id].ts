// pages/api/notes/[id].ts
import { PrismaClient } from "@prisma/client";
import { NextApiResponse } from "next";
import { authenticate, AuthRequest } from "@/utils/auth";

const prisma = new PrismaClient();

const handler = async (req: AuthRequest, res: NextApiResponse): Promise<void> => {
  const user = req.user!;
  const { id } = req.query;

  if (!id || Array.isArray(id)) {
    res.status(400).json({ error: "Invalid note ID" });
    return;
  }

  // Fetch note
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || note.tenantId !== user.tenantId) {
    res.status(404).json({ error: "Note not found" });
    return;
  }

  switch (req.method) {
    case "GET":
      res.status(200).json(note);
      break;

    case "PUT":
      const { title, content } = req.body;
      const updated = await prisma.note.update({
        where: { id },
        data: { title, content },
      });
      res.status(200).json(updated);
      break;

    case "DELETE":
      await prisma.note.delete({ where: { id } });
      res.status(204).end();
      break;

    default:
      res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
      res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
};

export default authenticate(handler); // ✅ Works now
