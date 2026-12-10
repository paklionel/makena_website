"""Télécharge les polices du socle (Google Fonts, licence SIL OFL) pour les servir depuis le site.

Usage : python3 outils/socle/polices.py   (rejouable)
Écrit assets/socle/polices/*.woff2 et assets/socle/polices.css (sous-ensembles latin et latin-ext seulement).
"""
import os, re, urllib.request

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SORTIE = os.path.join(RACINE, 'assets', 'socle', 'polices')
CSS = os.path.join(RACINE, 'assets', 'socle', 'polices.css')
URL = ('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700'
       '&family=Unbounded:wght@600;700&family=Instrument+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
GARDER = ('latin', 'latin-ext')


def lire(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30).read()


def main():
    os.makedirs(SORTIE, exist_ok=True)
    css = lire(URL).decode()
    blocs = re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face\s*\{[^}]*\})', css)
    sortie, vus = [], {}
    for sous, bloc in blocs:
        if sous not in GARDER:
            continue
        fam = re.search(r"font-family: '([^']+)'", bloc).group(1)
        poids = re.search(r'font-weight: ([^;]+);', bloc).group(1).replace(' ', '-')
        src = re.search(r'url\((https://[^)]+\.woff2)\)', bloc).group(1)
        nom = '%s-%s-%s.woff2' % (fam.lower().replace(' ', '-'), poids, sous)
        if src not in vus:
            with open(os.path.join(SORTIE, nom), 'wb') as f:
                f.write(lire(src))
            vus[src] = nom
        sortie.append('/* %s */\n' % sous + bloc.replace(src, '/assets/socle/polices/' + vus[src]))
    with open(CSS, 'w', encoding='utf-8') as f:
        f.write('/* Polices du socle servies par le site (Google Fonts, SIL Open Font License 1.1). Généré par outils/socle/polices.py. */\n' + '\n'.join(sortie) + '\n')
    print(len(sortie), 'faces,', len(vus), 'fichiers')


if __name__ == '__main__':
    main()
