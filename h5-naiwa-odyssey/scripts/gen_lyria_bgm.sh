#!/usr/bin/env bash
set -euo pipefail
# Optional helper: once your Gemini API billing tier unlocks Lyria music quota,
# run this script to regenerate & normalize both BGM tracks via gemini-api music (lyria-3.5).
mkdir -p art-refs/raw-bgm public/audio/bgm
gemini-api music --out art-refs/raw-bgm/sunny_bay \
  "Cheerful upbeat Nintendo Switch 3D platformer diorama theme like Super Mario Odyssey and Kirby and the Forgotten Land, bright marimba, bouncy acoustic bass, playful brass, sunny coastal adventure, instrumental only, no vocals"
gemini-api music --out art-refs/raw-bgm/boss_jiahao \
  "High-energy playful Nintendo boss battle orchestral rock with bright brass, electric bass, punchy drums and heroic synth lead, comedic dramatic flair, instrumental only, no vocals"

for track in sunny_bay boss_jiahao; do
  src=$(ls art-refs/raw-bgm/${track}* | head -n 1)
  ffmpeg -y -i "$src" -af "atrim=0:52,afade=t=in:st=0:d=0.08,afade=t=out:st=51.88:d=0.12,loudnorm=I=-16:TP=-1.5:LRA=11" \
    -c:a libmp3lame -b:a 128k -ar 44100 "public/audio/bgm/${track}.mp3"
done
echo "Lyria BGM tracks replaced."
