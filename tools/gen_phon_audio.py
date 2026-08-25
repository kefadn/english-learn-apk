# -*- coding: utf-8 -*-
"""
纯标准库音素音频合成器（无外部依赖）。
把 44 个英语音标合成为独立 WAV，供"计算机英语学习舱"离线播放音素本身。
元音：共振峰(Formant)谐波加权合成；辅音：噪声爆发/摩擦 + 浊音共振近似。
输出：
  audio/phon/ph00.wav ... ph43.wav
  phon_audio.js  ->  const PHON_AUDIO = {"iː":"audio/phon/ph00.wav", ...}
"""
import wave, struct, math, os, random

SR = 22050
F0 = 140.0  # 基频(男声偏中)

random.seed(20260824)

# ---------------- 基础工具 ----------------
def write_wav(path, sig):
    # sig: float list in [-1,1]
    peak = max((abs(s) for s in sig), default=0) or 1.0
    scale = 0.9 / peak
    n = len(sig)
    frames = bytearray()
    for i in range(n):
        v = int(max(-1.0, min(1.0, sig[i] * scale)) * 32767)
        frames += struct.pack('<h', v)
    with wave.open(path, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(frames))

def fade(sig, sr=SR, attack=0.012, release=0.012):
    n = len(sig)
    a = int(attack * sr); r = int(release * sr)
    out = list(sig)
    for i in range(min(a, n)):
        out[i] *= i / a
    for i in range(min(r, n)):
        out[n - 1 - i] *= i / r
    return out

def silence(dur):
    return [0.0] * int(dur * SR)

def noise(dur, amp=1.0):
    n = int(dur * SR)
    return [ (random.random() * 2 - 1) * amp for _ in range(n) ]

def highpass(arr, cutoff, sr=SR):
    dt = 1.0 / sr
    rc = 1.0 / (2 * math.pi * cutoff)
    a = rc / (rc + dt)
    prev_x = 0.0; prev_y = 0.0
    out = []
    for x in arr:
        y = a * (prev_y + x - prev_x)
        out.append(y)
        prev_x = x; prev_y = y
    return out

def lowpass(arr, cutoff, sr=SR):
    dt = 1.0 / sr
    rc = 1.0 / (2 * math.pi * cutoff)
    a = dt / (rc + dt)
    prev = 0.0
    out = []
    for x in arr:
        prev = prev + a * (x - prev)
        out.append(prev)
    return out

def bandpass(arr, lo, hi, sr=SR):
    return lowpass(highpass(arr, lo, sr), hi, sr)

# ---------------- 元音合成（共振峰） ----------------
def synth_vowel(dur, f0, formants, sr=SR):
    # formants: list of (F, bandwidth, gain)
    n = int(dur * sr)
    K = int(sr / 2.0 / f0)
    amps = [0.0] * (K + 1)
    for k in range(1, K + 1):
        f = k * f0
        a = 0.0
        for (F, Bw, G) in formants:
            a += G * math.exp(-((f - F) / Bw) ** 2)
        a *= 1.0 / (1.0 + 0.015 * k)  # 轻微高频衰减
        amps[k] = a
    m = max(amps[1:]) or 1.0
    amps = [x / m for x in amps]
    sig = [0.0] * n
    for i in range(n):
        tt = i / sr
        s = 0.0
        for k in range(1, K + 1):
            s += amps[k] * math.sin(2 * math.pi * k * f0 * tt)
        sig[i] = s
    return sig

def synth_diphthong(dur, f0, fa, fb, sr=SR):
    a = synth_vowel(dur, f0, fa, sr)
    b = synth_vowel(dur, f0, fb, sr)
    n = len(a)
    out = [0.0] * n
    for i in range(n):
        x = i / n
        # 平滑交叉淡入淡出 (0.3~0.7)
        t = max(0.0, min(1.0, (x - 0.3) / 0.4))
        w = t * t * (3 - 2 * t)
        out[i] = a[i] * (1 - w) + b[i] * w
    return out

SCHWA = [(500, 1500, 2500)]

