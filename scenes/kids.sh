cd "$(dirname "$0")/.."
R="$PWD/.render"
A="$PWD/src/assets/scene"
film() {
  node scenes/smooth.mjs "$R/$1" "$R/x-$1" 4 6 | tail -1
  node scenes/pack.mjs "$R/x-$1" "$A/$2" "$3" "" "$4"
  rm -rf "$R/x-$1"
}
veil() {
  node scenes/pack.mjs "$R/$1" "$A/$2" 24
  rm "$A/$2.mp4"
}
film kids-d kids-wide 32 16
film kids-m kids-tall 33 12
veil mask-kids-d kids-wide-mask
veil mask-kids-m kids-tall-mask
