# t.sh out.jpg names views : build in parallel + view
o=$1;n=$2;v=$3;mkdir -p /tmp/t1;for x in ${n//,/ };do OUT=/tmp/t1/ python3 build.py $x > /tmp/t1/$x.log 2>&1 & done;wait;for x in ${n//,/ };do grep -v "^eye\|  sim\|lining" /tmp/t1/$x.log|tail -9;done
NODE_PATH=$(npm root -g) timeout 60 node viewer.js /tmp/t1 ../../shots/$o $n $v $4
