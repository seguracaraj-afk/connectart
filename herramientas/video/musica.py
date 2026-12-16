# Música original para el vídeo de ConnectArt (generada por código, sin derechos de terceros).
# Pop electrónico suave: pad, arpegio, bajo y ritmo ligero. Más sonidos de "toque" en cada pulsación.
# Uso: python3 musica.py marcas.json salida.wav
import json, sys, wave
import numpy as np

SR = 44100
M = json.load(open(sys.argv[1]))
DUR = M['duration'] + 0.5
N = int(DUR * SR)
t_all = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)

BPM = 100.0; BEAT = 60 / BPM; BAR = 4 * BEAT
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
# Progresión (2 compases por acorde): Fmaj9 – Am7 – Dm9 – Bbmaj7(#11)
CHORDS = [[53, 57, 60, 64, 67], [57, 60, 64, 67, 71], [50, 53, 57, 60, 64], [46, 50, 53, 57, 64]]
def chord_at(t): return CHORDS[int(t // (2 * BAR)) % 4]

def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def env(n, a, r):
    e = np.ones(n); na = int(a * SR); nr = int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na) ** 2
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e

# Pad: sinusoides desafinadas, ataque lento
seg = 2 * BAR
k = 0
while k * seg < DUR:
    t0 = k * seg; n = int((seg + 1.5) * SR); t = np.arange(n) / SR
    for j, m in enumerate(chord_at(t0)):
        f = hz(m + 12 if m < 52 else m)
        s = sum(np.sin(2 * np.pi * f * (1 + d) * t + j) for d in (-0.003, 0, 0.0035)) / 3
        s += 0.18 * np.sin(2 * np.pi * 2 * f * t)
        s *= 1 + 0.15 * np.sin(2 * np.pi * 0.25 * t + j)
        add(s * env(n, 1.2, 1.6), t0, pan=(j - 2) * 0.25, gain=0.035)
    k += 1

# Arpegio tipo "pluck" en corcheas
def pluck(f, n):
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * h * f * t) / h ** 1.4 * np.exp(-t * (4 + 2.5 * h)) for h in range(1, 5)) * (1 - np.exp(-t * 400))
PAT = [0, 2, 4, 3, 1, 4, 2, 3]
ARP_START = 3.0
step = BEAT / 2; i = 0
while ARP_START + i * step < DUR - 3:
    t0 = ARP_START + i * step; ch = chord_at(t0)
    m = ch[PAT[i % 8] % len(ch)] + 12
    add(pluck(hz(m), int(1.0 * SR)), t0, pan=0.35 if i % 2 else -0.35, gain=0.11)
    add(pluck(hz(m), int(1.0 * SR)), t0 + BEAT * 0.75, pan=-0.5 if i % 2 else 0.5, gain=0.035)  # eco
    i += 1

# Bajo y ritmo a partir de la entrada en la app
GROOVE = 9.0
b = 0
while GROOVE + b * BEAT < DUR - 4:
    t0 = GROOVE + b * BEAT; root = chord_at(t0)[0]
    while root > 45: root -= 12
    n = int(BEAT * 0.95 * SR); t = np.arange(n) / SR
    if b % 2 == 0:
        bass = (np.sin(2 * np.pi * hz(root) * t) + 0.3 * np.sin(2 * np.pi * 2 * hz(root) * t)) * env(n, 0.01, 0.2)
        add(bass, t0, gain=0.075)
        kn = int(0.35 * SR); tk = np.arange(kn) / SR
        kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-tk * 35)) * tk) * np.exp(-tk * 9)
        add(kick, t0, gain=0.15)
    else:
        sn = int(0.18 * SR); ts = np.arange(sn) / SR
        clap = np.random.default_rng(b).standard_normal(sn) * np.exp(-ts * 30)
        clap = np.convolve(clap, np.ones(6) / 6, 'same') - np.convolve(clap, np.ones(40) / 40, 'same')
        add(clap, t0, gain=0.06)
    hn = int(0.06 * SR); th = np.arange(hn) / SR
    hat = np.random.default_rng(1000 + b).standard_normal(hn)
    hat = (hat - np.convolve(hat, np.ones(3) / 3, 'same')) * np.exp(-th * 70)
    add(hat, t0 + BEAT / 2, pan=0.3, gain=0.05)
    b += 1

# Sonido de toque en cada pulsación
for mk in M['marks']:
    if mk['name'] != 'tap': continue
    n = int(0.12 * SR); t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * (900 + 500 * np.exp(-t * 60)) * t) * np.exp(-t * 45)
    add(pop, mk['t'], gain=0.18)

# Reverberación (convolución con ruido que decae)
rng = np.random.default_rng(7)
ir_n = int(1.8 * SR); ti = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-ti * 3.2); irR = rng.standard_normal(ir_n) * np.exp(-ti * 3.2)
irL[0] = irR[0] = 0
def conv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[: len(x)]
wetL = conv(L, irL); wetR = conv(R, irR)
wetL /= np.max(np.abs(wetL)) + 1e-9; wetR /= np.max(np.abs(wetR)) + 1e-9
mixL = L / (np.max(np.abs(L)) + 1e-9) + 0.28 * wetL
mixR = R / (np.max(np.abs(R)) + 1e-9) + 0.28 * wetR

# Entrada y salida suaves, limitación y normalización
fade = np.ones(N); fi = int(1.5 * SR); fo = int(3.5 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out = np.stack([mixL, mixR], 1) * fade[:, None]
out = np.tanh(out * 1.4)
out *= 0.85 / np.max(np.abs(out))
pcm = (out * 32767).astype('<i2')
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f'Música: {sys.argv[2]} · {DUR:.1f} s')
