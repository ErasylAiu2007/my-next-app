import { Suspense } from "react";
import { ProfileSettings } from "../_components/profile-settings";
import { requireUser } from "../../lib/auth";

async function SettingsContent() {
  const user = await requireUser();
  return <ProfileSettings user={user} />;
}

export default function SettingsPage() {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем настройки…</p></main>}><SettingsContent /></Suspense>;
}
