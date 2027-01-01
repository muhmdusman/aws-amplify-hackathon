import type { TourText } from "../../types";

export const momentumAndCollisions: TourText = {
  title: "Cantidad de movimiento y choques",
  blurb: "Masa en movimiento. Por qué un golpe pasa la cantidad de movimiento a otro y por qué el total nunca cambia.",
  simplifications: ["Pista lisa: sin rozamiento", "Los choques son instantáneos"],
  steps: {
    what: {
      title: "Masa en movimiento",
      alt: "Un carrito ligero y uno pesado ruedan uno al lado del otro a la misma rapidez.",
      beats: ["Un balón que rueda es fácil de parar. Un coche a la misma rapidez, no.", "Las cosas en movimiento llevan cantidad de movimiento: masa en movimiento.", "Cuanta más masa y más rapidez, más cantidad de movimiento."],
      terms: [{ word: "cantidad de movimiento", meaning: "La masa por la velocidad. Dice lo difícil que es parar algo. También se llama momento lineal." }],
      example: "Un camión y una bici van a la misma rapidez. El camión tiene mucha más cantidad de movimiento, así que cuesta mucho más pararlo.",
    },
    see: {
      title: "Un choque",
      alt: "El carrito A choca con el carrito B, que está quieto. El A se para en seco y el B sale rodando.",
      beats: ["El carrito A rueda hacia el carrito B, que está quieto.", "Chocan.", "El carrito A se para en seco, y el B sale rodando a la rapidez que tenía el A."],
    },
    bars: {
      title: "Barras de cantidad de movimiento",
      alt: "Unas barras moradas sobre cada carrito muestran la cantidad de movimiento. La del carrito de 3 kg es tres veces más larga que la del de 1 kg.",
      beats: ["Las barras moradas muestran la cantidad de movimiento.", "Los dos carritos van a la misma rapidez. El de 3 kg tiene el triple de cantidad de movimiento.", "La cantidad de movimiento tiene dirección. Un carrito que fuera a la izquierda tendría la barra hacia la izquierda."],
    },
    total: {
      title: "El total no cambia",
      alt: "Una barra de cantidad de movimiento total, arriba, mantiene su longitud mientras la cantidad de movimiento pasa del carrito A al B.",
      beats: ["Mira la barra de la cantidad de movimiento total, arriba.", "Antes del choque, toda la cantidad de movimiento está en el carrito A.", "Después del choque, está toda en el B. El total no ha cambiado: la cantidad de movimiento se conserva."],
      terms: [{ word: "se conserva", meaning: "Se mantiene igual: no se crea ni se destruye, solo pasa de un objeto a otro." }],
    },
    sticky: {
      title: "Choques que se pegan",
      alt: "El carrito A choca con el B y se quedan pegados. Los dos salen a la mitad de rapidez, y la barra del total no cambia.",
      beats: ["Ahora el carrito B tiene una almohadilla adhesiva, así que los carritos se unen.", "El doble de masa sale a la mitad de rapidez. La cantidad de movimiento total vuelve a ser la misma.", "Parte de la energía de movimiento se convierte en calor y sonido. Pero no se pierde cantidad de movimiento."],
      misconception: {
        wrong: "Cuando los objetos se pegan, se pierde cantidad de movimiento.",
        right: "Se reparte: el doble de masa a la mitad de rapidez. Parte de la energía de movimiento se pierde en calor y sonido, pero la cantidad de movimiento no.",
      },
    },
    "light-heavy": {
      title: "El ligero choca con el pesado",
      alt: "Un carrito ligero choca con uno tres veces más pesado. El ligero rebota hacia atrás y el pesado sale despacio.",
      beats: ["Un carrito ligero choca con uno tres veces más pesado.", "El ligero rebota hacia atrás. El pesado sale despacio.", "La cantidad de movimiento hacia atrás cuenta como negativa. Aquí, menos 1 más 3 da 2, el mismo total que antes."],
    },
    law: {
      title: "La conservación de la cantidad de movimiento",
      alt: "El choque que se pega, con las barras de cantidad de movimiento antes y después.",
      beats: ["La cantidad de movimiento es la masa por la velocidad.", "Suma la cantidad de movimiento de cada objeto, antes y después de un choque.", "Los dos totales son iguales, mientras nada de fuera empuje o tire."],
      law: {
        words: "La cantidad de movimiento es la masa por la velocidad. En un choque, la cantidad de movimiento total antes es igual a la de después, si no actúa ninguna fuerza externa.",
        spoken: "p es igual a m por v. La cantidad de movimiento total antes es igual a la total después.",
        symbols: [
          { name: "Cantidad de movimiento", unit: "kilogramos metro por segundo (kg·m/s)", meaning: "La masa por la velocidad." },
          { name: "Masa", unit: "kilogramos (kg)", meaning: "Cuánta materia se mueve." },
          { name: "Velocidad", unit: "metros por segundo (m/s)", meaning: "Rapidez y dirección. Ir hacia la izquierda cuenta como negativo." },
          { name: "Total antes", unit: "kg·m/s", meaning: "Toda la cantidad de movimiento sumada antes del choque." },
          { name: "Total después", unit: "kg·m/s", meaning: "Toda la cantidad de movimiento sumada después. Es la misma." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "El carrito A pasando toda su cantidad de movimiento al B.",
      beats: ["La cantidad de movimiento explica choques, juegos y viajes espaciales."],
      examples: [
        { title: "Seguridad en el coche", text: "Las zonas de deformación y los airbags alargan el choque. La cantidad de movimiento del coche cambia más suavemente, así que la fuerza sobre ti es menor." },
        { title: "Billar", text: "Una bola que golpea a otra de frente puede pararse en seco y pasarle toda su cantidad de movimiento, igual que los carritos." },
        { title: "Cohetes", text: "El gas que sale hacia atrás se lleva cantidad de movimiento en un sentido, así que el cohete la gana en el otro." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Dos carritos con las masas que elijas chocan, rebotando o pegándose. Las barras muestran su cantidad de movimiento y el total.",
      beats: ["Elige las masas y el tipo de choque. Observa la barra del total."],
      controls: { mA: { label: "Masa del carrito A" }, mB: { label: "Masa del carrito B" }, sticky: { label: "Choque", options: ["Con rebote", "Se pegan"] } },
      suggestion: "Haz el carrito B mucho más pesado que el A. ¿Rebota el A?",
      goals: ["Da a los carritos una cantidad de movimiento total de 8 kg·m/s.", "Conserva menos de la mitad de la energía de movimiento."],
    },
    recap: {
      title: "Repaso",
      alt: "Los carritos después de un choque que se pega, compartiendo la misma cantidad de movimiento total.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "La cantidad de movimiento es la masa por la velocidad. Lo pesado o lo rápido tiene mucha.",
        "En un choque, la cantidad de movimiento total no cambia: se conserva.",
        "Con rebote o pegándose, la cantidad de movimiento se reparte. Solo se puede perder energía de movimiento.",
      ],
      quiz: {
        question: "Un carrito de 1 kg a 4 m/s se pega a otro de 1 kg que está quieto. ¿A qué rapidez se mueven juntos?",
        options: ["4 m/s", "2 m/s", "0 m/s"],
        why: "La cantidad de movimiento total sigue siendo 4 kg·m/s. Repartida entre 2 kg, da 2 m/s.",
      },
    },
  },
};
