import Link from "next/link";
import { ServiceDetails } from "../../_components/catalog-interactive";
import { AdminServicePreview } from "../../_components/admin-service-preview";
import { requireModerator } from "../../../lib/auth";
import { db } from "../../../lib/db";

export const instant = false;

export default async function ServiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ moderation?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (query.moderation === "1") {
    const user = await requireModerator();
    const service = await db.service.findUnique({
      where: { id },
      include: { seller: { select: { id: true, name: true, email: true } } },
    });
    const reportsHref = user.role === "admin" ? "/admin/reports" : "/moderator/reports";
    if (!service) return <main className="page-shell standard-page"><div className="page-intro"><div><p className="eyebrow">ПРОВЕРКА ЖАЛОБЫ</p><h1>Услуга удалена или недоступна</h1><p className="intro-copy">Связанную с жалобой публикацию больше нельзя открыть.</p></div></div><Link className="button button-dark" href={reportsHref}>Вернуться к жалобам</Link></main>;
    return <AdminServicePreview service={service} reportsHref={reportsHref} />;
  }
  return <ServiceDetails serviceId={id} />;
}
