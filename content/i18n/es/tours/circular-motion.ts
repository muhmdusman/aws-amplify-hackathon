import type { TourText } from "../../types";

export const circularMotion: TourText = {
  title: "El movimiento circular",
  blurb: "Por qué todo lo que gira en un círculo necesita un tirón hacia el centro, y qué pasa cuando el tirón se para.",
  simplifications: ["Visto desde arriba: sin tener en cuenta la gravedad", "Rapidez constante"],
  steps: {
    what: {
      title: "Dar vueltas en círculo",
      alt: "Visto desde arriba, una bola atada a un hilo da vueltas y vueltas alrededor de un poste central.",
      beats: ["Una bola atada a un hilo, un coche en una rotonda y la Luna alrededor de la Tierra se mueven en círculos.", "Dar vueltas en un círculo significa que tu dirección cambia sin parar, aunque la rapidez sea constante.", "Y cambiar de dirección necesita una fuerza."],
      example: "En un tiovivo del parque tienes que agarrarte fuerte. Tus manos tiran de ti hacia el centro.",
    },
    see: {
      title: "Haz girar una bola",
      alt: "La bola gira alrededor del poste a rapidez constante. Una flecha azul de velocidad siempre apunta a lo largo del círculo y no deja de girar.",
      beats: ["Hacemos girar una bola atada a un hilo, vuelta tras vuelta, a rapidez constante.", "La flecha azul muestra su velocidad: su rapidez y su dirección.", "La flecha siempre apunta a lo largo del círculo, y no deja de girar."],
      terms: [{ word: "velocidad", meaning: "Rapidez en una dirección concreta." }],
    },
    inward: {
      title: "Qué la mantiene girando",
      alt: "Una flecha roja sobre la bola siempre apunta hacia el poste: el tirón del hilo hacia el centro.",
      beats: ["El hilo tira de la bola hacia el centro durante toda la vuelta.", "Ese tirón hacia dentro curva el camino de la bola hasta formar un círculo.", "Cualquier fuerza que mantiene algo moviéndose en círculo se llama fuerza centrípeta."],
      terms: [{ word: "fuerza centrípeta", meaning: "Una fuerza que apunta al centro de un círculo y mantiene un objeto girando a su alrededor." }],
    },
    cut: {
      title: "Corta el hilo",
      alt: "Se corta el hilo. La bola deja el círculo y sigue en línea recta en la dirección en que se movía.",
      beats: ["Mira qué pasa si cortamos el hilo.", "La bola sale en línea recta, hacia donde iba.", "No sale disparada hacia fuera. Ya nada tira de ella hacia un lado, así que sigue recta."],
      misconception: {
        wrong: "Una fuerza lanza la bola hacia fuera.",
        right: "Nada la empuja hacia fuera. El hilo deja de tirar, así que la bola sigue recta, en la dirección en que se movía.",
      },
    },
    faster: {
      title: "Más rápido necesita más tirón",
      alt: "Dos bolas giran en círculos del mismo tamaño. La de la derecha va el doble de rápido y su flecha de tirón hacia el centro es cuatro veces más larga.",
      beats: ["Estas dos bolas giran en círculos del mismo tamaño.", "La de la derecha va el doble de rápido.", "Necesita que su hilo tire cuatro veces más."],
    },
    law: {
      title: "La regla del tirón",
      alt: "La bola girando con su flecha de velocidad y su flecha de tirón hacia el centro.",
      beats: ["Esta es la regla para el tamaño de ese tirón.", "Duplica la rapidez y necesitas cuatro veces la fuerza, porque la rapidez va al cuadrado.", "Reduce el radio a la mitad y necesitas el doble de fuerza."],
      law: {
        words: "El tirón necesario hacia el centro crece con la masa y con la rapidez al cuadrado. Un círculo más ancho necesita menos tirón.",
        spoken: "F es igual a m por v al cuadrado entre r.",
        symbols: [
          { name: "Fuerza centrípeta", unit: "newtons (N)", meaning: "El tirón hacia el centro." },
          { name: "Masa", unit: "kilogramos (kg)", meaning: "La masa de la bola." },
          { name: "Rapidez", unit: "metros por segundo (m/s)", meaning: "Lo rápido que da la vuelta." },
          { name: "Radio", unit: "metros (m)", meaning: "Del centro a la bola: la longitud del hilo." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "La bola girando con su tirón hacia el centro.",
      beats: ["Siempre hay algo que da el tirón hacia el centro."],
      examples: [
        { title: "Coches en las curvas", text: "El rozamiento entre los neumáticos y la carretera hace girar el coche. Sobre hielo no basta, así que los coches siguen rectos." },
        { title: "La Luna", text: "La gravedad tira de la Luna hacia la Tierra durante toda la vuelta. Es la fuerza centrípeta de la Luna." },
        { title: "Centrifugadoras", text: "El tambor hace girar la ropa en círculo. El agua sale por los agujeros en línea recta." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Una bola atada a un hilo con la rapidez, el tamaño del círculo y la masa que tú elijas. Una lectura muestra el tirón del hilo.",
      beats: ["Cambia la rapidez, el tamaño del círculo y la masa. Observa el tirón del hilo."],
      controls: { v: { label: "Rapidez" }, r: { label: "Radio del círculo" }, m: { label: "Masa de la bola" } },
      suggestion: "Duplica la rapidez. ¿Cuánto cambia el tirón del hilo?",
      goals: ["Haz que el hilo tire con más de 20 N.", "Haz que una vuelta tarde más de 5 s."],
    },
    recap: {
      title: "Repaso",
      alt: "La bola girando y luego saliendo en línea recta al cortar el hilo.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Girar en un círculo significa cambiar de dirección todo el tiempo, así que hace falta una fuerza.",
        "Esa fuerza apunta al centro. Se llama fuerza centrípeta.",
        "Si se para, el objeto sigue recto. Ninguna fuerza lo lanza hacia fuera.",
      ],
      quiz: {
        question: "Un coche toma una curva. ¿Qué le da su fuerza centrípeta?",
        options: ["El rozamiento entre los neumáticos y la carretera", "El motor", "Una fuerza que empuja el coche hacia fuera"],
        why: "El rozamiento con la carretera empuja los neumáticos hacia el centro de la curva. Sobre hielo hay demasiado poco, así que los coches siguen rectos.",
      },
    },
  },
};
