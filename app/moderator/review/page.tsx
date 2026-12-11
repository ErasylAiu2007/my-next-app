import Link from "next/link";
import { Suspense } from "react";
import { db } from "../../../lib/db";

async function ModerationQueueContent() {
  const services = await db.service.findMany({
    where: { status: "pending" },
    select: { id: true, title: true, category: true, createdAt: true, seller: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
    take: 100,
  });
  return <main className="admin-page">
    <div className="page-intro"><div><p className="eyebrow">МОДЕРАЦИЯ · ПУБЛИКАЦИИ</p><h1>Очередь проверки услуг</h1><p className="intro-copy">Ожидают проверки: {services.length}</p></div></div>
    {services.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Услуга</th><th>Автор</th><th>Категория</th><th>Дата публикации</th></tr></thead><tbody>{services.map((service) => <tr key={service.id}><td><Link href={`/service/${service.id}`}>{service.title}</Link></td><td>{service.seller.name}</td><td>{service.category}</td><td>{service.createdAt.toLocaleDateString("ru-RU")}</td></tr>)}</tbody></table></div> : <div className="catalogEmpty"><strong>Очередь пуста</strong><p>Сейчас нет услуг со статусом «ожидает проверки». Все новые услуги публикуются после проверки жалоб или решения администратора.</p><Link className="button button-outline" href="/moderator/reports">Перейти к жалобам</Link></div>}
  </main>;
}

export default function ModerationQueuePage() {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем очередь проверки…</p></main>}><ModerationQueueContent /></Suspense>;
}
