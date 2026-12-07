import { describe, expect, it } from 'vitest';
import { telegramAlertText } from './telegramAlert.text';

const link = 'https://rokpet.example/alerts';

describe('telegramAlertText', () => {
  it('puts every match found together in one message, each pet named once', () => {
    const { text } = telegramAlertText({ count: 3, names: ['Tiger', 'Leo', 'Tiger'], reminder: false, link, locale: 'en' });
    expect(text).toBe(`Rok Pet: 3 found pets might be Tiger and Leo. Check the photos.\n${link}`);
  });

  it('speaks of one found pet in the singular', () => {
    const { text } = telegramAlertText({ count: 1, names: ['Max'], reminder: false, link, locale: 'en' });
    expect(text.startsWith('Rok Pet: 1 found pet might be Max.')).toBe(true);
  });

  it('says it is a reminder', () => {
    const { text } = telegramAlertText({ count: 2, names: ['Leo'], reminder: true, link, locale: 'en' });
    expect(text.startsWith('Rok Pet reminder: 2 found pets that might be Leo are still waiting for you.')).toBe(true);
  });

  it('writes Khmer for a Khmer owner, with a Khmer Seen button', () => {
    const msg = telegramAlertText({ count: 2, names: ['Tiger', 'Leo'], reminder: false, link, locale: 'km' });
    expect(msg.text).toContain('Tiger និង Leo');
    expect(msg.seenButton).toBe('បានឃើញហើយ');
  });
});
