"""Génère une page festival à partir de ses données.

Usage : python3 outils/festival/genere.py donnees/festivals/<festival>.json [--verifier]

Les données sont validées d'abord : au moindre problème, l'outil nomme le champ et n'écrit rien.
--verifier : n'écrit rien, sort en erreur si la page n'est pas à jour avec les données.
Un nouveau festival = un nouveau fichier JSON (même schéma), puis cet outil. Schéma : voir
docs/superpowers/specs/2026-12-10-festival-portimao-design.md.
"""
import datetime, json, os, re, sys

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TYPES = ('jour', 'nuit', 'bateau')
STATUTS = ('annonce', 'en_vente', 'passe')
OBLIGATOIRES = ('slug', 'page', 'url', 'ville', 'pays', 'titre', 'accroche', 'debut', 'fin', 'statut', 'age_min',
                'photo_haut', 'image_partage', 'inscription', 'edition_passee', 'galerie', 'infos', 'faq', 'guides', 'autres')
OBLIG_EV = ('id', 'nom', 'date', 'debut', 'type', 'description', 'photo')


def chemin(p):
    return os.path.join(RACINE, p)


def fichier_du_lien(lien):
    """Fichier servi pour un lien interne (adresses propres comme sur Netlify) ; None pour un lien externe."""
    if re.match(r'^[a-z]+:', lien):
        return None
    p = lien.split('#')[0].split('?')[0]
    if p in ('', '/'):
        return chemin('index.html')
    p = p.lstrip('/')
    return chemin(p if os.path.splitext(p)[1] else p + '.html')


def date_ok(v):
    try:
        datetime.date.fromisoformat(v)
        return isinstance(v, str) and len(v) == 10
    except (TypeError, ValueError):
        return False


def heure_ok(v):
    return isinstance(v, str) and re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', v) is not None


def valider(d):
    """Liste des problèmes, chacun « champ : problème ». Vide si les données sont bonnes."""
    err = []
    for k in OBLIGATOIRES:
        if d.get(k) in (None, '', []):
            err.append('%s : obligatoire' % k)
    for k in ('debut', 'fin'):
        if k in d and not date_ok(d[k]):
            err.append('%s : date « %s » invalide (AAAA-MM-JJ)' % (k, d[k]))
    if d.get('statut') and d['statut'] not in STATUTS:
        err.append('statut : « %s » inconnu (%s)' % (d['statut'], ', '.join(STATUTS)))
    if d.get('photo_haut') and not os.path.isfile(chemin(d['photo_haut'])):
        err.append('photo_haut : fichier %s absent' % d['photo_haut'])
    ed = d.get('edition_passee') or {}
    evs = ed.get('evenements') or []
    vus = set()
    for i, e in enumerate(evs):
        lieu = 'evenements[%d]' % i
        for k in OBLIG_EV:
            if e.get(k) in (None, ''):
                err.append('%s.%s : obligatoire' % (lieu, k))
        if e.get('id') in vus:
            err.append('%s.id : « %s » en double' % (lieu, e['id']))
        vus.add(e.get('id'))
        if 'date' in e and not date_ok(e['date']):
            err.append('%s.date : « %s » invalide' % (lieu, e['date']))
        for k in ('debut', 'fin'):
            if e.get(k) is not None and not heure_ok(e[k]):
                err.append('%s.%s : heure « %s » invalide (HH:MM)' % (lieu, k, e[k]))
        if e.get('type') and e['type'] not in TYPES:
            err.append('%s.type : « %s » inconnu (%s)' % (lieu, e['type'], ', '.join(TYPES)))
        if e.get('photo') and not os.path.isfile(chemin(e['photo'])):
            err.append('%s.photo : fichier %s absent' % (lieu, e['photo']))
        if e.get('page'):
            f = fichier_du_lien(e['page'])
            if f and not os.path.isfile(f):
                err.append('%s.page : %s introuvable' % (lieu, e['page']))
    for i, g in enumerate(d.get('galerie') or []):
        if not os.path.isfile(chemin(g.get('photo', ''))):
            err.append('galerie[%d].photo : fichier %s absent' % (i, g.get('photo')))
    liens = [('guides[%d].lien' % i, g.get('lien')) for i, g in enumerate(d.get('guides') or [])]
    liens += [('autres[%d].lien' % i, a.get('lien')) for i, a in enumerate(d.get('autres') or [])]
    liens += [('faq[%d].lien' % i, (q.get('lien') or {}).get('href')) for i, q in enumerate(d.get('faq') or []) if q.get('lien')]
    if d.get('faq_lien'):
        liens.append(('faq_lien', d['faq_lien'].get('href')))
    for nom, l in liens:
        f = fichier_du_lien(l or '')
        if f and not os.path.isfile(f):
            err.append('%s : %s introuvable' % (nom, l))
    return err


def main(args):
    verifier = '--verifier' in args
    fichiers = [a for a in args if a != '--verifier']
    if len(fichiers) != 1:
        print(__doc__, file=sys.stderr)
        return 1
    src = fichiers[0]
    try:
        with open(src, encoding='utf-8') as f:
            d = json.load(f)
    except (OSError, ValueError) as e:
        print('%s : lecture impossible (%s)' % (src, e), file=sys.stderr)
        return 1
    err = valider(d)
    if err:
        for e in err:
            print('%s : %s' % (src, e), file=sys.stderr)
        return 1
    import rendu
    page = chemin(d['page'])
    texte = rendu.generer(d, os.path.relpath(os.path.abspath(src), RACINE))
    try:
        with open(page, encoding='utf-8') as f:
            actuel = f.read()
    except OSError:
        actuel = None
    if verifier:
        if actuel != texte:
            print("%s : pas à jour avec %s (relancer l'outil)" % (d['page'], src), file=sys.stderr)
            return 1
        print('ok', d['page'])
        return 0
    rendu.image_partage(d)
    if actuel != texte:
        with open(page, 'w', encoding='utf-8') as f:
            f.write(texte)
    print('ok', d['page'])
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
