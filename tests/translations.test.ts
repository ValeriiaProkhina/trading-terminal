import { describe, it, expect } from 'vitest';
import { translations } from '../translations';

/**
 * Recursively extracts all dot-separated key paths from a nested object.
 * For example, { a: { b: 'x', c: { d: 'y' } } } produces ['a.b', 'a.c.d'].
 */
function getKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value = obj[key];
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...getKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

/**
 * Recursively collects all leaf (non-object) values from a nested object.
 * Returns an array of { key, value } pairs.
 */
function getLeafValues(obj: Record<string, unknown>, prefix = ''): { key: string; value: unknown }[] {
  const leaves: { key: string; value: unknown }[] = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value = obj[key];
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      leaves.push(...getLeafValues(value as Record<string, unknown>, fullKey));
    } else {
      leaves.push({ key: fullKey, value });
    }
  }
  return leaves;
}

const SUPPORTED_LANGUAGES = ['en', 'ru', 'es', 'pl'] as const;
type Language = (typeof SUPPORTED_LANGUAGES)[number];

describe('translations', () => {
  // ─────────────────────────────────────────────────
  // 1. All 4 languages exist
  // ─────────────────────────────────────────────────
  describe('language availability', () => {
    it('should export a translations object', () => {
      expect(translations).toBeDefined();
      expect(typeof translations).toBe('object');
    });

    it.each(SUPPORTED_LANGUAGES)('should have language "%s"', (lang) => {
      expect(translations).toHaveProperty(lang);
      expect(translations[lang]).toBeDefined();
    });

    it('should have exactly 4 languages', () => {
      expect(Object.keys(translations)).toHaveLength(4);
    });

    it('should only contain the expected language keys', () => {
      expect(Object.keys(translations).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    });
  });

  // ─────────────────────────────────────────────────
  // 2. Required top-level sections in every language
  // ─────────────────────────────────────────────────
  describe('top-level sections', () => {
    const requiredSections = ['nav', 'hero', 'auth', 'trading'];

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" should have all required top-level sections',
      (lang) => {
        const langObj = translations[lang] as Record<string, unknown>;
        for (const section of requiredSections) {
          expect(langObj).toHaveProperty(section);
          expect(typeof langObj[section]).toBe('object');
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 3. Auth section — required keys in every language
  // ─────────────────────────────────────────────────
  describe('auth section keys', () => {
    const requiredAuthKeys = [
      'loginTitle',
      'usernameOrEmail',
      'password',
      'loginButton',
      'loggingIn',
      'noAccount',
      'loginError',
      'serverUnavailable',
      'connectionError',
      'registerTitle',
      'inviteCode',
      'inviteCodePlaceholder',
      'checkingCode',
      'codeValid',
      'codeInvalid',
      'username',
      'email',
      'confirmPassword',
      'maxChars',
      'maxCharsTitle',
      'registerButton',
      'registering',
      'hasAccount',
      'passwordsDontMatch',
      'enterValidCode',
      'passwordTooLong',
      'passwordTooShort',
      'registerError',
      'invalidInviteCode',
      'codeCheckError',
    ];

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" auth section should have all required keys',
      (lang) => {
        const auth = (translations[lang] as Record<string, Record<string, unknown>>).auth;
        expect(auth).toBeDefined();

        for (const key of requiredAuthKeys) {
          expect(auth).toHaveProperty(key);
        }
      }
    );

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" auth values should all be non-empty strings',
      (lang) => {
        const auth = (translations[lang] as Record<string, Record<string, unknown>>).auth;
        for (const key of requiredAuthKeys) {
          const value = auth[key];
          expect(typeof value).toBe('string');
          expect((value as string).trim().length).toBeGreaterThan(0);
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 4. Nav section — required keys in every language
  // ─────────────────────────────────────────────────
  describe('nav section keys', () => {
    const requiredNavKeys = [
      'clients',
      'trading',
      'technology',
      'insights',
      'aboutUs',
      'logIn',
      'getStarted',
      'startTrading',
      'logout',
    ];

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" nav section should have all required keys',
      (lang) => {
        const nav = (translations[lang] as Record<string, Record<string, unknown>>).nav;
        expect(nav).toBeDefined();

        for (const key of requiredNavKeys) {
          expect(nav).toHaveProperty(key);
        }
      }
    );

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" nav values should all be non-empty strings',
      (lang) => {
        const nav = (translations[lang] as Record<string, Record<string, unknown>>).nav;
        for (const key of requiredNavKeys) {
          const value = nav[key];
          expect(typeof value).toBe('string');
          expect((value as string).trim().length).toBeGreaterThan(0);
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 5. Trading section — required keys in every language
  // ─────────────────────────────────────────────────
  describe('trading section keys', () => {
    const requiredTradingKeys = [
      'watchlist',
      'search',
      'sell',
      'buy',
      'quantity',
      'leverage',
      'value',
      'placeNewOrder',
      'stopLoss',
      'takeProfit',
      'loading',
      'noOpenOrders',
      'closeOrder',
      'expandAll',
      'newTrade',
    ];

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" trading section should have all required keys',
      (lang) => {
        const trading = (translations[lang] as Record<string, Record<string, unknown>>).trading;
        expect(trading).toBeDefined();

        for (const key of requiredTradingKeys) {
          expect(trading).toHaveProperty(key);
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 6. No language has missing keys compared to English
  // ─────────────────────────────────────────────────
  describe('key completeness against English reference', () => {
    const enKeys = getKeys(translations.en as unknown as Record<string, unknown>);

    it('English should have at least 50 translation keys', () => {
      expect(enKeys.length).toBeGreaterThan(50);
    });

    it.each(['ru', 'es', 'pl'] as const)(
      'language "%s" should have all keys present in English',
      (lang) => {
        const langKeys = getKeys(translations[lang] as unknown as Record<string, unknown>);
        const langKeySet = new Set(langKeys);

        const missingKeys: string[] = [];
        for (const enKey of enKeys) {
          if (!langKeySet.has(enKey)) {
            missingKeys.push(enKey);
          }
        }

        if (missingKeys.length > 0) {
          // Provide a clear error message listing all missing keys
          expect(missingKeys).toEqual([]);
        }
        expect(missingKeys).toHaveLength(0);
      }
    );

    it.each(['ru', 'es', 'pl'] as const)(
      'language "%s" should not have extra keys absent in English',
      (lang) => {
        const langKeys = getKeys(translations[lang] as unknown as Record<string, unknown>);
        const enKeySet = new Set(enKeys);

        const extraKeys: string[] = [];
        for (const langKey of langKeys) {
          if (!enKeySet.has(langKey)) {
            extraKeys.push(langKey);
          }
        }

        if (extraKeys.length > 0) {
          expect(extraKeys).toEqual([]);
        }
        expect(extraKeys).toHaveLength(0);
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 7. All string values are non-empty strings
  // ─────────────────────────────────────────────────
  describe('non-empty string values', () => {
    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" should have only non-empty string leaf values',
      (lang) => {
        const leaves = getLeafValues(translations[lang] as unknown as Record<string, unknown>);

        const emptyLeaves: string[] = [];
        const nonStringLeaves: string[] = [];

        for (const { key, value } of leaves) {
          if (typeof value !== 'string') {
            nonStringLeaves.push(`${key} (type: ${typeof value})`);
          } else if (value.trim().length === 0) {
            emptyLeaves.push(key);
          }
        }

        if (nonStringLeaves.length > 0) {
          expect(nonStringLeaves).toEqual([]);
        }
        if (emptyLeaves.length > 0) {
          expect(emptyLeaves).toEqual([]);
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 8. Structure consistency — identical nesting
  // ─────────────────────────────────────────────────
  describe('structure consistency', () => {
    const enKeys = getKeys(translations.en as unknown as Record<string, unknown>).sort();

    it.each(['ru', 'es', 'pl'] as const)(
      'language "%s" should have the exact same nested key structure as English',
      (lang) => {
        const langKeys = getKeys(translations[lang] as unknown as Record<string, unknown>).sort();
        expect(langKeys).toEqual(enKeys);
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 9. Nested sub-sections integrity
  // ─────────────────────────────────────────────────
  describe('nested sub-sections', () => {
    const expectedTradingSubSections = [
      'portfolioTabs',
      'tableHeaders',
      'sidebar',
      'categories',
      'marketStatus',
      'profile',
      'deposit',
      'banner',
      'orders',
    ];

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" trading section should have all nested sub-sections',
      (lang) => {
        const trading = (translations[lang] as Record<string, Record<string, unknown>>).trading;

        for (const sub of expectedTradingSubSections) {
          expect(trading).toHaveProperty(sub);
          expect(typeof trading[sub]).toBe('object');
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 10. Hero section required keys
  // ─────────────────────────────────────────────────
  describe('hero section keys', () => {
    const requiredHeroKeys = ['years', 'title', 'description'];

    it.each(SUPPORTED_LANGUAGES)(
      'language "%s" hero section should have all required keys',
      (lang) => {
        const hero = (translations[lang] as Record<string, Record<string, unknown>>).hero;
        expect(hero).toBeDefined();

        for (const key of requiredHeroKeys) {
          expect(hero).toHaveProperty(key);
          expect(typeof hero[key]).toBe('string');
          expect((hero[key] as string).trim().length).toBeGreaterThan(0);
        }
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 11. Key count consistency
  // ─────────────────────────────────────────────────
  describe('key count consistency', () => {
    const enKeyCount = getKeys(translations.en as unknown as Record<string, unknown>).length;

    it.each(['ru', 'es', 'pl'] as const)(
      'language "%s" should have the same number of keys as English (%i)',
      (lang) => {
        const langKeyCount = getKeys(translations[lang] as unknown as Record<string, unknown>).length;
        expect(langKeyCount).toBe(enKeyCount);
      }
    );
  });

  // ─────────────────────────────────────────────────
  // 12. Translations should differ across languages
  // ─────────────────────────────────────────────────
  describe('language differentiation', () => {
    it('Russian translations should differ from English', () => {
      const enAuth = (translations.en as Record<string, Record<string, string>>).auth;
      const ruAuth = (translations.ru as Record<string, Record<string, string>>).auth;

      // At least the loginTitle should be different between languages
      expect(ruAuth.loginTitle).not.toBe(enAuth.loginTitle);
    });

    it('Spanish translations should differ from English', () => {
      const enAuth = (translations.en as Record<string, Record<string, string>>).auth;
      const esAuth = (translations.es as Record<string, Record<string, string>>).auth;

      expect(esAuth.loginTitle).not.toBe(enAuth.loginTitle);
    });

    it('Polish translations should differ from English', () => {
      const enAuth = (translations.en as Record<string, Record<string, string>>).auth;
      const plAuth = (translations.pl as Record<string, Record<string, string>>).auth;

      expect(plAuth.loginTitle).not.toBe(enAuth.loginTitle);
    });
  });
});
