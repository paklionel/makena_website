// Envoi groupé par l'API batch de Resend : 100 e-mails par appel, une courte pause entre les appels
// pour rester sous la limite de débit. Un appel refusé compte ses adresses en échec ; les autres partent.
const TAILLE = 100;
const pause = ms => new Promise(r => setTimeout(r, ms));

/** messages : [{ from, to, subject, html }] → [{ email, ok, error }] dans le même ordre. */
async function envoyerParLots(messages) {
  const attente = Number(process.env.PAUSE_LOTS_MS ?? 600);
  const resultats = [];
  for (let i = 0; i < messages.length; i += TAILLE) {
    const lot = messages.slice(i, i + TAILLE);
    if (i > 0 && attente > 0) await pause(attente);
    let erreur = null;
    try {
      const res = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(lot),
      });
      if (!res.ok) erreur = (await res.json().catch(() => ({}))).message || `HTTP ${res.status}`;
    } catch (e) { erreur = e.message; }
    if (erreur) console.error('envoi groupé : lot refusé :', erreur);
    resultats.push(...lot.map(m => ({ email: m.to, ok: !erreur, error: erreur })));
  }
  return resultats;
}

/** Adresse d'essai : une seule adresse simple, sans espace ni virgule (pas de liste de destinataires). */
const adresseValide = a => typeof a === 'string' && a.length <= 200 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(a);

module.exports = { envoyerParLots, adresseValide, TAILLE };
