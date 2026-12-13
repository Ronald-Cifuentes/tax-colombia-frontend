import { documentTexts } from '../electronic-documents'
import { commonTexts, createTranslator, type TextKey } from '../i18n'
import texts from './texts.json'

const dictionary = { ...commonTexts, ...texts, ...documentTexts }

export const translate = createTranslator(dictionary)

export type TranslationKey = TextKey<typeof dictionary>
