"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

type Point = { date: string; count: number | null };
type AnalyticsData = {
  period: string;
  chartMonthly: boolean;
  trackingStartedAt: string;
  warnings: string[];
  stats: {
    totalUsers: number;
    buyers: number;
    sellers: number;
    newUsers: number;
    activeUsers: number;
    logins: number;
    totalOrders: number;
    activeOrders: number;
    newOrders: number;
    completedOrders: number;
    totalServices: number;
    publishedServices: number;
    newServices: number;
    totalReports: number;
    newReports: number;
    totalVisits: number;
    newVisits: number;
  };
  charts: {
    activity: Point[];
    registrations: Point[];
    orders: Point[];
    logins: Point[];
    visits: Point[];
    roles: { role: string; label: string; count: number }[];
    categories: { category: string; count: number }[];
  };
};

const cards = [
  { key: "totalUsers", label: "Пользователи", detail: "Всего аккаунтов", href: "/admin/users", icon: "users" },
  { key: "buyers", label: "Заказчики", detail: "Всего аккаунтов", href: "/admin/buyers", icon: "users" },
  { key: "sellers", label: "Исполнители", detail: "Всего аккаунтов", href: "/admin/performers", icon: "sellers" },
  { key: "publishedServices", label: "Опубликованные услуги", detail: "В каталоге VideoMarket", href: "/admin/services", icon: "services" },
  { key: "totalOrders", label: "Заказы", detail: "За выбранный период", href: "/admin/orders", icon: "orders" },
  { key: "totalReports", label: "Жалобы", detail: "За выбранный период", href: "/admin/reports", icon: "reports" },
  { key: "totalVisits", label: "Посещения", detail: "Просмотры за период", href: "/admin/analytics", icon: "visits" },
] as const satisfies readonly { key: keyof AnalyticsData["stats"]; label: string; detail: string; href: string; icon: string }[];

function MetricIcon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19v-1.5a5.5 5.5 0 0 1 11 0V19z" /><path d="M16 5.2a3 3 0 0 1 0 5.6M17 14a4.5 4.5 0 0 1 3.5 4.4V19" /></>,
    sellers: <><path d="M4 20v-1.5a5 5 0 0 1 10 0V20z" /><circle cx="9" cy="8" r="3" /><path d="m16 11 2 2 4-4M16 5.5a3 3 0 0 1 0 5.5" /></>,
    orders: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    reports: <><path d="M5 21V4" /><path d="M5 5h13l-2 4 2 4H5" /><path d="M9 8v2" /></>,
    services: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
    visits: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
  };
  return <svg className="admin-metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Chart({ title, points, monthly }: { title: string; points: Point[]; monthly: boolean }) {
  const max = Math.max(1, ...points.map((point) => point.count ?? 0));
  return <section className="analytics-chart">
    <h2>{title}</h2>
    <div className="analytics-bars" role="img" aria-label={title}>
      {points.map((point) => <div className="analytics-bar-column" key={point.date} title={`${point.date}: ${point.count ?? "нет данных"}`}>
        <div className={`analytics-bar-track${point.count === null ? " analytics-bar-unavailable" : ""}`}>
          {point.count !== null ? <span className="analytics-bar" style={{ height: `${Math.max(point.count > 0 ? 4 : 0, point.count / max * 100)}%` }} /> : null}
        </div>
        <small>{new Date(`${point.date}T00:00:00`).toLocaleDateString("ru-RU", monthly ? { month: "short", year: "2-digit" } : { day: "numeric", month: "short" })}</small>
      </div>)}
    </div>
  </section>;
}

