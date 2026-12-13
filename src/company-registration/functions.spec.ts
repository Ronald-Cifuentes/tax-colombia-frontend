import { ApiError } from '../api-client'
import { absoluteUrl, failureMessage, joinedMessages, violationMessages } from './functions'

describe('violationMessages', () => {
  it('translates violations into field errors', () => {
    expect(violationMessages({ nit: 'required', email: 'notDetected' })).toEqual({
      nit: ['Campo obligatorio.'],
      email: ['Campo no detectado.'],
    })
  })
})

describe('joinedMessages', () => {
  it('joins every message on its own line', () => {
    expect(joinedMessages({ a: ['uno'], b: ['dos', 'tres'] })).toBe('uno\ndos\ntres')
  })
})

describe('failureMessage', () => {
  it('surfaces validation errors', () => {
    expect(failureMessage(new ApiError(422, { errors: { nit: ['Requerido'] } }), 'x')).toEqual({
      errors: { nit: ['Requerido'] },
      message: 'Requerido',
    })
  })

  it('prefers the error, then the message, then the fallback', () => {
    expect(
      failureMessage(new ApiError(500, { error: 'Falla', message: 'Otro' }), 'x').message
    ).toBe('Falla')
    expect(failureMessage(new ApiError(500, { message: 'Otro' }), 'x').message).toBe('Otro')
    expect(failureMessage(new ApiError(500, {}), 'x').message).toBe('x')
    expect(failureMessage(new Error('red'), 'x')).toEqual({ errors: null, message: 'x' })
  })
})

describe('absoluteUrl', () => {
  it('resolves API paths against the page origin', () => {
    expect(absoluteUrl('/api/ubl2.1/invoice')).toBe('http://localhost/api/ubl2.1/invoice')
  })
})
