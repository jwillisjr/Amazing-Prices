"""Synthesises the original soundtrack, locked to the cuts in scenes.js. Usage: audio.py out.wav"""
import sys, wave
import numpy as np
SR, B = 48000, 32 / 60
CUTS = [0, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 19]  # in beats
N = int(25 * B * SR); L, R = np.zeros(N), np.zeros(N); rnd = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
def add(x, t, v=1, pan=0):
    i = int(t * SR); x = x[:max(0, N - i)] * v; L[i:i + len(x)] += x * (1 - max(0, pan)); R[i:i + len(x)] += x * (1 + min(0, pan))
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f * (1 / (1 + (lo / np.maximum(q, 1)) ** 4)) * (1 / (1 + (q / hi) ** 4)), len(x))
noise = lambda d: rnd.standard_normal(int(d * SR))
def kick(d=.4, lo=46):
    t = tt(d); return np.tanh(1.8 * np.sin(2 * np.pi * (lo * t + 5.5 * (1 - np.exp(-t * 32)))) * np.exp(-t * 9)) * np.minimum(1, (d - t) * 60)
def hat(d=.05): return band(noise(d), 7000, 15000) * np.exp(-tt(d) * 80)
def clap(): return band(noise(.2), 900, 6000) * np.exp(-tt(.2) * 24)
def blip(f, d=.07): t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 55)
def bass(f, d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * k * 1.6) for k in range(1, 9)); return np.tanh(x * 1.3) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60)
def whoosh(d): t = tt(d); return band(noise(d), 500, 7000) * (t / d) ** 3
def pad(fs, d, att):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t + k) / k ** 1.6 for f in fs for k in (1, 2, 3, 1.004)) * np.minimum(1, t / att) * np.minimum(1, (d - t) / .4) / len(fs)
A, C, D, E, F, G = 55, 65.41, 73.42, 82.41, 87.31, 98
# build: four seal hits growing, riser
for k in range(4): add(kick(.5, 44), k * B, .35 + .15 * k); add(blip(440 * 2 ** (k * 3 / 12), .3), k * B, .12)
for i in range(32): add(blip([880, 1320, 1760, 1175][i * 7 % 4]), i * B / 8, .015 + .0022 * i, (i % 3 - 1) * .6)
add(whoosh(4 * B), 0, .28); add(pad([A * 2, C * 4, E * 2], 4 * B, 1.6), 0, .07)
# groove under the montage
line = [A, A, F, F, C, C, G, G, A, A, F, G]
for b in range(4, 16):
    add(kick(), b * B, .85); add(bass(line[b - 4], B * .45), (b + .5) * B, .3); add(bass(line[b - 4], B * .22), (b + .25) * B, .2)
    if b % 2: add(clap(), b * B, .3)
    for i in range(4): add(hat(), (b + i / 4) * B, [.1, .07, .16, .09][i], (-1) ** i * .3)
    for i in range(8): add(blip(line[b - 4] * [16, 24, 32, 19.03, 16, 38.05, 24, 32][i], .09), (b + i / 8) * B, .045, (i % 3 - 1) * .7)
for c in CUTS[1:-1]: add(whoosh(.16), c * B - .16, .22); add(band(noise(.12), 1500, 9000) * np.exp(-tt(.12) * 40), c * B, .16)
# convergence: drums drop, tension, suck-in, impact
add(kick(.9, 40), 16 * B, .9); add(pad([F * 2, A * 4, C * 4], 3 * B, .2), 16 * B, .13)
for i in range(24): add(blip(660 * 2 ** (i / 12)), (16 + 3 * (1 - (1 - i / 24) ** 1.7)) * B, .05, (i % 3 - 1) * .6)
add(whoosh(1.9 * B), 17 * B, .42)
t = tt(2.6); add(np.sin(2 * np.pi * (36 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 1.9), 19 * B, .95)
add(band(noise(1.6), 200, 9000) * np.exp(-tt(1.6) * 4.5), 19 * B, .3); add(pad([A * 2, C * 4, E * 4, G * 4], 6 * B, .02) * np.exp(-tt(6 * B) * .9), 19 * B, .22)
for i, f in enumerate([880, 1046.5, 1318.5, 1760]): add(blip(f, .5) + np.sin(2 * np.pi * f * tt(.5)) * np.exp(-tt(.5) * 9) * .5, (19.5 + i / 4) * B, .1, (i % 2 - .5))
o = np.stack([L, R], 1)
for d, v in ((.27, .16), (.4, .1)): k = int(d * SR); o[k:] += o[:-k, ::-1] * v
o = np.tanh(o * 1.15); o *= .89 / abs(o).max(); f = int(.35 * SR); o[-f:] *= np.linspace(1, 0, f)[:, None]
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype('<i2').tobytes())
