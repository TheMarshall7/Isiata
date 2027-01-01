/** R2's upload refuses names like [[...slug]], which Next.js gives catch-all pages. */
export const r2Key = (path) => path.replace(/\[+\.\.\.(\w+)\]+/g, 'all-$1')
