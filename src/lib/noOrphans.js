// Evita que a última linha de um texto fique com uma palavra só: une as duas últimas palavras
// com espaço não-quebrável. Complementa o `text-wrap: pretty` para navegadores que não o suportam.
const SELECTOR = 'p, h1, h2, h3, li, dd, blockquote, .option-name, .couple-name, .option-note, .option-hint, .couple-note'
const NBSP = ' '

function lastTextNode(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let last = null
  while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) last = walker.currentNode
  return last
}

function fix(el) {
  const node = lastTextNode(el)
  if (!node || node.nodeValue.includes(NBSP)) return
  const value = node.nodeValue
  const m = value.match(/ (\S+)\s*$/)
  // palavra curta no fim (até 14 letras) é a que costuma ficar sozinha
  if (!m || m[1].length > 14) return
  node.nodeValue = value.slice(0, m.index) + NBSP + value.slice(m.index + 1)
}

export function preventOrphans(root) {
  let scheduled = false
  const run = () => {
    scheduled = false
    root.querySelectorAll(SELECTOR).forEach(fix)
  }
  const observer = new MutationObserver(() => {
    if (!scheduled) {
      scheduled = true
      requestAnimationFrame(run)
    }
  })
  observer.observe(root, { childList: true, subtree: true, characterData: true })
  run()
}
