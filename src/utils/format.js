// 7 becomes "07"
export const pad = (n, length = 2) => String(n).padStart(length, '0')

// North-east arrow followed by the text variation selector: without it iOS
// draws the arrow as a blue emoji.
export const ARROW_OUT = '\u2197\uFE0E'

const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize']
const TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' }

// 17 becomes "dix-sept", 21 "vingt et un" (or "vingt et une"). Digits from 100 up.
export function inWords(n, feminine = false) {
  const unit = (value) => (value === 1 && feminine ? 'une' : UNITS[value])
  if (n < 17) return unit(n)
  if (n < 20) return `dix-${UNITS[n - 10]}`
  if (n >= 100) return String(n)
  if (n === 80) return 'quatre-vingts'
  if (n > 80) return `quatre-vingt-${inWords(n - 80, feminine)}`
  // 70 to 79 count from sixty: soixante-dix, soixante et onze…
  const ten = n >= 70 ? 6 : Math.floor(n / 10)
  const rest = n - ten * 10
  if (rest === 0) return TENS[ten]
  const last = rest < 17 ? unit(rest) : inWords(rest)
  return rest === 1 || rest === 11 ? `${TENS[ten]} et ${last}` : `${TENS[ten]}-${last}`
}

export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)
