"use client";

import { useState, type FormEvent } from "react";

type ProfileUser = { name: string; email: string; role: string };

const roleLabels: Record<string, string> = { buyer: "Покупатель", seller: "Исполнитель", admin: "Администратор" };

export function ProfileSettings({ user }: { user: ProfileUser }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, currentPassword, newPassword }),
      });
      const result = await response.json() as { error?: string; user?: ProfileUser };
      if (!response.ok || !result.user) {
        setError(result.error ?? "Не удалось сохранить профиль.");
        return;
      }
      setName(result.user.name);
      setEmail(result.user.email);
      setCurrentPassword("");
      setNewPassword("");
      setNotice("Профиль сохранён.");
    } catch {
      setError("Не удалось связаться с сервером.");
    } finally {
      setSaving(false);
    }
  }

  return <main className="page-shell standard-page">
    <div className="page-intro"><div><p className="eyebrow">АККАУНТ · {roleLabels[user.role] ?? user.role}</p><h1>Настройки профиля</h1><p className="intro-copy">Измените имя, электронную почту или пароль аккаунта.</p></div></div>
    <form className="profile-settings-form" onSubmit={save}>
      <label className="catalogField"><span>Имя</span><input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" /></label>
      <label className="catalogField"><span>Электронная почта</span><input required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /></label>
      <div className="profile-password-divider"><strong>Смена пароля</strong><span>Оставьте поля пустыми, если не хотите менять пароль.</span></div>
      <label className="catalogField"><span>Текущий пароль</span><input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" /></label>
      <label className="catalogField"><span>Новый пароль</span><input type="password" minLength={10} maxLength={128} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" /></label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {notice ? <p className="form-success" role="status">{notice}</p> : null}
      <button className="button button-dark" type="submit" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить профиль"}</button>
    </form>
  </main>;
}
