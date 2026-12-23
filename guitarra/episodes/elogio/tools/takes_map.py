# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'nar': [f'n{i:02d}' for i in range(1, 18)], 'kid': ['k01', 'k02', 'k03', 'k04'], 'hom': ['h01', 'h02']}
ORDER = ['n01', 'n02', 'n03', 'k01', 'n04', 'n05', 'k02', 'n06', 'h01', 'n07', 'k03', 'n08', 'n09', 'n10', 'n11', 'k04', 'n12', 'n13', 'n14', 'n15', 'h02', 'n16', 'n17']
CAP = {}
CUTS = {'nar': [6.61, 13.36, 24.1, 33.17, 41.14, 51.7, 59.44, 69.35, 79.97, 90.29, 95.55, 102.73, 117.23, 129.18, 145.68, 154.02], 'kid': [2.71, 6.97, 11.98], 'hom': [3.47]}  # fronteiras fixadas à mão depois de conferir a transcrição
