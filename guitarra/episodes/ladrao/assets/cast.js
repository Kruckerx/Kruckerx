/* Elenco do episódio "O Ladrão que Consertava". */
(function () {
  const sil = { skin: '#171226', hair: '#171226', iris: '#171226', shirt: '#171226', under: '#171226', pants: '#171226', shoes: '#171226', face: 'oval', hairStyle: 'buzz', shirtStyle: 'long', extras: [], height: 0.94, body: 0.88, seed: 120 };
  const elias = { skin: '#e0b48e', hair: '#e8e6e0', iris: '#5a6a4a', shirt: '#7a6248', under: '#efe6d2', pants: '#4f4a44', shoes: '#c9c2b4', face: 'oval', hairStyle: 'short', shirtStyle: 'cardigan', extras: ['mustache'], height: 0.94, body: 0.86, seed: 120 };
  window.CAST = {
    davi: { skin: '#a86c44', hair: '#1f1512', iris: '#5a3418', shirt: '#e8a13a', under: '#fff', pants: '#4a5a88', shoes: '#fbf6ea', face: 'oval', hairStyle: 'curly', shirtStyle: 'tee', extras: ['beard'], height: 1, body: 0.98, seed: 121 },
    daviP: { skin: '#a86c44', hair: '#1f1512', iris: '#5a3418', shirt: '#8fb8e0', under: '#fff', pants: '#8fb8e0', shoes: '#a86c44', face: 'oval', hairStyle: 'curly', shirtStyle: 'long', extras: ['beard'], height: 1, body: 0.98, seed: 121 },
    daviK: { skin: '#a86c44', hair: '#1f1512', iris: '#5a3418', shirt: '#6cc0a8', under: '#fff', pants: '#4a5a88', shoes: '#fbf6ea', face: 'round', hairStyle: 'curly', shirtStyle: 'stripes', extras: [], height: 0.5, body: 0.68, seed: 121 },
    elias, eliasG: Object.assign({}, elias, { extras: ['mustache', 'glasses'] }), sil,
    eliasJ: Object.assign({}, elias, { hair: '#2a1a14', shirt: '#2f3038', under: '#2f3038', pants: '#23242c', shirtStyle: 'long', height: 1, body: 0.95 }),
    preso: Object.assign({}, elias, { hair: '#7a6a60', shirt: '#e08a3a', under: '#e08a3a', pants: '#e08a3a', shirtStyle: 'tee' }),
    mae: { skin: '#b5774c', hair: '#2a1814', iris: '#5a3418', shirt: '#e0607e', under: '#fff', pants: '#e0607e', shoes: '#7a2a3a', face: 'oval', hairStyle: 'bun', shirtStyle: 'dress', extras: [], height: 0.92, body: 0.9, seed: 122 },
    lurdes: { skin: '#edc6a2', hair: '#c9744a', iris: '#4a7a5a', shirt: '#a87ac8', under: '#fff', pants: '#a87ac8', shoes: '#ff8fab', face: 'wide', hairStyle: 'grandma', shirtStyle: 'dress', extras: [], height: 0.84, body: 1.12, seed: 123 },
    nelson: { skin: '#e2b08a', hair: '#8a8078', iris: '#4a5a6a', shirt: '#fbf6ea', under: '#fff', pants: '#5a7a9a', shoes: '#6b4a32', face: 'square', hairStyle: 'buzz', shirtStyle: 'tank', extras: ['mustache'], height: 0.92, body: 1.18, seed: 124 },
    tira: { skin: '#8a5636', hair: '#1a1310', iris: '#3a2618', shirt: '#4a6a98', under: '#fff', pants: '#2f3f60', shoes: '#1a1a1a', face: 'square', hairStyle: 'short', shirtStyle: 'button', extras: ['cap', 'mustache'], capColor: '#2f3f60', height: 1, body: 1.14, seed: 125 },
    viz1: { skin: '#8a5636', hair: '#1a1310', iris: '#3a2618', shirt: '#4fb3a5', under: '#fff', pants: '#4a4a68', shoes: '#fbf6ea', face: 'round', hairStyle: 'long', hairLen: 70, shirtStyle: 'tee', extras: [], height: 0.94, body: 0.9, seed: 126 },
    viz2: { skin: '#f0c8a4', hair: '#d99a4a', iris: '#4a7a9a', shirt: '#d9584a', under: '#fff', pants: '#5a4a3a', shoes: '#fbf6ea', face: 'oval', hairStyle: 'short', shirtStyle: 'plaid', extras: ['glasses'], height: 1.02, body: 0.94, seed: 127 },
  };
})();
