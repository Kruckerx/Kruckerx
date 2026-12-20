/* Elenco do episódio "A Menina que Desenhava o Tempo". */
(function () {
  const CAST = {
    // Lia, 9: tranças com laço vermelho, capa/moletom amarelo
    lia: { skin: '#e0a87e', hair: '#5a3220', iris: '#4b3322', shirt: '#f2c230', under: '#f3ead8', pants: '#3d5a80', shoes: '#e63946', face: 'round', hairStyle: 'braids', tie: '#e63946', shirtStyle: 'hoodie', extras: [], height: 0.7, headScale: 0.98, body: 0.82, seed: 11 },
    // avó Cida: cabelo branco em coque, óculos, xale roxo
    avo: { skin: '#c98a5e', hair: '#e8e4dc', iris: '#4b3322', shirt: '#7b4f9e', under: '#f3ead8', pants: '#5a4a6a', shoes: '#3a2a22', face: 'oval', hairStyle: 'grandma', shirtStyle: 'cardigan', extras: ['glasses'], height: 0.88, body: 1.05 },
  };
  const SKINS = ['#e0a87e', '#6e4630', '#f3d2b6', '#a8714c', '#c98a5e', '#f1c9a5', '#8a5a3c', '#d49a6a'];
  const HAIRC = ['#1a1310', '#6b3e22', '#2b1d15', '#a0522d', '#d8b46a', '#3a2318'];
  const COATS = ['#3d5a80', '#2a9d8f', '#6a994e', '#8e5572', '#f28f3b', '#2e86ab', '#e07a5f', '#5e548e'];
  const ST = [['short', 'jacket', 'square', 1.02], ['bun', 'cardigan', 'oval', 0.92], ['buzz', 'jacket', 'wide', 1.0], ['messy', 'hoodie', 'oval', 0.95], ['long_straight', 'jacket', 'oval', 0.95], ['curly', 'jacket', 'wide', 1.04], ['ponytail', 'hoodie', 'round', 0.82], ['short', 'cardigan', 'round', 0.98]];
  CAST.town = ST.map(([hs, ss, face, h], i) => ({ skin: SKINS[i], hair: HAIRC[(i * 5 + 1) % 6], iris: ['#4b3322', '#3d6b4f', '#4f7aa8', '#5a3a1f'][i % 4], shirt: COATS[i], under: '#f3ead8',
    pants: ['#355070', '#4b3f35', '#2b2b33', '#6b5a44'][i % 4], shoes: ['#3a2a22', '#2a2422', '#c0392b', '#3a2a22'][i % 4], face, hairStyle: hs, shirtStyle: ss, extras: i === 0 ? ['mustache', 'cap'] : i === 2 ? ['beard'] : i === 7 ? ['glasses'] : [], capColor: '#c0392b', height: h, headScale: h < 0.85 ? 0.95 : 1, body: 0.95 + (i % 3) * 0.05, seed: 140 + i }));
  window.CAST = CAST;
})();
