/* Elenco do episódio "Quem Entra Chorando, Não Paga". */
(function () {
  const avo = { skin: '#b5774c', hair: '#8f8880', iris: '#5a3a20', shirt: '#3f7a8a', under: '#fff', pants: '#5a5048', shoes: '#4a3222', face: 'square', hairStyle: 'short', shirtStyle: 'button', height: 1.0, body: 1.06, seed: 190 };
  const moca = { skin: '#e8bd98', hair: '#7a3a24', iris: '#4a7a5a', under: '#fff', face: 'oval', extras: [], seed: 191 };
  const neto = { skin: '#b5774c', hair: '#2a1a14', iris: '#5a3a20', under: '#fff', face: 'round', hairStyle: 'curly', extras: [], seed: 192 };
  window.CAST = {
    avo: Object.assign({}, avo, { extras: ['mustache', 'cap'], capColor: '#2f3a4a' }),
    avoL: Object.assign({}, avo, { hair: '#6a6058', shirt: '#2f3340', extras: ['mustache'] }),
    avoV: Object.assign({}, avo, { hair: '#efe9dc', shirt: '#a8b8a0', shirtStyle: 'cardigan', extras: ['mustache', 'glasses'] }),
    mae: { skin: '#c98d62', hair: '#2a1a14', iris: '#5a3a20', shirt: '#e0764a', under: '#fff', pants: '#4a5a78', shoes: '#5a3a2a', face: 'oval', hairStyle: 'bun', shirtStyle: 'button', extras: [], height: .97, body: .94, seed: 193 },
    neto9: Object.assign({}, neto, { shirt: '#ffc93f', pants: '#3a5a8a', shoes: '#e0483a', shirtStyle: 'tee', height: .7, body: .76 }),
    neto: Object.assign({}, neto, { shirt: '#4a8a5a', pants: '#3d4a68', shoes: '#fbf6ea', shirtStyle: 'button', extras: ['stubble'], height: 1.0, body: .96 }),
    moca: Object.assign({}, moca, { shirt: '#8a9ac8', pants: '#3a4568', shoes: '#3a3038', hairStyle: 'long', hairLen: 110, shirtStyle: 'hoodie', height: .93, body: .84 }),
    chefe: Object.assign({}, moca, { shirt: '#ffd23f', under: '#fff', pants: '#2f3a4a', shoes: '#3a3038', hairStyle: 'ponytail', shirtStyle: 'jacket', height: .97, body: .9 }),
    seco: { skin: '#efc3a0', hair: '#3a2a20', iris: '#4a5a6a', shirt: '#8a8474', under: '#fff', pants: '#444', shoes: '#222', face: 'wide', hairStyle: 'buzz', shirtStyle: 'button', extras: ['stubble'], height: 1.0, body: 1.12, seed: 194 },
    p1: { skin: '#7a4a2e', hair: '#1a1310', iris: '#3a2618', shirt: '#d9607a', under: '#fff', pants: '#3a4a68', shoes: '#222', face: 'round', hairStyle: 'braids', shirtStyle: 'tee', extras: [], height: .9, body: .92, seed: 195 },
    p2: { skin: '#f0c8a4', hair: '#d9a04a', iris: '#4a7a9a', shirt: '#7a8a5a', under: '#fff', pants: '#4a4a58', shoes: '#222', face: 'oval', hairStyle: 'messy', shirtStyle: 'hoodie', extras: [], height: .96, body: .92, seed: 196 },
  };
})();
