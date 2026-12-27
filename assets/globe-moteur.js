import { TERRE, CAMEROUN } from './globe-donnees.js'

// Globe animé de l'écran de connexion : la terre en points, le Cameroun en or, et des paiements fictifs qui
// partent des 10 régions vers Yaoundé. Dessin en canvas 2D (projection orthographique), sans bibliothèque.
// ⚠️ Illustration : les paiements affichés sont simulés, ils ne reflètent aucune opération réelle.

const RAD = Math.PI / 180

export const REGIONS = [
  { nom: 'Yaoundé', region: 'Centre', lat: 3.848, lon: 11.502 },
  { nom: 'Douala', region: 'Littoral', lat: 4.051, lon: 9.768 },
  { nom: 'Bafoussam', region: 'Ouest', lat: 5.478, lon: 10.417 },
  { nom: 'Bamenda', region: 'Nord-Ouest', lat: 5.959, lon: 10.146 },
  { nom: 'Buea', region: 'Sud-Ouest', lat: 4.153, lon: 9.243 },
  { nom: 'Bertoua', region: 'Est', lat: 4.577, lon: 13.685 },
  { nom: 'Ebolowa', region: 'Sud', lat: 2.9, lon: 11.15 },
  { nom: 'Ngaoundéré', region: 'Adamaoua', lat: 7.322, lon: 13.584 },
  { nom: 'Garoua', region: 'Nord', lat: 9.301, lon: 13.394 },
  { nom: 'Maroua', region: 'Extrême-Nord', lat: 10.591, lon: 14.316 },
]
const MONTANTS = [5000, 10000, 15000, 25000, 40000, 50000, 75000, 100000, 150000]
const HUB = REGIONS[0]

// Vecteur unitaire (x droite, y haut, z vers l'observateur) d'un point, selon la vue (lon0, lat0).
function vecteur(lat, lon, lon0, lat0) {
  const p = lat * RAD, l = (lon - lon0) * RAD, p0 = lat0 * RAD
  return [Math.cos(p) * Math.sin(l), Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l), Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)]
}
function inverse(v, lon0, lat0) { // de la vue vers (lat, lon)
  const p0 = lat0 * RAD
  const y = v[1] * Math.cos(p0) + v[2] * Math.sin(p0)
  const z = -v[1] * Math.sin(p0) + v[2] * Math.cos(p0)
  return [Math.asin(Math.max(-1, Math.min(1, y))) / RAD, lon0 + Math.atan2(v[0], z) / RAD]
}

