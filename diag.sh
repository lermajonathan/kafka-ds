# Temporary: runs every pending suite, never stops at the first failure, never reaches the next step.
pnpm run tokens >/dev/null; pnpm run build >/dev/null; pnpm run build:site >/dev/null; pnpm run build:packages >/dev/null
pnpm exec vite preview --port 4173 --strictPort >/dev/null 2>&1 &
sleep 4
t() { local n=$1; shift; "$@" >/tmp/$n.out 2>&1; echo "exit $?" >>/tmp/$n.out; }
t focus pnpm exec tsx tests/focus-appearance.mjs &
t forced pnpm exec tsx tests/forced-colors.mjs &
t axe pnpm exec tsx tests/axe.mjs &
a=$!
( for s in screenreader screenreader-forms screenreader-actions screenreader-navigation screenreader-content; do t $s node tests/$s.mjs; done; t sweep pnpm exec tsx tests/screenreader-sweep.mjs ) &
b=$!
( t site node tests/site-browser.mjs; t release pnpm run test:release; t packages pnpm run test:packages; t print pnpm run test:print ) &
c=$!
wait $a $b $c
sleep 20
for f in /tmp/*.out; do echo "=== DIAG $(basename $f)"; tail -40 $f; done
echo "=== DIAG END"
exit 1
