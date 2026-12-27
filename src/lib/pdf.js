// Gera a "listinha" em PDF (A5) com o que a dupla vai levar, data, horário e uma mensagem.
// jsPDF é carregado só quando a pessoa clica em baixar, para não pesar a abertura do convite.
import { EVENT, summaryRows } from '../data/options.js'

const NIGHT = [138, 106, 36]
const INK = [47, 39, 22]
const MUTED = [138, 129, 112]
const GOLD = [201, 163, 90]

async function loadSail(doc) {
  try {
    const buf = await (await fetch('/fonts/Sail-Regular.ttf')).arrayBuffer()
    let bin = ''
    const bytes = new Uint8Array(buf)
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    doc.addFileToVFS('Sail-Regular.ttf', btoa(bin))
    doc.addFont('Sail-Regular.ttf', 'Sail', 'normal')
    return 'Sail'
  } catch {
    return 'times' // sem a fonte, cai para uma serifada padrão
  }
}

// Quebra o texto em linhas sem deixar uma palavra sozinha na última.
function lines(doc, text, width) {
  const out = doc.splitTextToSize(text, width)
  const n = out.length
  if (n > 1 && !out[n - 1].includes(' ')) {
    const prev = out[n - 2].split(' ')
    out[n - 1] = `${prev.pop()} ${out[n - 1]}`
    out[n - 2] = prev.join(' ')
  }
  return out
}

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, 'e')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()

export async function downloadList({ coupleName, choices }) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a5' })
  const display = await loadSail(doc)
  const W = doc.internal.pageSize.getWidth()
  const M = 16
  const center = W / 2

  // Faixa dourada com o título
  doc.setFillColor(...NIGHT)
  doc.rect(0, 0, W, 44, 'F')
  doc.setDrawColor(255, 244, 214)
  doc.setLineWidth(0.3)
  doc.line(M, 39, W - M, 39)
  doc.setTextColor(255, 255, 255)
  doc.setFont(display, 'normal')
  doc.setFontSize(34)
  doc.text(`Feliz ${EVENT.newYear}`, center, 22, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('A listinha do que vocês vão levar para o churrasco de Ano Novo', center, 32, { align: 'center' })

  // Dupla e informações do evento
  let y = 58
  doc.setTextColor(...NIGHT)
  doc.setFont(display, 'normal')
  doc.setFontSize(22)
  doc.text(coupleName, center, y, { align: 'center' })

  y += 10
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...INK)
  doc.text(`Churrasco de Ano Novo, ${EVENT.weekday}, ${EVENT.date} de ${EVENT.year}, às ${EVENT.time}`, center, y, {
    align: 'center',
  })
  y += 5.5
  doc.setTextColor(...MUTED)
  doc.text(EVENT.address, center, y, { align: 'center', maxWidth: W - 2 * M })

  // Lista com caixinhas para marcar
  y += 12
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...INK)
  doc.text('O que vamos levar', M, y)
  y += 3
  doc.setDrawColor(238, 227, 204)
  doc.setLineWidth(0.3)
  doc.line(M, y, W - M, y)

  const rows = summaryRows(choices)
  for (const [label, value] of rows) {
    y += 8.5
    doc.setDrawColor(...NIGHT)
    doc.setLineWidth(0.35)
    doc.roundedRect(M, y - 3.6, 4, 4, 0.6, 0.6)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(...MUTED)
    doc.text(label, M + 7, y - 0.2)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor(...INK)
    doc.text(value, W - M, y - 0.2, { align: 'right', maxWidth: W - 2 * M - 40 })
    y += 3
    doc.setDrawColor(238, 227, 204)
    doc.setLineWidth(0.2)
    doc.line(M, y, W - M, y)
  }

  // Lembretes
  y += 9
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  const notes = lines(
    doc,
    'Lembrete: tragam tudo prontinho (a airfryer daqui dá a esquentada) e em porções generosas, para dar na virada e ainda sobrar para o almoço do dia 1º.',
    W - 2 * M,
  )
  doc.text(notes, center, y, { align: 'center', lineHeightFactor: 1.4 })

  // Mensagem e assinatura
  y += notes.length * 4.4 + 8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...INK)
  const message = lines(
    doc,
    'Obrigado por virarem o ano com a gente. Que a nossa mesa seja farta, os abraços sejam apertados e o ano ' +
      'que chega encha cada coração de paz e alegria. Estamos ansiosos para receber vocês!',
    W - 2 * M,
  )
  doc.text(message, center, y, { align: 'center', lineHeightFactor: 1.45 })

  y += message.length * 5.1 + 5
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  doc.text('Com amor,', center, y, { align: 'center' })
  doc.setFont(display, 'normal')
  doc.setFontSize(20)
  doc.setTextColor(...NIGHT)
  doc.text('Mardoqueu & Karina', center, y + 8.5, { align: 'center' })

  doc.save(`listinha-reveillon-${slug(coupleName)}.pdf`)
}
