import { toWire } from '../api-client'
import type { JsonToken, ParsedJson, ResolutionDraft } from './types'

const STRING = /"(?:[^"\\]|\\.)*"/y

const COLON = /\s*:/y

const LITERAL = /\b(?:true|false|null)\b/y

const NUMBER = /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y

const LINE_COMMENT = /\/\/[^\n]*/y

interface Scanned {
  tokens: JsonToken[]
  length: number
}

function matchAt(pattern: RegExp, code: string, index: number): string | null {
  pattern.lastIndex = index
  return pattern.exec(code)?.[0] ?? null
}

function single(kind: JsonToken['kind'], text: string): Scanned {
  return { tokens: [{ kind, text }], length: text.length }
}

function scanString(code: string, index: number, text: string): Scanned {
  const colon = matchAt(COLON, code, index + text.length)
  return colon
    ? {
        tokens: [
          { kind: 'key', text },
          { kind: 'plain', text: colon },
        ],
        length: text.length + colon.length,
      }
    : single('string', text)
}

function scanToken(code: string, index: number): Scanned | null {
  const comment = matchAt(LINE_COMMENT, code, index)
  if (comment) return single('comment', comment)
  const text = matchAt(STRING, code, index)
  if (text) return scanString(code, index, text)
  const literal = matchAt(LITERAL, code, index)
  if (literal) return single('boolean', literal)
  const number = matchAt(NUMBER, code, index)
  return number ? single('number', number) : null
}

export function highlightJson(code: string): JsonToken[] {
  const tokens: JsonToken[] = []
  let plain = ''
  let index = 0
  while (index < code.length) {
    const scanned = scanToken(code, index)
    if (scanned) {
      if (plain) tokens.push({ kind: 'plain', text: plain })
      plain = ''
      tokens.push(...scanned.tokens)
      index += scanned.length
    } else {
      plain += code[index]
      index += 1
    }
  }
  if (plain) tokens.push({ kind: 'plain', text: plain })
  return tokens
}

export function stripComments(code: string): string {
  return code
    .split('\n')
    .map(line => {
      const marker = line.indexOf('//')
      return marker === -1 ? line : line.slice(0, marker).trimEnd()
    })
    .join('\n')
}

function relaxed(text: string): string {
  return text
    .replaceAll(/\/\*[\s\S]*?\*\x2F/g, '')
    .replaceAll(/(^|[^:"'\\])\/\/[^\n\r]*/g, '$1')
    .replaceAll(/,(\s*[}\]])/g, '$1')
    .replaceAll(/([{,]\s*)([A-Za-z_$][\w$-]*)\s*:/g, '$1"$2":')
    .replaceAll(/'((?:[^'\\]|\\.)*)'/g, '"$1"')
}

export function parseInvoiceJson(text: string): ParsedJson {
  try {
    return { ok: true, data: JSON.parse(text) }
  } catch (strictError) {
    try {
      return { ok: true, data: JSON.parse(relaxed(text)) }
    } catch {
      return { ok: false, error: (strictError as Error).message }
    }
  }
}

export function withResolution(json: string, draft: ResolutionDraft): string {
  const parsed = parseInvoiceJson(json)
  if (!parsed.ok || typeof parsed.data !== 'object' || parsed.data === null) return json
  const invoice = {
    ...parsed.data,
    ...(draft.prefix ? { prefix: draft.prefix } : {}),
    ...(draft.resolution ? toWire({ resolutionNumber: draft.resolution }) : {}),
    ...(draft.from ? { number: Number(draft.from) } : {}),
  }
  return JSON.stringify(invoice, null, 2)
}

export function formatResponse(response: unknown): string {
  return typeof response === 'string' ? response : JSON.stringify(response, null, 2)
}
