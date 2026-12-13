cd "$(dirname "$0")/.."
R="$PWD/.render"
"$R/b.sh" mask.py home.py sky "$R/mask-home-d" 1280 720 400 56 1
"$R/b.sh" mask.py home.py sky "$R/mask-home-m" 720 1440 400 56 2
"$R/b.sh" mask.py walk.py front "$R/mask-kids-d" 1280 720 320 48 1
"$R/b.sh" mask.py walk.py sky "$R/mask-kids-m" 720 1440 320 48 2
