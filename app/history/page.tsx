import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "../../lib/auth";
import { db } from "../../lib/db";
import { PageIntro } from "../_components/site";

async function HistoryContent() {
  const user = await requireRole("buyer");
  const orders = await db.order.findMany({
    where: { buyerId: user.id, status: "completed" },
    select: { id: true, serviceTitle: true, price: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return <main className="page-shell standard-page">
    <PageIntro eyebrow="АРХИВ" title="История заказов" description="Завершённые проекты, оформленные из вашего аккаунта." />
    {orders.length ? <div className="order-list">{orders.map((order) => <article className="order-row" key={order.id}>
      <div><strong>{order.serviceTitle}</strong><small><Link href={`/orders/${order.id}`}>{order.id}</Link> · {order.updatedAt.toLocaleDateString("ru-RU")}</small></div>
      <div><span className="muted-small">Статус заказа</span><small>Завершён</small></div>
      <strong>{new Intl.NumberFormat("ru-KZ").format(order.price)} ₸</strong>
      <span className="status">Демо · без оплаты</span>
    </article>)}</div> : <div className="catalogEmpty"><strong>Завершённых заказов пока нет</strong><p>Здесь появятся ваши завершённые проекты. Заказы оформляются в демонстрационном режиме без списания средств.</p><Link className="button button-dark" href="/orders">Открыть заказы</Link></div>}
  </main>;
}

export default function HistoryPage() {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем историю заказов…</p></main>}><HistoryContent /></Suspense>;
}
