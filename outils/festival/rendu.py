"""Rendu HTML d'une page festival à partir de données déjà validées (voir genere.py)."""
import datetime, json, os, re, sys
from html import escape as _esc
from string import Template

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(RACINE, 'outils', 'socle'))
import pose  # noqa: E402

MOIS = ('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec')
MOIS_LONG = ('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December')
JOURS = ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')
NOM_TYPE = {'jour': 'Day', 'nuit': 'Night', 'bateau': 'Boat'}
ICONES = {
    'avion': '<path d="M2 16l20-6-20-6 3 6-3 6zM5 10h9"/>',
    'carte': '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10h4M14 14h4"/>',
    'tshirt': '<path d="M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z"/>',
    'lune': '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
}


def chemin(p):
    return os.path.join(RACINE, p)


def e(t):
    return _esc(str(t), quote=True)


def jour(iso):
    return datetime.date.fromisoformat(iso)


def periode(debut, fin):
    """« Jun 5–13, 2027 » ou « Jun 30 – Jul 6, 2026 »."""
    a, b = jour(debut), jour(fin)
    if a.month == b.month:
        return '%s %d–%d, %d' % (MOIS[a.month - 1], a.day, b.day, b.year)
    return '%s %d – %s %d, %d' % (MOIS[a.month - 1], a.day, MOIS[b.month - 1], b.day, b.year)


def heure(h):
    """« 22:00 » → « 10 PM », « 22:30 » → « 10:30 PM »."""
    hh, mm = map(int, h.split(':'))
    suf, h12 = ('AM' if hh < 12 else 'PM'), (hh % 12 or 12)
    return '%d %s' % (h12, suf) if mm == 0 else '%d:%02d %s' % (h12, mm, suf)


def horaire(ev):
    return heure(ev['debut']) + (' – ' + heure(ev['fin']) if ev.get('fin') else '')


def svg(nom):
    return ('<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>' % ICONES.get(nom, ICONES['lune']))


def bloc_haut(d):
    v = dict(photo=e(d['photo_haut']), alt=e('Makena party in ' + d['ville']), age=d['age_min'], ville=e(d['ville']), pays=e(d['pays']),
             titre=e(d['titre']), quand=e(periode(d['debut'], d['fin'])), accroche=e(d['accroche']), debut=e(d['debut']),
             insc=e(d['inscription']), slug=e(d['slug']), annee=d['edition_passee']['annee'])
    return '''<section class="fs-hero" id="top">
 <div class="fs-hg">
 <div class="fs-ph" style="background-image:url(/%(photo)s)" role="img" aria-label="%(alt)s"><div class="fs-chp"><span class="fs-chip"><span class="fs-dt" aria-hidden="true"></span>%(age)d+</span><span class="fs-chip">Afronation week</span></div></div>
 <div class="fs-ht mk-wrap">
  <p class="mk-mono fs-k">Makena presents · %(ville)s, %(pays)s</p>
  <h1>%(titre)s</h1>
  <p class="fs-quand"><b>%(quand)s</b> · %(ville)s, %(pays)s</p>
  <p class="fs-accroche">%(accroche)s</p>
  <div class="fs-cd" data-cible="%(debut)sT00:00:00" aria-hidden="true" hidden><span class="fs-u"><span><b data-u="d">0</b><small>days</small></span><span><b data-u="h">0</b><small>hrs</small></span><span><b data-u="m">0</b><small>min</small></span></span><span class="fs-cl">until the first party</span></div>
  <div class="fs-bt"><a class="mk-btn mk-btn--org" href="%(insc)s" data-mk-ev="fest_notify" data-s="%(slug)s">Get notified</a><a class="mk-btn mk-btn--line" href="#recap">See %(annee)d</a></div>
 </div></div>
</section>''' % v