export function AdminAnalytics({ compact = false }: { compact?: boolean }) {
  const [period, setPeriod] = useState("7");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [appliedRange, setAppliedRange] = useState<{ from: string; to: string } | null>(null);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ period });
    params.set("timezoneOffset", String(new Date().getTimezoneOffset()));
    if (period === "custom" && appliedRange) {
      params.set("from", appliedRange.from);
      params.set("to", appliedRange.to);
    }
    fetch(`/api/admin/analytics?${params.toString()}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as AnalyticsData & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Не удалось загрузить аналитику.");
        if (active) { setData(result); setError(""); }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Не удалось загрузить аналитику.");
      });
    return () => { active = false; };
  }, [period, appliedRange]);

  function choosePeriod(value: string) {
    setPeriod(value);
    setAppliedRange(null);
    setError("");
    if (value === "all") {
      setFrom("");
      setTo("");
    } else {
      const endDate = new Date();
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - Number(value) + 1);
      const formatDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      setFrom(formatDate(startDate));
      setTo(formatDate(endDate));
    }
  }

  function applyRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!from || !to || from > to) {
      setError("Укажите корректный период: дата начала не должна быть позже даты окончания.");
      return;
    }
    setAppliedRange({ from, to });
    setPeriod("custom");
    setError("");
  }

  function resetPeriod() {
    setFrom("");
    setTo("");
    setAppliedRange(null);
    setPeriod("all");
    setError("");
  }

  return <section className={`admin-overview-analytics${compact ? " admin-analytics-compact" : ""}`}>
    {!compact ? <div className="admin-section-heading"><div><p className="admin-section-kicker">АНАЛИТИКА ПЛАТФОРМЫ</p><h2>Показатели за период</h2></div><p>Реальные данные VideoMarket</p></div> : null}
    <form className="analytics-period" onSubmit={applyRange}>
      <div className="analytics-presets" role="group" aria-label="Быстрый выбор периода">
        {[["1", "Сегодня"], ["7", "Неделя"], ["30", "Месяц"]].map(([value, label]) => <button key={value} className={`button ${period === value ? "button-dark" : "button-outline"}`} type="button" aria-pressed={period === value} onClick={() => choosePeriod(value)}>{label}</button>)}
      </div>
      <label className="catalogField"><span>От</span><input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} /></label>
      <label className="catalogField"><span>До</span><input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>
      <div className="analytics-date-actions"><button className={`button ${period === "custom" ? "button-dark" : "button-outline"}`} type="submit">Произвольный период</button><button className="button button-outline" type="button" onClick={resetPeriod}>Всё время</button></div>
    </form>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {data ? <>
      {data.warnings.length ? <p className="form-error" role="status">{data.warnings.join(" ")}</p> : null}
      {!compact ? <p className="analytics-note">Период: {period === "custom" && appliedRange ? `${new Date(`${appliedRange.from}T00:00:00`).toLocaleDateString("ru-RU")} — ${new Date(`${appliedRange.to}T00:00:00`).toLocaleDateString("ru-RU")}` : period === "all" ? "всё время" : period === "1" ? "сегодня" : `${period} дней`}. Данные активности собираются с {new Date(data.trackingStartedAt).toLocaleDateString("ru-RU")}; более ранняя активность не записывалась.</p> : null}
      <div className="admin-stats analytics-stats">{cards.map(({ key, label, detail, href, icon }) => {
        const periodCount = key === "totalOrders" ? data.stats.newOrders : key === "totalReports" ? data.stats.newReports : key === "totalVisits" ? data.stats.newVisits : null;
        const footnote = periodCount === null ? detail : `${detail} · ${new Intl.NumberFormat("ru-RU").format(periodCount)}`;
        return <Link className="stat-card admin-stat admin-metric-card" href={href} key={key} aria-label={`${label}: ${data.stats[key]}. Открыть раздел`}>
          <span className="admin-metric-top"><span>{label}</span><MetricIcon name={icon} /></span>
          <strong>{new Intl.NumberFormat("ru-RU").format(data.stats[key])}</strong>
          <span className="admin-metric-detail">{footnote}</span>
        </Link>;
      })}</div>
      <div className="analytics-chart-grid">
        <Chart title="Регистрации" points={data.charts.registrations} monthly={data.chartMonthly} />
        <Chart title="Посещения сайта" points={data.charts.visits} monthly={data.chartMonthly} />
        <Chart title="Активность заказов" points={data.charts.orders} monthly={data.chartMonthly} />
        {!compact ? <Chart title="Активность пользователей" points={data.charts.activity} monthly={data.chartMonthly} /> : null}
        {!compact ? <Chart title="Успешные входы" points={data.charts.logins} monthly={data.chartMonthly} /> : null}
        {!compact ? <section className="analytics-chart analytics-roles"><h2>Популярные категории услуг</h2>{data.charts.categories.length ? data.charts.categories.map((item) => {
          const total = data.charts.categories[0]?.count || 1;
          return <div className="analytics-role" key={item.category}><span>{item.category}</span><div className="analytics-role-track"><span style={{ width: `${item.count / total * 100}%` }} /></div><strong>{item.count}</strong></div>;
        }) : <p>За выбранный период опубликованных услуг нет.</p>}</section> : null}
        {!compact ? <section className="analytics-chart analytics-roles"><h2>Пользователи по ролям</h2>{data.charts.roles.map((item) => {
          const total = data.charts.roles.reduce((sum, role) => sum + role.count, 0) || 1;
          return <div className="analytics-role" key={item.role}><span>{item.label}</span><div className="analytics-role-track"><span style={{ width: `${item.count / total * 100}%` }} /></div><strong>{item.count}</strong></div>;
        })}</section> : null}
      </div>
    </> : !error ? <p>Загружаем аналитику…</p> : null}
  </section>;
}
