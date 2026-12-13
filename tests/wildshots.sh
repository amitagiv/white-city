# ground-level shots of the v59 wild land
node tests/shots.js '[
["w_info","return {t:__NAT.counts.trees,F:__WILD.FALLS.map(f=>[Math.round(f.top-f.y)])}",500],
["w_fall","const G=__wc.groundY;window.__cam=T=>[new T.Vector3(632,G(632,2606)+6,2606),new T.Vector3(678,52,2666),60]",14000],
["w_lake","const G=__wc.groundY;window.__cam=T=>[new T.Vector3(522,G(522,1772)+2.2,1772),new T.Vector3(330,4,1880),60]",12000],
["w_track","const G=__wc.groundY;window.__cam=T=>[new T.Vector3(470,G(470,860)+1.8,860),new T.Vector3(440,G(440,980)+1,980),62]",12000],
["w_mead","const G=__wc.groundY;window.__cam=T=>[new T.Vector3(150,G(150,1500)+1.7,1500),new T.Vector3(260,G(260,1560)+2,1560),62]",12000],
["w_fall2","const G=__wc.groundY;window.__cam=T=>[new T.Vector3(-90,G(-90,2310)+5,2310),new T.Vector3(-131,36,2362),62]",12000],
["w_exit","const G=__wc.groundY;window.__cam=T=>[new T.Vector3(1150,6,1960),new T.Vector3(1000,2,2010),62]",10000]
]' 1280 720
