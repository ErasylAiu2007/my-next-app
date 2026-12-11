import { Suspense } from "react";
import { ChatConversation } from "../../_components/chat-ui";

async function ChatContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChatConversation chatId={id} />;
}

export default function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Suspense fallback={<main className="page-shell standard-page"><p>Загружаем переписку…</p></main>}><ChatContent params={params} /></Suspense>;
}
