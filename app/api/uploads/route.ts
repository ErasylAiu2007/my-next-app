import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";

const imageLimit = 10 * 1024 * 1024;
const videoLimit = 100 * 1024 * 1024;

const imageTypes = new Map([
  ["image/jpeg", { extension: "jpg", signature: (bytes: Buffer) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff }],
  ["image/png", { extension: "png", signature: (bytes: Buffer) => bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) }],
  ["image/webp", { extension: "webp", signature: (bytes: Buffer) => bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" }],
]);

const videoTypes = new Map([
  ["video/mp4", { extension: "mp4", signature: (bytes: Buffer) => bytes.length >= 12 && bytes.toString("ascii", 4, 8) === "ftyp" }],
  ["video/webm", { extension: "webm", signature: (bytes: Buffer) => bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) }],
]);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Недопустимый источник запроса.", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Войдите в аккаунт, чтобы загрузить медиа.", 401);
  if (user.role !== "seller") return jsonError("Загружать медиа могут только продавцы.", 403);
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > videoLimit + 1024 * 1024) {
    return jsonError("Размер файла превышает допустимый лимит.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Не удалось прочитать загруженный файл.");
  }
  const file = form.get("file");
  const mediaType = form.get("mediaType");
  if (!(file instanceof File) || (mediaType !== "image" && mediaType !== "video")) {
    return jsonError("Выберите корректный файл изображения или видео.");
  }
  const maxSize = mediaType === "image" ? imageLimit : videoLimit;
  if (file.size === 0 || file.size > maxSize) {
    return jsonError(mediaType === "image" ? "Изображение должно быть не больше 10 МБ." : "Видео должно быть не больше 100 МБ.", 413);
  }

  const allowedTypes = mediaType === "image" ? imageTypes : videoTypes;
  const type = allowedTypes.get(file.type);
  if (!type) return jsonError(mediaType === "image" ? "Поддерживаются JPG, PNG и WebP." : "Поддерживаются MP4 и WebM.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!type.signature(bytes)) return jsonError("Содержимое файла не соответствует его формату.");

  const fileName = `${randomUUID()}.${type.extension}`;
  const uploadDirectory = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(path.join(uploadDirectory, fileName), bytes, { flag: "wx" });
  return Response.json({ url: `/uploads/${fileName}`, mediaType }, { status: 201 });
}
