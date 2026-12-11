import Link from "next/link";
import { HeaderSession } from "./header-session";

const navigation = [
  { href: "/catalog", label: "Каталог" },
  { href: "/catalog", label: "Исполнители" },
  { href: "/orders", label: "Заказы" },
  { href: "/chats", label: "Сообщения" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="VideoMarket — главная">
        <span className="brand-mark">V</span>
        <span>video<span className="brand-light">market</span></span>
      </Link>
      <nav className="main-nav" aria-label="Основная навигация">
        {navigation.map((item) => (
          <Link href={item.href} key={item.label}>{item.label}</Link>
        ))}
      </nav>
      <HeaderSession />
    </header>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-intro">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="intro-copy">{description}</p>
      </div>
      {action ? <div className="intro-action">{action}</div> : null}
    </div>
  );
}

export function SectionTitle({
  title,
  detail,
  href,
  linkLabel = "Смотреть все",
}: {
  title: string;
  detail?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {detail ? <p>{detail}</p> : null}
      </div>
      {href ? <Link className="text-link" href={href}>{linkLabel} <span aria-hidden="true">→</span></Link> : null}
    </div>
  );
}
