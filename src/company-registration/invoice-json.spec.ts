import { HABILITATION_RESOLUTION } from './consts'
import {
  formatResponse,
  highlightJson,
  parseInvoiceJson,
  stripComments,
  withResolution,
} from './invoice-json'
import { toWire } from '../api-client'

describe('highlightJson', () => {
  it('classifies keys, strings, literals, numbers and comments', () => {
    expect(highlightJson('{ "a": "b", "c": true, "d": -1.5e3 } // nota\n')).toEqual([
      { kind: 'plain', text: '{ ' },
      { kind: 'key', text: '"a"' },
      { kind: 'plain', text: ':' },
      { kind: 'plain', text: ' ' },
      { kind: 'string', text: '"b"' },
      { kind: 'plain', text: ', ' },
      { kind: 'key', text: '"c"' },
      { kind: 'plain', text: ':' },
      { kind: 'plain', text: ' ' },
      { kind: 'boolean', text: 'true' },
      { kind: 'plain', text: ', ' },
      { kind: 'key', text: '"d"' },
      { kind: 'plain', text: ':' },
      { kind: 'plain', text: ' ' },
      { kind: 'number', text: '-1.5e3' },
      { kind: 'plain', text: ' } ' },
      { kind: 'comment', text: '// nota' },
      { kind: 'plain', text: '\n' },
    ])
  })

  it('keeps adjacent tokens apart', () => {
    expect(highlightJson('"a""b"')).toEqual([
      { kind: 'string', text: '"a"' },
      { kind: 'string', text: '"b"' },
    ])
  })

  it('returns nothing for empty code', () => {
    expect(highlightJson('')).toEqual([])
  })
})

describe('stripComments', () => {
  it('removes the explanatory comments', () => {
    expect(stripComments('{\n  "a": 1,   // uno\n}')).toBe('{\n  "a": 1,\n}')
  })
})

describe('parseInvoiceJson', () => {
  it('parses strict JSON', () => {
    expect(parseInvoiceJson('{"a":1}')).toEqual({ ok: true, data: { a: 1 } })
  })

  it('repairs the usual paste mistakes', () => {
    expect(parseInvoiceJson("{ a: 'x', /* b */ url: 'http://x', // c\n list: [1,], }")).toEqual({
      ok: true,
      data: { a: 'x', url: 'http://x', list: [1] },
    })
  })

  it('reports the strict parser error when repair fails', () => {
    const parsed = parseInvoiceJson('{ nada')

    expect(parsed.ok).toBe(false)
    expect(parsed.ok || parsed.error).toMatch(/JSON/)
  })
})

describe('withResolution', () => {
  it('copies prefix, resolution number and first number into the invoice', () => {
    expect(
      JSON.parse(withResolution('{"prefix":"X","number":1}', HABILITATION_RESOLUTION))
    ).toEqual(
      toWire({
        prefix: 'SETP',
        resolutionNumber: '18760000001',
        number: 990000000,
      })
    )
  })

  it('keeps blank resolution values out', () => {
    expect(
      JSON.parse(
        withResolution('{"prefix":"X"}', {
          ...HABILITATION_RESOLUTION,
          prefix: '',
          resolution: '',
          from: '',
        })
      )
    ).toEqual({
      prefix: 'X',
    })
  })

  it('leaves unreadable or non object JSON untouched', () => {
    expect(withResolution('{ roto', HABILITATION_RESOLUTION)).toBe('{ roto')
    expect(withResolution('null', HABILITATION_RESOLUTION)).toBe('null')
    expect(withResolution('3', HABILITATION_RESOLUTION)).toBe('3')
  })
})

describe('formatResponse', () => {
  it('pretty prints objects and keeps text', () => {
    expect(formatResponse({ a: 1 })).toBe('{\n  "a": 1\n}')
    expect(formatResponse('texto')).toBe('texto')
  })
})
