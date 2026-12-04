import { initReactI18next } from 'react-i18next'
import i18n from 'i18next'
import LanguageDetector, {
  DetectorOptions,
} from 'i18next-browser-languagedetector'
import ICU from 'i18next-icu'

import { Language } from 'formsg-shared/types/form/form'

import { locales } from './locales'

const TRADITIONAL_CHINESE = /^zh-(hant|tw|hk|mo)\b/

const toFormsgLanguage = (code: string): string => {
  const lower = code.toLowerCase().replace(/_/g, '-')
  const [primary] = lower.split('-')
  if (primary === 'zh' && !TRADITIONAL_CHINESE.test(lower)) {
    return Language.CHINESE
  }
  if (primary === 'ms') return Language.MALAY
  if (primary === 'ta') return Language.TAMIL
  return code
}

class FormsgLanguageDetector extends LanguageDetector {
  // Reads `zh` or `zh-CN`, from the link or the device, as `zh-SG`.
  detect(order?: DetectorOptions['order']): string[] {
    return [super.detect(order) ?? []].flat().map(toFormsgLanguage)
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
const hasLinkLanguage = languageDetector.detect(['querystring']).length > 0
const isFormsgLanguage = Object.values<string>(Language).includes(i18n.language)
if (hasLinkLanguage && isFormsgLanguage) saveLanguage(i18n.language)

export default i18n
