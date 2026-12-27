import { LICENSES, LICENSE_IDS } from '@/lib/beats/beats'
import terms from '@/lib/beats/license-terms.json'

/** The full beat license. The wording lives in license-terms.json, which the download folders use too. */
export function BeatLicenseTerms() {
  return (
    <>
      <p>These terms cover every beat sold on this site. You agree to them at checkout.</p>
      {/* Phones: one card per license, so nothing is cut off. */}
      <div className="mt-6 space-y-4 sm:hidden">
        {LICENSE_IDS.map((id) => (
          <div key={id} className="border border-[#d8aa67]/25 p-5">
            <h3 className="mb-3 text-base font-semibold text-[#f3ede3]">{LICENSES[id].name}</h3>
            <dl className="divide-y divide-[#d8aa67]/15 text-sm">
              {terms.limits.map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-[#d5c8b8]">{row.label}</dt>
                  <dd className="max-w-[50%] text-right text-[#f3ede3]">{row[id]}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <div className="mt-6 hidden overflow-x-auto sm:block">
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
