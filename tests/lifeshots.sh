# v60 shots of the living land (villages, fields, animals, roads). Teleports the player too (trees/animals stream around the player/camera).
TP='const tp=(x,z)=>{const h=__wc.player.hum;h.x=x;h.z=z;h.y=__wc.groundY(x,z);};const G=__wc.groundY;'
node tests/shots.js '[
["v_street","'"$TP"'tp(480,-1080);window.__cam=T=>[new T.Vector3(478,G(478,-1080)+1.8,-1080),new T.Vector3(484,G(484,-1000)+2.5,-1000),62]",14000],
["v_air","'"$TP"'tp(480,-1000);window.__cam=T=>[new T.Vector3(590,G(480,-1000)+45,-1120),new T.Vector3(480,G(480,-1000),-990),55]",14000],
["v_herd","'"$TP"'const H=__LIFE.HERDS.find(h=>h.sp===\"cow\"&&h.F&&h.F.x1-h.F.x0>40);tp(H.x+30,H.z+30);window.__cam=T=>[new T.Vector3(H.x+22,G(H.x+22,H.z+22)+2.2,H.z+22),new T.Vector3(H.x,G(H.x,H.z)+.8,H.z),55];return [H.x,H.z,H.A.length]",14000],
["v_deer","'"$TP"'const H=__LIFE.HERDS.find(h=>h.sp===\"deer\");tp(H.x+200,H.z);window.__cam=T=>[new T.Vector3(H.x+16,G(H.x+16,H.z+16)+1.8,H.z+16),new T.Vector3(H.x,G(H.x,H.z)+.6,H.z),50];return [H.x,H.z]",14000],
["v_sheep","'"$TP"'const H=__LIFE.HERDS.find(h=>h.sp===\"sheep\");tp(H.x+200,H.z);window.__cam=T=>[new T.Vector3(H.x+18,G(H.x+18,H.z+18)+2,H.z+18),new T.Vector3(H.x,G(H.x,H.z)+.4,H.z),55];return [H.x,H.z]",14000],
["v_fields","'"$TP"'tp(1450,1700);window.__cam=T=>[new T.Vector3(1300,G(1450,1700)+70,1850),new T.Vector3(1450,G(1450,1700),1700),60]",14000],
["v_road","'"$TP"'tp(1330,500);window.__cam=T=>[new T.Vector3(1322,G(1322,470)+1.6,470),new T.Vector3(1345,G(1345,700)+1,700),62]",14000],
["v_carmel","'"$TP"'tp(700,-2150);window.__cam=T=>[new T.Vector3(900,140,-1950),new T.Vector3(700,60,-2200),60]",14000]
]' 1280 720 2>&1 | grep -v "agent-proxy\|tracker\|If a host\|Use the Read\|connect_rejected"
