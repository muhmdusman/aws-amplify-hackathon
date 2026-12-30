import type { TourText } from "../../types";

export const typesOfForce: TourText = {
  title: "Tipos de fuerza",
  blurb: "El peso, la fuerza normal, la tensión, el rozamiento y la resistencia del aire: qué es cada una y de dónde viene.",
  simplifications: ["Escenas sin escala real", "La resistencia del aire crece con la rapidez al cuadrado"],
  steps: {
    what: {
      title: "Muchos tipos de empujón y tirón",
      alt: "Cinco escenas pequeñas una junto a otra: una manzana que cae, un libro sobre una mesa, una lámpara colgada, una caja que se desliza y un paracaídas.",
      beats: ["Hay fuerzas de distintos tipos.", "Algunas solo actúan cuando las cosas se tocan. Son fuerzas de contacto.", "Otras actúan a distancia, como la gravedad. Son fuerzas a distancia."],
      terms: [
        { word: "fuerza de contacto", meaning: "Una fuerza que solo actúa cuando dos cosas se tocan." },
        { word: "fuerza a distancia", meaning: "Una fuerza que actúa a través de un hueco, como la gravedad o el magnetismo." },
      ],
      example: "Un imán atrae un clip sin tocarlo. Tu mano tiene que tocar una puerta para empujarla.",
    },
    see: {
      title: "Cinco fuerzas a la vez",
      alt: "Cada una de las cinco escenas se ilumina por turnos: la manzana que cae, el libro quieto, la lámpara colgada, la caja que se desliza y el paracaídas.",
      beats: ["Una manzana cae.", "Un libro descansa sobre una mesa.", "Una lámpara cuelga de un cable.", "Una caja se desliza hasta pararse.", "Un paracaídas baja flotando. En cada caso actúa una fuerza distinta."],
    },
    weight: {
      title: "El peso",
      alt: "Una manzana cae de un árbol. Una flecha roja hacia abajo muestra su peso.",
      beats: ["El peso es el tirón de la gravedad sobre un objeto.", "La gravedad tira de todo hacia el centro de la Tierra, así que el peso apunta hacia abajo.", "Actúa sin tocar. El peso es una fuerza a distancia."],
      terms: [{ word: "peso", meaning: "El tirón de la gravedad sobre un objeto, medido en newtons." }],
    },
    normal: {
      title: "La fuerza normal",
      alt: "Un libro sobre una mesa. Una flecha roja hacia abajo muestra su peso, y otra igual hacia arriba muestra la mesa empujando de vuelta.",
      beats: ["El peso del libro tira de él hacia abajo. Entonces, ¿por qué no atraviesa la mesa?", "La mesa empuja el libro hacia arriba. Ese empuje es la fuerza normal.", "Aquí las dos fuerzas son iguales, así que se equilibran y el libro se queda quieto."],
      terms: [{ word: "fuerza normal", meaning: "El empuje de una superficie sobre un objeto apoyado en ella. Actúa en ángulo recto con la superficie." }],
      misconception: {
        wrong: "Sobre un libro apoyado en una mesa no actúa ninguna fuerza.",
        right: "Actúan dos fuerzas: su peso tirando hacia abajo y la mesa empujando hacia arriba. Se equilibran, así que el libro se queda quieto.",
      },
    },
    "free-body": {
      title: "Dibuja las fuerzas",
      alt: "Un diagrama de cuerpo libre del libro: una caja simple con una flecha roja hacia abajo (peso 9,8 N) y otra igual hacia arriba (fuerza normal 9,8 N).",
      beats: ["Los científicos dibujan así las fuerzas sobre un objeto. Se llama diagrama de cuerpo libre.", "Dibuja el objeto como una caja simple. Luego dibuja una flecha por cada fuerza sobre él.", "Cada flecha sale del objeto y apunta hacia donde actúa su fuerza.", "Las dos flechas miden lo mismo, así que las fuerzas se equilibran."],
      terms: [{ word: "diagrama de cuerpo libre", meaning: "Un dibujo sencillo de un objeto con una flecha por cada fuerza sobre él." }],
    },
    tension: {
      title: "La tensión",
      alt: "Una lámpara cuelga de un cable. Una flecha roja hacia arriba muestra el tirón del cable, y otra hacia abajo el peso de la lámpara.",
      beats: ["Un cable, una cuerda o un hilo pueden tirar. Su tirón se llama tensión.", "El cable tira de la lámpara hacia arriba. La gravedad tira hacia abajo.", "Los dos tirones se equilibran, así que la lámpara cuelga quieta."],
      terms: [{ word: "tensión", meaning: "El tirón de una cuerda, un hilo o un cable estirado." }],
    },
    friction: {
      title: "El rozamiento",
      alt: "Una caja se desliza por un suelo rugoso y frena hasta pararse. Una flecha roja hacia atrás muestra el rozamiento.",
      beats: ["Esta caja se desliza por un suelo rugoso.", "El rozamiento actúa contra el deslizamiento. Frena la caja hasta que se para.", "El rozamiento es una fuerza de contacto entre superficies que se frotan."],
      terms: [{ word: "rozamiento", meaning: "Una fuerza entre dos superficies que se opone a que se deslicen una sobre otra." }],
    },
    air: {
      title: "La resistencia del aire",
      alt: "Un paracaídas cae. Su flecha de peso apunta hacia abajo; una flecha de resistencia del aire apunta hacia arriba y crece hasta medir lo mismo que la del peso.",
      beats: ["Cuanto más rápido cae el paracaídas, más fuerte empuja el aire en contra. Ese empuje es la resistencia del aire.", "Pronto la resistencia del aire es tan grande como el peso.", "Entonces las fuerzas se equilibran. El paracaídas sigue cayendo, pero su rapidez deja de aumentar. Esa rapidez máxima es la rapidez terminal."],
      terms: [
        { word: "resistencia del aire", meaning: "Una fuerza del aire que empuja contra todo lo que se mueve a través de él." },
        { word: "rapidez terminal", meaning: "La rapidez máxima y constante de algo que cae. Se alcanza cuando la resistencia del aire equilibra el peso." },
      ],
    },
    law: {
      title: "La regla del peso",
      alt: "La manzana que cae con su flecha de peso.",
      beats: ["De todas estas fuerzas, el peso tiene la regla más sencilla.", "Multiplica la masa en kilogramos por 9,8 para obtener el peso en newtons.", "Una manzana de 0,2 kg pesa unos 2 newtons."],
      law: {
        words: "El peso es la masa multiplicada por la intensidad de la gravedad. En la Tierra, cada kilogramo pesa unos 9,8 newtons.",
        spoken: "W es igual a m por g.",
        note: "La lección de masa y peso estudia esta regla en otros mundos.",
        symbols: [
          { name: "Peso", unit: "newtons (N)", meaning: "El tirón de la gravedad sobre el objeto." },
          { name: "Masa", unit: "kilogramos (kg)", meaning: "Cuánta materia forma el objeto." },
          { name: "Intensidad de la gravedad", unit: "newtons por kilogramo (N/kg)", meaning: "Unos 9,8 en la Tierra." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "Las cinco escenas de fuerzas una junto a otra.",
      beats: ["Te encuentras con estas fuerzas todos los días."],
      examples: [
        { title: "Conducir", text: "Los neumáticos se agarran a la carretera gracias al rozamiento. Sobre hielo hay muy poco, así que los coches patinan." },
        { title: "Ascensores", text: "La tensión de un cable de acero sube el ascensor por el edificio." },
        { title: "Paracaidismo", text: "La resistencia del aire permite al paracaidista alcanzar una rapidez máxima constante. Al abrir el paracaídas, esa rapidez baja mucho." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un paracaídas cuyo tamaño y carga eliges tú cae hasta alcanzar su rapidez máxima.",
      beats: ["Cambia el tamaño del paracaídas y el peso que lleva. Observa la rapidez máxima."],
      controls: { area: { label: "Tamaño del paracaídas" }, m: { label: "Carga" } },
      suggestion: "Haz el paracaídas más grande. ¿Qué le pasa a la rapidez máxima?",
      goals: ["Baja la rapidez máxima a menos de 1 m/s.", "Haz que la rapidez máxima supere los 5 m/s."],
    },
    recap: {
      title: "Repaso",
      alt: "Las cinco escenas de fuerzas.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Las fuerzas de contacto necesitan tocar: la fuerza normal, la tensión, el rozamiento y la resistencia del aire.",
        "El peso es una fuerza a distancia: la gravedad tira desde lejos.",
        "Las fuerzas a menudo se equilibran: un libro quieto, una lámpara colgada, un paracaídas a su rapidez máxima.",
      ],
      quiz: {
        question: "Un libro descansa sobre una mesa. ¿Qué fuerzas actúan sobre él?",
        options: ["Ninguna, porque no se mueve", "Su peso hacia abajo y la fuerza normal hacia arriba", "Solo su peso"],
        why: "El peso tira de él hacia abajo y la mesa empuja hacia arriba. Las dos se equilibran, así que el libro se queda quieto.",
      },
    },
  },
};
