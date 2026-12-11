import { Suspense } from "react";
import { requireRole } from "../../lib/auth";
import { FavoritesBrowser } from "../_components/catalog-interactive";

async function FavoritesGate() {
  await requireRole("buyer");
  return <FavoritesBrowser />;
}

export default function FavoritesPage() {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем избранное…</p></main>}><FavoritesGate /></Suspense>;
}
