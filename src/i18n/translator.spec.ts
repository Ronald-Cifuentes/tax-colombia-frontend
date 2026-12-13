import { commonTexts, createTranslator } from './translator'

const translate = createTranslator({
  ...commonTexts,
  sample: { greeting: 'Hola {name}', nested: { count: '{count} documentos', plain: 'Sin datos' } },
})

describe('createTranslator', () => {
  it('reads nested keys', () => {
    expect(translate('sample.nested.plain')).toBe('Sin datos')
    expect(translate('common.close')).toBe('Cerrar')
  })

  it('interpolates named parameters and keeps unknown placeholders', () => {
    expect(translate('sample.greeting', { name: 'Ana' })).toBe('Hola Ana')
    expect(translate('sample.nested.count', { count: 3 })).toBe('3 documentos')
    expect(translate('sample.greeting')).toBe('Hola {name}')
  })
})
