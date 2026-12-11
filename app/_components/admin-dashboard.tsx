import Link from "next/link";
import type { ReactNode } from "react";
import { AdminAnalytics } from "./admin-analytics";
import { db } from "../../lib/db";

const userRoles: Record<string, string> = {
  buyer: "Заказчик",
  seller: "Исполнитель",
  moderator: "Модератор",
  admin: "Администратор",
};

const orderStatuses: Record<string, string> = {
  pending: "Ожидает",
  accepted: "Принят",
  in_progress: "В работе",
  completed: "Завершён",
  cancelled: "Отменён",
};

const reportStatuses: Record<string, string> = {
  pending: "Новая",
  under_review: "На рассмотрении",
  resolved: "Решена",
  rejected: "Отклонена",
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", year: "numeric" }).format(value);
}

export async function AdminDashboard() {
  const [users, orders, reports] = await Promise.all([
    db.user.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
    db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, serviceTitle: true, status: true, price: true, createdAt: true, buyer: { select: { name: true } }, seller: { select: { name: true } } },
    }),
    db.report.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, targetType: true, targetId: true, reason: true, status: true, createdAt: true, reporter: { select: { name: true } } } }),
  ]);
  const serviceIds = reports.filter((report) => report.targetType === "service").map((report) => report.targetId);
  const orderIds = reports.filter((report) => report.targetType !== "service").map((report) => report.targetId);
  const [reportedServices, reportedOrders] = await Promise.all([
    serviceIds.length
      ? db.service.findMany({ where: { id: { in: serviceIds } }, select: { id: true, title: true } })
      : [],
    orderIds.length
      ? db.order.findMany({ where: { id: { in: orderIds } }, select: { id: true, serviceTitle: true } })
      : [],
  ]);
  const serviceTitles = new Map(reportedServices.map((service) => [service.id, service.title]));
  const orderTitles = new Map(reportedOrders.map((order) => [order.id, order.serviceTitle]));
  const greeting = new Intl.DateTimeFormat("ru-RU", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return <div className="admin-dashboard">
    <section className="admin-welcome">
      <div><p className="admin-section-kicker">РАБОЧЕЕ ПРОСТРАНСТВО · {greeting}</p><h2>Добро пожаловать</h2><p>Ключевые показатели и последние события VideoMarket.</p></div>
      <Link className="admin-primary-button" href="/admin/analytics">Открыть аналитику <span aria-hidden="true">↗</span></Link>
    </section>
    <AdminAnalytics compact />
    <section className="admin-recent-grid" aria-label="Последние события">
      <RecentSection title="Новые регистрации" href="/admin/users" action="Все пользователи" empty="Регистраций пока нет.">
        {users.map((user) => <li className="admin-recent-row" key={user.id}>
          <span className="admin-recent-avatar">{user.name.trim().slice(0, 1).toLocaleUpperCase("ru")}</span>
          <span className="admin-recent-main"><strong>{user.name}</strong><small>{user.email}</small></span>
          <span className="admin-recent-side"><span>{userRoles[user.role] ?? user.role}</span><small>{formatDate(user.createdAt)}</small></span>
        </li>)}
      </RecentSection>
      <RecentSection title="Последние заказы" href="/admin/orders" action="Все заказы" empty="Заказов пока нет.">
        {orders.map((order) => <li className="admin-recent-row" key={order.id}>
          <span className="admin-recent-avatar is-order">{order.serviceTitle.trim().slice(0, 1).toLocaleUpperCase("ru")}</span>
          <span className="admin-recent-main"><strong>{order.serviceTitle}</strong><small>{order.buyer.name} → {order.seller.name}</small></span>
          <span className="admin-recent-side"><span>{orderStatuses[order.status] ?? order.status}</span><small>{new Intl.NumberFormat("ru-RU").format(order.price)} ₸ · {formatDate(order.createdAt)}</small></span>
        </li>)}
      </RecentSection>
      <RecentSection title="Последние жалобы" href="/admin/reports" action="Все жалобы" empty="Новых жалоб пока нет.">
        {reports.map((report) => <li className="admin-recent-row" key={report.id}>
          <span className="admin-recent-avatar is-report">!</span>
          <span className="admin-recent-main"><strong>{report.targetType === "service" ? serviceTitles.get(report.targetId) ?? "Услуга недоступна" : orderTitles.get(report.targetId) ?? "Заказ недоступен"}</strong><small>{report.reporter.name} · {report.reason}</small></span>
          <span className="admin-recent-side"><span>{reportStatuses[report.status] ?? report.status}</span><small>{formatDate(report.createdAt)}</small></span>
        </li>)}
      </RecentSection>
    </section>
  </div>;
}

function RecentSection({ title, href, action, empty, children }: { title: string; href: string; action: string; empty: string; children: ReactNode }) {
  const hasItems = Array.isArray(children) ? children.length > 0 : children !== null;
  return <section className="admin-recent-card">
    <header className="admin-recent-header"><h3>{title}</h3><Link href={href}>{action}<span aria-hidden="true"> →</span></Link></header>
    {hasItems ? <ul>{children}</ul> : <p className="admin-recent-empty">{empty}</p>}
  </section>;
}
