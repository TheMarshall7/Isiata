// The way back: passes every request for isiata.com straight to Vercel, where DNS still points.
export default { fetch: (request) => fetch(request, { redirect: 'manual' }) }
