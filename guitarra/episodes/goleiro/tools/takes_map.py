# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'nar': [f'n{i:02d}' for i in range(1, 18)], 'pai': ['p01'], 'cra': ['c01', 'c00'], 'cr2': ['c02'], 'men': ['m01']}
ORDER = ['n01', 'n02', 'n03', 'n04', 'n05', 'n06', 'n07', 'p01', 'n08', 'n09', 'c01', 'n10', 'm01', 'n11', 'n12', 'n13', 'n14', 'n15', 'n16', 'n17', 'c02']
CAP = {}
CUTS = {'nar': [8.41, 16.77, 24.83, 36.06, 46.12, 51.09, 61.38, 66.59, 77.81, 85.78, 92.04, 99.95, 106.22, 115.34, 117.04, 122.31], 'cra': [8.85]}  # fronteiras fixadas à mão depois de conferir a transcrição