def carte(ev):
    lieu = ', '.join(x for x in (ev.get('lieu'), ev.get('adresse')) if x)
    return ('<article class="fs-ev" data-id="%s" data-type="%s"><img class="fs-th" src="/%s" alt="" width="480" height="240" loading="lazy" decoding="async">'
            '<div class="fs-eb"><h4>%s</h4><p class="fs-m"><i aria-hidden="true"></i>%s · %s</p>%s%s<p class="fs-ds">%s</p></div></article>') % (
        e(ev['id']), e(ev['type']), e(ev['photo']), e(ev['nom']), NOM_TYPE[ev['type']], e(horaire(ev)),
        '<p class="fs-lieu">%s</p>' % e(lieu) if lieu else '',
        '<p class="fs-tag">Dress code: %s</p>' % e(ev['tenue']) if ev.get('tenue') else '', e(ev['description']))


def bloc_recap(d):
    ed = d['edition_passee']
    evs = sorted(ed['evenements'], key=lambda x: (x['date'], x['debut']))
    jours = []
    for ev in evs:
        if not jours or jours[-1][0] != ev['date']:
            jours.append((ev['date'], []))
        jours[-1][1].append(ev)
    seg = ['<button type="button" data-j="" aria-pressed="true" aria-label="All days"><small>All</small><b>%d</b></button>' % len(evs)]
    grp = []
    for j, liste in jours:
        dt, n = jour(j), len(liste)
        seg.append('<button type="button" data-j="%s" aria-pressed="false" aria-label="%s %d"><small>%s</small><b>%d</b></button>'
                   % (j, MOIS_LONG[dt.month - 1], dt.day, MOIS[dt.month - 1], dt.day))
        grp.append('<div class="fs-jour" data-j="%s"><h3><span>%s · %s %d</span><span>%d %s</span></h3>%s</div>' % (
            j, JOURS[dt.weekday()], MOIS[dt.month - 1], dt.day, n, 'event' if n == 1 else 'events', ''.join(carte(x) for x in liste)))
    v = dict(ville=e(d['ville']), quand=e(periode(ed['debut'], ed['fin'])), n=len(evs), annee=ed['annee'], seg=''.join(seg), grp=''.join(grp))
    return '''<section class="fs-rc" id="recap"><div class="mk-wrap">
 <h2 class="fs-h2 fs-rv">Last time in <em>%(ville)s.</em></h2>
 <p class="mk-mono fs-sub">%(quand)s · %(n)d events</p>
 <div class="fs-seg" role="group" aria-label="Filter the %(annee)d events by day" hidden><span class="fs-bb" aria-hidden="true"></span>%(seg)s</div>
 <div class="fs-vue">%(grp)s</div>
</div></section>''' % v


def bloc_galerie(d):
    imgs = ''.join('<img src="/%s" alt="%s" width="400" height="500" loading="lazy" decoding="async">' % (e(g['photo']), e(g['alt'])) for g in d['galerie'])
    return ('<section class="fs-gal" id="gal"><div class="mk-wrap">\n <h2 class="fs-h2 fs-rv">The <em>vibe.</em></h2>\n'
            ' <div class="fs-strip" tabindex="0" role="group" aria-label="Photos from Makena parties, scroll sideways">%s</div>\n</div></section>' % imgs)


def bloc_infos(d):
    items = ''.join('<li class="fs-gi"><span class="fs-ico">%s</span><div><h3>%s</h3><p>%s</p></div></li>' % (svg(i['icone']), e(i['titre']), e(i['texte'])) for i in d['infos'])
    return '<section class="fs-gk" id="know"><div class="mk-wrap">\n <h2 class="fs-h2 fs-rv">Good to <em>know.</em></h2>\n <ul class="fs-gl">%s</ul>\n</div></section>' % items


def bloc_faq(d):
    qs = []
    for q in d['faq']:
        lien = ' <a href="%s">%s</a>' % (e(q['lien']['href']), e(q['lien']['texte'])) if q.get('lien') else ''
        qs.append('<details><summary>%s</summary><p>%s%s</p></details>' % (e(q['q']), e(q['r']), lien))
    plus = '<a class="mk-btn mk-btn--line fs-plus" href="%s">%s →</a>' % (e(d['faq_lien']['href']), e(d['faq_lien']['texte'])) if d.get('faq_lien') else ''
    return '<section class="fs-fq" id="faq"><div class="mk-wrap">\n <h2 class="fs-h2 fs-rv">Quick <em>answers.</em></h2>\n <div class="fs-acc">%s</div>\n %s\n</div></section>' % (''.join(qs), plus)


