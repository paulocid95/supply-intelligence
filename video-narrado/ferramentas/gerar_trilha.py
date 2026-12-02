"""Compõe a trilha de fundo do vídeo: ambiente suave (pad quente, piano elétrico em arpejo leve e baixo macio),
sem bateria, em Dó maior a 76 bpm. Tudo sintetizado aqui, então não há direitos autorais envolvidos.

Uso:  python ferramentas/gerar_trilha.py <duração em segundos>
Grava public/trilha.wav (44,1 kHz, estéreo, 16 bits), com entrada e saída suaves.
"""

import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

TAXA = 44_100
BPM = 76
BATIDA = 60 / BPM
COMPASSO = 4 * BATIDA
SAIDA = Path(__file__).resolve().parent.parent / "public" / "trilha.wav"

# Progressão de 4 compassos (notas MIDI): Cmaj9 · Am9 · Fmaj7(9) · G6sus
ACORDES = [
    {"baixo": 36, "pad": [48, 55, 59, 62, 64], "arpejo": [60, 64, 67, 71, 74]},
    {"baixo": 33, "pad": [45, 52, 55, 59, 60], "arpejo": [57, 60, 64, 67, 71]},
    {"baixo": 29, "pad": [41, 48, 52, 55, 57], "arpejo": [57, 60, 64, 65, 69]},
    {"baixo": 31, "pad": [43, 50, 55, 57, 60], "arpejo": [55, 59, 62, 64, 67]},
]
# Em quais colcheias do compasso o arpejo toca e qual nota do acorde (índice), alternando a cada 2 compassos
PADROES = [
    [(0, 0), (2, 2), (3, 1), (5, 3), (6, 2)],
    [(0, 1), (1, 2), (3, 4), (4, 3), (6, 2), (7, 1)],
]


def freq(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def envelope(n: int, ataque: float, liberacao: float) -> np.ndarray:
    t = np.arange(n) / TAXA
    env = np.minimum(1.0, t / ataque)
    fim = n / TAXA
    return env * np.clip((fim - t) / liberacao, 0.0, 1.0)


def pad(nota: int, n: int, rng: np.random.Generator) -> np.ndarray:
    """Nota de pad em estéreo: três senos levemente desafinados por canal, com brilho bem baixo."""
    t = np.arange(n) / TAXA
    canais = []
    for lado in (-1, 1):
        som = np.zeros(n)
        for desafino in (-6, 0, 6):
            f = freq(nota + (desafino + lado * 2) / 100)
            fase = rng.uniform(0, 2 * np.pi)
            som += np.sin(2 * np.pi * f * t + fase) + 0.18 * np.sin(4 * np.pi * f * t + fase)
        canais.append(som / 3)
    return np.stack(canais, axis=1) * envelope(n, 1.6, 1.8)[:, None]


def piano(nota: int, duracao: float) -> np.ndarray:
    """Piano elétrico simples: fundamental com harmônicos que somem rápido e um leve tremolo."""
    n = int(duracao * TAXA)
    t = np.arange(n) / TAXA
    f = freq(nota)
    som = (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2)
           + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5)
           + 0.08 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9))
    som *= 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    return som * np.minimum(1.0, t / 0.006)


def baixo(nota: int, duracao: float) -> np.ndarray:
    n = int(duracao * TAXA)
    t = np.arange(n) / TAXA
    f = freq(nota)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * envelope(n, 0.08, 0.9)


def reverb(sinal: np.ndarray, rng: np.random.Generator, cauda: float = 3.2) -> np.ndarray:
    n = int(cauda * TAXA)
    t = np.arange(n) / TAXA
    saida = np.zeros((len(sinal) + n - 1, 2))
    for c in range(2):
        resposta = rng.standard_normal(n) * np.exp(-t * 6.9 / cauda)
        resposta = sosfilt(butter(2, 5000, "low", fs=TAXA, output="sos"), resposta)
        saida[:, c] = fftconvolve(sinal[:, c], resposta / np.sqrt(np.sum(resposta ** 2)))
    return saida[: len(sinal)]


def compor(duracao: float) -> np.ndarray:
    rng = np.random.default_rng(7)
    total = int(duracao * TAXA)
    mix_pad = np.zeros((total + TAXA * 4, 2))
    mix_piano = np.zeros_like(mix_pad)
    mix_baixo = np.zeros(len(mix_pad))

    compassos = int(np.ceil(duracao / COMPASSO))
    for k in range(compassos):
        acorde = ACORDES[k % 4]
        inicio = int(k * COMPASSO * TAXA)

        # Pad: cada acorde dura um compasso e se sobrepõe ao próximo para emendar sem corte
        n = int((COMPASSO + 1.6) * TAXA)
        for nota in acorde["pad"]:
            mix_pad[inicio: inicio + n] += pad(nota, n, rng) * 0.11

        # Baixo: entra no 3º compasso, nas batidas 1 e 3 (a 3 mais fraca)
        if k >= 2:
            for batida, forca in ((0, 1.0), (2, 0.55)):
                b = baixo(acorde["baixo"], BATIDA * 1.9)
                p = inicio + int(batida * BATIDA * TAXA)
                mix_baixo[p: p + len(b)] += b * 0.32 * forca

        # Arpejo: entra no 2º compasso; some num respiro a cada 16 compassos
        if k >= 1 and k % 16 != 15:
            padrao = PADROES[(k // 2) % 2]
            for colcheia, indice in padrao:
                nota = acorde["arpejo"][indice] + (12 if (k // 8) % 2 and indice >= 3 else 0)
                som = piano(nota, 2.4) * rng.uniform(0.6, 1.0) * 0.16
                p = inicio + int((colcheia * BATIDA / 2 + rng.uniform(0, 0.012)) * TAXA)
                panorama = 0.5 + 0.25 * np.sin(colcheia + k)
                mix_piano[p: p + len(som), 0] += som * (1 - panorama)
                mix_piano[p: p + len(som), 1] += som * panorama

    seco = mix_pad + mix_piano + mix_baixo[:, None]
    molhado = reverb(mix_pad * 0.7 + mix_piano, rng)
    mix = (seco * 0.75 + molhado * 0.45)[:total]

    # Corta o grave embolado e o agudo áspero, deixando espaço para a voz (1–4 kHz um pouco mais baixo)
    mix = sosfilt(butter(2, 40, "high", fs=TAXA, output="sos"), mix, axis=0)
    mix = sosfilt(butter(2, 9000, "low", fs=TAXA, output="sos"), mix, axis=0)

    t = np.arange(total) / TAXA
    mix *= np.minimum(1.0, t / 3.0)[:, None]
    mix *= np.clip((duracao - t) / 6.0, 0.0, 1.0)[:, None]
    return mix / np.max(np.abs(mix)) * 0.89


if __name__ == "__main__":
    segundos = float(sys.argv[1])
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(SAIDA, TAXA, (compor(segundos) * 32767).astype(np.int16))
    print(f"Trilha gravada em {SAIDA} ({segundos:.1f} s)")
