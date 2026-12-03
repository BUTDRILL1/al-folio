import { describe, it, expect } from 'vitest';
import { content } from '@/content/content';

describe('Content Schema Validation', () => {
  it('should not have any empty strings', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const traverse = (obj: any) => {
      if (typeof obj === 'string') {
        expect(obj.trim()).not.toBe('');
      } else if (Array.isArray(obj)) {
        obj.forEach(traverse);
      } else if (typeof obj === 'object' && obj !== null) {
        Object.values(obj).forEach(traverse);
      }
    };
    traverse(content);
  });

  it('should verify contact details and ensure no unexpected phone numbers outside content.contact.phone', () => {
    expect(content.contact).toBeDefined();
    expect(content.contact.email).toBeTruthy();
    expect(typeof content.contact.email).toBe('string');
    expect(content.contact.email.trim()).not.toBe('');

    expect(content.contact.github).toBeTruthy();
    expect(typeof content.contact.github).toBe('string');
    expect(content.contact.github.trim()).not.toBe('');

    expect(content.contact.phone).toBeTruthy();
    expect(typeof content.contact.phone).toBe('string');
    expect(content.contact.phone.trim()).not.toBe('');

    const phoneRegex = /\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}/;

    const checkValue = (val: unknown, path: string) => {
      if (typeof val === 'string') {
        if (path === 'contact.phone' || val === content.contact.phone) {
          return;
        }
        const matches = val.match(phoneRegex);
        if (matches) {
          const cleaned = matches[0].replace(/[-.\s()]/g, '');
          if (cleaned.length >= 10 && !val.includes('78%')) {
            expect(cleaned.length).toBeLessThan(10);
          }
        }
      }
    };

    const traverse = (node: unknown, path = '') => {
      if (typeof node === 'string') {
        checkValue(node, path);
      } else if (Array.isArray(node)) {
        node.forEach((item, index) => {
          traverse(item, `${path}[${index}]`);
        });
      } else if (node !== null && typeof node === 'object') {
        Object.entries(node as Record<string, unknown>).forEach(([key, value]) => {
          const nextPath = path ? `${path}.${key}` : key;
          traverse(value, nextPath);
        });
      }
    };

    traverse(content);
  });
});
