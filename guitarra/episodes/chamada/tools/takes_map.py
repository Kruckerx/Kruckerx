# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'na1': [f'n{i:02d}' for i in range(1, 7)], 'na2': [f'n{i:02d}' for i in range(7, 12)], 'na3': [f'n{i:02d}' for i in range(12, 19)], 'pro': ['p01', 'p02', 'p03'], 'mig': ['m01', 'm02'], 'dud': ['b01', 'd01', 'd02']}
ORDER = ['n01', 'n02', 'n03', 'b01', 'n04', 'n05', 'd01', 'n06', 'n07', 'p01', 'n08', 'p02', 'n09', 'n10', 'n11', 'n12', 'd02', 'n13', 'n14', 'm01', 'n15', 'p03', 'm02', 'n16', 'n17', 'n18']
CAP = {}
# preencher com a saída de tools/align.py quando as vozes forem gravadas
CUTS = {'na1': [6.3, 14.92, 19.95, 26.26, 35.47], 'na2': [5.55, 11.26, 15.57, 29.22], 'na3': [3.97, 13.32, 19.68, 30.02, 34.11, 42.31], 'pro': [10.36, 14.12], 'mig': [1.01], 'dud': [2.86, 4.96]}
