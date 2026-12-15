"""Polite GovMap client (Survey of Israel permission, see docs/permits/govmap-survey-of-israel.md).
Rules: one request at a time, >= 2 s between requests, every answer cached in data/raw/govmap/ and reused,
stop on any error or slow answer (> 8 s), small batches (BATCH requests, then a longer rest). Logs every request.
The API token is injected by the environment proxy (header); it is never stored in this repo."""
import os, json, time, hashlib, requests
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
RAW = os.path.join(ROOT, 'data', 'raw', 'govmap'); os.makedirs(RAW, exist_ok=True)
LOG = os.path.join(RAW, 'requests.log')
GAP, SLOW, BATCH, REST = 2.0, 8.0, 25, 30.0
_last = [0.0]; _n = [0]
class Stop(Exception): pass
def call(path, body):
    key = hashlib.sha1((path + json.dumps(body, sort_keys=True)).encode()).hexdigest()
    f = os.path.join(RAW, key + '.json')
    if os.path.exists(f): return json.load(open(f))
    if _n[0] and _n[0] % BATCH == 0: time.sleep(REST)
    w = GAP - (time.time() - _last[0])
    if w > 0: time.sleep(w)
    t0 = time.time()
    try: r = requests.post('https://www.govmap.gov.il/api/' + path, json=body, timeout=SLOW + 4)
    except Exception as e: open(LOG, 'a').write(f'{time.ctime()} {path} ERROR {e}\n'); raise Stop(str(e))
    dt = time.time() - t0; _last[0] = time.time(); _n[0] += 1
    open(LOG, 'a').write(f'{time.ctime()} {path} {r.status_code} {dt:.2f}s\n')
    if r.status_code != 200: raise Stop(f'{r.status_code} {r.text[:200]}')
    d = r.json(); json.dump(d, open(f, 'w'), ensure_ascii=False)
    if dt > SLOW: raise Stop(f'slow answer {dt:.1f}s — stopping to protect the server')
    return d
