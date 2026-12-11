import { db } from "@/lib/db";
import { jsonError } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const seller = await db.user.findFirst({
    where: { id, role: "seller", blocked: false },
    select: { id: true, name: true, createdAt: true },
  });
  if (!seller) return jsonError("Профиль исполнителя не найден.", 404);
  return Response.json(seller);
}
