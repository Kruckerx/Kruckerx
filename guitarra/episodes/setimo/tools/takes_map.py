# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'na1': [f'n{i:02d}' for i in range(1, 8)], 'na2': [f'n{i:02d}' for i in range(8, 13)], 'na3': [f'n{i:02d}' for i in range(13, 18)], 'nil': ['i01', 'i02'], 'mae': ['m01'], 'luz': ['l01'], 'sin': ['s01']}
ORDER = ['n01', 'n02', 'n03', 'n04', 'm01', 'n05', 'i01', 'n06', 'n07', 'n08', 'n09', 'i02', 'n10', 'n11', 'l01', 'n12', 'n13', 'n14', 'n15', 's01', 'n16', 'n17']
CAP = {}
# na2 e na3: preencher com a saída de tools/align.py quando as vozes forem gravadas
CUTS = {'na1': [8.26, 17.99, 25.82, 28.66, 33.78, 43.99], 'na2': [10.7, 15.79, 26.02, 28.32], 'na3': [2.9, 21.52, 31.81, 39.5], 'nil': [4.69], 'mae': [], 'luz': [], 'sin': []}
