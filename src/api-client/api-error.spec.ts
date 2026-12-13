import { ApiError, errorMessage, serverMessage, validationErrors } from './api-error'

describe('ApiError', () => {
  it('uses the server message', () => {
    expect(new ApiError(500, { message: 'Error interno' }).message).toBe('Error interno')
  })

  it('falls back to the server error text', () => {
    expect(new ApiError(404, { error: 'Empresa no encontrada.' }).message).toBe(
      'Empresa no encontrada.'
    )
  })

  it('falls back to the status code', () => {
    const error = new ApiError(503, {})

    expect(error.message).toBe('HTTP 503')
    expect(error.status).toBe(503)
    expect(error.name).toBe('ApiError')
  })
})

describe('validationErrors', () => {
  it('returns the field errors of unprocessable responses', () => {
    expect(validationErrors(new ApiError(422, { errors: { dv: ['Requerido'] } }))).toEqual({
      dv: ['Requerido'],
    })
  })

  it('returns nothing for other failures', () => {
    expect(validationErrors(new ApiError(422, {}))).toBeNull()
    expect(validationErrors(new ApiError(500, { errors: {} }))).toBeNull()
    expect(validationErrors(new Error('x'))).toBeNull()
  })
})

describe('errorMessage', () => {
  it('reads the message of errors and stringifies anything else', () => {
    expect(errorMessage(new Error('Failed to fetch'))).toBe('Failed to fetch')
    expect(errorMessage('timeout')).toBe('timeout')
  })
})

describe('serverMessage', () => {
  it('prefers the message the server sent', () => {
    expect(serverMessage(new ApiError(500, { message: 'Error al actualizar' }), 'x')).toBe(
      'Error al actualizar'
    )
  })

  it('falls back when the server sent no message or the request never arrived', () => {
    expect(serverMessage(new ApiError(500, {}), 'Error interno del servidor')).toBe(
      'Error interno del servidor'
    )
    expect(serverMessage(new TypeError('Failed to fetch'), 'Error interno del servidor')).toBe(
      'Error interno del servidor'
    )
  })
})
