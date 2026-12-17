import sys, os
# v91: the whole town against the street photos: garden boundaries (wall/fence/hedge type, open lots) and cypress rows where the
#  KartaView photos show them (KVL in evenyehuda.js), and the smallest aerial tree crowns in house gardens become cypresses on their real spots.
R = [
 ("if(r>1.6&&r<3.2&&h<.1){PALMS.push(", "if(r<=2&&window.__EYCYA&&__EYCYA(x,z)){}else if(r>1.6&&r<3.2&&h<.1){PALMS.push("),
 ("גרסה 90 · חומות וגדרות", "גרסה 91 · כל העיר מול תמונות הרחוב: חומות, גדרות, גדרות חיות ומגרשים פתוחים כמו בתמונות, ברושים במקומם האמיתי (תמונות רחוב + צילום אוויר) · חומות וגדרות"),
 ("textContent='גרסה 90 · עולם פתוח", "textContent='גרסה 91 · עולם פתוח"),
 ("vb.textContent='גרסה 90'", "vb.textContent='גרסה 91'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
