import { Container } from '@/components/ui/Container'
import { PluginShop } from '@/components/tools/PluginCards'
import { PLUGIN_PLATFORM_NOTE, PLUGIN_PRICE_NOTE, PLUGIN_SHARED_FACTS } from '@/lib/tools/plugins'

export default function PluginsPage() {
  return (
    <>
      <Container bordered className="pb-10 pt-28 sm:pt-32">
        <h1 className="mb-3 font-display text-3xl uppercase tracking-normal text-gold md:text-5xl">Plugins</h1>
        <p className="max-w-xl text-base text-zinc-400 md:text-lg">
          Instruments, effects, EQs and compressors for the way you make music.
        </p>
        <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-zinc-600">{PLUGIN_PLATFORM_NOTE}</p>
      </Container>

      <Container bordered className="border-t border-[#d8aa67]/15 py-12 md:py-16">
        <div className="max-w-2xl">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-600">In the lab</h2>
          <p className="text-base leading-relaxed text-zinc-400">
            I build these plugins myself, for my own sessions first. The Drum Engine is in beta and the rest are still
            in the lab, so nothing here is on sale yet. Open any plugin and leave your email, and I will tell you when
            it is ready.
          </p>
          <p className="mt-3 text-sm text-zinc-500">{PLUGIN_PRICE_NOTE} Prices shown are what I plan to charge at release.</p>
        </div>
      </Container>

      <Container bordered className="border-t border-[#d8aa67]/15 py-12 md:py-16">
        <PluginShop />
      </Container>

      <Container bordered className="border-t border-[#d8aa67]/15 pb-20 pt-12">
        <dl className="grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-3">
          {PLUGIN_SHARED_FACTS.map((fact) => (
            <div key={fact.label}>
              <dt className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{fact.label}</dt>
              <dd className="text-sm leading-relaxed text-zinc-400">{fact.body}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </>
  )
}
