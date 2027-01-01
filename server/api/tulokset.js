// Pelien yhteiset top 10 -listat Firestoressa. Peli valitaan osoitteessa:
// /api/tulokset = tynnyripeli, /api/tulokset?peli=teltta = telttapeli, ?peli=teeri = teerisuo ja ampumarata,
// ?peli=drooni = drooni Pahkalankairassa
// Tynnyripelissä on viikon lista: ?viikko=N hakee tietyn viikon, ilman sitä tulee kuluva viikko
const TIME = 10000000000 // tasatuloksissa ensin ehtinyt pysyy edellä

// Viikko vaihtuu maanantaina klo 0 Suomen aikaa. 0 = aika ennen ALKUa. Sama laskenta on tiedostossa public/tynnyripeli.html
const ALKU = Date.UTC(2027, 0, 4) / 864e5 // ensimmäinen viikon tynnyri: maanantai 4.1.2027
const paiva = (ms) => Date.parse(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' }).format(ms)) / 864e5
const viikko = (ms) => Math.max(0, Math.floor((paiva(ms) - ALKU) / 7) + 1)

// Viikko on mukana rank-luvussa, joten vanha kokoelma, säännöt ja indeksit riittävät:
// kausi 0 on alle WEEKS (muutama 31.12.2026 tallennettu tulos on välillä WEEKS ... WEEKS + SPAN), viikko N on välillä WEEKS + N * SPAN ... WEEKS + (N + 1) * SPAN
const WEEKS = 20000000000000
const SPAN = 10000000000
const TICKS = 1000000
const weekStart = (week) => (week ? WEEKS + week * SPAN : 0)
const weekEnd = (week) => WEEKS + (week + 1) * SPAN
const weekRank = (score, now, week) => {
  const age = Math.min(TICKS - 1, Math.max(0, now - (ALKU + (week - 1) * 7) * 86400 + 86400))
  return weekStart(week) + score * TICKS + (TICKS - 1 - age)
}

const SHOTS = 10000000000
const POINTS = 6000000000000000 // pisteytetyt tulokset alkavat tästä
const aimPoints = (mm) => Math.round(700 * Math.exp(-mm / 250)) // sama kaava kuin public/teeripeli.html
const GAMES = {
  // eniten pisteitä voittaa, uusi lista joka viikko
  tynnyri: {
    weekly: true,
    collection: 'pelitulokset',
    field: 'score',
    min: 0,
    max: 1000,
    direction: 'DESCENDING',
    rank: (score, now, week) => (week ? weekRank(score, now, week) : score * TIME + (TIME - now)),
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
  // eniten pisteitä voittaa: kohdistus enintään 700, teeri enintään 300.
  // Tallennettava kenttä on kohdistuksen poikkeama (mm = millimetrin kymmenesosia). Pisteet ja
  // tasatilanteen ratkaiseva patruunamäärä ovat mukana rank-luvussa, joten säännöissä riittää mm.
  teeri: {
    collection: 'teeritulokset',
    field: 'mm',
    min: 0,
    max: 5000,
    maxShots: 12,
    direction: 'ASCENDING',
    from: POINTS,
    rank: (mm, now, week, { points, shots }) => POINTS + (1000 - points) * SHOTS * 100 + shots * SHOTS + now,
  },
  // eniten pisteitä voittaa, enintään 1000. Ase (1–5 = haulikko, kivääri, pistooli,
  // jousipyssy, kivilinko) on rank-luvun viimeinen numero, joten säännöissä riittää points.
  drooni: {
    collection: 'droonitulokset',
    field: 'points',
    min: 0,
    max: 1000,
    guns: 5,
    direction: 'DESCENDING',
    rank: (points, now, week, { ase }) => (points * TIME + (TIME - now)) * 10 + ase,
  },
}

// Listalla jokainen nimi on vain kerran, parhaalla tuloksellaan. Isot ja pienet kirjaimet ovat sama nimi.
const nameOf = ({ document }) => document.fields.name.stringValue.trim().toLocaleLowerCase('fi')
function bestOfEach(rows) {
  const seen = new Set()
  return rows.filter((row) => seen.has(nameOf(row)) === false && seen.add(nameOf(row)))
}
// Tuloksia haetaan lisää, kunnes 10 eri nimeä on koossa tai tulokset loppuvat
const PAGES = [25, 50, 100, 200, 300, 300]

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const peli = getQuery(event).peli ?? 'tynnyri'
  if (typeof peli !== 'string' || Object.hasOwn(GAMES, peli) === false) {
    throw createError({ statusCode: 400, statusMessage: 'Tuntematon peli' })
  }
  const game = GAMES[peli]

  // vain kuluvan viikon listalle voi tallentaa. Juuri vaihtuneelle viikolle ehtii vielä 5 minuuttia.
  // Ennen pisteiden muutosta avattu tynnyripeli ei lähetä versiota, eikä sen tuloksia oteta uudelle listalle.
  if (game.weekly && event.method === 'POST' && getQuery(event).v !== '2') {
    throw createError({ statusCode: 409, statusMessage: 'Lataa peli uudelleen' })
  }
  const thisWeek = viikko(Date.now())
  const asked = getQuery(event).viikko
  let week = 0
  if (game.weekly) {
    week = asked === undefined ? (event.method === 'POST' ? 0 : thisWeek) : Number(asked)
    const oldest = event.method === 'POST' ? viikko(Date.now() - 300000) : 0
    if (Number.isInteger(week) === false || week < oldest || week > thisWeek) {
      throw createError({ statusCode: 400, statusMessage: 'Virheellinen viikko' })
    }
  }
  const { firebaseProjectId, firebaseApiKey } = useRuntimeConfig(event).public
  const base = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents`
  const headers = { 'Content-Type': 'application/json' }

  if (event.method === 'POST') {
    const body = await readBody(event)
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const result = body?.[game.field]
    const valid = /^[^\p{C}]{1,16}$/u.test(name) && Number.isInteger(result) && result >= game.min && result <= game.max
    const { shots, points, ase } = body ?? {}
    const bird = points - aimPoints(result) // teerestä saadut pisteet
    const validShots =
      !game.maxShots ||
      (Number.isInteger(shots) && shots >= 1 && shots <= game.maxShots && Number.isInteger(points) && bird >= 0 && bird <= 300)
    const validGun = !game.guns || (Number.isInteger(ase) && ase >= 1 && ase <= game.guns)
    if (valid === false || validShots === false || validGun === false) throw createError({ statusCode: 400, statusMessage: 'Virheellinen tulos' })

    // sama tulos samalta pelaajalta tallentuu vain kerran
    const id = Buffer.from(`${game.maxShots ? `p${points} ` : ''}${game.guns ? `a${ase} ` : ''}${game.weekly ? `v${week} ` : ''}${result} ${name}`).toString('base64url')
    const rank = game.rank(result, Math.floor(Date.now() / 1000), week, { shots, points, ase })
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

  const rankIs = (op, value) => ({
    fieldFilter: { field: { fieldPath: 'rank' }, op, value: { integerValue: String(value) } },
  })
  const where = game.weekly
    ? { compositeFilter: { op: 'AND', filters: [rankIs('GREATER_THAN_OR_EQUAL', weekStart(week)), rankIs('LESS_THAN', weekEnd(week))] } }
    : game.from && rankIs('GREATER_THAN_OR_EQUAL', game.from)
  const rows = []
  for (const limit of PAGES) {
    const last = rows.at(-1)?.document
    const res = await fetch(`${base}:runQuery?key=${firebaseApiKey}`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: game.collection }],
          ...(where && { where }),
          orderBy: ['rank', '__name__'].map((fieldPath) => ({ field: { fieldPath }, direction: game.direction })),
          ...(last && { startAt: { values: [last.fields.rank, { referenceValue: last.name }], before: false } }),
          limit,
        },
      }),
    })
    if (res.ok === false) {
      console.error('Pelitulosten haku epäonnistui:', res.status)
      throw createError({ statusCode: 502, statusMessage: 'Haku epäonnistui' })
    }
    const page = (await res.json()).filter((row) => row.document)
    rows.push(...page)
    if (page.length < limit || bestOfEach(rows).length >= 10) break
  }
  if (game.weekly) rows.sort((a, b) => b.document.fields.score.integerValue - a.document.fields.score.integerValue)
  return bestOfEach(rows)
    .slice(0, 10)
    .map(({ document: { fields } }) => ({
      name: fields.name.stringValue,
      [game.field]: Number(fields[game.field].integerValue),
      ...(game.maxShots && {
        shots: Math.floor(Number(fields.rank.integerValue) / SHOTS) % 100,
        points: 1000 - Math.floor((Number(fields.rank.integerValue) - POINTS) / (SHOTS * 100)),
      }),
      ...(game.guns && { ase: Number(fields.rank.integerValue) % 10 }),
    }))
})
