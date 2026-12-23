# quais falas saem de cada gravação, a ordem no vídeo e as pausas internas máximas (s)
IDS = {'na1': [f'n{i:02d}' for i in range(1, 9)], 'nb1': [f'n{i:02d}' for i in range(9, 13)], 'nb2': [f'n{i:02d}' for i in range(13, 18)], 'cid': [f'c{i:02d}' for i in range(1, 7)], 'zec': ['z01', 'z02', 'z03']}
ORDER = ['n01', 'n02', 'c01', 'n03', 'z01', 'n04', 'n05', 'z02', 'n06', 'n07', 'n08', 'n09', 'z03', 'n10', 'c02', 'n11', 'n12', 'n13', 'n14', 'c03', 'c04', 'c05', 'n15', 'c06', 'n16', 'n17']
CAP = {}
CUTS = {'na1': [6.23, 14.9, 25.38, 34.99, 40.18, 52.02, 65.4], 'nb1': [8.79, 16.12, 48.7], 'nb2': [8.4, 15.12, 18.09, 26.29], 'cid': [2.91, 9.62, 17.09, 23.59, 31.55], 'zec': [3.48, 7.08]}
# as gravações originais estão em voice/orig; as usadas foram aceleradas (sem mudar o tom): {'na1': 1.13, 'nb1': 1.13, 'nb2': 1.1, 'cid': 1.06, 'zec': 1.05}
