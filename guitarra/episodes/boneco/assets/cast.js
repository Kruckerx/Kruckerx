/* Elenco do episódio "O Boneco de Neve que Esperava". */
(function () {
  const CAST = {
    // Davi, 8 anos: cabelo cacheado, camiseta listrada vermelha, boné virado
    davi: { skin: '#a8714c', hair: '#1a1310', iris: '#4b3322', shirt: '#e63946', under: '#f3ead8', pants: '#3d5a80', shoes: '#f2c14e', face: 'round', hairStyle: 'curly', shirtStyle: 'stripes', extras: [], height: 0.68, headScale: 1.0, body: 0.8, seed: 21 },
    // mãe e pai do Davi
    mae: { skin: '#a8714c', hair: '#2b1d15', iris: '#4b3322', shirt: '#2a9d8f', under: '#f3ead8', pants: '#355070', shoes: '#3a2a22', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'tee', extras: [], height: 0.95, body: 0.95, seed: 22 },
    // dona Cida, da padaria: coque, vestido branco de padeira, óculos
    cida: { skin: '#f3d2b6', hair: '#8a8580', iris: '#3d6b4f', shirt: '#f6efe0', under: '#f3ead8', pants: '#6b5a44', shoes: '#3a2a22', face: 'wide', hairStyle: 'bun', shirtStyle: 'dress', extras: ['glasses'], height: 0.88, body: 1.12, seed: 23 },
    // seu Jorge: boné, camisa xadrez, bigode
    jorge: { skin: '#6e4630', hair: '#d8d2c8', iris: '#4b3322', shirt: '#2e86ab', under: '#f3ead8', pants: '#4b3f35', shoes: '#2a2422', face: 'square', hairStyle: 'short', shirtStyle: 'plaid', extras: ['mustache', 'cap'], capColor: '#f28f3b', height: 0.96, body: 1.05, seed: 24 },
  };
  const SKINS = ['#e0a87e', '#6e4630', '#f3d2b6', '#a8714c', '#c98a5e', '#f1c9a5', '#8a5a3c', '#d49a6a'];
  const HAIRC = ['#1a1310', '#6b3e22', '#2b1d15', '#a0522d', '#d8b46a', '#3a2318'];
  const COATS = ['#c0392b', '#2a9d8f', '#6a994e', '#8e5572', '#f28f3b', '#2e86ab', '#e07a5f', '#5e548e'];
  const ST = [['short', 'tee', 'square', 1.02], ['bun', 'dress', 'oval', 0.92], ['buzz', 'tank', 'wide', 1.0], ['messy', 'tee', 'oval', 0.72], ['long_straight', 'button', 'oval', 0.95], ['curly', 'tee', 'wide', 1.04], ['ponytail', 'stripes', 'round', 0.74], ['short', 'button', 'round', 0.98]];
  CAST.town = ST.map(([hs, ss, face, h], i) => ({ skin: SKINS[i], hair: HAIRC[(i * 5 + 1) % 6], iris: ['#4b3322', '#3d6b4f', '#4f7aa8', '#5a3a1f'][i % 4], shirt: COATS[i], under: '#f3ead8',
    pants: ['#355070', '#4b3f35', '#2b2b33', '#6b5a44'][i % 4], shoes: ['#3a2a22', '#2a2422', '#c0392b', '#3a2a22'][i % 4], face, hairStyle: hs, shirtStyle: ss, extras: i === 0 ? ['beard'] : i === 2 ? ['cap'] : i === 7 ? ['glasses'] : [], scarf: ['#c0392b', '#f2c14e'][i % 2], capColor: '#c0392b', height: h, headScale: h < 0.85 ? 0.95 : 1, body: 0.95 + (i % 3) * 0.05, seed: 160 + i }));
  window.CAST = CAST;
})();
