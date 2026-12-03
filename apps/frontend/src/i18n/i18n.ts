import { initReactI18next } from 'react-i18next'
import i18n from 'i18next'
import LanguageDetector, {
  DetectorOptions,
} from 'i18next-browser-languagedetector'
import ICU from 'i18next-icu'

import { Language } from 'formsg-shared/types/form/form'

import { locales } from './locales'

/** Close language codes that FormSG reads as one of its own languages. */
const CLOSE_LANGUAGE_CODES = new Map<string, Language>([
  ['zh', Language.CHINESE],
  ['zh-CN', Language.CHINESE],
  ['zh-Hans', Language.CHINESE],
  ['zh-Hans-SG', Language.CHINESE],
  ['ms', Language.MALAY],
  ['ms-MY', Language.MALAY],
  ['ta', Language.TAMIL],
  ['ta-IN', Language.TAMIL],
])

class FormsgLanguageDetector extends LanguageDetector {
  // Reads `zh` or `zh-CN`, from the link or the device, as `zh-SG`.
  detect(order?: DetectorOptions['order']): string[] {
    return [super.detect(order) ?? []]
      .flat()
      .map((code) => CLOSE_LANGUAGE_CODES.get(code) ?? code)
  }
}

const languageDetector = new FormsgLanguageDetector(null, {
  lookupQuerystring: 'lang',
  // A new name, as older FormSG saved English under `formsg-language` for
  // almost every respondent, which would beat their device language.
  lookupLocalStorage: 'formsg-language-choice',
  // Don't save every language change: English-only forms switch to
  // English, and that would overwrite the respondent's own choice.
  caches: [],
})

/** Remembers the respondent's language for the next form they open. */
export const saveLanguage = (language: string): void =>
  languageDetector.cacheUserLanguage(language, ['localStorage'])

i18n
  .use(ICU)
  .use(languageDetector)
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources: locales,
    fallbackLng: Language.ENGLISH,
    debug: false,
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
    react: {
      // Wrap text nodes rendered by <Trans> in spans so browser translation
      // (which replaces bare text nodes with <font> elements) cannot crash
      // React reconciliation. See https://github.com/facebook/react/issues/11538
      transWrapTextNodes: 'span',
    },
  })

// A language set in the link (?lang=) counts as the respondent's choice,
// as long as FormSG offers it.
const hasLinkLanguage = new URLSearchParams(window.location.search).has('lang')
const isFormsgLanguage = Object.values<string>(Language).includes(i18n.language)
if (hasLinkLanguage && isFormsgLanguage) saveLanguage(i18n.language)

export default i18n
