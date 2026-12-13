import { render, screen } from '@testing-library/react'
import { Router } from 'wouter'
import { memoryLocation } from 'wouter/memory-location'
import { SwaggerPage } from './SwaggerPage'

describe('SwaggerPage', () => {
  it('shows the server Swagger UI with the Postman collection and a way back', () => {
    render(
      <Router hook={memoryLocation({ path: '/documentation' }).hook}>
        <SwaggerPage />
      </Router>
    )

    expect(screen.getByTitle('Documentación del API')).toHaveAttribute('src', '/api/documentation')
    expect(screen.getByRole('link', { name: 'colección de Postman' })).toHaveAttribute(
      'href',
      'https://documenter.getpostman.com/view/1431398/2sAY4uCido#intro'
    )
    expect(screen.getByRole('link', { name: 'Volver a la aplicación' })).toHaveAttribute(
      'href',
      '/'
    )
  })
})
