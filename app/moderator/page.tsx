import { db } from "../../lib/db";
import { Suspense } from "react";

async function ModeratorDashboardContent() {
  const [pendingReports, underReviewReports, pendingServices, recentDecisions] = await Promise.all([
    db.report.count({ where: { status: "pending" } }),
    db.report.count({ where: { status: "under_review" } }),
    db.service.count({ where: { status: "pending" } }),
    db.$queryRaw<Array<{ count: bigint }>>`SELECT COUNT(*) AS "count" FROM "Report" WHERE "status" IN ('resolved', 'rejected') AND "updatedAt" >= datetime('now', '-7 days')`,
  ]);
  const stats = [
    { label: "Новые жалобы", value: pendingReports, note: "Ожидают рассмотрения" },
    { label: "В работе", value: underReviewReports, note: "Жалобы на рассмотрении" },
    { label: "Публикации на проверке", value: pendingServices, note: "Услуги в очереди" },
    { label: "Решения за 7 дней", value: Number(recentDecisions[0]?.count ?? 0), note: "Решённые и отклонённые жалобы" },
  ];
  return <main className="admin-page">
    <div className="page-intro"><div><p className="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО · МОДЕРАЦИЯ</p><h1>Панель модератора</h1><p className="intro-copy">Актуальная очередь жалоб и публикаций из базы данных.</p></div></div>
    <div className="stats-grid">{stats.map((stat) => <article className="stat-card" key={stat.label}><p>{stat.label}</p><strong>{stat.value}</strong><span>{stat.note}</span></article>)}</div>
    <div className="workspace-grid">
      <a className="workspace-card" href="/moderator/reports"><span className="workspace-index">01</span><div><h3>Жалобы</h3><p>Проверяйте материалы и фиксируйте решения в журнале модерации.</p></div><span className="workspace-link">Открыть жалобы ↗</span></a>
      <a className="workspace-card" href="/moderator/review"><span className="workspace-index">02</span><div><h3>Проверка услуг</h3><p>Просматривайте публикации, ожидающие проверки.</p></div><span className="workspace-link">Открыть очередь ↗</span></a>
    </div>
  </main>;
}

export default function ModeratorDashboardPage() {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем сводку модерации…</p></main>}><ModeratorDashboardContent /></Suspense>;
}
