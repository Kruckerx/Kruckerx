# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'na1': [f'n{i:02d}' for i in range(1, 8)], 'na2': [f'n{i:02d}' for i in range(8, 14)], 'na3': [f'n{i:02d}' for i in range(14, 20)], 'abi': ['a01', 'a02'], 'tic': ['k01'], 'ti2': ['k02']}
ORDER = ['n01', 'n02', 'n03', 'n04', 'a01', 'n05', 'n06', 'n07', 'n08', 'n09', 'k01', 'n10', 'n11', 'n12', 'n13', 'n14', 'n15', 'n16', 'n17', 'a02', 'n18', 'k02', 'n19']
CAP = {}
# preencher com a saída de tools/align.py quando as vozes forem gravadas
CUTS = {'na1': [5.2, 12.9, 20.26, 25.19, 29.48, 42.3], 'na2': [6.51, 11.12, 15.49, 20.34, 28.5], 'na3': [1.71, 6.77, 16.73, 21.47, 22.77], 'abi': [4.32], 'tic': [], 'ti2': []}
