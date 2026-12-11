import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isRecord, isSameOrigin, jsonError } from "@/lib/http";

const visitorCookie = "videomarket_visitor";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Недопустимый источник запроса.", 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Не удалось зарегистрировать посещение.");
  }
  if (!isRecord(body) || typeof body.path !== "string" || !body.path.startsWith("/") || body.path.startsWith("//") || body.path.length > 250) {
    return jsonError("Некорректный адрес страницы.");
  }
  const path = body.path.split(/[?#]/, 1)[0];
  if (path.startsWith("/api/") || path.startsWith("/_next/")) return Response.json({ ok: true });

  const cookieStore = await cookies();
  let token = cookieStore.get(visitorCookie)?.value;
  const shouldSetCookie = !token || !/^[A-Za-z0-9_-]{43}$/.test(token);
  if (shouldSetCookie) token = randomBytes(32).toString("base64url");
  const visitorHash = createHash("sha256").update(token!).digest("hex");
  const recent = await db.websiteVisit.findFirst({
    where: { visitorHash, path, createdAt: { gte: new Date(Date.now() - 30_000) } },
    select: { id: true },
  });
  if (!recent) {
    await db.websiteVisit.create({ data: { id: randomUUID(), visitorHash, path } });
  }

  const response = NextResponse.json({ ok: true }, { status: 202 });
  if (shouldSetCookie) {
    response.cookies.set(visitorCookie, token!, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 365 * 24 * 60 * 60,
    });
  }
  return response;
}