def bloc_guides(d):
    ls = ''.join('<li><a class="fs-gd" href="%s"><b>%s</b><span>%s</span></a></li>' % (e(g['lien']), e(g['titre']), e(g['texte'])) for g in d['guides'])
    return '<section class="fs-gu" id="guides"><div class="mk-wrap">\n <h2 class="fs-h2 fs-rv">Plan your <em>week.</em></h2>\n <ul class="fs-gds">%s</ul>\n</div></section>' % ls


def bloc_autres(d):
    ls = ''.join('<li><a class="fs-nx" href="%s"><b>%s</b><span>%s</span><i aria-hidden="true">→</i></a></li>' % (e(a['lien']), e(a['ville']), e(a['dates'])) for a in d['autres'])
    return '<section class="fs-mo" id="more"><div class="mk-wrap">\n <h2 class="fs-h2 fs-rv">More with <em>Makena.</em></h2>\n <ul class="fs-nxs">%s</ul>\n</div></section>' % ls


def base_url(d):
    return re.match(r'^https?://[^/]+', d['url']).group(0)


def json_ld(d):
    base = base_url(d)
    ld = {
        '@context': 'https://schema.org', '@type': 'Event', 'name': d['titre'], 'description': d['accroche'],
        'startDate': d['debut'], 'endDate': d['fin'], 'url': d['url'],
        'eventStatus': 'https://schema.org/EventScheduled', 'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
        'image': base + '/' + d['photo_haut'],
        'location': {'@type': 'Place', 'name': d['ville'] + ', ' + d['pays'],
                     'address': {'@type': 'PostalAddress', 'addressLocality': d['ville'], 'addressRegion': d.get('region', ''), 'addressCountry': d.get('code_pays', '')}},
        'organizer': {'@type': 'Organization', 'name': 'Makena Entertainment', 'url': base + '/'},
    }
    return json.dumps(ld, ensure_ascii=False, indent=1).replace('</', '<\\/')


def generer(d, source):
    """Page complète (socle posé) pour des données validées ; `source` est cité dans un commentaire."""
    with open(os.path.join(RACINE, 'outils', 'festival', 'modele.html'), encoding='utf-8') as f:
        modele = Template(f.read())
    quand = periode(d['debut'], d['fin'])
    contenu = '\n'.join(b(d) for b in (bloc_haut, bloc_recap, bloc_galerie, bloc_infos, bloc_faq, bloc_guides, bloc_autres))
    texte = modele.substitute(
        titre_page=e('%s · %s | Makena Events' % (d['titre'], quand)), description=e('%s %s.' % (d['accroche'], quand)),
        url=e(d['url']), image_partage=e(base_url(d) + '/' + d['image_partage']), image_alt=e('Makena party in ' + d['ville']),
        json_ld=json_ld(d), photo_haut=e('/' + d['photo_haut']), source=e(source), contenu=contenu,
        quand_court=e(quand), ville=e(d['ville']), inscription=e(d['inscription']), slug=e(d['slug']))
    return pose.poser(texte, pose.contenus(False))


def image_partage(d):
    """Crée l'image de partage 1200×630 (photo du haut + logo) si elle n'existe pas encore."""
    cible = chemin(d['image_partage'])
    if os.path.isfile(cible):
        return
    from PIL import Image, ImageOps
    img = Image.new('RGB', (1200, 630), (244, 237, 226))
    img.paste(ImageOps.fit(Image.open(chemin(d['photo_haut'])).convert('RGB'), (660, 630), Image.LANCZOS, centering=(0.5, 0.4)), (0, 0))
    r, g, b, a = Image.open(chemin('images/logo-makena-2026.png')).convert('RGBA').split()
    logo = Image.merge('RGBA', (r, g, b, a.point(lambda v: 255 if v > 200 else 0)))
    logo.thumbnail((440, 440), Image.LANCZOS)
    img.paste(logo, (660 + (540 - logo.width) // 2, (630 - logo.height) // 2), logo)
    img.save(cible, 'JPEG', quality=85, optimize=True)
