"""Optional regeneration of two synthetic ambient loops. No source recordings.
Run with NumPy, SciPy and ffmpeg. The pre-rendered files are for browsers
without Web Audio and are loaded only on an explicit soundscape request.
"""
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

output = Path(__file__).resolve().parents[1] / 'exhibit' / 'objects'
rate = 32000
duration = 24
samples = rate * duration
rng = np.random.default_rng(19442)
t = np.arange(samples, dtype='float64') * 2 * np.pi / samples


def air(low, high):
    coefficients = butter(2, [low, high], 'bandpass', fs=rate, output='sos')
    signal = sosfilt(coefficients, rng.standard_normal(samples + 2048))[2048:]
    return signal / np.std(signal)


def export(name, signal):
    signal *= 0.043 / np.sqrt((signal ** 2).mean())
    # Ease the seam over 12 ms for decoders without gapless playback.
    ramp = np.linspace(0, 1, int(.012 * rate))
    signal[:len(ramp)] *= ramp
    signal[-len(ramp):] *= ramp[::-1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate),
                    '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k',
                    '-metadata', 'title=' + name.title() + ' | Contemporary synthetic ambience',
                    str(output / (name + '.mp3'))], input=signal.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    swell = (.5 + .5 * np.sin(3 * t - .52 * np.sin(2 * t))) ** 1.47
    wash = (.5 + .5 * np.sin(3 * t - .52 * np.sin(2 * t) - .7)) ** 2
    export('ocean', air(45, 275) * (.38 + .55 * swell) + air(325, 1050) * (.08 + .7 * swell)
           + air(1300, 4800) * (.035 + .22 * wash))
    air_flow = .52 + .26 * np.sin(t * 2) - .085 * np.cos(t * 5) + .07 * np.sin(10 * t)
    export('grove', air(65, 580) * air_flow + air(700, 2700) * (.12 + air_flow * .22)
           + air(3200, 6550) * (.084 + .022 * np.cos(45 * t + np.sin(12 * t))))
