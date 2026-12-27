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
// Itens que não tinham foto: ilustrações em SVG feitas para o convite.
const art = (id) => `/images/pratos/${id}.svg`
const fruit = (id) => `/images/frutas/${id}.webp`
const soda = (id) => `/images/bebidas/${id}.webp`

// Churrasco sem churrasqueira: cada casal traz 1 carne, 1 acompanhamento e 1 sobremesa OU 1 bebida.
// Nada se repete: o que uma dupla escolhe fica bloqueado para as outras.
export const MAIN_DISHES = [
  { id: 'picanha', name: 'Picanha em tiras', photo: art('picanha') },
  { id: 'contrafile', name: 'Contrafilé acebolado', photo: art('contrafile') },
  { id: 'maminha', name: 'Maminha assada', photo: art('maminha') },
  { id: 'fraldinha', name: 'Fraldinha temperada', photo: art('fraldinha') },
  { id: 'costelinha', name: 'Costelinha suína ao barbecue', photo: art('costelinha') },
  { id: 'linguica-toscana', name: 'Linguiça toscana', photo: art('linguica-toscana') },
  { id: 'calabresa', name: 'Calabresa acebolada', photo: img('calabresa') },
  { id: 'coxinha-asa', name: 'Coxinha da asa temperada', photo: art('coxinha-asa') },
  { id: 'medalhao', name: 'Medalhão de frango com bacon', photo: art('medalhao') },
  { id: 'espetinho', name: 'Espetinho misto (carne, frango e legumes)', photo: art('espetinho') },
]

export const SIDES = [
  { id: 'arroz-branco', name: 'Arroz branco', photo: art('arroz-branco') },
  { id: 'arroz-grega', name: 'Arroz à grega', photo: art('arroz-grega') },
  { id: 'feijao-tropeiro', name: 'Feijão tropeiro', photo: img('feijao-tropeiro') },
  { id: 'farofa', name: 'Farofa com bacon', photo: img('farofa') },
  { id: 'vinagrete', name: 'Vinagrete', photo: art('vinagrete') },
  { id: 'maionese', name: 'Salada de maionese', photo: img('maionese') },
  { id: 'pao-alho', name: 'Pão de alho', photo: art('pao-alho') },
  { id: 'queijo-coalho', name: 'Queijo coalho', photo: art('queijo-coalho') },
  { id: 'macaxeira', name: 'Macaxeira cozida ou frita', photo: art('macaxeira') },
  { id: 'salpicao', name: 'Salpicão de frango', photo: img('salpicao') },
]

export const DESSERTS = [
  { id: 'sorvete', name: 'Sorvete', photo: art('sorvete') },
  { id: 'mousse', name: 'Mousse de maracujá', photo: img('mousse') },
  { id: 'mousse-chocolate', name: 'Mousse de chocolate', photo: art('mousse-chocolate') },
  { id: 'mousse-limao', name: 'Mousse de limão', photo: art('mousse-limao') },
  { id: 'delicia-abacaxi', name: 'Gelado de abacaxi', photo: img('delicia-abacaxi') },
  { id: 'pave', name: 'Pavê de chocolate', photo: img('pave') },
  { id: 'pudim', name: 'Pudim de leite', photo: img('pudim') },
  { id: 'torta-limao', name: 'Torta de limão', photo: art('torta-limao') },
  { id: 'banoffee', name: 'Banoffee', photo: art('banoffee') },
  { id: 'salada-frutas', name: 'Salada de frutas', photo: art('salada-frutas') },
]

export const DRINKS = [
  { id: 'coca-cola', name: 'Coca-Cola', photo: soda('coca-cola') },
  { id: 'guarana', name: 'Guaraná', photo: soda('guarana-antarctica') },
  { id: 'refri-laranja', name: 'Refrigerante de laranja', photo: soda('fanta-laranja') },
  { id: 'refri-uva', name: 'Refrigerante de uva', photo: art('refri-uva') },
  { id: 'refri-zero', name: 'Refrigerante zero', photo: art('refri-zero') },
  { id: 'suco-laranja', name: 'Suco de laranja', photo: fruit('laranja') },
  { id: 'suco-maracuja', name: 'Suco de maracujá', photo: fruit('maracuja') },
  { id: 'suco-abacaxi', name: 'Suco de abacaxi com hortelã', photo: fruit('abacaxi') },
  { id: 'suco-uva', name: 'Suco de uva', photo: fruit('uva') },
  { id: 'suco-caja', name: 'Suco de cajá', photo: art('suco-caja') },
]

export const STATUS_LABEL = {
  pending: 'Aguardando aceitação',
  confirmed: 'Confirmado',
  declined: 'Recusado',
}

const nameOf = (list, id) => list.find((o) => o.id === id)?.name ?? id

// Linhas do resumo "o que vamos levar", usadas na tela final e no PDF.
export function summaryRows(choices) {
  return [
    choices.mainDish && ['Carne', nameOf(MAIN_DISHES, choices.mainDish)],
    choices.side && ['Acompanhamento', nameOf(SIDES, choices.side)],
    choices.dessert && ['Sobremesa', nameOf(DESSERTS, choices.dessert)],
    choices.drink && ['Bebida', nameOf(DRINKS, choices.drink)],
  ].filter(Boolean)
}
