/* Elenco do episódio "A Janela no Muro". */
(function () {
  const V = { skin: '#d9a27a', hair: '#d8d4cc', iris: '#5a6a4a', under: '#fff', pants: '#5a5248', shoes: '#4a3426', face: 'square', hairStyle: 'short', extras: ['mustache'], height: 1.0, body: 1.12, seed: 280 };
  const I = { skin: '#c08458', iris: '#3a2618', under: '#fff' };
  window.CAST = {
    velho: Object.assign({}, V, { shirt: '#7a8a5a', shirtStyle: 'plaid' }),
    velhoP: Object.assign({}, V, { shirt: '#9ab8e0', pants: '#9ab8e0', shoes: '#e08a5a', shirtStyle: 'button' }),
    lia: Object.assign({}, I, { hair: '#2a1a14', shirt: '#ffc93c', pants: '#4a6aa0', shoes: '#e0584a', face: 'round', hairStyle: 'braids', shirtStyle: 'hoodie', extras: [], height: .66, body: .74, seed: 281 }),
    dudu: Object.assign({}, I, { hair: '#2a1a14', shirt: '#a8dce8', pants: '#a8dce8', shoes: '#fff', face: 'round', hairStyle: 'none', shirtStyle: 'button', extras: [], height: .56, body: .66, seed: 282 }),
    duduR: Object.assign({}, I, { hair: '#2a1a14', shirt: '#5a9ae0', pants: '#5a4a6a', shoes: '#e0584a', face: 'round', hairStyle: 'none', shirtStyle: 'stripes', extras: [], height: .56, body: .66, seed: 282 }),
    k1: { skin: '#f2cba8', hair: '#c8602a', iris: '#4a8a5a', shirt: '#7ac0a8', under: '#fff', pants: '#4a5a8a', shoes: '#fbf6ea', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'tee', extras: [], height: .68, body: .74, seed: 283 },
    k2: { skin: '#6e4329', hair: '#1e1614', iris: '#3a2618', shirt: '#e07ab0', under: '#fff', pants: '#5a4a6a', shoes: '#fbf6ea', face: 'round', hairStyle: 'curly', shirtStyle: 'dress', extras: [], height: .62, body: .72, seed: 284 },
    enf: { skin: '#a8693f', hair: '#2a1a14', iris: '#3a2618', shirt: '#5ab0b0', under: '#fff', pants: '#5ab0b0', shoes: '#fbf6ea', face: 'oval', hairStyle: 'bun', shirtStyle: 'button', extras: [], height: .98, body: .95, seed: 285 },
  };
})();
