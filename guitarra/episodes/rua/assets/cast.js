/* Elenco do episódio "A Rua Atrasada". */
(function () {
  const ME = { skin: '#c98d62', hair: '#2a1a14', iris: '#3a2618', under: '#fff' };
  const W = { shirt: '#fffdf6', under: '#fff', shoes: '#fbf6ea' }, U = { shirt: '#4ab0a8', pants: '#4ab0a8', under: '#fff', shoes: '#f0c4a0', shirtStyle: 'button' };
  window.CAST = {
    eu: Object.assign({}, ME, W, { pants: '#fffdf6', face: 'round', hairStyle: 'ponytail', shirtStyle: 'dress', extras: [], height: .62, body: .7, seed: 260 }),
    euA: Object.assign({}, ME, U, { shoes: '#c98d62', face: 'round', hairStyle: 'ponytail', extras: [], height: .98, body: .92, seed: 260 }),
    nes: Object.assign({ skin: '#e8b98f', hair: '#e8e4dc', iris: '#4a6a3a' }, W, { pants: '#d8d0bc', face: 'oval', hairStyle: 'short', shirtStyle: 'button', extras: ['mustache', 'glasses'], height: 1.0, body: 1.05, seed: 261 }),
    rita: Object.assign({ skin: '#8a5636', hair: '#1e1614', iris: '#3a2618' }, U, { shoes: '#8a5636', face: 'oval', hairStyle: 'bun', extras: [], height: .98, body: .98, seed: 262 }),
    ritaV: Object.assign({ skin: '#8a5636', hair: '#e8e4dc', iris: '#3a2618' }, W, { pants: '#fffdf6', face: 'oval', hairStyle: 'grandma', shirtStyle: 'dress', extras: ['glasses'], height: .93, body: 1.0, seed: 262 }),
    v1: Object.assign({ skin: '#f2cba8', hair: '#c8602a', iris: '#4a8a5a' }, W, { pants: '#e8eef4', face: 'round', hairStyle: 'long', shirtStyle: 'tee', extras: [], height: .96, body: .95, seed: 263 }),
    v2: Object.assign({ skin: '#6e4329', hair: '#1e1614', iris: '#3a2618' }, W, { pants: '#d8dce4', face: 'square', hairStyle: 'buzz', shirtStyle: 'tee', extras: ['beard'], height: 1.05, body: 1.08, seed: 264 }),
    v3: Object.assign({ skin: '#e0ac80', hair: '#5a3420', iris: '#4a6a3a' }, W, { pants: '#fffdf6', face: 'wide', hairStyle: 'curly', shirtStyle: 'dress', extras: [], height: .95, body: 1.1, seed: 265 }),
    c1: Object.assign({ skin: '#6e4329', hair: '#1e1614', iris: '#3a2618' }, W, { pants: '#d8dce4', face: 'round', hairStyle: 'curly', shirtStyle: 'tee', extras: [], height: .64, body: .74, seed: 266 }),
    c2: Object.assign({ skin: '#f2cba8', hair: '#e0b050', iris: '#4a90c0' }, W, { pants: '#fffdf6', face: 'oval', hairStyle: 'braids', shirtStyle: 'dress', extras: [], height: .58, body: .68, seed: 267 }),
  };
})();
