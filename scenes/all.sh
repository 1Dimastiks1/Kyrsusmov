cd "$(dirname "$0")/.."
R="$PWD/.render"
run() { for i in 1 2 3; do "$R/b.sh" "$@" | grep -E "Traceback|RuntimeError" || return 0; done; }
run home.py "$R/home-d" 1600 900 56 400 0-399-1
run home.py "$R/home-m" 720 1440 40 400 0-399-2
run walk.py "$R/kids-d" 1600 900 48 320 0-319-1
run walk.py "$R/kids-m" 720 1440 40 320 0-319-2
for d in home-d home-m kids-d kids-m; do echo "$d $(ls "$R/$d" | wc -l)"; done