# ---------------- 辅音合成 ----------------
def synth_plosive(center_lo, center_hi, voiced):
    parts = []
    parts += silence(0.05)
    burst = bandpass(noise(0.045, amp=0.9), center_lo, center_hi)
    parts += burst
    if voiced:
        parts += synth_vowel(0.13, F0, SCHWA)
    else:
        parts += bandpass(noise(0.05, amp=0.25), center_lo, center_hi)
    return parts

def synth_fricative(lo, hi, voiced):
    dur = 0.26
    fric = bandpass(noise(dur, amp=0.7), lo, hi)
    if voiced:
        buzz = synth_vowel(dur, F0, SCHWA)
        fric = [fric[i] * 0.75 + buzz[i] * 0.25 for i in range(len(fric))]
    return fric

def synth_affricate(center_lo, center_hi, voiced):
    parts = []
    parts += silence(0.04)
    parts += bandpass(noise(0.035, amp=0.9), center_lo, center_hi)
    tail = bandpass(noise(0.20, amp=0.6), 2500, 6500)
    if voiced:
        buzz = synth_vowel(0.20, F0, SCHWA)
        tail = [tail[i] * 0.7 + buzz[i] * 0.3 for i in range(len(tail))]
    parts += tail
    return parts

def synth_nasal(formants):
    return synth_vowel(0.30, F0, formants)

def synth_approx(formants):
    return synth_vowel(0.30, F0, formants)

# ---------------- 音标清单（与 data.js 顺序一致） ----------------
# (sym, kind, params)
PHON = [
    # 单元音
    ('iː','vowel',[(270,90,1.0),(2290,110,0.6),(3010,130,0.3)]),
    ('ɪ','vowel',[(390,90,1.0),(1990,110,0.6),(2550,130,0.3)]),
    ('e','vowel',[(530,100,1.0),(1840,120,0.55),(2480,130,0.3)]),
    ('æ','vowel',[(660,110,1.0),(1720,120,0.55),(2410,130,0.3)]),
    ('ɑː','vowel',[(730,110,1.0),(1090,120,0.55),(2440,140,0.3)]),
    ('ɒ','vowel',[(570,110,1.0),(840,120,0.55),(2410,140,0.3)]),
    ('ɔː','vowel',[(490,100,1.0),(800,110,0.55),(2400,140,0.3)]),
    ('ʊ','vowel',[(440,100,1.0),(1020,120,0.55),(2240,140,0.3)]),
    ('uː','vowel',[(300,90,1.0),(870,110,0.6),(2240,140,0.3)]),
    ('ʌ','vowel',[(640,110,1.0),(1190,120,0.55),(2390,140,0.3)]),
    ('ɜː','vowel',[(500,110,1.0),(1500,140,0.5),(1850,160,0.3)]),
    ('ə','vowel',[(500,120,1.0),(1500,150,0.5),(2500,160,0.3)]),
    # 双元音 (A->B)
    ('eɪ','di',[(530,100,1.0),(1840,120,0.55),(2480,130,0.3)],[(390,90,1.0),(1990,110,0.6),(2550,130,0.3)]),
    ('aɪ','di',[(660,110,1.0),(1720,120,0.55),(2410,130,0.3)],[(390,90,1.0),(1990,110,0.6),(2550,130,0.3)]),
    ('ɔɪ','di',[(490,100,1.0),(800,110,0.55),(2400,140,0.3)],[(390,90,1.0),(1990,110,0.6),(2550,130,0.3)]),
    ('aʊ','di',[(660,110,1.0),(1720,120,0.55),(2410,130,0.3)],[(440,100,1.0),(1020,120,0.55),(2240,140,0.3)]),
    ('əʊ','di',[(500,120,1.0),(1500,150,0.5),(2500,160,0.3)],[(440,100,1.0),(1020,120,0.55),(2240,140,0.3)]),
    ('ɪə','di',[(390,90,1.0),(1990,110,0.6),(2550,130,0.3)],[(500,120,1.0),(1500,150,0.5),(2500,160,0.3)]),
    ('eə','di',[(530,100,1.0),(1840,120,0.55),(2480,130,0.3)],[(500,120,1.0),(1500,150,0.5),(2500,160,0.3)]),
    ('ʊə','di',[(440,100,1.0),(1020,120,0.55),(2240,140,0.3)],[(500,120,1.0),(1500,150,0.5),(2500,160,0.3)]),
    # 爆破音 (center_lo, center_hi, voiced)
    ('p','plos',800,3500,False),
    ('b','plos',800,3500,True),
    ('t','plos',2500,6500,False),
    ('d','plos',2500,6500,True),
    ('k','plos',1500,5500,False),
    ('ɡ','plos',1500,5500,True),
    # 摩擦音 (lo,hi,voiced)
    ('f','fric',1500,5000,False),
    ('v','fric',1500,5000,True),
    ('θ','fric',4000,8000,False),
    ('ð','fric',4000,8000,True),
    ('s','fric',5000,9500,False),
    ('z','fric',4500,9000,True),
    ('ʃ','fric',2500,6500,False),
    ('ʒ','fric',2500,6500,True),
    ('h','fric',500,6000,False),
    # 破擦音
    ('tʃ','affr',2500,6500,False),
    ('dʒ','affr',2500,6500,True),
    # 鼻音
    ('m','nasal',[(250,200,1.0),(1100,300,0.5),(2300,400,0.25)]),
    ('n','nasal',[(300,200,1.0),(1500,300,0.5),(2400,400,0.25)]),
    ('ŋ','nasal',[(280,200,1.0),(1800,300,0.5),(2500,400,0.25)]),
    # 其他辅音(近音)
    ('l','approx',[(360,200,1.0),(1300,300,0.55),(2700,400,0.3)]),
    ('r','approx',[(330,200,1.0),(1100,300,0.55),(1600,500,0.3)]),
    ('j','approx',[(250,200,1.0),(2200,300,0.55),(3000,400,0.3)]),
    ('w','approx',[(300,200,1.0),(800,300,0.55),(2200,400,0.3)]),
]

