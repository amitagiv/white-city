# v61 Even Yehuda shots: node tests/shots.js with tests/eyshots.json (or a JSON file given as $1). Teleports the player (trees stream around the player).
node tests/shots.js "$(cat ${1:-tests/eyshots.json})" 1280 720 2>&1 | grep -v "agent-proxy\|tracker\|If a host\|Use the Read\|connect_rejected"
