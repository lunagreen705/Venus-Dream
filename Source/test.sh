set -e
gcc -O2 check.c -DEDITOR -o ed; gcc -O2 check.c -o game
mkdir -p sandbox;cp -r ../{App,Assets,Project,維納斯之夢.exe} sandbox/
(cd sandbox; exec ../ed 19834) &
e=$!
(cd sandbox; exec ../game 19835) &
g=$!
trap 'kill $e $g || true' EXIT
node check.cjs
