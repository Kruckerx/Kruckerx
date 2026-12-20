/* Elenco do episódio "A Ponte que Só Aparecia com Chuva". */
(function () {
  const CAST = {
    // Bia, 10: capa de chuva vermelha com capuz, galochas amarelas
    bia: { skin: '#d49a6a', hair: '#3a2318', iris: '#4b3322', shirt: '#d9483b', under: '#f2c14e', pants: '#3f5a86', shoes: '#f2c14e', face: 'round', hairStyle: 'long', hairLen: 110, shirtStyle: 'jacket', extras: ['hood'], hood: '#d9483b', height: 0.74, headScale: 0.95, body: 0.86, freckles: true },
    // Seu Tonico, ~75: barqueiro aposentado, barba branca, chapéu de palha, capa verde
    tonico: { skin: '#a8714c', hair: '#ece8e0', iris: '#4a3322', shirt: '#3f6b4a', under: '#e9e2d2', pants: '#5a4a3a', shoes: '#3a2a22', face: 'wide', hairStyle: 'bald', shirtStyle: 'jacket', extras: ['mustache', 'stubble', 'cap'], capColor: '#c9b27a', height: 0.95, body: 1.05, brow: '#e0dbd2' },
    // nas fotos antigas
    tonicoJovem: { skin: '#a8714c', hair: '#2b1d15', iris: '#4a3322', shirt: '#e9e2d2', pants: '#5a4a3a', shoes: '#3a2a22', face: 'wide', hairStyle: 'short', shirtStyle: 'button', button: '#8a6a48', extras: ['mustache'], height: 0.98, body: 1.0 },
    rosa: { skin: '#e0a87e', hair: '#2b1d15', iris: '#4b3322', shirt: '#e07a5f', button: '#fff', pants: '#5b4152', shoes: '#3a2a2a', face: 'oval', hairStyle: 'bun', shirtStyle: 'dress', extras: [], height: 0.92 },
  };
  const SKINS = ['#e0a87e', '#8a5a3c', '#f3d2b6', '#6e4630', '#c98a5e', '#f1c9a5', '#a8714c', '#d49a6a'];
  const HAIRC = ['#1a1310', '#6b3e22', '#2b1d15', '#a0522d', '#d8b46a', '#3a2318'];
  const COATS = ['#2e86ab', '#f2c14e', '#6a994e', '#8e5572', '#f28f3b', '#3d5a80', '#e07a5f', '#5e548e'];
  const ST = [['curly', 'jacket', 'wide', 1.0], ['ponytail', 'hoodie', 'oval', 0.9], ['short', 'jacket', 'square', 1.04], ['bun', 'cardigan', 'round', 0.95], ['buzz', 'hoodie', 'oval', 0.8], ['long_straight', 'jacket', 'oval', 0.97], ['grandma', 'cardigan', 'round', 0.92], ['messy', 'jacket', 'wide', 1.0]];
  CAST.town = ST.map(([hs, ss, face, h], i) => ({ skin: SKINS[i], hair: hs === 'grandma' ? '#e3dfd6' : HAIRC[(i * 5 + 2) % 6], iris: ['#4b3322', '#3d6b4f', '#4f7aa8', '#5a3a1f'][i % 4], shirt: COATS[i], under: '#f3ead8',
    pants: ['#355070', '#4b3f35', '#2b2b33', '#6b5a44'][i % 4], shoes: ['#3a2a22', '#f2c14e', '#2a2422', '#c0392b'][i % 4], face, hairStyle: hs, shirtStyle: ss, extras: i === 2 ? ['mustache'] : i === 6 ? ['glasses'] : [], height: h, headScale: h < 0.85 ? 0.95 : 1, body: 0.95 + (i % 3) * 0.05, seed: 90 + i }));
  window.CAST = CAST;
})();
