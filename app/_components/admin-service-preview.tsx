"use client";

import Image from "next/image";
import Link from "next/link";

type ReportedService = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  status: string;
  imageUrl: string;
  videoUrl: string;
  createdAt: Date;
  seller: { id: string; name: string; email: string };
};

function safeMediaUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? value : "";
  } catch {
    return "";
  }
}

export function AdminServicePreview({ service, reportsHref = "/admin/reports" }: { service: ReportedService; reportsHref?: string }) {
  const imageUrl = safeMediaUrl(service.imageUrl);
  const videoUrl = safeMediaUrl(service.videoUrl);

  return <main className="page-shell standard-page admin-reported-service">
    <div className="page-intro"><div><p className="eyebrow">ПРОВЕРКА ЖАЛОБЫ · {service.status === "published" ? "ОПУБЛИКОВАНО" : service.status.toLocaleUpperCase("ru")}</p><h1>{service.title}</h1><p className="intro-copy">Публикация {service.id}</p></div><Link className="button button-outline" href={reportsHref}>← К жалобам</Link></div>
    <div className="admin-reported-service-grid">
      <section className="detail-panel">
        <p className="eyebrow">ПУБЛИКАЦИЯ</p>
        <p><strong>Автор:</strong> {service.seller.name} · {service.seller.email}</p>
        <p><strong>Категория:</strong> {service.category}</p>
        <p><strong>Цена:</strong> {new Intl.NumberFormat("ru-KZ").format(service.price)} ₸</p>
        <p><strong>Дата:</strong> {new Date(service.createdAt).toLocaleString("ru-RU")}</p>
        <h2>Описание</h2><p className="admin-reported-description">{service.description}</p>
      </section>
      <section className="detail-panel" aria-label="Материалы услуги">
        <p className="eyebrow">МЕДИАМАТЕРИАЛЫ</p>
        <details className="admin-sensitive-preview">
          <summary><strong>⚠ Возможен контент, требующий проверки</strong><span>Нажмите, чтобы осознанно показать оригинальные материалы</span></summary>
          <div className="admin-sensitive-content">
            {imageUrl ? <Image src={imageUrl} alt={`Оригинальное изображение услуги «${service.title}»`} width={960} height={640} unoptimized /> : null}
            {videoUrl ? <video src={videoUrl} controls preload="metadata">Ваш браузер не поддерживает воспроизведение видео.</video> : null}
            {!imageUrl && !videoUrl ? <p>К услуге не прикреплены фотографии или видео.</p> : null}
          </div>
        </details>
      </section>
    </div>
  </main>;
}
