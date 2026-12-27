#!/usr/bin/env bash
# Render to a new folder. The external game film provides the untouched sound mix.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
assets=$(cd "$here/../../Assets" && pwd)
dest=${1:-"$here/renders"}
mkdir -- "$dest"
cd "$dest"
plate() { ffmpeg -v error -i "$1" -pix_fmt "${3:-rgb24}" -f rawvideo "$2"; }
plate "$here/sky.png" sky.rgb
plate "$here/smile.png" smile.rgb
plate "$assets/Images/a_dream19.png" page.rgb
plate "$assets/Art/atlas.png" atlas.rgb
plate "$assets/Art/sprites.png" cast.rgba rgba
g++ "$here/projector.cpp" -O3 -std=c++17 -ffast-math -fopenmp -o dream
OMP_NUM_THREADS=${OMP_NUM_THREADS:-6} ./dream 0 612 | ffmpeg -v error -f rawvideo -pix_fmt rgb24 -s 1600x800 -r 24 -i - -i "$assets/Video/a_dreamfilm.mp4" -map 0:v -map 1:a:0 -vf scale=1280:640:flags=lanczos -c:v libx264 -preset fast -threads 5 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart a_dreamfilm.mp4
rm -f sky.rgb smile.rgb page.rgb atlas.rgb cast.rgba dream
