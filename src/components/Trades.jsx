import { useEffect, useRef, useState } from 'react'
import { domains, projects } from '../data/projects.js'
import { createBundles, tradePositions } from '../strings/bundles.js'
import { capitalize, inWords } from '../utils/format.js'

const trades = domains.map((domain) => ({
  ...domain,
  key: domain.cat,
  total: projects.filter((p) => p.cat === domain.cat).length,
}))
const items = projects.map((p) => ({ label: p.t.split(' · ')[0], trade: p.cat }))
const positions = tradePositions(trades)

export default function Trades({ onSelect }) {
  const canvasRef = useRef(null)
  const bundlesRef = useRef(null)
  const [active, setActive] = useState(null)

  useEffect(() => {
    const bundles = createBundles(canvasRef.current, { items, trades, onProject: () => setActive(null) })
    bundlesRef.current = bundles
    return () => bundles.destroy()
  }, [])

  useEffect(() => bundlesRef.current.setTrade(active), [active])

  return (
    <section id="metiers">
      <h2>{capitalize(inWords(projects.length))} projets, {inWords(trades.length)} métiers.</h2>
      <div className="trades" style={{ '--rows': projects.length }} onPointerLeave={() => setActive(null)}>
        <canvas ref={canvasRef} aria-hidden="true" />
        {trades.map((trade, i) => (
          <div
            key={trade.key}
            className={active === trade.key ? 'trade on' : 'trade'}
            style={{ top: `${positions[i] * 100}%` }}
            onPointerEnter={() => setActive(trade.key)}
          >
            <h3>
              <button
                type="button"
                onClick={() => onSelect(trade.key)}
                onFocus={() => setActive(trade.key)}
                onBlur={() => setActive(null)}
              >
                {trade.total} · {trade.t}
              </button>
            </h3>
            <p>{trade.p}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
