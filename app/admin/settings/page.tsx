export default function AdminSettingsPage() {
  return <main className="admin-page">
    <section className="detail-panel">
      <p className="admin-settings-intro">Безопасные параметры базы и администратора задаются локально в переменных окружения.</p>
      <h2>Настройка базы</h2>
      <p>Путь к SQLite задаётся в DATABASE_URL. Для локальной разработки используется файл dev.db.</p>
      <h2>Первый администратор</h2>
      <p>Создайте администратора командой npm run db:seed-admin после настройки ADMIN_EMAIL и ADMIN_PASSWORD в локальном .env. Пароль хранится только в виде криптографического хеша.</p>
      <p>Изменения ролей, блокировки пользователей, услуг, заказов и жалоб записываются в журнал действий.</p>
    </section>
  </main>;
}
