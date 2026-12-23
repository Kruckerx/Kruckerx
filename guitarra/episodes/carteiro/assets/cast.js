/* Elenco do episódio "O Carteiro que Mentia". */
(function () {
  const zeca = { skin: '#a8693f', hair: '#2a1a14', iris: '#5a3a20', shirt: '#ffd23f', under: '#fff', pants: '#2f4f8a', shoes: '#2a2430', face: 'long', hairStyle: 'short', shirtStyle: 'button', capColor: '#2f5fa8', height: 1.0, body: .96, seed: 200 };
  const cida = { skin: '#e2b08a', hair: '#f0ece4', iris: '#4a7a6a', shirt: '#b07ac0', under: '#fff', pants: '#6a5070', shoes: '#5a3a3a', face: 'round', hairStyle: 'grandma', shirtStyle: 'cardigan', height: .86, body: .95, seed: 201 };
  const lia = { skin: '#f0c8a4', hair: '#3a2418', iris: '#3a6a9a', under: '#fff', face: 'round', extras: [], seed: 202 };
  window.CAST = {
    zeca: Object.assign({}, zeca, { extras: ['cap'] }),
    zecaS: Object.assign({}, zeca, { shirt: '#e8e0d0', shirtStyle: 'tee', extras: [] }),
    zecaV: Object.assign({}, zeca, { hair: '#9a948c', extras: ['cap', 'stubble'] }),
    zecaM: Object.assign({}, zeca, { shirt: '#8a9098', pants: '#5a5a62', shirtStyle: 'tee', height: .66, body: .7, extras: [] }),
    cida: Object.assign({}, cida, { extras: ['glasses'] }),
    cidaO: Object.assign({}, cida, { extras: [] }),
    lia: Object.assign({}, lia, { shirt: '#5fbf8a', pants: '#e0764a', shoes: '#fbf6ea', hairStyle: 'bun', shirtStyle: 'stripes', height: .68, body: .74 }),
    liaG: Object.assign({}, lia, { shirt: '#5fbf8a', pants: '#3a4a68', shoes: '#fbf6ea', hairStyle: 'bun', shirtStyle: 'hoodie', height: .93, body: .86 }),
    tonho: { skin: '#d49a70', hair: '#4a2f20', iris: '#4a7a6a', shirt: '#f4f0e8', under: '#2f5fa8', pants: '#2f3f68', shoes: '#222', face: 'square', hairStyle: 'curly', shirtStyle: 'stripes', extras: ['beard', 'backpack'], height: 1.0, body: 1.05, seed: 203 },
  };
})();