def gen_one(entry):
    sym = entry[0]; kind = entry[1]
    if kind == 'vowel':
        return fade(synth_vowel(0.38, F0, entry[2]))
    if kind == 'di':
        return fade(synth_diphthong(0.42, F0, entry[2], entry[3]))
    if kind == 'plos':
        return fade(synth_plosive(*entry[2:]))
    if kind == 'fric':
        return fade(synth_fricative(*entry[2:]))
    if kind == 'affr':
        return fade(synth_affricate(*entry[2:]))
    if kind == 'nasal':
        return fade(synth_nasal(entry[2]))
    if kind == 'approx':
        return fade(synth_approx(entry[2]))
    raise ValueError(kind)

def main():
    base = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(base, '..', 'audio', 'phon')
    out_dir = os.path.abspath(out_dir)
    os.makedirs(out_dir, exist_ok=True)
    mapping = {}
    for idx, entry in enumerate(PHON):
        sym = entry[0]
        slug = 'ph%02d' % idx
        sig = gen_one(entry)
        path = os.path.join(out_dir, slug + '.wav')
        write_wav(path, sig)
        mapping[sym] = 'audio/phon/%s.wav' % slug
        kb = os.path.getsize(path) / 1024.0
        print('%-4s %-7s %s  %.1f KB' % (slug, sym, kind_label(entry[1]), kb))
    # 写 JS 映射
    js_path = os.path.join(base, '..', 'phon_audio.js')
    js_path = os.path.abspath(js_path)
    lines = ['/* 自动生成：音标符号 -> 音素音频路径。由 tools/gen_phon_audio.py 生成，勿手改。 */',
             'const PHON_AUDIO = {']
    for sym in mapping:
        lines.append('  %s: %r,' % (json_sym(sym), mapping[sym]))
    lines.append('};')
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    print('\n生成 %d 个音素音频 -> %s' % (len(PHON), out_dir))
    print('映射文件 -> %s' % js_path)

def kind_label(k):
    return {'vowel':'元音','di':'双元音','plos':'爆破','fric':'摩擦','affr':'破擦','nasal':'鼻音','approx':'近音'}.get(k, k)

def json_sym(sym):
    # 输出为 JS 对象键：用引号包裹
    return '"' + sym + '"'

if __name__ == '__main__':
    main()
