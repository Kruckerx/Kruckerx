/* Elenco do episódio "Eu Fiz o Papai Noel Chorar". */
(function () {
  const F = { skin: '#d9a27a', iris: '#4a6a3a', under: '#fff' };
  const N = { shirt: '#e03a30', pants: '#e03a30', shoes: '#8a5230', shirtStyle: 'jacket', hair: '#fbf8f0', hairStyle: 'short', extras: ['beard'], body: 1.18 };
  window.CAST = {
    eu: Object.assign({}, F, { hair: '#5a3420', shirt: '#3a8a5a', pants: '#4a5a8a', shoes: '#fbf6ea', face: 'round', hairStyle: 'messy', shirtStyle: 'stripes', extras: [], height: .69, body: .73, seed: 250 }),
    pai: Object.assign({}, F, { hair: '#5a3420', shirt: '#6a9ac8', pants: '#5a5a66', shoes: '#8a5230', face: 'oval', hairStyle: 'short', shirtStyle: 'button', extras: ['stubble'], height: 1.02, body: 1.0, seed: 251 }),
    noel: Object.assign({}, F, N, { face: 'oval', height: 1.02, seed: 251 }),
    noelA: Object.assign({}, F, N, { face: 'round', height: 1.05, shoes: '#241c1a', seed: 250 }),
    paiV: Object.assign({}, F, { hair: '#e8e4dc', shirt: '#6a9ac8', pants: '#5a5a66', shoes: '#8a5230', face: 'oval', hairStyle: 'short', shirtStyle: 'cardigan', extras: ['stubble', 'glasses'], height: .97, body: 1.02, seed: 251 }),
    mina: { skin: '#6e4329', hair: '#1e1614', iris: '#3a2618', shirt: '#ff8ab0', under: '#fff', pants: '#ff8ab0', shoes: '#fbf6ea', face: 'round', hairStyle: 'braids', shirtStyle: 'dress', extras: [], height: .6, body: .68, seed: 252 },
    men2: { skin: '#f2cba8', hair: '#e0b050', iris: '#4a90c0', shirt: '#ff9a4a', under: '#fff', pants: '#5a5a9a', shoes: '#e0584a', face: 'wide', hairStyle: 'short', shirtStyle: 'tee', extras: ['glasses'], height: .7, body: .84, seed: 253 },
    gem1: { skin: '#f0c4a0', hair: '#c8602a', iris: '#4a8a5a', shirt: '#7a9aff', under: '#fff', pants: '#7a9aff', shoes: '#fbf6ea', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'dress', extras: [], height: .66, body: .7, seed: 254 },
    gem2: { skin: '#f0c4a0', hair: '#c8602a', iris: '#4a8a5a', shirt: '#ffd23f', under: '#fff', pants: '#ffd23f', shoes: '#fbf6ea', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'dress', extras: [], height: .66, body: .7, seed: 254 },
    moca: { skin: '#a8693f', hair: '#2a1a14', iris: '#3a2618', shirt: '#8a5ac0', under: '#fff', pants: '#4a4a62', shoes: '#5a2a3a', face: 'oval', hairStyle: 'curly', shirtStyle: 'cardigan', extras: [], height: .97, body: .95, seed: 255 },
    homem: { skin: '#c98d62', hair: '#1e1614', iris: '#3a2618', shirt: '#4aa890', under: '#fff', pants: '#4a4a52', shoes: '#241c1a', face: 'square', hairStyle: 'buzz', shirtStyle: 'tee', extras: ['beard'], height: 1.04, body: 1.06, seed: 256 },
  };
})();
