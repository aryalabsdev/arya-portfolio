const ITEMS = [
  'AI AGENTS',
  'AUTOMATION',
  'WEB INTERFACES',
  'APPLICATIONS',
  'AUTOMATION',
  'PRODUCT SYSTEMS',
]

/** Decorative full-width ticker. Static under reduced motion. */
export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {[0, 1].map((copy) => (
          <div className="ticker__group" key={copy}>
            {ITEMS.map((item, index) => (
              <span className="ticker__item" key={`${copy}-${item}-${index}`}>
                {item}
                <i>+</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
