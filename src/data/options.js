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

// Todos os pratos usam ilustrações em SVG feitas para o convite (public/images/pratos/<id>.svg).
const art = (id) => `/images/pratos/${id}.svg`
const fruit = (id) => `/images/frutas/${id}.webp`
const soda = (id) => `/images/bebidas/${id}.webp`

// Churrasco de Ano Novo: cada casal traz 1 carne, 1 acompanhamento, 1 sobremesa e 1 bebida.
// Carne, acompanhamento e sobremesa não se repetem: o que uma dupla escolhe fica bloqueado para as outras.
export const MAIN_DISHES = [
  { id: 'cupim', name: 'Cupim assado e fatiado', group: 'Bovinas', photo: art('cupim') },
  { id: 'maminha', name: 'Maminha assada ao molho', group: 'Bovinas', photo: art('maminha') },
  { id: 'fraldinha', name: 'Fraldinha assada com cebola', group: 'Bovinas', photo: art('fraldinha') },
  { id: 'picanha', name: 'Picanha em tiras acebolada', group: 'Bovinas', photo: art('picanha') },
  { id: 'carne-sol', name: 'Carne de sol acebolada', group: 'Bovinas', photo: art('carne-sol') },
  { id: 'bisteca', name: 'Bisteca grelhada', group: 'Suínas', photo: art('bisteca') },
  { id: 'costelinha', name: 'Costelinha ao barbecue', group: 'Suínas', photo: art('costelinha') },
  { id: 'panceta', name: 'Panceta crocante', group: 'Suínas', photo: art('panceta') },
  { id: 'lombo', name: 'Lombo assado fatiado', group: 'Suínas', photo: art('lombo') },
  { id: 'coxinha-asa', name: 'Coxinha da asa assada', group: 'Frango', photo: art('coxinha-asa') },
  { id: 'tulipa', name: 'Tulipa temperada', group: 'Frango', photo: art('tulipa') },
  { id: 'sobrecoxa', name: 'Sobrecoxa desossada assada', group: 'Frango', photo: art('sobrecoxa') },
  { id: 'medalhao', name: 'Medalhão com bacon', group: 'Frango', photo: art('medalhao') },
  { id: 'calabresa', name: 'Calabresa acebolada', group: 'Linguiças', photo: art('calabresa') },
  { id: 'linguica-toscana', name: 'Linguiça toscana assada', group: 'Linguiças', photo: art('linguica-toscana') },
]

export const SIDES = [
  { id: 'arroz-passas', name: 'Arroz com passas', photo: art('arroz-passas') },
  { id: 'feijao-tropeiro', name: 'Feijão tropeiro', photo: art('feijao-tropeiro') },
  { id: 'vinagrete', name: 'Vinagrete (tomates verdes)', photo: art('vinagrete') },
  { id: 'farofa', name: 'Farofa de bacon', photo: art('farofa') },
  { id: 'maionese', name: 'Maionese', photo: art('maionese') },
  { id: 'pao-alho', name: 'Pão de alho', photo: art('pao-alho') },
  { id: 'queijo-coalho', name: 'Queijo coalho', photo: art('queijo-coalho') },
  { id: 'macaxeira', name: 'Macaxeira frita', photo: art('macaxeira') },
]

export const DESSERTS = [
  { id: 'panetone', name: 'Panetone', photo: art('panetone') },
  { id: 'sorvete', name: 'Sorvete', photo: art('sorvete') },
  { id: 'mousse-limao', name: 'Mousse de limão', photo: art('mousse-limao') },
  { id: 'mousse-maracuja', name: 'Mousse de maracujá', photo: art('mousse-maracuja') },
  { id: 'gelado-abacaxi', name: 'Gelado de abacaxi', photo: art('gelado-abacaxi') },
  { id: 'pudim', name: 'Pudim', photo: art('pudim') },
  { id: 'bolo', name: 'Bolo com cobertura e recheio', photo: art('bolo') },
  { id: 'pave', name: 'Pavê', photo: art('pave') },
]

// Bebidas: suco ou refrigerante, sempre de 2 litros. Aqui pode repetir.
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

export const SODAS = [
  { id: 'coca-cola', name: 'Coca-Cola', photo: soda('coca-cola') },
  { id: 'pepsi', name: 'Pepsi', photo: soda('pepsi') },
  { id: 'fanta-laranja', name: 'Fanta Laranja', photo: soda('fanta-laranja') },
  { id: 'guarana-antarctica', name: 'Guaraná Antarctica', photo: soda('guarana-antarctica') },
]

export const DRINK_SIZE = '2 litros'

export const STATUS_LABEL = {
  pending: 'Aguardando aceitação',
  confirmed: 'Confirmado',
  declined: 'Recusado',
}

const nameOf = (list, id) => list.find((o) => o.id === id)?.name ?? id

export function drinkText(drink) {
  if (!drink) return null
  return drink.type === 'suco'
    ? `Suco de ${nameOf(JUICES, drink.flavor).toLowerCase()} (${DRINK_SIZE})`
    : `${nameOf(SODAS, drink.flavor)} (${DRINK_SIZE})`
}

// Linhas do resumo "o que vamos levar", usadas na tela final e no PDF.
export function summaryRows(choices) {
  return [
    choices.mainDish && ['Carne', nameOf(MAIN_DISHES, choices.mainDish)],
    choices.side && ['Acompanhamento', nameOf(SIDES, choices.side)],
    choices.dessert && ['Sobremesa', nameOf(DESSERTS, choices.dessert)],
    choices.drink && ['Bebida', drinkText(choices.drink)],
  ].filter(Boolean)
}
