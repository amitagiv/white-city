import sys
# v43.1: the aunt is now called תיקווה (was רוזה)
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    n = s.count('רוזה'); assert n >= 15, n
    s = s.replace('רוזה', 'תיקווה')
    a = "גרסה 43 · "; assert s.count(a) == 1; s = s.replace(a, "גרסה 43.1 · הדודה תיקווה · ")
    open(fn, 'w', encoding='utf8').write(s)
print('build34 ok')
