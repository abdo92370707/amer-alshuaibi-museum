"""Generate five contemporary stereo sound designs. No vocal or field samples.
Regenerate with Python, NumPy, SciPy and a local FFmpeg with libmp3lame.
The former low-bandwidth sketches in grove.mp3 and ocean.mp3 remain intact.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

out = Path(__file__).resolve().parents[1] / 'exhibit' / 'objects'
sr, period = 32000, 32
length = sr * period
rng = np.random.default_rng(7140)
r = rng.uniform
tau = 2 * np.pi
t = np.arange(length) / sr
phase = t * tau / period


def filtered(low, high, N=length):
    filt = butter(2, [low, high], btype='band', fs=sr, output='sos')
    noise = sosfilt(filt, rng.standard_normal(N + 1024))[1024:]
    return noise / np.std(noise)


def field(low, high, gain, diffuse=.56):
    """Correlated centre with independent stereo sides."""
    across = filtered(low, high)
    return np.stack([(across * (1 - diffuse) + filtered(low, high) * diffuse) * gain for _ in range(2)])


def place(buf, s, segment, pan):
    """Equal-power panning, a small interaural delay and a wrapped time axis."""
    k = len(segment)
    gains = (np.cos((1 + pan) * np.pi / 4), np.sin((1 + pan) * np.pi / 4))
    for c in (0, 1):
        start = int(sr * (s + (1 - 2 * c) * pan * .00026)) % length
        end = min(k, length - start)
        buf[c, start:start + end] += segment[:end] * gains[c]
        if k > end:
            buf[c, :k - end] += segment[end:] * gains[c]


def pool(buf, density, amount):
    # Damped air bubbles of different radii, with a short upward pitch drift.
    for _ in range(int(density * period)):
        s = r(0, period)
        f = np.clip(rng.lognormal(np.log(873), .69), 220, 3480)
        life = r(.0042, .013) * (980 / f) ** .32
        u = np.arange(int(sr * life * 6)) / sr
        a = tau * f * (u + r(.11, .72) * u * u)
        shape = np.exp(-u / life) * (1 - np.exp(-u / .002))
        flick = (np.sin(a) + .13 * np.sin(a * 2.03)) * shape
        gain = amount * r(.15, 1.18) * (1 + .35 * np.sin(4 * tau * s / period))
        place(buf, s, gain * flick, r(-.87, .87))


def rustle(buf, at, seconds, pan, strength, paper=False):
    size = int(seconds * sr)
    u = np.arange(size) / size
    v = u * seconds
    envelope = np.sin(np.pi * u) ** 1.6
    grain = np.maximum(0, .74 + .25 * filtered(9, 80, size)) ** 1.6
    band = .78 * filtered(440, 1800, size) + .46 * filtered(2700, 7420, size)
    if paper:
        band += .85 * filtered(120, 480, size) + .32 * np.sin(tau * (440 * v - 80 * v * u))
    place(buf, at, strength * band * envelope * grain, pan)


def room(buf, depth):
    original = buf.copy()
    for lag in (.012, .024, .041, .059, .079, .114, .163, .26):
        buf += depth * np.exp(-12 * lag) * np.roll(original[::-1], int(sr * lag), axis=1)
    return buf


def export(name, buf, mean=.053):
    # Glue the tail into the start. The cyclic seam still has the normal local waveform derivative.
    k = 1600
    ramp = np.arange(k) * .5 * np.pi / k
    buf[:, :k] = buf[:, :k] * np.sin(ramp) + buf[:, -k:] * np.cos(ramp)
    buf[:, -k:] = buf[:, :k]
    buf = buf[:, :-k]
    buf -= buf.mean(axis=1)[:, None]
    buf *= (mean / np.sqrt(np.mean(buf ** 2)))
    buf = np.tanh(buf * 1.4) / 1.4
    assert np.max(np.abs(buf)) < .75
    path = out / (name + '.mp3')
    args = ['ffmpeg', '-hide_banner', '-nostdin', '-v', 'error', '-y', '-f', 'f32le',
            '-ar', str(sr), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '88k',
            '-metadata', 'title=' + name.title() + ' | Contemporary sound design',
            '-metadata', 'artist=Al Shuaibi Digital Museum', str(path)]
    subprocess.run(args, input=buf.T.astype('<f4').tobytes(), check=True)
    print(name, buf.shape, path.stat().st_size, 'peak', round(abs(buf).max(), 3), flush=True)


def falaj():
    shade = (1 + .27 * np.sin(4 * phase) + .14 * np.sin(7 * phase + .86))
    sound = field(85, 435, .13 * shade, .32) + field(520, 1960, .112 * shade)
    sound += field(2850, 6100, .070 + .012 * np.sin(11 * phase), .78)
    sound += field(190, 740, .131 * (1 + .13 * np.sin(23 * phase + np.sin(8 * phase))))
    pool(sound, 362, .144)
    pool(sound, 21, .31)
    for _ in range(38):
        rustle(sound, r(0, period), r(.23, 1.48), r(-.95, .95), r(.012, .062))
    export('falaj', room(sound, .095))


def swells():
    shape = 4 * phase - .51 * np.sin(phase) + .35 * np.cos(3 * phase + .5)
    # Broad swell and a slower, more diffuse second surface behind the breaking water.
    surf = (.5 + .5 * np.sin(shape)) ** 1.94
    pull = (.5 + .5 * np.sin(shape - .92)) ** 1.83
    ground = .5 + .5 * np.sin(3 * phase + np.cos(2 * phase))
    sound = field(42, 214, .34 + surf * .75 + ground * .21, .19)
    sound += field(163, 722, .13 + .79 * surf, .46)
    sound += field(690, 1680, .064 + .264 * surf + .138 * pull, .69)
    sound += field(1750, 6680, .04 + .188 * pull, .78)
    for c in (0, 1):
        sound[c] = np.roll(sound[c], int((c * 2 - 1) * sr * .00029))
    for _ in range(105):
        when = r(0, period)
        rustle(sound, when, r(.12, .69), r(-1, 1), .18 * pull[int(when * sr)])
    export('swells', sound, .059)


def study():
    air = .73 + .18 * np.sin(2 * phase) + .13 * np.sin(5 * phase)
    sound = field(128, 430, .075 * air, .3) + field(475, 1160, .042 * air)
    sound += field(1400, 5100, .012 * air, .88)
    for when in (3.3, 14.2, 25.84):
        pan = r(-.38, .38)
        rustle(sound, when, .27, pan - .24, .096, True)
        rustle(sound, when + .18, .64, pan + .13, .088, True)
        rustle(sound, when + .69, .25, pan + .26, .066, True)
        for _ in range(11):
            rustle(sound, when + r(.11, .78), r(.025, .081), pan, r(.061, .097), True)
    for when in (6.1, 9.35, 19.1, 21.64, 28.76):
        for j in range(11):
            dur = r(.055, .194)
            rustle(sound, when, dur, -.19 + j * .026, r(.029, .063))
            when += dur + r(.005, .072)
    export('study', room(sound, .22), .023)


def dusk():
    wind = (.82 + .18 * np.sin(phase * 2) + .22 * np.sin(phase * 5 + np.sin(phase * 3)))
    sound = field(66, 382, .16 * wind, .34) + field(640, 2450, .062 * wind, .77)
    sound += field(2700, 8250, .029 * wind, .8)
    pool(sound, 17, .034)
    for _ in range(15):
        rustle(sound, r(0, period), r(.62, 1.59), r(-.94, .94), r(.018, .074))
    # Soft, distant chirr, intentionally abstract. No species attribution.
    for start in (1.92, 4.53, 9.42, 12.06, 15.01, 21.74, 22.17, 23.25, 29.78):
        pan, centre = r(-.91, .92), r(2650, 3590)
        for j in range(int(r(2, 6))):
            size = int(sr * r(.083, .12))
            u = np.arange(size) / sr
            burst = (.53 + .47 * np.sin(tau * u * 51)) ** 2
            tone = np.sin(tau * centre * u + np.sin(tau * 9 * u) * 3)
            place(sound, start + j * .123, .019 * tone * burst * np.sin(np.linspace(0, np.pi, size)), pan)
    export('dusk', room(sound, .12), .038)



def market():
    """An impression of a market. No recreated voices, conversations or archival claims."""
    global rng, r
    rng = np.random.default_rng(42712)
    r = rng.uniform
    shade = .87 + .12 * np.sin(phase * 3.0) + .13 * np.sin(phase * 9 + np.sin(phase * 4))
    room_tone = field(68, 310, .104 * shade, .4)
    room_tone += field(340, 1050, .044 * shade, .78)
    room_tone += field(1350, 4300, .011 * shade, .63)

    def tap(at, pitch, pan, life, amp, metal=False):
        # Inharmonic modes of a hard rim or a short, hollow wooden knock.
        modes = (1, 1.041, 2.67, 3.81, 5.8) if metal else (1, 1.73, 2.44, 3.92, 5.6)
        u = np.arange(int(sr * life * 8)) / sr
        impact = .98 * filtered(610, 4800, len(u)) * np.exp(-u / .009)
        for j, mode in enumerate(modes):
            env = np.exp(-u / (life * (.76 ** j))) * (1 - np.exp(-u / .001))
            impact += (.7 ** j) * np.sin(tau * u * pitch * mode) * env
        place(room_tone, at, impact * amp, pan)

    # Passing footsteps with separate heel, scuff and loose-gravel transients.
    for start, steps, direction, scale in ((.9, 10, 1, .19), (10.33, 7, -1, .12),
                                         (18.06, 8, -1, .14), (25.1, 10, 1, .17)):
        when = start
        for step in range(steps):
            pan = direction * (2 * step / (steps - 1) - 1) * .84
            level = scale * (1.04 - abs(pan) ** 1.3) * r(.65, 1.08)
            u = np.arange(int(.22 * sr)) / sr
            heel = filtered(68, 280, len(u)) * (1 - np.exp(-u / .009)) * np.exp(-u / .052)
            place(room_tone, when, heel * 2.5 * level, pan)
            rustle(room_tone, when + r(.01, .049), r(.105, .205), pan, level * .67)
            for j in range(4):
                rustle(room_tone, when + r(0, .115), r(.006, .039), pan, level * r(.27, .8))
            when += r(.41, .57)
    for at, pan in ((2.6, -.63), (8.88, .33), (15.3, .55), (23.24, -.42), (30.0, .36)):
        pitch = r(800, 1340)
        for j in range(int(r(2, 5))):
            tap(at, pitch * r(.93, 1.01), pan, r(.052, .126), r(.025, .086), True)
            at += r(.064, .276)
    for when in (5.3, 6.6, 7.5, 12.6, 18.32, 27.71):
        pan = r(-.75, .79)
        tap(when, r(170, 318), pan, .035, r(.13, .215))
        tap(when + r(.1, .33), r(202, 371), pan, .021, r(.07, .151))
    for _ in range(57):
        rustle(room_tone, r(0, period), r(.16, 1.22), r(-.8, .8), r(.015, .058))
    export('market', room(room_tone, .27), .045)


if __name__ == '__main__':
    falaj()
    swells()
    study()
    dusk()
    market()
