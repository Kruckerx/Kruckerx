# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'nar': [f'n{i:02d}' for i in range(1, 19)], 'lad': ['l01', 'l02', 'l03', 'l04']}
ORDER = ['n01', 'n02', 'n03', 'n04', 'n05', 'n06', 'n07', 'n08', 'n09', 'l01', 'n10', 'l02', 'n11', 'l03', 'n12', 'n13', 'l04', 'n14', 'n15', 'n16', 'n17', 'n18']
CAP = {}
CUTS = {}  # fronteiras fixadas à mão depois de conferir a transcrição
