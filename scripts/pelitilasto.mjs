// Pelatut pelit: kuka on pelannut, mitä ja milloin. Vain lukee Firestorea, ei muuta mitään.
// Aja projektin kansiossa: node scripts/pelitilasto.mjs
// Tekee Lataukset-kansioon tulostaulun (html ja kuva, jos Chrome löytyy) sekä listan Exceliin (csv).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'

const PELIT = { pelitulokset: 'Tynnyri', telttatulokset: 'Teltta', teeritulokset: 'Teerisuo', droonitulokset: 'Drooni' }

// --- Tulostaulun ulkoasu ---
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
function sivu({ tilasto, tunnit, alku, loppu }) {
  const yht = tilasto.reduce((n, p) => n + p.Yhteensä, 0)
  const lajit = Object.values(PELIT)
  const pelattu = lajit.map((l) => tilasto.reduce((n, p) => n + p[l], 0))
  const isoin = tilasto[0].Yhteensä
  const huippu = Math.max(...tunnit)
  const kapea = (n) => (n ? n : '<i>–</i>')
  return `<!DOCTYPE html>
<html lang="fi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pelatut pelit – Kairankesyttäjät</title>
<style>
:root{--bg:#14110a;--pinta:#211c12;--viiva:#3d3728;--teksti:#f3ead6;--himmea:#b5a888;--kulta:#d7c6a0;--l0:#d95926;--l1:#199e70;--l2:#3987e5;--l3:#c9971e}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--teksti);font:17px/1.35 Inter,"Avenir Next","Segoe UI",system-ui,sans-serif}
main{max-width:1080px;margin:0 auto;padding:44px 44px 48px}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;border-bottom:3px solid var(--kulta);padding-bottom:22px}
h1{font-size:62px;font-weight:900;letter-spacing:-.03em;line-height:1}
.seura{color:var(--kulta);font-weight:700;margin-bottom:6px;font-size:20px}
.luvut{text-align:right;white-space:nowrap}
.luvut b{display:block;font-size:62px;font-weight:900;line-height:1;letter-spacing:-.03em}
.luvut span,.aika{color:var(--himmea)}
.aika{margin-top:12px}
.pelit-yht{display:grid;grid-template-columns:repeat(${lajit.length},1fr);gap:12px;margin:26px 0 38px}
.ruutu{background:var(--pinta);border-radius:12px;padding:16px 18px}
.ruutu h3{font-size:17px;font-weight:700;display:flex;align-items:center;gap:8px;margin-bottom:8px}
.ruutu i{width:13px;height:13px;border-radius:3px}
.ruutu b{font-size:40px;font-weight:900;line-height:1;margin-right:6px}
.ruutu span{color:var(--himmea);font-size:15px}
h2{font-size:26px;font-weight:900}
.otsikko{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:12px;flex-wrap:wrap}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
th{font-size:14px;font-weight:600;color:var(--himmea);text-align:right;padding:0 0 7px 12px;white-space:nowrap}
th:first-child,th:nth-child(2),th:nth-child(3){text-align:left}
td{padding:5px 0 5px 12px;text-align:right;height:35px;color:var(--himmea)}
td:first-child{padding:5px 10px 5px 0;text-align:right;white-space:nowrap}
td.nimi{text-align:left;color:var(--teksti);font-weight:700;white-space:nowrap;padding-left:4px;max-width:220px;overflow:hidden;text-overflow:ellipsis}
td.palkki{width:99%;padding-left:18px}
td.yht{color:var(--teksti);font-weight:900;font-size:20px}
td.aik{white-space:nowrap;font-size:15px}
td i{font-style:normal;opacity:.45}
.jono{display:flex;gap:2px;height:19px}
.jono span{min-width:2px;height:100%}
.jono span:last-child{border-radius:0 4px 4px 0}
.c0{background:var(--l0)}.c1{background:var(--l1)}.c2{background:var(--l2)}.c3{background:var(--l3)}
.kello{position:relative;display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:4px;height:190px;margin-top:44px;border-bottom:1px solid var(--viiva);align-items:end}
.kello div.p{position:relative;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.kello div.p b{font-size:15px;font-weight:800;margin-bottom:3px}
.kello div.p i{display:block;width:100%;max-width:26px;background:var(--kulta);border-radius:4px 4px 0 0}
.tunnit{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:4px;margin-top:7px;color:var(--himmea);font-size:14px;text-align:center;font-variant-numeric:tabular-nums}
.kellot{margin-top:40px}
footer{margin-top:30px;color:var(--himmea);font-size:14px}
@media(max-width:760px){header{display:block}.luvut{text-align:left;margin-top:14px;display:flex;align-items:baseline;gap:8px}.tunnit span{white-space:nowrap}.ruutu{padding:14px}main{padding:22px 16px 30px}h1{font-size:38px}.luvut b{font-size:40px}.pelit-yht{grid-template-columns:1fr 1fr}td.aik,th.aik,td.laji,th.laji{display:none}td.palkki{padding-left:8px;min-width:70px}th,td{padding-left:7px}td.nimi{max-width:112px;font-size:15px}th{font-size:12px}.tunnit span:not(:nth-child(3n+1)){visibility:hidden}.kello{gap:2px}.kello div.p b{font-size:9px}}
</style></head><body><main>
<header><div><p class="seura">Kairankesyttäjät</p><h1>Pelatut pelit</h1><p class="aika">${esc(alku)} – ${esc(loppu)}</p></div><div class="luvut"><b>${yht}</b><span>peliä, ${tilasto.length} pelaajaa</span></div></header>
<section class="pelit-yht">${lajit.map((l, i) => `<div class="ruutu"><h3><i class="c${i}"></i>${l}</h3><b>${pelattu[i]}</b><span>peliä</span></div>`).join('')}</section>
<section><div class="otsikko"><h2>Pelaajat</h2></div>
<table><thead><tr><th></th><th>Pelaaja</th><th></th><th>Pelejä</th>${lajit.map((l) => `<th class="laji">${l}</th>`).join('')}<th class="aik">Viimeksi</th></tr></thead><tbody>
${tilasto.map((p, n) => `<tr><td>${n + 1}</td><td class="nimi">${esc(p.Pelaaja)}</td><td class="palkki"><div class="jono" style="width:${(p.Yhteensä / isoin) * 100}%">${lajit.map((l, i) => (p[l] ? `<span class="c${i}" style="flex:${p[l]}" title="${l}: ${p[l]}"></span>` : '')).join('')}</div></td><td class="yht">${p.Yhteensä}</td>${lajit.map((l) => `<td class="laji">${kapea(p[l])}</td>`).join('')}<td class="aik">${esc(p.Viimeisin)}</td></tr>`).join('\n')}
</tbody></table></section>
<section class="kellot"><h2>Mihin aikaan pelataan</h2><div class="kello">${tunnit.map((n, t) => `<div class="p" title="klo ${t}: ${n} peliä">${n ? `<b>${n}</b><i style="height:${(n / huippu) * 86}%"></i>` : ''}</div>`).join('')}</div><div class="tunnit">${tunnit.map((_, t) => `<span>${t}</span>`).join('')}</div></section>
<footer>Mukana vain loppuun pelatut ja tallentuneet pelit.</footer>
</main></body></html>`
}

