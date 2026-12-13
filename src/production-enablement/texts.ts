import { resolutionTexts } from '../resolutions'
import { commonTexts, createTranslator, type TextKey } from '../i18n'
import texts from './texts.json'

const dictionary = { ...commonTexts, ...texts, ...resolutionTexts }

export const translate = createTranslator(dictionary)

export type TranslationKey = TextKey<typeof dictionary>
