# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'nar': [f'n{i:02d}' for i in range(1, 19)]}
ORDER = [f'n{i:02d}' for i in range(1, 19)]
CAP = {}
CUTS = {'nar': [5.4, 14.9, 26.0, 33.3, 38.5, 44.7, 56.3, 63.5, 66.9, 72.3, 78.4, 82.1, 94.8, 102.5, 112.7, 118.5, 125.0]}  # fronteiras fixadas à mão depois de conferir a transcrição