const envFile = new URL('../.env', import.meta.url)
const env = existsSync(envFile)
  ? Object.fromEntries(
      [...readFileSync(envFile, 'utf8').matchAll(/^\s*(\w+)\s*=\s*(.*?)\s*$/gm)].map((m) => [m[1], m[2].replace(/^(['"])(.*)\1$/, '$2')]),
    )
  : {}
const projekti = env.NUXT_PUBLIC_FIREBASE_PROJECT_ID ?? process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID
const avain = env.NUXT_PUBLIC_FIREBASE_API_KEY ?? process.env.NUXT_PUBLIC_FIREBASE_API_KEY
if (!projekti || !avain) {
  console.error('Firebase-asetuksia ei löytynyt .env-tiedostosta.')
  process.exit(1)
}

async function hae(kokoelma) {
  const rivit = []
  let sivu = ''
  do {
    const url = `https://firestore.googleapis.com/v1/projects/${projekti}/databases/(default)/documents/${kokoelma}?pageSize=300&mask.fieldPaths=name&mask.fieldPaths=createdAt&key=${avain}${sivu && `&pageToken=${encodeURIComponent(sivu)}`}`
    const res = await fetch(url)
    if (!res.ok) {
      console.error(`${PELIT[kokoelma]}: haku epäonnistui (${res.status}). Tarkista Firestoren säännöt.`)
      return rivit
    }
    const data = await res.json()
    for (const d of data.documents ?? []) {
      const nimi = d.fields?.name?.stringValue?.trim()
      const aika = new Date(d.fields?.createdAt?.timestampValue ?? d.createTime)
      if (nimi) rivit.push({ nimi, aika, peli: PELIT[kokoelma] })
    }
    sivu = data.nextPageToken ?? ''
  } while (sivu)
  return rivit
}

const osat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', hour: '2-digit', hourCycle: 'h23' })
const tunti = (d) => Number(osat.formatToParts(d).find((p) => p.type === 'hour').value)
const pvm = (d) => d.toLocaleString('fi-FI', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const kaikki = (await Promise.all(Object.keys(PELIT).map(hae))).flat().sort((a, b) => a.aika - b.aika)
if (!kaikki.length) {
  console.log('Ei yhtään tulosta.')
  process.exit()
}

const pelaajat = new Map()
for (const r of kaikki) {
  const avain = r.nimi.toLocaleLowerCase('fi')
  if (!pelaajat.has(avain)) pelaajat.set(avain, { nimi: r.nimi, pelit: [] })
  pelaajat.get(avain).pelit.push(r)
}
const tilasto = [...pelaajat.values()]
  .map(({ nimi, pelit }) => {
    const laske = (f) => pelit.filter(f).length
    return {
      Pelaaja: nimi,
      Yhteensä: pelit.length,
      ...Object.fromEntries(Object.values(PELIT).map((p) => [p, laske((r) => r.peli === p)])),
      Ensimmäinen: pvm(pelit[0].aika),
      Viimeisin: pvm(pelit.at(-1).aika),
    }
  })
  .sort((a, b) => b.Yhteensä - a.Yhteensä)

const tunnit = Array(24).fill(0)
for (const r of kaikki) tunnit[tunti(r.aika)]++

console.table(tilasto)

const lataukset = join(homedir(), 'Downloads')
const kansio = existsSync(lataukset) ? lataukset : process.cwd()

// kaikki pelit aikajärjestyksessä Exceliä varten
const solu = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
writeFileSync(join(kansio, 'pelitilasto.csv'), '\ufeff' + [['Aika', 'Pelaaja', 'Peli'], ...kaikki.map((r) => [pvm(r.aika), r.nimi, r.peli])].map((r) => r.map(solu).join(';')).join('\r\n'))

const html = join(kansio, 'pelitilasto.html')
writeFileSync(html, sivu({ tilasto, tunnit, alku: pvm(kaikki[0].aika), loppu: pvm(kaikki.at(-1).aika) }))
console.log(`\nTulostaulu: ${html}`)

// kuva ryhmään: Chrome ottaa tulostaulusta kuvan taustalla
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', join(homedir(), 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome')].find((p) => p && existsSync(p))
if (chrome) {
  const kuva = join(kansio, 'pelitilasto.png')
  try {
    execFileSync(chrome, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=2', `--window-size=1080,${930 + tilasto.length * 37}`, `--screenshot=${kuva}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 30000 })
    console.log(`Kuva:       ${kuva}`)
  } catch {
    console.log('Kuvan teko ei onnistunut. Avaa tulostaulu selaimessa ja ota siitä kuvakaappaus.')
  }
}
console.log(`Excel:      ${join(kansio, 'pelitilasto.csv')}`)
if (process.platform === 'darwin') execFileSync('open', [html])
