import type { Message } from './types';

const DEFAULT_MESSAGE_SECONDS = 2.8;

interface SayOptions {
  seconds?: number;
  isQueued?: boolean;
}

export function createMessage(): Message {
  return { text: '', remainingSeconds: 0, queue: [] };
}

export function say(message: Message, text: string, options: SayOptions = {}): void {
  const seconds = options.seconds ?? DEFAULT_MESSAGE_SECONDS;
  if (options.isQueued === true && message.remainingSeconds > 0) {
    message.queue.push({ text, seconds });
    return;
  }
  showNow(message, text, seconds);
}

function showNow(message: Message, text: string, seconds: number): void {
  message.text = text;
  message.remainingSeconds = seconds;
  message.queue.length = 0;
}

export function tickMessage(message: Message, deltaSeconds: number): void {
  if (message.remainingSeconds > 0) {
    message.remainingSeconds -= deltaSeconds;
    return;
  }
  showNextQueued(message);
}

function showNextQueued(message: Message): void {
  const next = message.queue.shift();
  if (next !== undefined) {
    message.text = next.text;
    message.remainingSeconds = next.seconds;
  }
}

export function clearMessage(message: Message): void {
  message.remainingSeconds = 0;
  message.queue.length = 0;
}
