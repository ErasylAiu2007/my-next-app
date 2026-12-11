"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";

type AdminUser = { name: string; email: string };
type NavItem = { href: string; label: string; icon: string };

const primaryLinks: NavItem[] = [
  { href: "/admin", label: "Обзор", icon: "home" },
  { href: "/admin/analytics", label: "Аналитика", icon: "chart" },
];

const managementLinks: NavItem[] = [
  { href: "/admin/users", label: "Пользователи", icon: "users" },
  { href: "/admin/buyers", label: "Заказчики", icon: "buyer" },
  { href: "/admin/performers", label: "Исполнители", icon: "performer" },
  { href: "/admin/services", label: "Услуги", icon: "services" },
  { href: "/admin/orders", label: "Заказы", icon: "orders" },
  { href: "/admin/reports", label: "Жалобы", icon: "reports" },
  { href: "/admin/reviews", label: "Отзывы", icon: "reviews" },
];

const systemLinks: NavItem[] = [
  { href: "/admin/audit", label: "Журнал действий", icon: "audit" },
  { href: "/admin/settings", label: "Настройки", icon: "settings" },
];

const pageTitles: Record<string, string> = {
  "/admin": "Обзор",
  "/admin/analytics": "Аналитика",
  "/admin/users": "Пользователи",
  "/admin/buyers": "Заказчики",
  "/admin/performers": "Исполнители",
  "/admin/services": "Услуги",
  "/admin/orders": "Заказы",
  "/admin/reports": "Жалобы",
  "/admin/reviews": "Отзывы",
  "/admin/audit": "Журнал действий",
  "/admin/settings": "Настройки",
};

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("videomarket-admin-sidebar-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("videomarket-admin-sidebar-change", callback);
  };
}

function getSidebarSnapshot() {
  return window.localStorage.getItem("videomarket-admin-sidebar") === "collapsed";
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const drawings: Record<string, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    buyer: <><circle cx="9" cy="8" r="4" /><path d="M3 21v-2a6 6 0 0 1 12 0v2M19 8v6M16 11h6" /></>,
    performer: <><path d="M4 20v-1a5 5 0 0 1 10 0v1" /><circle cx="9" cy="8" r="3" /><path d="m16 11 2 2 4-4M16 5a3 3 0 0 1 4 0" /></>,
    services: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
    orders: <><path d="M8 3h8l4 4v14H4V3z" /><path d="M8 3v5h8V3M8 13h8M8 17h5" /></>,
    reports: <><path d="M4 22V4" /><path d="M4 5h15l-2 4 2 4H4" /></>,
    reviews: <><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></>,
    audit: <><path d="M8 3h8l4 4v14H4V3z" /><path d="M8 12h8M8 16h8M8 8h3" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4L5.7 15a8 8 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8H12l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4 1.4 1.1a8 8 0 0 1 .1 1.8Z" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    collapse: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 10l-2 2 2 2" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{drawings[name] ?? drawings.services}</svg>;
}

function SidebarLinks({ links, pathname, collapsed, onNavigate }: { links: NavItem[]; pathname: string; collapsed: boolean; onNavigate?: () => void }) {
  return <div className="admin-nav-group">
    {links.map((item) => {
      const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
      return <Link className={`admin-nav-link${active ? " is-active" : ""}`} href={item.href} key={item.href} title={collapsed ? item.label : undefined} aria-current={active ? "page" : undefined} onClick={onNavigate}>
        <Icon name={item.icon} /><span>{item.label}</span>{active ? <span className="admin-nav-active-mark" /> : null}
      </Link>;
    })}
  </div>;
}

