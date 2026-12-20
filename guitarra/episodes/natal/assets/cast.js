/* Elenco do episódio "O Cachorro que Entregava Cartas". */
(function () {
  const CAST = {
    // seu Tião, o carteiro: bigode, quepe azul, jaqueta azul
    tiao: { skin: '#d49a6a', hair: '#6b6460', iris: '#4b3322', shirt: '#2e4a7a', under: '#e9e2d2', pants: '#2b2b33', shoes: '#2a2422', face: 'square', hairStyle: 'short', shirtStyle: 'jacket', extras: ['mustache', 'cap'], capColor: '#2e4a7a', height: 0.98, body: 1.12, badge: '#f2c14e' },
    // dona Lurdes: cabelo grisalho em coque, cachecol verde, casaco vinho
    lurdes: { skin: '#f1c9a5', hair: '#cfcac2', iris: '#4f7aa8', shirt: '#8e3b46', under: '#f3ead8', pants: '#4b3f35', shoes: '#3a2a22', face: 'oval', hairStyle: 'grandma', shirtStyle: 'cardigan', extras: ['scarf', 'glasses'], scarf: '#2f8a57', height: 0.86, body: 1.0 },
  };
  const SKINS = ['#e0a87e', '#6e4630', '#f3d2b6', '#a8714c', '#c98a5e', '#f1c9a5', '#8a5a3c', '#d49a6a'];
  const HAIRC = ['#1a1310', '#6b3e22', '#2b1d15', '#a0522d', '#d8b46a', '#3a2318'];
  const COATS = ['#c0392b', '#2a9d8f', '#6a994e', '#8e5572', '#f28f3b', '#2e86ab', '#e07a5f', '#5e548e'];
  const ST = [['short', 'jacket', 'square', 1.02], ['bun', 'cardigan', 'oval', 0.92], ['buzz', 'jacket', 'wide', 1.0], ['messy', 'hoodie', 'oval', 0.75], ['long_straight', 'jacket', 'oval', 0.95], ['curly', 'jacket', 'wide', 1.04], ['ponytail', 'hoodie', 'round', 0.8], ['short', 'cardigan', 'round', 0.98]];
  CAST.town = ST.map(([hs, ss, face, h], i) => ({ skin: SKINS[i], hair: HAIRC[(i * 5 + 1) % 6], iris: ['#4b3322', '#3d6b4f', '#4f7aa8', '#5a3a1f'][i % 4], shirt: COATS[i], under: '#f3ead8',
    pants: ['#355070', '#4b3f35', '#2b2b33', '#6b5a44'][i % 4], shoes: ['#3a2a22', '#2a2422', '#c0392b', '#3a2a22'][i % 4], face, hairStyle: hs, shirtStyle: ss, extras: i === 0 ? ['beard'] : i === 2 ? ['cap'] : i === 5 ? ['scarf'] : i === 7 ? ['glasses', 'scarf'] : [], scarf: ['#c0392b', '#f2c14e'][i % 2], capColor: '#c0392b', height: h, headScale: h < 0.85 ? 0.95 : 1, body: 0.95 + (i % 3) * 0.05, seed: 160 + i }));
  window.CAST = CAST;
})();
