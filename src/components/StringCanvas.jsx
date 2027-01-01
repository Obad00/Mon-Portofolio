import { useStrings } from '../hooks/useStrings.js'

// A drawing made of strings. Always decorative: the text it shows is also in the page.
export default function StringCanvas({ count, draw, spread }) {
  const ref = useStrings({ count, draw, spread })
  return <canvas className="strings" ref={ref} aria-hidden="true" />
}
