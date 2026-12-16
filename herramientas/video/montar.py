# Convierte las imágenes grabadas (con sus marcas de tiempo) en vídeo a 30 fps.
# Permite cámara lenta o rápida por tramos: velocidades = [(inicio_s, fin_s, factor_duración)]
import json, sys, subprocess, os
d = sys.argv[1]; out = sys.argv[2]; speeds = json.loads(sys.argv[3]) if len(sys.argv) > 3 else []
J = json.load(open(os.path.join(d, 'frames.json')))
fr = J['frames']; t0 = fr[0]['t']
def factor(t):
    for a, b, k in speeds:
        if a <= t < b: return k
    return 1.0
lines = []; newt = 0.0; mapping = []
for i, f in enumerate(fr):
    t = f['t'] - t0
    nxt = (fr[i + 1]['t'] - t0) if i + 1 < len(fr) else t + 1 / 30
    dur = (nxt - t) * factor(t)
    mapping.append((t, newt)); newt += dur
    lines.append(f"file '{f['f']}'\nduration {dur:.5f}")
lines.append(f"file '{fr[-1]['f']}'")
open(os.path.join(d, 'lista.txt'), 'w').write('\n'.join(lines) + '\n')
def remap(t):
    best = 0.0
    for a, b in mapping:
        if a <= t: best = b + (t - a) * factor(a)
        else: break
    return best
marks = [{'name': m['name'], 't': round(remap(m['t'] - t0), 3)} for m in J['marks']]
json.dump({'duration': newt, 'marks': marks}, open(os.path.join(d, 'marcas.json'), 'w'), indent=1)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', os.path.join(d, 'lista.txt'),
  '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-movflags', '+faststart', out], check=True)
print(f'Vídeo: {out} · {newt:.1f} s · {len(marks)} marcas')
