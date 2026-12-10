"""Pose le socle visuel Makena dans des pages HTML.

Usage : python3 outils/socle/pose.py [--sans-liste] page.html [page.html ...]

Chaque page porte des marqueurs vides ou déjà remplis :
  <!--SOCLE:HEAD--> ... <!--/SOCLE:HEAD-->      polices, socle.css, socle.js
  <!--SOCLE:ENTETE--> ... <!--/SOCLE:ENTETE-->  en-tête
  <!--SOCLE:MENU--> ... <!--/SOCLE:MENU-->      menu plein écran
  <!--SOCLE:PIED--> ... <!--/SOCLE:PIED-->      pied de page « le vinyle »
Le contenu entre marqueurs est remplacé : on modifie assets/socle/blocs/, jamais la copie dans une page.
--sans-liste retire la liste d'invités du pied de page (pages qui proposent déjà l'inscription).
"""
import os, re, sys

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BLOCS = os.path.join(RACINE, 'assets', 'socle', 'blocs')
HEAD = '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&family=Unbounded:wght@600;700&family=Instrument+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/socle/socle.css">
<script src="/assets/socle/socle.js" defer></script>
'''


def bloc(nom):
    with open(os.path.join(BLOCS, nom + '.html'), encoding='utf-8') as f:
        return f.read()


def contenus(sans_liste):
    pied = bloc('pied')
    if sans_liste:
        pied = re.sub(r'\s*<section class="vy-gl3".*?</section>', '', pied, flags=re.S)
        pied = pied.replace('<footer class="vy" id="vyrc">', '<footer class="vy vy-nogl" id="vyrc">')
    return {'HEAD': HEAD, 'ENTETE': bloc('entete'), 'MENU': bloc('menu'), 'PIED': pied}


def poser(texte, blocs):
    for nom, contenu in blocs.items():
        motif = re.compile(r'<!--SOCLE:%s-->.*?<!--/SOCLE:%s-->' % (nom, nom), re.S)
        if len(motif.findall(texte)) != 1:
            raise ValueError('marqueur <!--SOCLE:%s--> absent ou en double' % nom)
        texte = motif.sub(lambda _: '<!--SOCLE:%s-->\n%s<!--/SOCLE:%s-->' % (nom, contenu, nom), texte)
    return texte


def main(args):
    sans_liste = '--sans-liste' in args
    pages = [a for a in args if a != '--sans-liste']
    if not pages:
        print(__doc__, file=sys.stderr)
        return 1
    blocs = contenus(sans_liste)
    code = 0
    for p in pages:
        with open(p, encoding='utf-8') as f:
            texte = f.read()
        try:
            nouveau = poser(texte, blocs)
        except ValueError as e:
            print('%s : %s' % (p, e), file=sys.stderr)
            code = 1
            continue
        if nouveau != texte:
            with open(p, 'w', encoding='utf-8') as f:
                f.write(nouveau)
        print('ok', p)
    return code


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
