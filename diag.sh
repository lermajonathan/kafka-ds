# Temporary: runs every pending suite, never stops at the first failure, never reaches the next step.
pnpm run tokens >/dev/null; pnpm run build >/dev/null; pnpm run build:site >/dev/null; pnpm run build:packages >/dev/null
pnpm exec vite preview --port 4173 --strictPort >/dev/null 2>&1 &
sleep 4
t() { local n=$1; shift; "$@" >/tmp/$n.out 2>&1; echo "exit $?" >>/tmp/$n.out; }
( t site node tests/site-browser.mjs ) &
c=$!
wait $c
for f in /tmp/*.out; do echo "=== DIAG $(basename $f)"; tail -40 $f; done
echo "=== DIAG END"
exit 1
