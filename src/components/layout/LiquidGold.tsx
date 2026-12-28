/** Repeatable scatter for the gold specks. */
function scatter(i: number, salt: number) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return v - Math.floor(v)
}

const SPECKS = Array.from({ length: 46 }, (_, i) => {
  const delay = `${(-scatter(i, 5) * 14).toFixed(2)}s`
  const size = `${(i % 7 === 1 ? 3.5 + scatter(i, 3) * 2 : 1.2 + scatter(i, 3) * 2).toFixed(2)}px`
  return {
    wrap: {
      left: `${(((i + scatter(i, 1)) / 46) * 100).toFixed(2)}%`,
      top: `${(((i * 17) % 46) * 2 + scatter(i, 2) * 8).toFixed(2)}%`,
      width: size,
      height: size,
      animationDuration: `${(6 + scatter(i, 4) * 8).toFixed(2)}s`,
      animationDelay: delay,
      '--mote-x': `${((scatter(i, 6) - 0.5) * 120).toFixed(1)}px`,
      '--mote-y': `${(-50 - scatter(i, 7) * 110).toFixed(1)}px`,
    } as React.CSSProperties,
    twinkle: { animationDuration: `${(2.5 + scatter(i, 8) * 4).toFixed(2)}s`, animationDelay: delay },
  }
})

/** Liquid gold, drifting slowly, with specks over it. Shared by the phone menu and the links page. */
export function LiquidGold() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src="/brand/overlays/world-sound.webp"
        alt=""
        className="liquid-flow absolute inset-0 h-full w-full object-cover opacity-80 mix-blend-screen"
      />
      {/* A mirrored second pass fading in and out makes the gold seem to move. */}
      <div className="absolute inset-0 -scale-x-100 mix-blend-screen">
        <img src="/brand/overlays/world-sound.webp" alt="" className="liquid-glint absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className="mystic-haze absolute inset-0" />
      {/* Keeps the links easy to read. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_48%_at_center,rgba(0,0,0,0.72),transparent_100%)]" />
      {SPECKS.map((speck, i) => (
        <span key={i} className="gold-mote hero-mote absolute" style={speck.wrap}>
          <span className="gold-speck" style={speck.twinkle} />
        </span>
      ))}
    </div>
  )
}
