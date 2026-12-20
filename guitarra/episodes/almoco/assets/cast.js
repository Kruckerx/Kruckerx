/* Elenco do episódio "O Almoço Pago de Toda Sexta". */
(function () {
  const CAST = {
    // Júlia, 26: garçonete, rabo de cavalo, camiseta vermelha e avental
    julia: { skin: '#f1c9a5', hair: '#6b3e22', iris: '#3d6b4f', shirt: '#d9483b', under: '#f3ead8', pants: '#2b2b33', shoes: '#2b2b33', face: 'oval', hairStyle: 'ponytail', shirtStyle: 'tee', apron: '#fbf6ea', extras: [], height: 0.93, body: 0.9, freckles: true, seed: 41 },
    // seu Raimundo, 80: engraxate, boné, barba branca, camisa xadrez gasta
    raimundo: { skin: '#6e4630', hair: '#e8e4dc', iris: '#4b3322', shirt: '#8a7a5a', under: '#f3ead8', pants: '#4b3f35', shoes: '#2a2422', face: 'square', hairStyle: 'short', shirtStyle: 'plaid', extras: ['beard', 'cap'], capColor: '#2e5a7a', height: 0.88, body: 0.95, seed: 42 },
    // dona Rosa (anos 90): coque, vestido florido, avental
    rosa: { skin: '#e0a87e', hair: '#2b1d15', iris: '#4b3322', shirt: '#e07a5f', under: '#f3ead8', pants: '#e07a5f', shoes: '#3a2a22', face: 'wide', hairStyle: 'bun', shirtStyle: 'dress', apron: '#fbf6ea', extras: [], height: 0.92, body: 1.1, seed: 43 },
    // o seu Raimundo menino (anos 90)
    raimundoKid: { skin: '#6e4630', hair: '#1a1310', iris: '#4b3322', shirt: '#c9b98a', under: '#f3ead8', pants: '#5b5b66', shoes: '#6e4630', face: 'round', hairStyle: 'buzz', shirtStyle: 'tank', extras: [], height: 0.66, body: 0.78, seed: 44 },
    // o menino de chinelo (hoje)
    menino: { skin: '#a8714c', hair: '#1a1310', iris: '#4b3322', shirt: '#2a9d8f', under: '#f3ead8', pants: '#3d5a80', shoes: '#a8714c', face: 'round', hairStyle: 'curly', shirtStyle: 'tee', extras: [], height: 0.68, body: 0.8, seed: 45 },
    pedreiro: { skin: '#a8714c', hair: '#2b1d15', iris: '#4b3322', shirt: '#f2b134', under: '#f3ead8', pants: '#3d5a80', shoes: '#3a2a22', face: 'square', hairStyle: 'buzz', shirtStyle: 'tank', extras: ['stubble'], height: 1.0, body: 1.1, seed: 46 },
    mae: { skin: '#c98a5e', hair: '#1a1310', iris: '#4b3322', shirt: '#8e5572', under: '#f3ead8', pants: '#355070', shoes: '#3a2a22', face: 'oval', hairStyle: 'braids', shirtStyle: 'tee', extras: [], height: 0.94, body: 0.95, seed: 47 },
    filho1: { skin: '#c98a5e', hair: '#1a1310', iris: '#4b3322', shirt: '#f28f3b', under: '#f3ead8', pants: '#355070', shoes: '#c0392b', face: 'round', hairStyle: 'curly', shirtStyle: 'tee', extras: [], height: 0.62, body: 0.75, seed: 48 },
    filho2: { skin: '#c98a5e', hair: '#1a1310', iris: '#4b3322', shirt: '#6a994e', under: '#f3ead8', pants: '#4b3f35', shoes: '#3a2a22', face: 'round', hairStyle: 'ponytail', shirtStyle: 'dress', extras: [], height: 0.56, body: 0.72, seed: 49 },
    filho3: { skin: '#c98a5e', hair: '#1a1310', iris: '#4b3322', shirt: '#2e86ab', under: '#f3ead8', pants: '#2b2b33', shoes: '#f2c14e', face: 'round', hairStyle: 'buzz', shirtStyle: 'stripes', extras: [], height: 0.5, body: 0.7, seed: 50 },
    senhor: { skin: '#f3d2b6', hair: '#cfc8bc', iris: '#4f7aa8', shirt: '#6b5a44', under: '#f3ead8', pants: '#4b3f35', shoes: '#2a2422', face: 'wide', hairStyle: 'short', shirtStyle: 'button', extras: ['glasses'], height: 0.9, body: 1.0, seed: 51 },
    gerente: { skin: '#e0a87e', hair: '#3a2318', iris: '#4b3322', shirt: '#f3ead8', under: '#f3ead8', pants: '#2b2b33', shoes: '#1a1a1a', face: 'square', hairStyle: 'short', shirtStyle: 'button', tie: '#c0392b', extras: ['mustache'], height: 1.0, body: 1.05, seed: 52 },
    farmacia: { skin: '#f1c9a5', hair: '#d8b46a', iris: '#4f7aa8', shirt: '#f6f6f2', under: '#f3ead8', pants: '#5b5b66', shoes: '#3a2a22', face: 'oval', hairStyle: 'bun', shirtStyle: 'button', extras: ['glasses'], height: 0.92, body: 0.95, seed: 53 },
  };
  window.CAST = CAST;
})();
