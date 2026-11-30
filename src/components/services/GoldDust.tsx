/** Repeatable scatter, so the server and browser draw the same specks. */
function scatter(i: number, salt: number) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return v - Math.floor(v)
}

const COUNT = 240

const SPECKS = Array.from({ length: COUNT }, (_, i) => {
  // Edge to edge, with every third speck gathered nearer the wheel.
  const across = scatter(i, 1)
  const gathered = i % 3 === 0
  const bright = i % 8 === 1
  const size = bright ? 3.5 + scatter(i, 3) * 2.5 : 1 + scatter(i, 3) * 2
  const n = (v: number) => Number(v.toFixed(2))
  return {
    left: n(gathered ? 28 + across * 44 : across * 100),
    top: n(scatter(i, 2) * 100),
    size: n(size),
    bright,
    drift: n(9 + scatter(i, 4) * 14),
    delay: n(-scatter(i, 5) * 20),
    x: n((scatter(i, 6) - 0.5) * 44),
    y: n(-14 - scatter(i, 7) * 40),
    twinkle: n(2.5 + scatter(i, 8) * 4.5),
  }
})

/** Slow gold motes and a faint haze. Place inside a `relative` parent, behind its content. */
export function GoldDust() {
  return (
    <div aria-hidden className="pointer-events-none absolute -bottom-16 -top-44 left-1/2 w-screen -translate-x-1/2">
      <div className="mystic-haze absolute inset-0" />
      {SPECKS.map((s, i) => (
        <span
          key={i}
          className="gold-mote absolute"
          style={
            {
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDuration: `${s.drift}s`,
              animationDelay: `${s.delay}s`,
              '--mote-x': `${s.x}px`,
              '--mote-y': `${s.y}px`,
            } as React.CSSProperties
          }
        >
          <span
            className={s.bright ? 'gold-speck gold-speck-bright' : 'gold-speck'}
            style={{ animationDuration: `${s.twinkle}s`, animationDelay: `${s.delay}s` }}
          />
        </span>
      ))}
    </div>
  )
}
