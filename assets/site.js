import { creerGlobe } from './globe-moteur.js'

// ============================================================
// RÉGLAGES : les seules lignes à modifier pour adapter le site.
// ============================================================
const APP_URL = 'https://utrax-frontend.vercel.app' // adresse de l'application (bouton « Accéder à l'application »)
const CONTACT = {
  email: '',      // ex. 'contact@lutraxe.com' — laissez vide si vous n'en avez pas
  telephone: '',  // ex. '+237 6XX XX XX XX'
  whatsapp: '',   // ex. '237677123456' (chiffres seulement, avec l'indicatif du pays)
}

// ---------- Liens vers l'application et contact
document.querySelectorAll('[data-app]').forEach((a) => { a.href = APP_URL })
const lienContact = () => {
  if (CONTACT.whatsapp) return `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Bonjour, je souhaite en savoir plus sur LUTRAXE.')}`
  if (CONTACT.email) return `mailto:${CONTACT.email}?subject=${encodeURIComponent('LUTRAXE — établissement partenaire')}`
  if (CONTACT.telephone) return `tel:${CONTACT.telephone.replace(/\s/g, '')}`
  return APP_URL
}
document.querySelectorAll('[data-partenaire]').forEach((a) => { a.href = lienContact() })
document.getElementById('annee').textContent = new Date().getFullYear()

