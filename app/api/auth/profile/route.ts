import { Prisma } from "@prisma/client";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { isRecord, isSameOrigin, jsonError } from "@/lib/http";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Недопустимый источник запроса.", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Войдите в аккаунт.", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Проверьте данные профиля.");
  }
  if (!isRecord(body)) return jsonError("Проверьте данные профиля.");

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (name.length < 2 || name.length > 80) return jsonError("Имя должно содержать от 2 до 80 символов.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return jsonError("Введите корректный адрес электронной почты.");

  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  let passwordHash: string | undefined;
  if (currentPassword || newPassword) {
    if (!currentPassword || !newPassword) return jsonError("Для смены пароля укажите текущий и новый пароль.");
    if (newPassword.length < 10 || newPassword.length > 128) return jsonError("Новый пароль должен содержать от 10 до 128 символов.");
    const stored = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    if (!stored || !(await verifyPassword(currentPassword, stored.passwordHash))) return jsonError("Текущий пароль указан неверно.", 403);
    passwordHash = await hashPassword(newPassword);
  }

  const conflictingUser = await db.user.findFirst({ where: { email, id: { not: user.id } }, select: { id: true } });
  if (conflictingUser) return jsonError("Этот адрес электронной почты уже используется.", 409);

  try {
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: { name, email, ...(passwordHash ? { passwordHash } : {}) },
      select: { id: true, name: true, email: true, role: true, blocked: true, createdAt: true },
    });
    return Response.json({ user: updatedUser });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return jsonError("Этот адрес электронной почты уже используется.", 409);
    }
    throw error;
  }
}
