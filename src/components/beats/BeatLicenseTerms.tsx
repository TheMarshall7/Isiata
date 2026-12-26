import { LICENSES, LICENSE_IDS } from '@/lib/beats/beats'
import terms from '@/lib/beats/license-terms.json'

/** The full beat license. The wording lives in license-terms.json, which the download folders use too. */
export function BeatLicenseTerms() {
  return (
    <>
      <p>These terms cover every beat sold on this site. You agree to them at checkout.</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead>
            <tr className="border-b border-[#d8aa67]/30 text-[#f3ede3]">
              <th scope="col" className="py-3 pr-4 font-semibold"><span className="sr-only">Limit</span></th>
              {LICENSE_IDS.map((id) => (
                <th key={id} scope="col" className="py-3 pr-4 font-semibold">{LICENSES[id].name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {terms.limits.map((row) => (
              <tr key={row.label} className="border-b border-[#d8aa67]/15 align-top">
                <th scope="row" className="py-3 pr-4 font-normal text-[#d5c8b8]">{row.label}</th>
                {LICENSE_IDS.map((id) => (
                  <td key={id} className="py-3 pr-4">{row[id]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {terms.sections.map(({ title, text }) => (
        <div key={title} className="mt-6">
          <h3 className="mb-1.5 text-base font-semibold text-[#f3ede3]">{title}</h3>
          <p>{text}</p>
        </div>
      ))}
      <p className="mt-6 text-sm text-zinc-500">Version {terms.version}</p>
    </>
  )
}
