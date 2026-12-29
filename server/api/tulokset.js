// Pelien yhteiset top 10 -listat Firestoressa. Peli valitaan osoitteessa:
// /api/tulokset = tynnyripeli, /api/tulokset?peli=teltta = telttapeli
const TIME = 10000000000 // tasatuloksissa ensin ehtinyt pysyy edellä
const GAMES = {
  // eniten pisteitä voittaa
  tynnyri: {
    collection: 'pelitulokset',
    field: 'score',
    min: 0,
    max: 1000,
    direction: 'DESCENDING',
    rank: (score, now) => score * TIME + (TIME - now),
  },
  // nopein aika voittaa, aika sadasosasekunteina (15 s – 1 h)
  teltta: {
    collection: 'telttatulokset',
    field: 'time',
    min: 1500,
    max: 360000,
    direction: 'ASCENDING',
    rank: (time, now) => time * TIME + now,
  },
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const peli = getQuery(event).peli ?? 'tynnyri'
  if (typeof peli !== 'string' || Object.hasOwn(GAMES, peli) === false) {
    throw createError({ statusCode: 400, statusMessage: 'Tuntematon peli' })
  }
  const game = GAMES[peli]
  const { firebaseProjectId, firebaseApiKey } = useRuntimeConfig(event).public
  const base = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents`
  const headers = { 'Content-Type': 'application/json' }

  if (event.method === 'POST') {
    const body = await readBody(event)
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const result = body?.[game.field]
    const valid = /^[^\p{C}]{1,16}$/u.test(name) && Number.isInteger(result) && result >= game.min && result <= game.max
    if (valid === false) throw createError({ statusCode: 400, statusMessage: 'Virheellinen tulos' })

    // sama tulos samalta pelaajalta tallentuu vain kerran
    const id = Buffer.from(`${result} ${name}`).toString('base64url')
    const rank = game.rank(result, Math.floor(Date.now() / 1000))
    const saved = await fetch(`${base}/${game.collection}/${id}?currentDocument.exists=false&key=${firebaseApiKey}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        fields: {
          name: { stringValue: name },
          [game.field]: { integerValue: String(result) },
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
        from: [{ collectionId: game.collection }],
        orderBy: [{ field: { fieldPath: 'rank' }, direction: game.direction }],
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
      [game.field]: Number(fields[game.field].integerValue),
    }))
})
