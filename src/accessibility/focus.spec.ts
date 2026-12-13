import { findFocusableElements } from './focus'

function containerWith(html: string): HTMLDivElement {
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  return container
}

describe('findFocusableElements', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('collects links, controls and positively tabbable elements in document order', () => {
    const container = containerWith(
      '<a href="#" id="a"></a><button id="b"></button><input id="c"><select id="d"></select><textarea id="e"></textarea><div tabindex="0" id="f"></div>'
    )

    expect(findFocusableElements(container).map(element => element.id)).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
      'f',
    ])
  })

  it('skips disabled controls, hidden inputs, anchors without href and negative tab indexes', () => {
    const container = containerWith(
      '<a id="a"></a><button disabled></button><input type="hidden"><input disabled><div tabindex="-1"></div><button id="kept"></button>'
    )

    expect(findFocusableElements(container).map(element => element.id)).toEqual(['kept'])
  })
})
