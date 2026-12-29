// Tynnyripelin yhteinen top 10 -lista, Firestore-kokoelma "pelitulokset"
const COLLECTION = 'pelitulokset'
const TIME = 10000000000 // tasapisteissä ensin ehtinyt pysyy edellä

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const { firebaseProjectId, firebaseApiKey } = useRuntimeConfig(event).public
  const base = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents`
  const headers = { 'Content-Type': 'application/json' }

  if (event.method === 'POST') {
    const body = await readBody(event)
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const score = body?.score
    const valid = /^[^\p{C}]{1,16}$/u.test(name) && Number.isInteger(score) && score >= 0 && score <= 1000
    if (valid === false) throw createError({ statusCode: 400, statusMessage: 'Virheellinen tulos' })

    // sama tulos samalta pelaajalta tallentuu vain kerran
    const id = Buffer.from(`${score} ${name}`).toString('base64url')
    const rank = score * TIME + (TIME - Math.floor(Date.now() / 1000))
    const saved = await fetch(`${base}/${COLLECTION}/${id}?currentDocument.exists=false&key=${firebaseApiKey}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        fields: {
          name: { stringValue: name },
          score: { integerValue: String(score) },
          rank: { integerValue: String(rank) },
          createdAt: { timestampValue: new Date().toISOString() },
        },
      }),
    })
    if (saved.ok === false) {
      const status = (await saved.json().catch(() => null))?.error?.status
      if (['ALREADY_EXISTS', 'FAILED_PRECONDITION'].includes(status) === false) {
        console.error('Pelituloksen tallennus epäonnistui:', saved.status, status)
        throw createError({ statusCode: 502, statusMessage: 'Tallennus epäonnistui' })
      }
    }
  }

  const res = await fetch(`${base}:runQuery?key=${firebaseApiKey}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: COLLECTION }],
        orderBy: [{ field: { fieldPath: 'rank' }, direction: 'DESCENDING' }],
        limit: 10,
      },
    }),
  })
  if (res.ok === false) {
    console.error('Pelitulosten haku epäonnistui:', res.status)
    throw createError({ statusCode: 502, statusMessage: 'Haku epäonnistui' })
  }
  const rows = await res.json()
  return rows
    .filter((row) => row.document)
    .map(({ document: { fields } }) => ({
      name: fields.name.stringValue,
      score: Number(fields.score.integerValue),
    }))
})