export function creerGlobe(ctx, { surPaiement } = {}) {
  let L = 0, H = 0, dpr = 1
  const paiements = [] // { depuis, debut, duree }
  const ondes = [] // { x, y, debut, couleur }
  const eclats = new Map() // nom de ville -> heure du dernier éclat
  let prochain = 600
  const regionsDeVue = (lon0, lat0) => REGIONS.map((r) => ({ ...r, v: vecteur(r.lat, r.lon, lon0, lat0) }))

  function redimensionner(largeur, hauteur, ratio) { L = largeur; H = hauteur; dpr = ratio }

  function vue(t) {
    // Balancement lent autour du Cameroun (il reste toujours visible).
    return { lon0: 12.6 + Math.sin(t / 9000) * 7, lat0: 6.6 + Math.sin(t / 13000 + 1) * 2.5 }
  }

  function dessiner(t, animer = true) {
    if (!L || !H) return
    const { lon0, lat0 } = vue(t)
    const R = Math.max(L * 1.7, H * 2.3) // vue rapprochée : le Cameroun occupe l'écran, la courbure du globe reste visible
    const cx = L * 0.5, cy = H * 0.52
    const px = (v, h = 0) => [cx + R * (1 + h) * v[0], cy - R * (1 + h) * v[1]]
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, L, H)

    // Sphère
    const g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.45, R * 0.1, cx, cy, R)
    g.addColorStop(0, 'rgba(60,130,210,.55)'); g.addColorStop(0.7, 'rgba(14,74,138,.45)'); g.addColorStop(1, 'rgba(7,31,68,.7)')
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill()
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(160,205,255,.35)'; ctx.stroke()

    // Méridiens et parallèles
    ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(190,220,255,.13)'
    for (let lat = -80; lat <= 80; lat += 10) {
      ctx.beginPath(); let ouvert = false
      for (let lon = -180; lon <= 180; lon += 4) {
        const v = vecteur(lat, lon, lon0, lat0)
        if (v[2] > 0) { const [x, y] = px(v); if (ouvert) ctx.lineTo(x, y); else { ctx.moveTo(x, y); ouvert = true } } else ouvert = false
      }
      ctx.stroke()
    }
    for (let lon = -180; lon < 180; lon += 10) {
      ctx.beginPath(); let ouvert = false
      for (let lat = -88; lat <= 88; lat += 4) {
        const v = vecteur(lat, lon, lon0, lat0)
        if (v[2] > 0) { const [x, y] = px(v); if (ouvert) ctx.lineTo(x, y); else { ctx.moveTo(x, y); ouvert = true } } else ouvert = false
      }
      ctx.stroke()
    }

    // Terre
    const tailleTerre = Math.max(1.3, R / 420)
    ctx.fillStyle = 'rgba(205,228,255,.5)'
    for (const [lat, lons] of TERRE) {
      for (const l10 of lons) {
        const v = vecteur(lat, l10 / 10, lon0, lat0)
        if (v[2] <= 0.02) continue
        const x = cx + R * v[0], y = cy - R * v[1]
        if (x < -4 || x > L + 4 || y < -4 || y > H + 4) continue
        const s = tailleTerre * (0.55 + 0.6 * v[2])
        ctx.globalAlpha = 0.25 + 0.6 * v[2]
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
      }
    }
    ctx.globalAlpha = 1

    // Cameroun en or
    ctx.fillStyle = '#F6B733'
    const tc = tailleTerre * 1.5
    for (const [lat, lon] of CAMEROUN) {
      const v = vecteur(lat / 100, lon / 100, lon0, lat0)
      if (v[2] <= 0.02) continue
      ctx.globalAlpha = 0.55 + 0.4 * v[2]
      ctx.fillRect(cx + R * v[0] - tc / 2, cy - R * v[1] - tc / 2, tc, tc)
    }
    ctx.globalAlpha = 1

    const villes = regionsDeVue(lon0, lat0)

    // Paiements simulés
    if (animer && t >= prochain) {
      const dep = REGIONS[1 + Math.floor(Math.random() * (REGIONS.length - 1))]
      const montant = MONTANTS[Math.floor(Math.random() * MONTANTS.length)]
      paiements.push({ depuis: dep, debut: t, duree: 1900 + Math.random() * 600 })
      eclats.set(dep.nom, t)
      if (surPaiement) surPaiement({ ville: dep.nom, region: dep.region, montant })
      prochain = t + 650 + Math.random() * 900
    }
    for (let i = paiements.length - 1; i >= 0; i--) {
      const p = paiements[i]
      const a = Math.min(1, (t - p.debut) / p.duree)
      if (a >= 1) {
        eclats.set(HUB.nom, t)
        const v = vecteur(HUB.lat, HUB.lon, lon0, lat0)
        ondes.push({ lat: HUB.lat, lon: HUB.lon, debut: t })
        paiements.splice(i, 1)
        continue
      }
      const va = vecteur(p.depuis.lat, p.depuis.lon, lon0, lat0), vb = vecteur(HUB.lat, HUB.lon, lon0, lat0)
      const omega = Math.acos(Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])))
      const point = (s) => {
        const k1 = Math.sin((1 - s) * omega) / Math.sin(omega), k2 = Math.sin(s * omega) / Math.sin(omega)
        const v = [k1 * va[0] + k2 * vb[0], k1 * va[1] + k2 * vb[1], k1 * va[2] + k2 * vb[2]]
        return { v, h: Math.sin(Math.PI * s) * 0.32 * omega }
      }
      // Traînée
      const debutTrace = Math.max(0, a - 0.45)
      ctx.lineCap = 'round'
      for (let s = debutTrace; s < a; s += 0.02) {
        const q = point(s), r = point(Math.min(a, s + 0.02))
        if (q.v[2] < 0 || r.v[2] < 0) continue
        const [x1, y1] = px(q.v, q.h), [x2, y2] = px(r.v, r.h)
        ctx.strokeStyle = `rgba(255,214,120,${0.08 + 0.85 * ((s - debutTrace) / (a - debutTrace || 1))})`
        ctx.lineWidth = 1.2 + 1.6 * ((s - debutTrace) / (a - debutTrace || 1))
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
      }
      const tete = point(a)
      if (tete.v[2] > 0) {
        const [x, y] = px(tete.v, tete.h)
        const h = ctx.createRadialGradient(x, y, 0, x, y, 9)
        h.addColorStop(0, 'rgba(255,240,200,1)'); h.addColorStop(1, 'rgba(246,183,51,0)')
        ctx.fillStyle = h; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill()
      }
    }

    // Villes
    for (const c of villes) {
      if (c.v[2] <= 0.02) continue
      const [x, y] = px(c.v)
      const e = eclats.get(c.nom), age = e ? Math.max(0, t - e) : 9999
      const hub = c === villes[0]
      if (age < 900) {
        ctx.strokeStyle = `rgba(255,230,170,${1 - age / 900})`; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.arc(x, y, 4 + (age / 900) * 16, 0, Math.PI * 2); ctx.stroke()
      }
      ctx.fillStyle = hub ? '#fff' : '#FFE2A3'
      ctx.beginPath(); ctx.arc(x, y, hub ? 4.4 : 3.3, 0, Math.PI * 2); ctx.fill()
      if (hub || age < 1500) {
        ctx.font = '600 11px system-ui, sans-serif'; ctx.textBaseline = 'middle'
        ctx.fillStyle = `rgba(255,255,255,${hub ? 0.95 : Math.max(0, 1 - age / 1500) * 0.95})`
        const gauche = !hub && c.lon < HUB.lon // les villes à l'ouest écrivent leur nom à gauche
        ctx.textAlign = gauche ? 'right' : 'left'
        ctx.fillText(c.nom, x + (gauche ? -9 : 9), y + (hub ? 11 : -9))
        ctx.textAlign = 'left'
      }
    }
    for (let i = ondes.length - 1; i >= 0; i--) {
      const o = ondes[i], age = Math.max(0, t - o.debut)
      if (age > 1400) { ondes.splice(i, 1); continue }
      const v = vecteur(o.lat, o.lon, lon0, lat0)
      if (v[2] <= 0) continue
      const [x, y] = px(v)
      ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - age / 1400)})`; ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(x, y, 5 + (age / 1400) * 34, 0, Math.PI * 2); ctx.stroke()
    }
  }
  return { redimensionner, dessiner }
}