// ---------- Langue (français par défaut, anglais au choix)
const EN = {
  'saut': 'Skip to content', 'slogan': 'Universal Hub',
  'nav.fonctionnement': 'How it works', 'nav.parents': 'Parents', 'nav.etablissements': 'Schools', 'nav.securite': 'Security', 'nav.questions': 'Questions',
  'cta.app': 'Open the app',
  'hero.titre': 'Pay school fees from your phone.',
  'hero.texte': 'LUTRAXE connects parents and schools in Cameroon. Deposit by Mobile Money, pay in seconds and keep a receipt for every payment.',
  'hero.voir': 'See how it works', 'hero.compat': 'Works with MTN Mobile Money and Orange Money.',
  'recu.titre': 'Payment receipt', 'recu.exemple': 'Sample receipt', 'recu.ecole': 'School', 'recu.ecole.v': 'Partner college', 'recu.eleve': 'Student', 'recu.classe': 'Class',
  'recu.mode': 'Payment method', 'recu.mode.v': 'LUTRAXE wallet', 'recu.montant': 'School fees paid', 'recu.ref': 'Reference', 'recu.paye': 'Paid',
  'fonc.titre': 'From account to receipt, in four steps',
  'fonc.1.t': 'Create your account', 'fonc.1.p': 'Your name, your phone number and a password.',
  'fonc.2.t': 'Have your identity verified', 'fonc.2.p': 'An ID document and a selfie, reviewed by the LUTRAXE team. This step is what protects your money.',
  'fonc.3.t': 'Deposit by Mobile Money', 'fonc.3.p': 'Choose MTN or Orange and confirm with your secret code. Your balance goes up as soon as the operator confirms.',
  'fonc.4.t': 'Pay, then download the receipt', 'fonc.4.p': 'Choose the child and the amount, in one go or in several payments. The PDF receipt is ready right away.',
  'par.titre': 'For parents', 'par.texte': 'Fewer trips, more visibility on what is paid and what remains to be paid.',
  'par.1.t': 'All your children in one account', 'par.1.p': 'Link each child with the school code, the class and the registration number.',
  'par.2.t': 'All at once or in instalments', 'par.2.p': 'You never pay more than the remaining amount due.',
  'par.3.t': 'A receipt for every payment', 'par.3.p': 'Downloadable as a PDF, with the reference to show at school.',
  'par.4.t': 'Messages from the school', 'par.4.p': 'Meetings, documents to bring, reminders: everything arrives in the app.',
  'par.5.t': 'Installable on your phone', 'par.5.p': 'Add LUTRAXE to your home screen: it opens full screen.',
  'par.6.t': 'In French and English', 'par.6.p': 'Switch language and theme, light or dark, in your profile.',
  'eco.titre': 'For schools', 'eco.texte': 'See what has been collected without chasing paperwork.', 'eco.cta': 'Become a partner school',
  'eco.1.t': 'Live collections', 'eco.1.p': 'The dashboard updates with every payment received.',
  'eco.2.t': 'Charts by day, week and month', 'eco.2.p': 'Spot strong periods and delays at a glance.',
  'eco.3.t': 'Reminders and notifications', 'eco.3.p': 'Remind late parents, or message all parents in a single send.',
  'eco.4.t': 'PDF report by class', 'eco.4.p': 'Expected, collected and collection rate, ready to print.',
  'eco.5.t': 'Simpler new school year', 'eco.5.p': 'Move students into their new class in a few clicks.',
  'eco.6.t': 'Tracked transfers', 'eco.6.p': 'The history of transfers received, with their status.',
  'globe.titre': 'Wherever you are in Cameroon',
  'globe.texte': 'A phone and a Mobile Money account are enough: a payment can start from any region, from Maroua to Ebolowa, from Buea to Bertoua.',
  'globe.note': 'Illustration: the payments shown are fictional.',
  'sec.titre': 'Your money and your data are protected',
  'sec.1.t': 'Verified identity', 'sec.1.p': 'Every account is verified before any deposit or payment.',
  'sec.2.t': 'Encrypted ID documents', 'sec.2.p': 'Only authorised staff can view them.',
  'sec.3.t': 'Two-factor authentication', 'sec.3.p': 'Add a temporary code on your phone, on top of your password.',
  'sec.4.t': 'Deposits confirmed by the operator', 'sec.4.p': 'Your balance only goes up once MTN or Orange has confirmed the payment.',
  'sec.5.t': 'Controlled LUTRAXE team', 'sec.5.p': 'Each member only accesses their own section, with two-factor authentication required.',
  'faq.titre': 'Frequently asked questions',
  'faq.1.q': "Is my child's school part of the network?", 'faq.1.r': "LUTRAXE works with partner schools. The school gives you its code, your child's class and registration number. If you are not sure, ask the school before creating your account.",
  'faq.2.q': 'Which payment methods can I use?', 'faq.2.r': 'MTN Mobile Money and Orange Money.',
  'faq.3.q': 'How much does it cost?', 'faq.3.r': 'The subscription is 3,999 FCFA per quarter and per child. A 2% service fee is added when you pay school fees. Deposits are free.',
  'faq.4.q': 'I lost my password or my number.', 'faq.4.r': 'On the login screen, tap “Forgot password?”. The team contacts you, verifies your identity and restores your access. Your balance and your children are kept.',
  'faq.5.q': 'How can my school join LUTRAXE?', 'faq.5.r': 'Contact us: we set up your space, your classes and your access codes.',
  'faq.6.q': 'Is my data protected?', 'faq.6.r': 'Your ID documents are encrypted and you can enable two-factor authentication. The full terms of use are available in the app.',
  'appel.titre': 'Ready to pay school fees without travelling?',
  'pied.app': 'Application', 'pied.conditions': 'Terms of use', 'pied.contact': 'Contact us',
}
const TITRES = { fr: 'LUTRAXE — Payez la scolarité depuis votre téléphone', en: 'LUTRAXE — Pay school fees from your phone' }
function appliquerLangue(l) {
  document.documentElement.lang = l
  document.title = TITRES[l]
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML
    el.innerHTML = l === 'en' ? (EN[el.dataset.i18n] ?? el.dataset.fr) : el.dataset.fr
  })
  document.querySelectorAll('[data-langue]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.langue === l)))
  try { localStorage.setItem('lutraxe-site-langue', l) } catch { /* stockage indisponible */ }
}
document.querySelectorAll('[data-langue]').forEach((b) => b.addEventListener('click', () => appliquerLangue(b.dataset.langue)))
let enregistree = null
try { enregistree = localStorage.getItem('lutraxe-site-langue') } catch { /* stockage indisponible */ }
const initiale = enregistree || ((navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr')
if (initiale === 'en') appliquerLangue('en')

// ---------- Globe du Cameroun (paiements fictifs, décoratif)
const conteneur = document.getElementById('globe')
const canvas = conteneur && conteneur.querySelector('canvas')
const ctx = canvas && canvas.getContext && canvas.getContext('2d')
if (ctx) {
  const reduit = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const flux = conteneur.querySelector('.globe-flux')
  const fcfa = (n) => `${n.toLocaleString('fr-FR').replace(/[\u202F\u00A0]/g, ' ')} FCFA`
  let derniere = 0
  const globe = creerGlobe(ctx, {
    surPaiement: ({ ville, region, montant }) => {
      if (Date.now() - derniere < 1900 || reduit) return
      derniere = Date.now()
      const carte = document.createElement('div')
      carte.className = 'carte-paiement'
      const coche = Object.assign(document.createElement('span'), { className: 'coche', textContent: '✓' })
      const txt = document.createElement('span'); txt.className = 'txt'
      const t1 = document.createElement('strong'); t1.textContent = document.documentElement.lang === 'en' ? 'Payment received' : 'Paiement reçu'
      const t2 = document.createElement('span'); t2.textContent = `${ville} · ${region}`
      txt.append(t1, t2)
      const m = Object.assign(document.createElement('span'), { className: 'montant', textContent: fcfa(montant) })
      carte.append(coche, txt, m)
      flux.appendChild(carte)
      while (flux.children.length > 2) flux.firstChild.remove()
      setTimeout(() => carte.remove(), 4600)
    },
  })
  const mesurer = () => {
    const r = conteneur.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr)
    globe.redimensionner(r.width, r.height, dpr)
    if (reduit) globe.dessiner(2500, false)
  }
  mesurer()
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(mesurer).observe(conteneur)
  let visible = true, raf = 0
  if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(conteneur)
  const debut = performance.now()
  const boucle = (maintenant) => { if (visible && !document.hidden) globe.dessiner(maintenant - debut, true); raf = requestAnimationFrame(boucle) }
  if (!reduit) raf = requestAnimationFrame(boucle)
}
