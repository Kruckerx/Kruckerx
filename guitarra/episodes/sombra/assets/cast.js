/* Elenco do episódio "O Menino que Vendia Sombra". */
(function () {
  const tico = { skin: '#8a5636', hair: '#241814', iris: '#3a2618', under: '#fff', face: 'round', extras: [], seed: 230 };
  const eu = { skin: '#e2b08a', hair: '#8a5a2a', iris: '#4a7a9a', under: '#fff', face: 'oval', hairStyle: 'messy', extras: [], seed: 231 };
  const abi = { skin: '#f0c0a0', iris: '#5a4a3a', under: '#fff', pants: '#5a5a6a', shoes: '#3a2a22', face: 'wide', seed: 232 };
  window.CAST = {
    tico: Object.assign({}, tico, { hairStyle: 'curly', shirt: '#ffd23f', pants: '#3a6ab0', shoes: '#e0584a', shirtStyle: 'tank', height: .68, body: .72 }),
    ticoA: Object.assign({}, tico, { hairStyle: 'short', shirt: '#ffd23f', pants: '#3a5a8a', shoes: '#5a3a2a', shirtStyle: 'button', extras: ['stubble'], height: 1.03, body: 1.0 }),
    eu: Object.assign({}, eu, { shirt: '#4ab8a4', pants: '#8a5a3a', shoes: '#fbf6ea', shirtStyle: 'stripes', height: .72, body: .74 }),
    abi: Object.assign({}, abi, { hair: '#4a3024', shirt: '#fbf6ea', shirtStyle: 'button', hairStyle: 'buzz', extras: ['mustache', 'cap'], capColor: '#5ab8d0', height: 1.0, body: 1.2 }),
    abiV: Object.assign({}, abi, { hair: '#efeae2', shirt: '#8ab8c8', shirtStyle: 'cardigan', hairStyle: 'bald', extras: ['mustache', 'glasses'], height: .94, body: 1.1 }),
    ana: { skin: '#a8693f', hair: '#2a1a14', iris: '#3a2618', shirt: '#e0709a', under: '#fff', pants: '#5a5a9a', shoes: '#fbf6ea', face: 'round', hairStyle: 'braids', shirtStyle: 'dress', extras: [], height: .68, body: .72, seed: 233 },
    beto: { skin: '#f2cba8', hair: '#c8763a', iris: '#4a8a5a', shirt: '#7a9aff', under: '#fff', pants: '#4a4a52', shoes: '#e0584a', face: 'wide', hairStyle: 'short', shirtStyle: 'tee', extras: ['glasses'], height: .7, body: .84, seed: 234 },
    lia: { skin: '#c98d62', hair: '#3a2418', iris: '#3a2618', shirt: '#ff9a5a', under: '#fff', pants: '#3a7a6a', shoes: '#fbf6ea', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'tee', extras: [], height: .71, body: .72, seed: 235 },
    moca: { skin: '#c98d62', hair: '#2a1a14', iris: '#4a7a5a', shirt: '#c0489a', under: '#fff', pants: '#c0489a', shoes: '#8a5230', face: 'oval', hairStyle: 'bun', shirtStyle: 'dress', extras: ['glasses'], height: .96, body: .95, seed: 236 },
    homem: { skin: '#9a6340', hair: '#1e1614', iris: '#3a2618', shirt: '#6a8a5a', under: '#fff', pants: '#4a4a52', shoes: '#241c1a', face: 'square', hairStyle: 'short', shirtStyle: 'plaid', extras: ['beard'], height: 1.04, body: 1.05, seed: 237 },
    vo: { skin: '#8a5636', hair: '#efeae2', iris: '#3a2618', shirt: '#4a4a62', under: '#fff', pants: '#3a3a4a', shoes: '#241c1a', face: 'round', hairStyle: 'grandma', shirtStyle: 'dress', extras: ['scarf'], height: .86, body: .95, seed: 238 },
  };
})();
