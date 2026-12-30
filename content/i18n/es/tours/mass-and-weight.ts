import type { TourText } from "../../types";

export const massAndWeight: TourText = {
  title: "Masa y peso",
  blurb: "Por qué un kilogramo es un kilogramo en todas partes, pero su peso en la Luna es solo una sexta parte de su peso en la Tierra.",
  simplifications: ["El estiramiento del resorte crece en proporción al tirón", "Valores de gravedad redondeados (NASA)"],
  steps: {
    what: {
      title: "Dos ideas distintas",
      alt: "Una masa de 1 kg colgada de un dinamómetro de resorte.",
      beats: ["Al hablar, la gente confunde la masa y el peso.", "La masa es cuánta materia forma algo.", "El peso es con cuánta fuerza la gravedad tira de esa materia."],
      terms: [
        { word: "masa", meaning: "Cuánta materia forma un objeto. Se mide en kilogramos (kg)." },
        { word: "peso", meaning: "Con cuánta fuerza la gravedad tira de un objeto. Se mide en newtons (N)." },
      ],
      example: "Una bolsa de harina tiene la misma harina en lo alto de una montaña que en la playa. Su masa no cambia.",
    },
    see: {
      title: "Cuélgala de un resorte",
      alt: "Se cuelga una masa de 1 kg de un resorte. El resorte se estira, rebota y se queda marcando 9,8 newtons.",
      beats: ["Este dinamómetro de resorte mide tirones en newtons.", "Le colgamos una masa de 1 kg.", "Se estira, rebota y se queda quieto. Marca 9,8 newtons."],
      terms: [{ word: "dinamómetro", meaning: "Un resorte que mide tirones. Cuanto más se estira, mayor es el tirón." }],
    },
    double: {
      title: "El doble de masa, el doble de peso",
      alt: "Dos dinamómetros: el que sostiene 2 kg se estira el doble que el que sostiene 1 kg.",
      beats: ["Cuelga 2 kg en lugar de 1 kg.", "El resorte se estira el doble. Marca 19,6 newtons.", "En la Tierra, cada kilogramo pesa unos 9,8 newtons."],
    },
    worlds: {
      title: "Llévala a otros mundos",
      alt: "Cuatro dinamómetros, cada uno con 1 kg: en la Tierra, la Luna, Marte y Júpiter. Se estiran cantidades muy distintas.",
      beats: ["Ahora lleva el mismo kilogramo a la Luna, a Marte y a Júpiter.", "Cada mundo tira con una fuerza distinta, así que los resortes se estiran distinto.", "En la Luna pesa solo 1,6 newtons. En Júpiter, 23,1 newtons."],
    },
    balance: {
      title: "La masa no cambia",
      alt: "Dos balanzas, una en la Tierra y otra en la Luna. Cada una equilibra 1 kg con 1 kg y queda nivelada.",
      beats: ["Una balanza compara una masa con masas conocidas.", "En la Luna, la gravedad tira de los dos platillos seis veces menos, así que siguen equilibrados.", "Así que la balanza sigue marcando 1 kg. La masa no cambia de un lugar a otro."],
      terms: [{ word: "balanza", meaning: "Un aparato que compara dos masas sobre una barra. Marca lo mismo en cualquier lugar." }],
      misconception: {
        wrong: "Mi peso es de 50 kg.",
        right: "50 kg es tu masa. En la Tierra tu peso es de unos 490 newtons. En la Luna sería de unos 80.",
      },
    },
    law: {
      title: "El peso a partir de la masa",
      alt: "La masa de 1 kg en el dinamómetro, con su flecha de peso.",
      beats: ["El peso depende de dos cosas: la masa y la intensidad de la gravedad.", "En la Tierra: 1 kg por 9,8 da 9,8 newtons.", "En la Luna: 1 kg por 1,6 da 1,6 newtons."],
      law: {
        words: "El peso es igual a la masa multiplicada por la intensidad de la gravedad del lugar donde estás.",
        spoken: "W es igual a m por g.",
        note: "g también dice lo rápido que aceleran las cosas al caer. En la Tierra ganan 9,8 metros por segundo de rapidez cada segundo.",
        symbols: [
          { name: "Peso", unit: "newtons (N)", meaning: "El tirón de la gravedad sobre el objeto." },
          { name: "Masa", unit: "kilogramos (kg)", meaning: "Cuánta materia. La misma en todas partes." },
          { name: "Intensidad de la gravedad", unit: "newtons por kilogramo (N/kg)", meaning: "9,8 en la Tierra, 1,6 en la Luna, 23,1 en Júpiter." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "Los cuatro dinamómetros en la Tierra, la Luna, Marte y Júpiter.",
      beats: ["La masa y el peso aparecen en sitios sorprendentes."],
      examples: [
        { title: "Astronautas", text: "En la Luna, los astronautas pesaban una sexta parte, así que podían ir dando saltos. Su masa seguía igual." },
        { title: "Básculas de baño", text: "Miden el empuje de tu peso y luego muestran la masa que empujaría así en la Tierra." },
        { title: "Compras", text: "Un kilogramo de arroz es un kilogramo en cualquier lugar. Lo que pagas es la masa." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un dinamómetro con la masa que elijas, en el mundo que elijas.",
      beats: ["Cambia la masa y el mundo. Observa la lectura."],
      controls: { m: { label: "Masa" }, planet: { label: "Mundo", options: ["Tierra", "Luna", "Marte", "Júpiter"] } },
      suggestion: "Deja 1 kg y cambia de mundo. ¿Qué cambia y qué sigue igual?",
      goals: ["Haz que la lectura supere los 20 N.", "Consigue una lectura por debajo de 1 N."],
    },
    recap: {
      title: "Repaso",
      alt: "Balanzas que marcan 1 kg en la Tierra y en la Luna.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "La masa es la cantidad de materia, en kilogramos. Es la misma en todas partes.",
        "El peso es el tirón de la gravedad, en newtons. Cambia de un mundo a otro.",
        "Peso = masa × intensidad de la gravedad: unos 9,8 N por cada kilogramo en la Tierra.",
      ],
      quiz: {
        question: "Un astronauta tiene una masa de 80 kg en la Tierra. ¿Cuál es su masa en la Luna?",
        options: ["80 kg", "13 kg", "0 kg"],
        why: "La masa no depende de dónde estés. Solo cambia el peso.",
      },
    },
  },
};
