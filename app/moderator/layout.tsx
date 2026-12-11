import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { requireModerator } from "../../lib/auth";

async function ModeratorGate({ children }: { children: ReactNode }) {
  await requireModerator();
  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <p className="eyebrow">VIDEOMARKET · MODERATION</p>
      <nav aria-label="Навигация модератора">
        <Link href="/moderator">Обзор</Link>
        <Link href="/moderator/reports">Жалобы</Link>
        <Link href="/moderator/review">Проверка услуг</Link>
      </nav>
    </aside>
    <div className="admin-content">{children}</div>
  </div>;
}

export default function ModeratorLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Проверяем права доступа…</p></main>}><ModeratorGate>{children}</ModeratorGate></Suspense>;
}
