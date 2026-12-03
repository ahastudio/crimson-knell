import { describe, expect, it } from 'vitest';
import { clearMessage, createMessage, say, tickMessage } from './messages';
import type { Message } from './types';

const SECONDS = 4;
const DEFAULT_SECONDS = 2.8;
const HALF = 0.5;

function firstThenQueued(firstSeconds: number): Message {
  const message = createMessage();
  say({ message, text: '첫 글', options: { seconds: firstSeconds } });
  say({ message, text: '다음 글', options: { seconds: SECONDS, isQueued: true } });
  return message;
}

describe('message queue', () => {
  it('바로 보이고 기본 시간 동안 남는다', () => {
    const message = createMessage();
    say({ message, text: '첫 글' });
    expect([message.text, message.remainingSeconds]).toEqual(['첫 글', DEFAULT_SECONDS]);
  });

  it('이어 보이기로 한 글은 지금 글이 끝난 뒤에 보인다', () => {
    const message = firstThenQueued(HALF);
    tickMessage(message, 1);
    tickMessage(message, 1);
    expect([message.text, message.remainingSeconds]).toEqual(['다음 글', SECONDS]);
  });

  it('보이는 글이 없으면 이어 보이기 글도 바로 보인다', () => {
    const message = createMessage();
    say({ message, text: '바로', options: { isQueued: true } });
    expect(message.text).toBe('바로');
  });

  it('지우면 남은 시간과 이어 보일 글이 사라지고 이후 갱신해도 그대로다', () => {
    const message = firstThenQueued(DEFAULT_SECONDS);
    clearMessage(message);
    tickMessage(message, 1);
    expect([message.remainingSeconds, message.queue]).toEqual([0, []]);
  });
});
