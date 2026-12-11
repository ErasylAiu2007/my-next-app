"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function FavoriteButton({
  serviceId,
  initialFavorite = false,
}: {
  serviceId: string;
  initialFavorite?: boolean;
}) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(initialFavorite);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggleFavorite() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, favorite: !favorite }),
      });
      const result = await response.json() as { favorite?: boolean; error?: string };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok || typeof result.favorite !== "boolean") {
        setError(result.error ?? "Не удалось обновить избранное.");
        return;
      }
      setFavorite(result.favorite);
      window.dispatchEvent(new Event("videomarket:favorites-changed"));
    } catch {
      setError("Не удалось обновить избранное. Проверьте подключение и повторите попытку.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="favorite-control">
    <button
      className={`favorite-button${favorite ? " is-favorite" : ""}`}
      type="button"
      aria-pressed={favorite}
      aria-label={favorite ? "Убрать из избранного" : "Добавить в избранное"}
      disabled={busy}
      onClick={() => void toggleFavorite()}
    >{favorite ? "♥" : "♡"}<span>{favorite ? "В избранном" : "В избранное"}</span></button>
    {error ? <span className="favorite-error" role="alert">{error}</span> : null}
  </div>;
}
