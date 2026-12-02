"""Gera a narração do vídeo, um arquivo por cena, com a voz neural pt-BR-ThalitaMultilingualNeural (edge-tts).

Lê os blocos **Narração** do roteiro.md e grava em public/narracao/:
  cena-XX.mp3   o áudio da cena
  cena-XX.json  duração e o instante (em segundos) de cada palavra, usado para alinhar as animações

Uso (num ambiente com `pip install edge-tts`):
  python ferramentas/gerar_narracao.py            # todas as cenas
  python ferramentas/gerar_narracao.py 3 7        # só as cenas 3 e 7
"""

import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

VOZ = "pt-BR-ThalitaMultilingualNeural"
VELOCIDADE = "+0%"
PASTA = Path(__file__).resolve().parent.parent
SAIDA = PASTA / "public" / "narracao"


def ler_narracoes() -> dict[int, str]:
    texto = (PASTA / "roteiro.md").read_text(encoding="utf-8")
    narracoes = {}
    for bloco in re.split(r"^### Cena ", texto, flags=re.M)[1:]:
        numero = int(re.match(r"(\d+)", bloco).group(1))
        achado = re.search(r"\*\*Narração:\*\*\s*\n>\s*(.+)", bloco)
        narracoes[numero] = achado.group(1).strip()
    return narracoes


async def gerar(numero: int, texto: str) -> None:
    comunicador = edge_tts.Communicate(texto, VOZ, rate=VELOCIDADE, boundary="WordBoundary")
    audio = bytearray()
    palavras = []
    async for pedaco in comunicador.stream():
        if pedaco["type"] == "audio":
            audio.extend(pedaco["data"])
        elif pedaco["type"] == "WordBoundary":
            inicio = pedaco["offset"] / 10_000_000
            palavras.append({"palavra": pedaco["text"], "inicio": round(inicio, 3),
                             "fim": round(inicio + pedaco["duration"] / 10_000_000, 3)})
    nome = f"cena-{numero:02d}"
    (SAIDA / f"{nome}.mp3").write_bytes(bytes(audio))
    duracao = palavras[-1]["fim"] if palavras else 0
    (SAIDA / f"{nome}.json").write_text(
        json.dumps({"texto": texto, "fala": duracao, "palavras": palavras}, ensure_ascii=False, indent=1),
        encoding="utf-8")
    print(f"{nome}: {duracao:.2f} s de fala, {len(palavras)} palavras")


async def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    narracoes = ler_narracoes()
    escolhidas = [int(a) for a in sys.argv[1:]] or sorted(narracoes)
    for numero in escolhidas:
        await gerar(numero, narracoes[numero])


if __name__ == "__main__":
    asyncio.run(main())