export function AdminShell({ children, user, pendingReports }: { children: ReactNode; user: AdminUser; pendingReports: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const collapsed = useSyncExternalStore(subscribeSidebar, getSidebarSnapshot, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const title = pageTitles[pathname] ?? "Панель администратора";
  const searchable = managementLinks.some(({ href }) => href === pathname);
  const initial = user.name.trim().slice(0, 1).toLocaleUpperCase("ru") || "A";

  function toggleSidebar() {
    window.localStorage.setItem("videomarket-admin-sidebar", collapsed ? "expanded" : "collapsed");
    window.dispatchEvent(new Event("videomarket-admin-sidebar-change"));
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    const destination = `${pathname}${params.size ? `?${params}` : ""}`;
    router.push(destination);
    window.dispatchEvent(new CustomEvent("videomarket:admin-search", { detail: { query: query.trim() } }));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event("videomarket:auth-state-changed"));
    router.push("/login");
    router.refresh();
  }

  return <div className={`admin-shell${collapsed ? " is-collapsed" : ""}`}>
    <aside className={`admin-sidebar${mobileOpen ? " is-mobile-open" : ""}`} aria-label="Боковая панель администратора">
      <Link className="admin-brand" href="/admin" aria-label="VideoMarket — обзор">
        <span className="admin-brand-mark">V</span><span className="admin-brand-copy"><strong>videomarket</strong><small>CONTROL CENTER</small></span>
      </Link>
      <button className="admin-collapse-button" type="button" aria-label={collapsed ? "Развернуть боковую панель" : "Свернуть боковую панель"} title={collapsed ? "Развернуть меню" : "Свернуть меню"} onClick={toggleSidebar}><Icon name="collapse" /></button>
      <nav className="admin-sidebar-nav" aria-label="Навигация администратора">
        <p className="admin-nav-label">Рабочее пространство</p>
        <SidebarLinks links={primaryLinks} pathname={pathname} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />
        <p className="admin-nav-label">Управление</p>
        <SidebarLinks links={managementLinks} pathname={pathname} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />
        <p className="admin-nav-label">Система</p>
        <SidebarLinks links={systemLinks} pathname={pathname} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />
      </nav>
      <div className="admin-sidebar-account">
        <Link className="admin-account-link" href="/admin/settings" title={collapsed ? user.name : undefined}>
          <span className="admin-account-avatar">{initial}</span>
          <span className="admin-account-copy"><strong>{user.name}</strong><small>Администратор</small></span>
          <Icon name="chevron" size={15} />
        </Link>
      </div>
    </aside>
    {mobileOpen ? <button className="admin-mobile-backdrop" aria-label="Закрыть меню" type="button" onClick={() => setMobileOpen(false)} /> : null}
    <div className="admin-main">
      <header className="admin-topbar">
        <button className="admin-mobile-menu" type="button" aria-label="Открыть меню" onClick={() => setMobileOpen(true)}><Icon name="collapse" /></button>
        <div className="admin-heading">
          <div className="admin-breadcrumb"><Link href="/admin">VideoMarket</Link><Icon name="chevron" size={13} /><span>{title}</span></div>
          <h1>{title}</h1>
        </div>
        <div className="admin-topbar-actions">
          {searchable ? <form className="admin-global-search" role="search" onSubmit={submitSearch}>
            <Icon name="search" size={17} /><input type="search" aria-label="Поиск по текущему разделу" placeholder="Поиск в разделе…" value={query} onChange={(event) => setQuery(event.target.value)} />
            <kbd>↵</kbd>
          </form> : null}
          <Link className="admin-topbar-icon" href="/admin/reports" aria-label={`${pendingReports} новых жалоб`} title="Очередь жалоб"><Icon name="bell" />{pendingReports ? <span>{pendingReports > 99 ? "99+" : pendingReports}</span> : null}</Link>
          <div className="admin-profile-menu">
            <button type="button" className={`admin-profile-trigger${profileOpen ? " is-open" : ""}`} aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}>
              <span className="admin-account-avatar">{initial}</span><span className="admin-profile-trigger-copy"><strong>{user.name}</strong><small>Администратор</small></span><Icon name="chevron" size={15} />
            </button>
            {profileOpen ? <div className="admin-profile-dropdown">
              <p>{user.email}</p><Link href="/admin/settings" onClick={() => setProfileOpen(false)}>Настройки</Link>
              <button type="button" onClick={() => void logout()}><Icon name="logout" size={16} />Выйти</button>
            </div> : null}
          </div>
        </div>
      </header>
      <main className="admin-content">{children}</main>
    </div>
  </div>;
}
