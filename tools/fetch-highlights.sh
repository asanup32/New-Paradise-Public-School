#!/usr/bin/env bash
# Fetch AI campus photos for the Campus Highlights strip.
# Source: image.pollinations.ai (free, no key). Free tier allows 1 image / 45s.
# Images are cropped to 3:2 and compressed afterwards by tools/crop-highlights.ps1.
set -u
cd "$(dirname "$0")/.." || exit 1
mkdir -p assets/highlights

fetch() {
  local out="$1" url="$2" attempt size
  if [ -s "$out" ] && [ "$(wc -c < "$out")" -gt 1000 ]; then echo "skip $out"; return; fi
  rm -f "$out"
  attempt=0
  while [ "$attempt" -lt 3 ]; do
    echo "fetch $out (attempt $((attempt + 1)))"
    curl -sS --max-time 180 -o "$out" "$url" || true
    size=0
    [ -f "$out" ] && size=$(wc -c < "$out")
    [ "$size" -gt 1000 ] && break
    attempt=$((attempt + 1))
    [ "$attempt" -lt 3 ] && sleep 50
  done
  echo "  size: $size"
  sleep 48
}

B="https://image.pollinations.ai/prompt"
Q="?width=800&height=600&nologo=true"

fetch assets/highlights/raw-school-building.jpg \
  "$B/photorealistic%20exterior%20of%20a%20modern%20Indian%20public%20school%20building%2C%20maroon%20and%20cream%20facade%2C%20sunny%20day%2C%20trees%2C%20wide%20angle$Q&seed=11"

fetch assets/highlights/raw-classrooms.jpg \
  "$B/photorealistic%20bright%20Indian%20school%20classroom%2C%20students%20in%20blue%20and%20white%20uniform%20sitting%20at%20desks%2C%20teacher%2C%20sunlight%20through%20windows$Q&seed=22"

fetch assets/highlights/raw-playground.jpg \
  "$B/photorealistic%20Indian%20school%20playground%2C%20children%20in%20uniform%20playing%20football%2C%20green%20field%2C%20goalposts%2C%20school%20building%20in%20background$Q&seed=33"

fetch assets/highlights/raw-prayer-assembly.jpg \
  "$B/photorealistic%20Indian%20school%20morning%20assembly%2C%20rows%20of%20students%20in%20uniform%20standing%20in%20a%20courtyard%2C%20teachers%2C%20flag%20pole%2C%20school%20building$Q&seed=44"

fetch assets/highlights/raw-computer-lab.jpg \
  "$B/photorealistic%20modern%20Indian%20school%20computer%20lab%2C%20rows%20of%20desktop%20computers%2C%20students%20in%20uniform%20learning$Q&seed=55"

fetch assets/highlights/raw-school-van.jpg \
  "$B/photorealistic%20yellow%20school%20van%20parked%20in%20front%20of%20an%20Indian%20school%2C%20driver%20standing%20nearby%2C%20sunny%20morning$Q&seed=66"

fetch assets/highlights/raw-library.jpg \
  "$B/photorealistic%20Indian%20school%20library%2C%20wooden%20bookshelves%2C%20students%20in%20uniform%20reading%20at%20tables%2C%20warm%20light$Q&seed=77"

fetch assets/highlights/raw-annual-function.jpg \
  "$B/photorealistic%20Indian%20school%20annual%20function%2C%20children%20in%20colorful%20costumes%20performing%20on%20stage%2C%20audience%2C%20stage%20lights$Q&seed=88"

echo "done"
