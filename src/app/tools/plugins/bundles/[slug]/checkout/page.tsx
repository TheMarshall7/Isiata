import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PluginCheckout, type CheckoutSummary } from '@/components/tools/PluginCheckout'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { bundleHref, getBundle, getBundlePlugins } from '@/lib/tools/plugins'
import { bundleCheckoutHref, isBillingAvailable } from '@/lib/tools/plugin-checkout'

// Reads the Stripe price environment at request time, so a price can go live without a rebuild.
export const dynamic = 'force-dynamic'

type Params = { slug: string }

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const params = await props.params;
  const bundle = getBundle(params.slug)
  if (!bundle) return {}
  return {
    ...buildPageMetadata({
      title: `Checkout: ${bundle.name} | Isiata`,
      description: `Buy ${bundle.name} from Isiata.`,
      path: bundleCheckoutHref(bundle),
      keywords: [bundle.name, 'Isiata', 'plugin bundle', 'checkout'],
      noIndex: true,
    }),
  }
}

export default async function BundleCheckoutPage(props: { params: Promise<Params> }) {
  const params = await props.params;
  const bundle = getBundle(params.slug)
  if (!bundle) notFound()

  const plugins = getBundlePlugins(bundle)

  const summary: CheckoutSummary = {
    kind: 'bundle',
    slug: bundle.slug,
    available: isBillingAvailable('bundle', bundle.slug),
    eyebrow: `Bundle · ${plugins.length} plugins`,
    name: bundle.name,
    tagline: bundle.tagline,
    heroSrc: bundle.hero,
    heroAlt: `${bundle.name}: the plugins in the bundle`,
    price: bundle.launchPrice,
    priceNote: 'Launch price. One purchase covers every plugin in the bundle.',
    included: plugins.map((p) => p.name),
    includedLabel: 'What you get',
    notifySource: `checkout_bundle_${bundle.slug}`,
    backHref: bundleHref(bundle),
    backLabel: `Back to ${bundle.name}`,
  }

  return <PluginCheckout summary={summary} />
}
