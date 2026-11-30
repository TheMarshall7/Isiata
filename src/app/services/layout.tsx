import { ServicesSubnav } from '@/components/services/ServicesSubnav'

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ServicesSubnav />
      {children}
    </>
  )
}
