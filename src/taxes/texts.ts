import { commonTexts, createTranslator } from '../i18n'
import texts from './texts.json'

const dictionary = { ...commonTexts, ...texts }

export const translate = createTranslator(dictionary)
