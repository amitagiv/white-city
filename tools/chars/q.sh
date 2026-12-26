# q.sh out.jpg names views [lite] : fast look at clothes only (no painted skin, cached simulation)
o=$1;n=$2;v=$3;mkdir -p /tmp/t3/hd;cp -n ../../www/rb/strands.webp /tmp/t3/;for x in ${n//,/ };do SIMC=/tmp/simc QUICK=1 OUT=/tmp/t3/ timeout 170 python3 build.py $x > /tmp/t3/$x.log 2>&1 & done;wait;for x in ${n//,/ };do grep -v "^eye\|  sim\|lining" /tmp/t3/$x.log|tail -5;done
NODE_PATH=$(npm root -g) timeout 60 node viewer.js /tmp/t3 ../../shots/$o $n $v $4
