import type { Message, Snapshot } from '@/data/types';
import { DemoRuleError } from '@/features/bookings/rules';
import { formatShortDate, formatTime, istDateKey, nowIso } from '@/features/schedule/time';

export function sendMessage(s: Snapshot, threadId: string, text: string, messageId: string): Snapshot {
  const body = text.trim();
  if (!body) throw new DemoRuleError('Type a message before sending.');
  if (!s.threads.some((t) => t.id === threadId)) throw new DemoRuleError('Conversation not found.');
  const message: Message = { id: messageId, threadId, from: 'me', text: body, sentAt: nowIso() };
  return { ...s, messages: [...s.messages, message] };
}

export function threadMessages(s: Snapshot, threadId: string): Message[] {
  return s.messages.filter((m) => m.threadId === threadId).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

export function lastMessage(s: Snapshot, threadId: string): Message | undefined {
  const list = threadMessages(s, threadId);
  return list[list.length - 1];
}

/** Time for today's messages, otherwise a short date (IST). */
export function stamp(iso: string): string {
  return istDateKey(new Date(iso)) === istDateKey() ? formatTime(iso) : formatShortDate(iso);
}
