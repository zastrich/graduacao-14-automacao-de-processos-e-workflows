# Rode a partir de scripts/04-video-pitch/video/ (usa ./ffmpeg e saida/ relativos)
# Gera uma folha de contato (um quadro do meio de cada clipe) para conferência
out=saida/contato.png; args=(); n=0
for f in "$@"; do d=$(./ffmpeg/ffprobe.exe -v error -show_entries format=duration -of csv=p=0 "$f"); echo "$(basename $f) $d"
  ./ffmpeg/ffmpeg.exe -v error -y -ss $(awk "BEGIN{print $d*0.7}") -i "$f" -frames:v 1 -vf "scale=640:360,drawtext=text='$(basename $f .webm)':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black" saida/_c$n.png; args+=(-i saida/_c$n.png); n=$((n+1)); done
cols=3; rows=$(( (n+cols-1)/cols ))
./ffmpeg/ffmpeg.exe -v error -y "${args[@]}" -filter_complex "$(for i in $(seq 0 $((n-1))); do printf "[$i:v]"; done)xstack=inputs=$n:layout=$(for i in $(seq 0 $((n-1))); do printf "%s_%s|" $(( (i%cols)*640 )) $(( (i/cols)*360 )); done | sed 's/|$//'):fill=black" $out 2>&1 | tail -2
rm -f saida/_c*.png
