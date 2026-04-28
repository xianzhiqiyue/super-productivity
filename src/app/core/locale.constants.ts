import localeZh from '@angular/common/locales/zh';

/**
 * Supported app language for the Chinese-first personal todo fork.
 *
 * Keep this intentionally narrow: the product direction is Simplified Chinese
 * first, not a general-purpose translated upstream distribution.
 */
export enum LanguageCode {
  zh = 'zh', // Chinese (Simplified)
}

export const AUTO_SWITCH_LNGS: LanguageCode[] = [];
export const RTL_LANGUAGES: LanguageCode[] = [];

/**
 * Date-time locale values kept as string constants for legacy data and tests.
 * Only zh_cn is exposed in the settings UI for the simplified product.
 */
export const DateTimeLocales = {
  en_gb: 'en-gb',
  en_us: 'en-us',
  tr_tr: 'tr-tr',
  de_de: 'de-de',
  fr_fr: 'fr-fr',
  es_es: 'es-es',
  it_it: 'it-it',
  ru_ru: 'ru-ru',
  zh_cn: 'zh-cn',
  ja_jp: 'ja-jp',
  ko_kr: 'ko-kr',
  cs_cz: 'cs-cz',
  sk_sk: 'sk-sk',
  uk_ua: 'uk-ua',
  ro_ro: 'ro-ro',
  ro_md: 'ro-md',
  pl_pl: 'pl-pl',
  pt_br: 'pt-br',
} as const;

export type DateTimeLocale = (typeof DateTimeLocales)[keyof typeof DateTimeLocales];

/** Default locale data for the Chinese-first fork. */
export const DEFAULT_LOCALE_DATA = localeZh;

export const DEFAULT_LANGUAGE = LanguageCode.zh;
export const DEFAULT_LOCALE = DateTimeLocales.zh_cn;
export const DEFAULT_FIRST_DAY_OF_WEEK = 1; // monday
