/* Elenco do episódio "Reprovada Dezessete Vezes". */
(function () {
  const N = { skin: '#e8b98f', iris: '#5a7a4a', under: '#fff', shirt: '#a87ac8', shoes: '#5a3a5a', shirtStyle: 'cardigan', face: 'round', seed: 270 };
  const X = { skin: '#c98d62', hair: '#2a1a14', iris: '#3a2618', shirt: '#7ab0e0', under: '#fff', pants: '#3a4460', shoes: '#241c1a', face: 'oval', hairStyle: 'short', shirtStyle: 'button', extras: ['mustache'], height: 1.03, body: 1.0, seed: 271 };
  window.CAST = {
    nair: Object.assign({}, N, { hair: '#ece8f0', pants: '#6a5a8a', hairStyle: 'grandma', extras: ['glasses'], height: .9, body: .98 }),
    nairJ: Object.assign({}, N, { hair: '#6a3a20', shirt: '#e0584a', pants: '#4a5a8a', hairStyle: 'long', shirtStyle: 'plaid', extras: [], height: .96, body: .95 }),
    marido: { skin: '#b5774c', hair: '#1e1614', iris: '#3a2618', shirt: '#5a9a6a', under: '#fff', pants: '#4a4a52', shoes: '#241c1a', face: 'square', hairStyle: 'short', shirtStyle: 'plaid', extras: ['mustache', 'cap'], capColor: '#ffc93c', height: 1.05, body: 1.12, seed: 272 },
    exa: X, exaC: Object.assign({}, X, { extras: ['mustache', 'scarf'] }),
    noiva: { skin: '#8a5636', hair: '#1e1614', iris: '#3a2618', shirt: '#fffdf6', under: '#fff', pants: '#fffdf6', shoes: '#fff', face: 'oval', hairStyle: 'bun', shirtStyle: 'dress', extras: [], height: .98, body: .95, seed: 273 },
    noivo: { skin: '#f0c4a0', hair: '#5a3420', iris: '#4a90c0', shirt: '#3a3f52', under: '#fff', pants: '#3a3f52', shoes: '#241c1a', face: 'square', hairStyle: 'short', shirtStyle: 'jacket', extras: [], height: 1.05, body: 1.03, seed: 274 },
    alu: { skin: '#6e4329', hair: '#1e1614', iris: '#3a2618', shirt: '#ffb03a', under: '#fff', pants: '#4a5a8a', shoes: '#fbf6ea', face: 'oval', hairStyle: 'curly', shirtStyle: 'hoodie', extras: [], height: 1.0, body: .92, seed: 275 },
    f1: { skin: '#f2cba8', hair: '#e0b050', iris: '#4a90c0', shirt: '#5ac0a8', under: '#fff', pants: '#4a5a8a', shoes: '#fbf6ea', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'tee', extras: [], height: .95, body: .9, seed: 276 },
    f2: { skin: '#b5774c', hair: '#2a1a14', iris: '#3a2618', shirt: '#e0584a', under: '#fff', pants: '#3a3f52', shoes: '#241c1a', face: 'wide', hairStyle: 'buzz', shirtStyle: 'stripes', extras: ['glasses'], height: 1.02, body: 1.1, seed: 277 },
    f3: { skin: '#e8bd98', hair: '#7a3a24', iris: '#4a8a5a', shirt: '#7a9aff', under: '#fff', pants: '#5a4a6a', shoes: '#fbf6ea', face: 'round', hairStyle: 'curly', shirtStyle: 'cardigan', extras: [], height: .94, body: 1.0, seed: 278 },
  };
})();
