/* Elenco do episódio "O Relógio que Parava às Três": personagens novos, mesmo estilo. */
(function () {
  const CAST = {
    // Dona Lúcia, 60: grey hair in a bun, round glasses, teal blouse
    lucia: { skin: '#e2ad88', hair: '#d6d2cb', iris: '#5b4636', shirt: '#2f8f8a', button: '#f4efe4', pants: '#6b4f5e', shoes: '#4a3530', face: 'round', hairStyle: 'bun', shirtStyle: 'button', extras: ['glasses'], height: 0.94, brow: '#b8b0a4', body: 1.02 },
    // Caio, 12: yellow cap, orange tee, green backpack
    caio: { skin: '#c98a5e', hair: '#2b1d15', iris: '#3d2f26', shirt: '#f28f3b', pants: '#3a5a8a', shoes: '#f1ede3', face: 'round', hairStyle: 'short', shirtStyle: 'tee', extras: ['cap', 'backpack'], capColor: '#f2c230', bag: '#3f8f4a', strap: '#2f6b38', height: 0.78, headScale: 0.95, body: 0.86 },
    // o avô (só no retrato)
    avo: { skin: '#d9a27c', hair: '#ece8e0', iris: '#4f6a8a', shirt: '#6b5a44', button: '#e8dcc4', pants: '#4b3f35', face: 'square', hairStyle: 'bald', shirtStyle: 'button', extras: ['glasses', 'mustache'], brow: '#e0dbd2' },
  };
  // moradores da praça (diferentes do primeiro curta)
  const SKINS = ['#f3d2b6', '#d49a6a', '#8a5a3c', '#e0a87e', '#6e4630', '#f1c9a5', '#a8714c', '#c98a5e'];
  const HAIRC = ['#2b1d15', '#a0522d', '#1a1310', '#d8b46a', '#6b3e22', '#7a5230'];
  const SHIRTS = ['#5e548e', '#e07a5f', '#81b29a', '#f2cc8f', '#3d405b', '#e63946', '#457b9d', '#f4a261', '#2a9d8f', '#b56576'];
  const PANTS = ['#355070', '#4b3f35', '#6d597a', '#2b2b33', '#6b5a44'];
  const STYLES = [['curly', 'dress', 'round', 0.95], ['short', 'jacket', 'square', 1.03], ['long_straight', 'tee', 'oval', 0.92], ['bald', 'plaid', 'wide', 0.98],
    ['ponytail', 'dress', 'oval', 0.74], ['buzz', 'button', 'square', 1.0], ['grandma', 'cardigan', 'round', 0.93], ['messy', 'stripes', 'oval', 0.9],
    ['bun', 'tee', 'oval', 0.97], ['short', 'hoodie', 'wide', 0.78], ['long', 'button', 'round', 0.96], ['curly', 'tee', 'wide', 1.02]];
  CAST.town = STYLES.map(([hs, ss, face, h], i) => {
    const child = h < 0.8, elder = hs === 'grandma' || hs === 'bald';
    const extras = [];
    if (elder || i === 10) extras.push('glasses');
    if (!child && (hs === 'buzz' || hs === 'short') && i % 2) extras.push('mustache');
    if (hs === 'curly' && i === 11) extras.push('beard');
    return { skin: SKINS[(i * 5 + 2) % 8], hair: elder ? '#e3dfd6' : HAIRC[(i * 7 + 3) % 6], iris: ['#4b3322', '#3d6b4f', '#4f7aa8', '#5a3a1f'][i % 4], shirt: SHIRTS[(i * 3 + 1) % 10], stripe: '#f4efe4', under: '#f3ead8',
      pants: PANTS[(i * 2 + 1) % 5], shoes: ['#3a2a22', '#f1ede3', '#c0392b', '#2a2422'][i % 4], face, hairStyle: hs, shirtStyle: ss, extras, height: h, headScale: child ? 0.95 : 1, body: child ? 0.85 : 0.96 + (i % 3) * 0.06, seed: 70 + i, freckles: i % 4 === 1 };
  });
  window.CAST = CAST;
})();
