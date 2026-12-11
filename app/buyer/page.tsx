import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "../../lib/auth";
import { db } from "../../lib/db";

const activeStatuses = ["pending", "accepted", "in_progress"];

async function BuyerDashboardContent() {
  const user = await requireRole("buyer");
  const [totalOrders, activeOrders, completedOrders, unreadMessages] = await Promise.all([
    db.order.count({ where: { buyerId: user.id } }),
    db.order.count({ where: { buyerId: user.id, status: { in: activeStatuses } } }),
    db.order.count({ where: { buyerId: user.id, status: "completed" } }),
    db.chatMessage.count({ where: { recipientId: user.id, readAt: null } }),
  ]);
  const format = (value: number) => new Intl.NumberFormat("ru-RU").format(value);
  const stats = [
    { label: "Активные заказы", value: activeOrders, note: "Ожидают или выполняются" },
    { label: "Непрочитанные сообщения", value: unreadMessages, note: "В ваших переписках" },
    { label: "Завершённые заказы", value: completedOrders, note: "Подтверждённые проекты" },
    { label: "Всего заказов", value: totalOrders, note: "Ваша история на платформе" },
  ];
  const sections = [
    { title: "Мои заказы", description: "Следите за этапами, сроками и результатами проектов.", href: "/orders", label: "Открыть заказы" },
    { title: "Сообщения", description: "Личные чаты с авторами и обсуждения будущих проектов.", href: "/chats", label: "Перейти в чаты" },
    { title: "История заказов", description: "Посмотрите завершённые и текущие проекты.", href: "/history", label: "Открыть историю" },
    { title: "Избранное", description: "Услуги, которые вы сохранили для будущих проектов.", href: "/favorites", label: "Открыть избранное" },
    { title: "Настройки профиля", description: "Управляйте контактной информацией аккаунта.", href: "/settings", label: "Настроить профиль" },
  ];

  return <main className="page-shell workspace">
    <div className="page-intro">
      <div><p className="eyebrow">ЛИЧНЫЙ КАБИНЕТ · ПОКУПАТЕЛЬ</p><h1>Ваши проекты</h1><p className="intro-copy">Здравствуйте, {user.name}. Здесь собраны ваши заказы и переписки.</p></div>
      <Link className="button button-dark" href="/catalog">Найти услугу <span aria-hidden="true">↗</span></Link>
    </div>
    <div className="stats-grid">{stats.map((stat) => <article className="stat-card" key={stat.label}><p>{stat.label}</p><strong>{format(stat.value)}</strong><span>{stat.note}</span></article>)}</div>
    <div className="section-title"><h2>Разделы кабинета</h2></div>
    <div className="workspace-grid">{sections.map((section, index) => <Link className="workspace-card" href={section.href} key={section.title}>
      <span className="workspace-index">{String(index + 1).padStart(2, "0")}</span>
      <div><h3>{section.title}</h3><p>{section.description}</p></div>
      <span className="workspace-link">{section.label} <span aria-hidden="true">↗</span></span>
    </Link>)}</div>
  </main>;
}

export default function BuyerDashboardPage() {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем ваш кабинет…</p></main>}><BuyerDashboardContent /></Suspense>;
}
