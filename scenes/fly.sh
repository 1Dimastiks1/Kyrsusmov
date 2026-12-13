cd "$(dirname "$0")/.."
R="$PWD/.render"
A="$PWD/src/assets/scene"
"$R/b.sh" fly.py "$R/fly" 1008 1120 110 121 0-120-1
rm -rf "$R/fly-two" && mkdir -p "$R/fly-two"
WIDE=$(printf 'dilation,%.0s' 1 2 3 4 5 6 7 8 9 10)
ffmpeg -v error -y -framerate 30 -i "$R/fly/%04d.png" -filter_complex "[0]format=rgba,split=4[a][b][d][g];[b]alphaextract,format=rgb24[m];[d]format=rgb24,drawbox=c=black:t=fill,format=gbrp[e];[e][a]overlay=format=gbrp,format=gbrp,${WIDE}gblur=sigma=2[f];[f][g]overlay=format=gbrp,format=rgb24[c];[c][m]vstack" -start_number 0 "$R/fly-two/%04d.png"
node scenes/smooth.mjs "$R/fly-two" "$R/fly-flow" 4 6
pack() {
  node scenes/pack.mjs "$R/fly-flow" "$A/pal-$1" "$2" "$3:out_color_matrix=bt709" 8
  ffmpeg -v error -y -i "$R/fly-flow/00240.png" -vf "scale=${3}:flags=lanczos" -q:v 3 "$A/pal-$1.jpg"
  rm "$A/pal-$1.mp4"
}
pack wide 30 1008:2240
pack tall 32 648:1440
cwebp -quiet -q 86 "$R/fly/0060.png" -o "$A/pal.webp"
