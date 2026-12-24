/* Elenco do episódio "A Chamada". */
(function () {
  const duda = { skin: '#e2b08a', hair: '#c8602a', iris: '#4a8a5a', under: '#fff', face: 'round', hairStyle: 'messy', extras: ['glasses'], height: .7, body: .72, seed: 240 };
  const mig = { skin: '#8a5636', hair: '#241814', iris: '#3a2618', under: '#fff', extras: [], seed: 241 };
  const U = { shirt: '#fbf6ea', pants: '#3a5a9a', shoes: '#3a3a4a', under: '#fff' };
  window.CAST = {
    duda: Object.assign({}, duda, U, { shirtStyle: 'tee', hairStyle: 'long' }),
    bia: Object.assign({ skin: '#8a5636', hair: '#241814', iris: '#3a2618', face: 'round', hairStyle: 'braids', extras: [], height: .69, body: .72, seed: 242, shirtStyle: 'tee' }, U),
    caio: Object.assign({ skin: '#f2cba8', hair: '#e0b050', iris: '#4a90c0', face: 'wide', hairStyle: 'short', extras: [], height: .7, body: .84, seed: 243, shirtStyle: 'tee' }, U),
    ana: Object.assign({ skin: '#c98d62', hair: '#2a1a14', iris: '#3a2618', face: 'oval', hairStyle: 'ponytail', extras: [], height: .72, body: .72, seed: 244, shirtStyle: 'tee' }, U),
    rui: Object.assign({ skin: '#6e4329', hair: '#1e1614', iris: '#3a2618', face: 'round', hairStyle: 'buzz', extras: [], height: .68, body: .76, seed: 245, shirtStyle: 'tee' }, U),
    prof: { skin: '#d9a27a', hair: '#8a8078', iris: '#5a7a4a', shirt: '#b04a6a', under: '#fff', pants: '#4a4a62', shoes: '#5a2a3a', face: 'oval', hairStyle: 'bun', shirtStyle: 'cardigan', extras: ['glasses'], height: .98, body: .95, seed: 246 },
    migC: Object.assign({}, mig, U, { face: 'round', hairStyle: 'curly', shirtStyle: 'tee', height: .72, body: .74 }),
    migO: Object.assign({}, mig, { face: 'round', hairStyle: 'curly', shirt: '#8a7a5a', pants: '#5a5a62', shoes: '#4a3a2a', shirtStyle: 'tank', height: .72, body: .74 }),
    gari: Object.assign({}, mig, { face: 'oval', hairStyle: 'short', shirt: '#ff7a2a', pants: '#ff7a2a', shoes: '#2a2a32', shirtStyle: 'button', extras: ['cap'], capColor: '#ff7a2a', height: 1.03, body: 1.0 }),
    gariM: Object.assign({}, mig, { face: 'oval', hairStyle: 'short', shirt: '#ff7a2a', pants: '#ff7a2a', shoes: '#2a2a32', shirtStyle: 'button', extras: ['backpack'], height: 1.03, body: 1.0 }),
    migP: Object.assign({}, mig, { face: 'oval', hairStyle: 'short', shirt: '#4a7ac0', pants: '#4a4a52', shoes: '#241c1a', shirtStyle: 'button', extras: ['glasses'], height: 1.03, body: 1.0 }),
    ad1: { skin: '#a8693f', hair: '#efeae2', iris: '#3a2618', shirt: '#e0709a', under: '#fff', pants: '#5a5a9a', shoes: '#3a3a4a', face: 'round', hairStyle: 'grandma', shirtStyle: 'cardigan', extras: ['glasses'], height: .88, body: .98, seed: 247 },
    ad2: { skin: '#f0c4a0', hair: '#4a3024', iris: '#4a7a5a', shirt: '#5aa080', under: '#fff', pants: '#4a4a52', shoes: '#241c1a', face: 'square', hairStyle: 'short', shirtStyle: 'plaid', extras: ['beard'], height: 1.03, body: 1.08, seed: 248 },
    ad3: { skin: '#6e4329', hair: '#1e1614', iris: '#3a2618', shirt: '#ffb83c', under: '#fff', pants: '#5a3a5a', shoes: '#241c1a', face: 'oval', hairStyle: 'curly', shirtStyle: 'tee', extras: [], height: .97, body: .92, seed: 249 },
  };
})();
