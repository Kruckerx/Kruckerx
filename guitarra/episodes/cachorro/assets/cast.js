/* Elenco do episódio "O Cachorro que Roubava o Pé Esquerdo". */
(function () {
  const beto = { skin: '#c98d62', hair: '#3a2418', iris: '#5a3a20', under: '#fff', face: 'round', hairStyle: 'messy', extras: [], height: .7, body: .76, seed: 210 };
  const olavo = { skin: '#8a5a3a', hair: '#e8e2d8', iris: '#3a2618', under: '#fff', pants: '#5a5a62', shoes: '#8a5a3a', face: 'long', hairStyle: 'short', height: 1.0, body: .96, seed: 211 };
  window.CAST = {
    beto: Object.assign({}, beto, { shirt: '#ff8a3c', pants: '#3a5a8a', shoes: '#fbf6ea', shirtStyle: 'tee' }),
    betoN: Object.assign({}, beto, { shirt: '#4a7ac0', pants: '#3a3a58', shoes: '#fbf6ea', shirtStyle: 'hoodie', extras: ['scarf'] }),
    pai: { skin: '#c98d62', hair: '#2a1a14', iris: '#5a3a20', shirt: '#5a9a6a', under: '#fff', pants: '#8a7a5a', shoes: '#c98d62', face: 'square', hairStyle: 'buzz', shirtStyle: 'tank', extras: ['mustache'], height: 1.02, body: 1.12, seed: 212 },
    padeiro: { skin: '#f0c8a4', hair: '#7a4a2a', iris: '#4a7a9a', shirt: '#fbf6ea', under: '#fff', pants: '#8a9098', shoes: '#5a3a2a', face: 'wide', hairStyle: 'bald', shirtStyle: 'button', extras: ['beard'], height: .96, body: 1.2, seed: 213 },
    tia: { skin: '#c98d62', hair: '#c0482a', iris: '#4a7a5a', shirt: '#c0489a', under: '#fff', pants: '#c0489a', shoes: '#c98d62', face: 'oval', hairStyle: 'curly', shirtStyle: 'dress', extras: ['glasses'], height: .96, body: .95, seed: 214 },
    mae: { skin: '#a8693f', hair: '#2a1a14', iris: '#3a2618', shirt: '#5a8ac0', under: '#fff', pants: '#3a4a68', shoes: '#5a3a3a', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'button', extras: [], height: .95, body: .9, seed: 215 },
    vo: { skin: '#e2b08a', hair: '#f0ece4', iris: '#4a7a6a', shirt: '#5fae9a', under: '#fff', pants: '#6a5070', shoes: '#5a3a3a', face: 'round', hairStyle: 'grandma', shirtStyle: 'cardigan', extras: ['glasses'], height: .86, body: .95, seed: 216 },
    olavo: Object.assign({}, olavo, { shirt: '#9a8a7a', shirtStyle: 'jacket', extras: ['beard'] }),
    olavoJ: Object.assign({}, olavo, { hair: '#2a2220', shirt: '#3f7a8a', shoes: '#4a2f20', shirtStyle: 'button', extras: ['mustache'] }),
    olavoF: Object.assign({}, olavo, { shirt: '#e0764a', shoes: '#4a2f20', shirtStyle: 'button', extras: ['beard'] }),
  };
})();
