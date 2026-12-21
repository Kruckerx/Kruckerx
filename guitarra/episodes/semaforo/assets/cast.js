/* Elenco do episódio "O Menino do Semáforo". */
(function () {
  const CAST = {
    // seu Jorge, 47 (passado): taxista, bigode, camisa xadrez azul
    jorge: { skin: '#e0a87e', hair: '#3a2318', iris: '#4b3322', shirt: '#4f7aa8', under: '#f3ead8', pants: '#3d3a3a', shoes: '#2a2422', face: 'wide', hairStyle: 'short', shirtStyle: 'plaid', extras: ['mustache'], height: 0.98, body: 1.1, seed: 61 },
    // seu Jorge, 62 (hoje): cabelo grisalho, óculos
    jorgeOld: { skin: '#e0a87e', hair: '#c9c4bc', iris: '#4b3322', shirt: '#4f7aa8', under: '#f3ead8', pants: '#3d3a3a', shoes: '#2a2422', face: 'wide', hairStyle: 'short', shirtStyle: 'plaid', extras: ['mustache', 'glasses'], height: 0.96, body: 1.1, seed: 62 },
    // Caio, 10: vende bala no sinal, camiseta laranja gasta, chinelo
    caio: { skin: '#8a5a3c', hair: '#1a1310', iris: '#3a2618', shirt: '#f28f3b', under: '#f3ead8', pants: '#3d5a80', shoes: '#8a5a3c', face: 'round', hairStyle: 'buzz', shirtStyle: 'tee', extras: [], height: 0.68, body: 0.8, seed: 63 },
    // doutor Caio, 25: jaleco branco sobre roupa azul de hospital
    doutor: { skin: '#8a5a3c', hair: '#1a1310', iris: '#3a2618', shirt: '#fbfdff', under: '#7fb7c9', pants: '#7fb7c9', shoes: '#f3f3f3', face: 'oval', hairStyle: 'short', shirtStyle: 'jacket', extras: ['stubble'], height: 1.0, body: 0.95, seed: 64 },
    // a vó do Caio
    vo: { skin: '#7a4e34', hair: '#e8e4dc', iris: '#3a2618', shirt: '#8e5572', under: '#f3ead8', pants: '#8e5572', shoes: '#3a2a22', face: 'round', hairStyle: 'grandma', shirtStyle: 'dress', extras: ['glasses'], height: 0.86, body: 1.05, seed: 65 },
    // o outro menino (hoje), de mochila
    outro: { skin: '#f1c9a5', hair: '#6b3e22', iris: '#3d6b4f', shirt: '#6a994e', under: '#f3ead8', pants: '#4b3f35', shoes: '#f1c9a5', face: 'round', hairStyle: 'curly', shirtStyle: 'tee', extras: ['backpack'], height: 0.64, body: 0.78, seed: 66 },
    enfermeira: { skin: '#c98a5e', hair: '#1a1310', iris: '#4b3322', shirt: '#7fb7c9', under: '#f3ead8', pants: '#7fb7c9', shoes: '#f3f3f3', face: 'oval', hairStyle: 'bun', shirtStyle: 'tee', extras: [], height: 0.92, body: 0.95, seed: 67 },
  };
  window.CAST = CAST;
})();
