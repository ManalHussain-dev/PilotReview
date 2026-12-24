const { buildPrompt, sanitizeSecrets } = require('../../services/aiService');

describe('AI Service — Unit Tests', () => {
  describe('sanitizeSecrets()', () => {
    test('redacts Gemini keys, Google tokens, Bearer tokens, and query keys', () => {
      const fakeGeminiKey = String.fromCharCode(65, 73, 122, 97, 83, 121) + 'A'.repeat(33);
      const fakeGoogleToken = String.fromCharCode(65, 81, 46) + 'A'.repeat(40);
      const raw =
        `Failed with value ${fakeGeminiKey} and ${fakeGoogleToken} and Bearer secret_tok_123`;
      const cleaned = sanitizeSecrets(raw);

      expect(cleaned).not.toContain(fakeGeminiKey);
      expect(cleaned).not.toContain(fakeGoogleToken);
      expect(cleaned).not.toContain('secret_tok_123');
      expect(cleaned).toContain('[REDACTED');
    });

    test('returns empty string for non-string or empty input', () => {
      expect(sanitizeSecrets('')).toBe('');
      expect(sanitizeSecrets(null)).toBe('');
      expect(sanitizeSecrets(undefined)).toBe('');
    });
  });

  describe('buildPrompt()', () => {
    test('includes business profile, review rating/comment, and tone settings', () => {
      const prompt = buildPrompt({
        review: {
          authorName: 'Ali Raza',
          rating: 5,
          comment: 'Best espresso in town!'
        },
        business: {
          businessName: 'Brew Haven',
          category: 'Cafe',
          address: '12 Main St'
        },
        settings: {
          tone: 'friendly',
          language: 'en',
          maxReplyLength: 250,
          customInstructions: 'Mention our loyalty card.'
        }
      });

      expect(prompt).toContain('Brew Haven');
      expect(prompt).toContain('Ali Raza');
      expect(prompt).toContain('5 out of 5 stars');
      expect(prompt).toContain('Best espresso in town!');
      expect(prompt).toContain('Response Tone: friendly');
      expect(prompt).toContain('Mention our loyalty card.');
    });
  });
});
