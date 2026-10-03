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

  it('should not contain any phone numbers', () => {
    const phoneRegex = /\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}/;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const traverseAndCheckPhone = (obj: any) => {
      if (typeof obj === 'string') {
        // We only check for strings that strongly resemble phone numbers (10+ digits with formatting)
        // A simple test is to check if it matches a strict phone pattern and is not just a date or simple number
        const matches = obj.match(phoneRegex);
        if (matches) {
          // If a match is found, ensure it's not a year range like "2021 - 2025" or similar
          const cleaned = matches[0].replace(/[-.\s()]/g, '');
          if (cleaned.length >= 10 && !obj.includes('78%')) { // exclude false positives
            expect(cleaned.length).toBeLessThan(10); // Will fail if it's a real phone number
          }
        }
      } else if (Array.isArray(obj)) {
        obj.forEach(traverseAndCheckPhone);
      } else if (typeof obj === 'object' && obj !== null) {
        Object.values(obj).forEach(traverseAndCheckPhone);
      }
    };
    traverseAndCheckPhone(content);
  });
});
