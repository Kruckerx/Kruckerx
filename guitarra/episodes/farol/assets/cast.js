/* Elenco do episódio "O Farol que Acendia Sozinho". */
(function () {
  const CAST = {
    // Davi, 10: o menino mais curioso da vila — moletom verde-água, cabelo cacheado
    davi: { skin: '#8a5a3c', hair: '#1a1310', iris: '#4b3322', shirt: '#2a9d8f', under: '#f3ead8', pants: '#3d405b', shoes: '#e63946', face: 'round', hairStyle: 'curly', shirtStyle: 'hoodie', extras: [], height: 0.72, headScale: 0.97, body: 0.84 },
    // o pai, pescador: capa amarela com capuz, barba
    pai: { skin: '#8a5a3c', hair: '#2b1d15', iris: '#4b3322', shirt: '#f2c230', under: '#3d405b', pants: '#2b2b33', shoes: '#2a2422', face: 'square', hairStyle: 'short', shirtStyle: 'jacket', extras: ['beard', 'hood'], hood: '#f2c230', height: 1.0, body: 1.1 },
    // a mãe
    mae: { skin: '#c98a5e', hair: '#2b1d15', iris: '#4b3322', shirt: '#e07a5f', under: '#f3ead8', pants: '#3d405b', shoes: '#3a2a22', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'cardigan', extras: [], height: 0.93 },
  };
  const SKINS = ['#e0a87e', '#6e4630', '#f3d2b6', '#a8714c', '#c98a5e', '#f1c9a5', '#8a5a3c', '#d49a6a'];
  const HAIRC = ['#1a1310', '#6b3e22', '#2b1d15', '#a0522d', '#d8b46a', '#3a2318'];
  const COATS = ['#3d5a80', '#f2c230', '#6a994e', '#8e5572', '#f28f3b', '#2e86ab', '#e07a5f', '#5e548e'];
  const ST = [['short', 'jacket', 'square', 1.02], ['bun', 'cardigan', 'oval', 0.92], ['buzz', 'jacket', 'wide', 1.0], ['grandma', 'cardigan', 'round', 0.9], ['messy', 'hoodie', 'oval', 0.95], ['long_straight', 'jacket', 'oval', 0.95], ['curly', 'jacket', 'wide', 1.04], ['ponytail', 'hoodie', 'round', 0.82]];
  CAST.town = ST.map(([hs, ss, face, h], i) => ({ skin: SKINS[i], hair: hs === 'grandma' ? '#e3dfd6' : HAIRC[(i * 5 + 1) % 6], iris: ['#4b3322', '#3d6b4f', '#4f7aa8', '#5a3a1f'][i % 4], shirt: COATS[i], under: '#f3ead8',
    pants: ['#355070', '#4b3f35', '#2b2b33', '#6b5a44'][i % 4], shoes: ['#3a2a22', '#2a2422', '#c0392b', '#3a2a22'][i % 4], face, hairStyle: hs, shirtStyle: ss, extras: i === 0 ? ['beard', 'cap'] : i === 2 ? ['mustache', 'cap'] : i === 6 ? ['stubble'] : [], capColor: ['#2e4057', '#c0392b', '#2e4057'][i % 3], height: h, headScale: h < 0.85 ? 0.95 : 1, body: 0.95 + (i % 3) * 0.05, seed: 120 + i }));
  window.CAST = CAST;
})();
