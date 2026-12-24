cd tt
python3 -c "import json;print('\n'.join(json.load(open('v4.json'))))" | while read -r d; do
  [ -f "recout/$d.mp4" ] && continue
  node r4.js "$d" </dev/null >/dev/null 2>&1 || { echo "fail $d"; continue; }
  ffmpeg -v error -y -i "$d.mp4" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "recout/$d.mp4" && echo "ok $d"
done
echo done
