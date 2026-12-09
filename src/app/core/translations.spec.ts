import de from '../../../public/i18n/de.json';
import en from '../../../public/i18n/en.json';

type TranslationTree = { [key: string]: string | TranslationTree };

const flattenKeys = (tree: TranslationTree, prefix = ''): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : flattenKeys(value, `${prefix}${key}.`),
  );

describe('Translations', () => {
  it('should provide the same keys for every language', () => {
    expect(flattenKeys(de).sort()).toEqual(flattenKeys(en).sort());
  });

  it('should provide a label for every resilience topic', () => {
    expect(Object.keys(en.topic).sort()).toEqual(Object.keys(de.topic).sort());
    expect(Object.keys(en.topic).length).toBe(12);
  });
});
