import type { TourText } from "../../types";

export const newtonsSecondLaw: TourText = {
  title: "La segunda ley de Newton, F = ma",
  blurb: "Por qué un empujón constante hace que las cosas aceleren, y por qué las cosas pesadas aceleran más despacio.",
  simplifications: ["Sin rozamiento ni resistencia del aire", "Empujón constante", "Carrito de 1 kg, ladrillos de 1 kg cada uno"],
  steps: {
    what: {
      title: "Más empujón, cambio más rápido",
      alt: "Dos carritos con el mismo empujón. El que lleva ladrillos acelera más despacio.",
      beats: ["Empuja un carro del súper vacío y acelera enseguida.", "Empuja uno lleno con la misma fuerza y acelera despacio.", "Lo rápido que algo acelera depende de dos cosas: el empujón y la masa del objeto."],
      terms: [{ word: "masa", meaning: "Cuánta materia tiene un objeto, medida en kilogramos (kg)." }],
      example: "Golpea una pelota de tenis y sale volando. Golpea una bola de bolos igual de fuerte y apenas se mueve.",
    },
    see: {
      title: "Un empujón constante",
      alt: "Un carrito empujado por una fuerza constante va cada vez más rápido. Las marcas que dejamos cada medio segundo se separan cada vez más.",
      beats: ["Un motor pequeño empuja este carrito con la misma fuerza todo el tiempo.", "Cada medio segundo, dejamos una marca donde está el carrito.", "Los huecos son cada vez mayores. El carrito sigue acelerando."],
    },
    velocity: {
      title: "La rapidez sigue creciendo",
      alt: "La flecha azul de velocidad sobre el carrito crece sin parar, mientras la flecha roja del empujón no cambia.",
      beats: ["La velocidad es la rapidez en una dirección concreta. La flecha azul la muestra.", "Con un empujón constante, la flecha azul crece de forma constante.", "La flecha roja del empujón tiene siempre el mismo tamaño."],
      terms: [{ word: "velocidad", meaning: "Rapidez en una dirección concreta." }],
      misconception: {
        wrong: "Una fuerza constante da una rapidez constante.",
        right: "Una fuerza constante da un cambio constante de rapidez. El carrito sigue acelerando mientras dure el empujón y nada se le oponga.",
      },
    },
    acceleration: {
      title: "La aceleración",
      alt: "Una flecha verde de aceleración sobre el carrito mantiene su tamaño mientras la flecha azul de velocidad crece.",
      beats: ["La aceleración es cuánto cambia la velocidad cada segundo.", "Este carrito gana 2 metros por segundo de rapidez cada segundo.", "La flecha verde muestra la aceleración. No cambia de tamaño porque el empujón tampoco."],
      terms: [{ word: "aceleración", meaning: "Cuánto cambia la velocidad cada segundo." }],
    },
    "double-force": {
      title: "Duplica el empujón",
      alt: "El carrito B recibe el doble de empujón que el A y se adelanta, con una flecha de aceleración el doble de larga.",
      beats: ["El carrito B recibe el doble de empujón que el A. Los dos tienen la misma masa.", "La aceleración del carrito B es el doble. Se adelanta cada vez más rápido."],
    },
    "double-mass": {
      title: "Duplica la masa",
      alt: "Los dos carritos reciben el mismo empujón, pero el B lleva ladrillos y tiene el doble de masa. Su flecha de aceleración mide la mitad.",
      beats: ["Ahora los dos carritos reciben el mismo empujón. El B lleva ladrillos: el doble de masa.", "La aceleración del carrito B es la mitad. Más masa, menos aceleración.", "La masa se resiste a los cambios de movimiento. Lo viste como inercia en la primera ley."],
    },
    graph: {
      title: "Rapidez frente a tiempo",
      alt: "Una gráfica de rapidez frente a tiempo. Las dos líneas son rectas; la del carrito B es el doble de empinada.",
      beats: ["Esta gráfica muestra la rapidez de cada carrito a lo largo del tiempo.", "Un empujón constante da una línea recta. El doble de empujón hace la línea el doble de empinada.", "La inclinación de la línea es la aceleración."],
    },
    law: {
      title: "La segunda ley de Newton",
      alt: "El carrito con su flecha roja de empujón, la verde de aceleración y la azul de velocidad.",
      beats: ["Newton juntó todo esto en una regla corta.", "Lee F = ma así: la fuerza es igual a la masa por la aceleración.", "Compruébalo: un empujón de 4 N sobre 2 kg da una aceleración de 2 m/s²."],
      terms: [{ word: "newton", meaning: "La unidad de fuerza (N). Un newton da a una masa de 1 kg una aceleración de 1 m/s²." }],
      law: {
        words: "La aceleración de un objeto es la fuerza neta sobre él dividida entre su masa. Escrito al revés: fuerza = masa × aceleración.",
        spoken: "F es igual a m por a.",
        note: "Un newton (1 N) es la fuerza que da a 1 kg una aceleración de 1 m/s².",
        symbols: [
          { name: "Fuerza neta", unit: "newtons (N)", meaning: "El empujón o tirón total sobre el objeto." },
          { name: "Masa", unit: "kilogramos (kg)", meaning: "Cuánta materia tiene el objeto. Más masa significa más inercia." },
          { name: "Aceleración", unit: "metros por segundo cada segundo (m/s²)", meaning: "Cuánto cambia la velocidad cada segundo." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "El carrito ligero y el pesado compitiendo con el mismo empujón.",
      beats: ["F = ma aparece siempre que algo acelera o frena."],
      examples: [
        { title: "Deporte", text: "Un balón sale volando de una patada. La misma patada apenas mueve un balón medicinal pesado." },
        { title: "Camiones", text: "Un camión cargado necesita mucha más fuerza que uno vacío para acelerar o para frenar." },
        { title: "Cohetes", text: "Un cohete pierde peso al quemar combustible, así que la misma fuerza del motor le da cada vez más aceleración." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un carrito con el empujón y la masa que tú elijas. Las flechas muestran el empujón, la velocidad y la aceleración.",
      beats: ["Elige el empujón y la masa. Observa la flecha verde de aceleración."],
      controls: { F: { label: "Empujón" }, m: { label: "Masa" } },
      suggestion: "Duplica la masa. ¿Qué le pasa a la aceleración?",
      goals: ["Consigue una aceleración mayor de 5 m/s².", "Consigue una aceleración de exactamente 0,5 m/s²."],
    },
    recap: {
      title: "Repaso",
      alt: "Dos carritos: el doble de empujón da el doble de aceleración.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Una fuerza neta constante hace que un objeto gane rapidez de forma constante: acelera.",
        "Aceleración = fuerza ÷ masa. El doble de fuerza, el doble de aceleración.",
        "Con el doble de masa, la misma fuerza da la mitad de aceleración.",
      ],
      quiz: {
        question: "Empujas un carrito de 2 kg con una fuerza de 6 N. No hay rozamiento. ¿Cuál es su aceleración?",
        options: ["3 m/s²", "12 m/s²", "0,33 m/s²"],
        why: "Aceleración = fuerza ÷ masa = 6 N ÷ 2 kg = 3 m/s².",
      },
    },
  },
};
