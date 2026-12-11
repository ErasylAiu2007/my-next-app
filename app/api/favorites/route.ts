import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isRecord, isSameOrigin, jsonError } from "@/lib/http";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Войдите в аккаунт, чтобы открыть избранное.", 401);
  if (user.role !== "buyer") return jsonError("Избранное доступно покупателям.", 403);

  const favorites = await db.favorite.findMany({
    where: { userId: user.id, service: { status: "published", seller: { blocked: false } } },
    select: { serviceId: true },
    orderBy: { createdAt: "desc" },
  });
  return Response.json(favorites.map(({ serviceId }) => serviceId));
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Недопустимый источник запроса.", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Войдите в аккаунт, чтобы изменить избранное.", 401);
  if (user.role !== "buyer") return jsonError("Избранное доступно покупателям.", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Проверьте данные избранного.");
  }
  if (!isRecord(body) || typeof body.serviceId !== "string" || typeof body.favorite !== "boolean") {
    return jsonError("Укажите услугу и состояние избранного.");
  }

  const service = await db.service.findFirst({
    where: { id: body.serviceId, status: "published", seller: { blocked: false } },
    select: { id: true },
  });
  if (!service) return jsonError("Услуга недоступна.", 404);

  if (body.favorite) {
    await db.favorite.upsert({
      where: { userId_serviceId: { userId: user.id, serviceId: service.id } },
      create: { userId: user.id, serviceId: service.id },
      update: {},
    });
  } else {
    await db.favorite.deleteMany({ where: { userId: user.id, serviceId: service.id } });
  }
  return Response.json({ serviceId: service.id, favorite: body.favorite });
}
