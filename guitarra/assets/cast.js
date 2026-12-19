/* The cast. One spec per person, used everywhere so every character looks identical in every scene. */
(function () {
  const CAST = {
    // protagonist
    gabriel: { skin: '#dba57f', hair: '#3a2318', iris: '#5a3a1f', shirt: '#5f6e3d', pants: '#3f5a86', shoes: '#f1ede3', face: 'oval', hairStyle: 'messy', shirtStyle: 'tee', extras: ['backpack'], freckles: true, height: 1.05 },
    // shopkeeper, ~45
    ze: { skin: '#c98a5e', hair: '#2b1d15', iris: '#4a3322', shirt: '#7fa7c9', pants: '#5a4a3a', shoes: '#3a2a22', face: 'square', hairStyle: 'buzz', shirtStyle: 'button', button: '#f4efe4', extras: ['mustache', 'stubble'], body: 1.12, height: 1.0 },
    // scene 1
    violeiro: { skin: '#a8714c', hair: '#1f1612', iris: '#3b2618', shirt: '#e9b44c', stripe: '#c0392b', pants: '#4b3f35', shoes: '#2a2422', face: 'wide', hairStyle: 'curly', shirtStyle: 'stripes', extras: ['beard'], body: 1.05, seed: 8 },
    vovo: { skin: '#e2b08c', hair: '#e8e4dc', iris: '#4f7aa8', shirt: '#8c4a7a', under: '#f3ead8', pants: '#5b4152', shoes: '#3a2a2a', face: 'round', hairStyle: 'grandma', shirtStyle: 'cardigan', extras: ['glasses'], height: 0.95, brow: '#bdb6aa' },
    menina: { skin: '#e8b897', hair: '#6b3e22', iris: '#4b7f9e', shirt: '#f2b134', pants: '#7a3a4a', shoes: '#c0392b', face: 'round', hairStyle: 'ponytail', shirtStyle: 'dress', button: '#fff', extras: [], height: 0.72, headScale: 0.95, body: 0.85, freckles: true },
    // scene 4
    jovem: { skin: '#f0c7a6', hair: '#141016', iris: '#3d2f26', shirt: '#e78fb3', pants: '#3a3f5c', shoes: '#f4f4f4', face: 'oval', hairStyle: 'long_straight', hairLen: 170, shirtStyle: 'hoodie', extras: [], height: 0.98 },
    senhor: { skin: '#b98258', hair: '#f1eee8', iris: '#5b4636', shirt: '#b34a3a', pants: '#6b5a44', shoes: '#2e2622', face: 'square', hairStyle: 'bald', shirtStyle: 'plaid', button: '#e8c766', extras: ['glasses', 'mustache'], height: 0.96, brow: '#dcd6cc' },
    adolescente: { skin: '#8a5a3c', hair: '#120d0b', iris: '#2b1d14', shirt: '#2f4f8f', pants: '#2b2b33', shoes: '#e44b3a', face: 'oval', hairStyle: 'buzz', shirtStyle: 'hoodie', extras: ['cap'], capColor: '#e44b3a', height: 0.9 },
    mecanico: { skin: '#6e4630', hair: '#0f0b0a', iris: '#2a1b12', shirt: '#d9d4c7', overall: '#2f5d8a', pants: '#2f5d8a', shoes: '#26211f', face: 'wide', hairStyle: 'buzz', shirtStyle: 'tee', extras: ['stubble'], body: 1.1 },
  };
  // the rest of the town: 24 distinct people (face, hair, skin, clothes all differ)
  const SKINS = ['#f1c9a5', '#e0a87e', '#c98a5e', '#a8714c', '#8a5a3c', '#6e4630', '#f3d2b6', '#d49a6a'];
  const HAIRC = ['#1a1310', '#3a2318', '#6b3e22', '#a0522d', '#d8b46a', '#e8e4dc', '#2b1d15', '#7a5230'];
  const SHIRTS = ['#c0392b', '#2e86ab', '#e9b44c', '#6a994e', '#8e5572', '#f28f3b', '#3d5a80', '#9c6644', '#e07a5f', '#81b29a', '#5e548e', '#bc4749'];
  const PANTS = ['#3f5a86', '#4b3f35', '#2b2b33', '#6b5a44', '#5b4152', '#355070'];
  const STYLES = [
    ['short', 'tee', 'round', 1.0], ['long', 'dress', 'oval', 0.95], ['curly', 'button', 'wide', 1.0], ['bun', 'cardigan', 'round', 0.95],
    ['buzz', 'plaid', 'square', 1.02], ['ponytail', 'tee', 'oval', 0.9], ['bald', 'button', 'wide', 1.0], ['long_straight', 'stripes', 'oval', 0.97],
    ['messy', 'hoodie', 'round', 0.88], ['grandma', 'dress', 'round', 0.93], ['short', 'jacket', 'square', 1.04], ['curly', 'tee', 'oval', 0.74],
  ];
  const r = window.Cartoon.rng(1987);
  const crowd = [];
  for (let i = 0; i < 24; i++) {
    const half = Math.floor(i / 12);
    const [hs, ss, face, h] = STYLES[half ? (i * 5 + 3) % 12 : i];
    const child = h < 0.8 || (i % 7 === 3);
    const elder = hs === 'grandma' || hs === 'bald' || i % 9 === 4;
    const extras = [];
    if (elder && i % 2) extras.push('glasses');
    if (!child && (hs === 'buzz' || hs === 'bald' || hs === 'short') && i % 3 === 0) extras.push('mustache');
    if (!child && hs === 'curly' && i % 2 === 0) extras.push('beard');
    if (hs === 'short' && i % 4 === 1) extras.push('cap');
    crowd.push({
      skin: SKINS[(i * 3) % SKINS.length], hair: elder ? '#e3dfd6' : HAIRC[(i * 5 + 1 + half * 3) % 6], iris: ['#4b3322', '#4f7aa8', '#3d6b4f', '#5a3a1f'][i % 4],
      shirt: SHIRTS[(i * 7 + half * 5) % SHIRTS.length], stripe: '#f4efe4', pants: PANTS[(i * 5 + half * 2) % PANTS.length], shoes: ['#2a2422', '#c0392b', '#f1ede3', '#3a2a22'][i % 4],
      face: half && face === 'round' ? 'square' : half && face === 'oval' ? 'wide' : face, hairStyle: hs, shirtStyle: ss, extras, capColor: SHIRTS[(i * 3 + 2) % SHIRTS.length],
      height: child ? 0.72 + (i % 3) * 0.04 : h, headScale: child ? 0.95 : 1, body: child ? 0.85 : 0.95 + (i % 4) * 0.06, seed: 40 + i,
      apron: i === 13 ? '#f4efe4' : undefined, freckles: i % 5 === 2,
    });
  }
  CAST.crowd = crowd;
  window.CAST = CAST;
  window.GUITARS = [
    { color: '#c62f2f' }, { color: '#1f1f22', guard: '#f4efe4' }, { color: '#e9b44c', guard: '#2a2a2a' }, { color: '#2e86ab' },
    { color: '#f4efe4', guard: '#c62f2f' }, { color: '#6a994e' }, { color: '#8e5572' }, { color: '#d4793a', guard: '#2a2a2a' },
  ];
})();
