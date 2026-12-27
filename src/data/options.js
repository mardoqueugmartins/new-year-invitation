// Fonte única dos dados do convite. Importado pelo front (React) e pelo servidor (server/api.js).

export const FAMILY = 'Martins'

export const EVENT = {
  date: '31 de dezembro',
  weekday: 'quinta-feira',
  year: 2026,
  time: '22h',
  // Início da festa (horário de Maceió). Usado na contagem regressiva do convite.
  startsAt: '2026-12-31T22:00:00-03:00',
  // A virada: o convite comemora quando chegar a meia-noite.
  midnight: '2027-01-01T00:00:00-03:00',
  newYear: 2027,
  address: 'Rua C, Loteamento Parque dos Cajueiros, Qd. "D", Nº 8',
  mapsQuery: 'Loteamento Parque dos Cajueiros, Rua C',
}

export const COUPLES = [
  { id: 'damiao-socorro', name: 'Damião & Socorro', photo: '/images/duplas/damiao-socorro.webp' },
  { id: 'keyla-claudio', name: 'Keyla & Cláudio', photo: '/images/duplas/keyla-claudio.webp' },
  { id: 'karine-lucineia', name: 'Karine & Lucinéia', photo: '/images/duplas/karine-lucineia.webp' },
  { id: 'flavia-fabiano', name: 'Flávia & Fabiano', photo: '/images/duplas/flavia-fabiano.webp' },
  { id: 'keise-severino', name: 'Keise & Severino', photo: '/images/duplas/keise-severino.webp' },
  { id: 'mardoqueu-karina', name: 'Mardoqueu & Karina', photo: '/images/duplas/mardoqueu-karina.webp' },
]

const img = (id) => `/images/pratos/${id}.webp`
// Pratos de Réveillon que não tinham foto: ilustrações em SVG.
const art = (id) => `/images/pratos/${id}.svg`
const fruit = (id) => `/images/frutas/${id}.webp`
const soda = (id) => `/images/bebidas/${id}.webp`

export const MAIN_DISHES = [
  { id: 'tender', name: 'Tender', photo: art('tender') },
  { id: 'pernil', name: 'Pernil assado', photo: art('pernil') },
  { id: 'chester', name: 'Chester', photo: art('chester') },
  { id: 'lombo', name: 'Lombo com abacaxi', photo: art('lombo') },
  { id: 'peixe-assado', name: 'Peixe assado', photo: art('peixe-assado') },
  { id: 'bacalhoada', name: 'Bacalhoada', photo: img('bacalhoada') },
  { id: 'salpicao', name: 'Salpicão', photo: img('salpicao') },
  { id: 'carne-bovina', name: 'Carne bovina', photo: img('carne-bovina') },
]

export const SIDES = [
  { id: 'lentilha', name: 'Lentilha da sorte', photo: art('lentilha') },
  { id: 'arroz-grega', name: 'Arroz à grega', photo: art('arroz-grega') },
  { id: 'farofa', name: 'Farofa', photo: img('farofa') },
  { id: 'maionese', name: 'Salada de maionese', photo: img('maionese') },
  { id: 'salada-tropical', name: 'Salada tropical', photo: img('salada-tropical') },
  { id: 'pure', name: 'Purê de batata inglesa', photo: img('pure') },
  { id: 'batata-palha', name: 'Batata palha', photo: img('batata-palha') },
  { id: 'cuscuz', name: 'Cuscuz recheado', photo: img('cuscuz') },
]

// Sucos: 2 litros cada. A foto é da fruta.
export const JUICES = [
  { id: 'uva', name: 'Uva', photo: fruit('uva') },
  { id: 'abacaxi', name: 'Abacaxi', photo: fruit('abacaxi') },
  { id: 'limao', name: 'Limão', photo: fruit('limao') },
  { id: 'laranja', name: 'Laranja', photo: fruit('laranja') },
  { id: 'maracuja', name: 'Maracujá', photo: fruit('maracuja') },
  { id: 'caju', name: 'Caju', photo: fruit('caju') },
  { id: 'acerola', name: 'Acerola', photo: fruit('acerola') },
  { id: 'goiaba', name: 'Goiaba', photo: fruit('goiaba') },
]

// Refrigerantes: garrafa de 2 litros.
export const SODAS = [
  { id: 'coca-cola', name: 'Coca-Cola', photo: soda('coca-cola') },
  { id: 'pepsi', name: 'Pepsi', photo: soda('pepsi') },
  { id: 'fanta-laranja', name: 'Fanta Laranja', photo: soda('fanta-laranja') },
  { id: 'guarana-antarctica', name: 'Guaraná Antarctica', photo: soda('guarana-antarctica') },
]

export const DRINK_SIZE = '2 litros'

export const DESSERTS = [
  { id: 'salada-frutas', name: 'Salada de frutas', photo: art('salada-frutas') },
  { id: 'sorvete', name: 'Sorvete', photo: art('sorvete') },
  { id: 'pudim', name: 'Pudim de leite', photo: img('pudim') },
  { id: 'pave', name: 'Pavê', photo: img('pave') },
  { id: 'mousse', name: 'Mousse de maracujá', photo: img('mousse') },
  { id: 'bombom-travessa', name: 'Bombom de travessa', photo: img('bombom-travessa') },
  { id: 'delicia-abacaxi', name: 'Delícia de abacaxi', photo: img('delicia-abacaxi') },
  { id: 'torta-holandesa', name: 'Torta holandesa', photo: img('torta-holandesa') },
  { id: 'docinhos', name: 'Docinhos de festa', photo: img('docinhos') },
]

export const STATUS_LABEL = {
  pending: 'Aguardando aceitação',
  confirmed: 'Confirmado',
  declined: 'Recusado',
}

const nameOf = (list, id) => list.find((o) => o.id === id)?.name ?? id

// Linhas do resumo "o que vamos levar", usadas na tela final e no PDF.
export function summaryRows(choices) {
  const { drink, dessert } = choices
  const drinkText = !drink
    ? null
    : drink.type === 'suco'
      ? `Suco de ${nameOf(JUICES, drink.flavor).toLowerCase()} (${DRINK_SIZE})`
      : `${nameOf(SODAS, drink.flavor)} (${DRINK_SIZE})`
  return [
    choices.mainDish && ['Prato principal', nameOf(MAIN_DISHES, choices.mainDish)],
    choices.side && ['Acompanhamento', nameOf(SIDES, choices.side)],
    drinkText && ['Bebida', drinkText],
    dessert && ['Sobremesa', dessert.bring ? nameOf(DESSERTS, dessert.item) : 'Não vão trazer'],
  ].filter(Boolean)
}
