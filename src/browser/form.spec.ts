import { formText } from './form'

describe('formText', () => {
  it('reads text fields and ignores missing fields and files', () => {
    const form = document.createElement('form')
    form.innerHTML = "<input name='nit' value='900123456'><input name='rut' type='file'>"

    expect(formText(form, 'nit')).toBe('900123456')
    expect(formText(form, 'missing')).toBe('')
    expect(formText(form, 'rut')).toBe('')
  })
})
