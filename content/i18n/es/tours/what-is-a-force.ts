import type { TourText } from "../../types";

export const whatIsAForce: TourText = {
  title: "¿Qué es una fuerza?",
  blurb: "Empujones y tirones: cómo las fuerzas ponen en marcha, detienen y desvían las cosas, y por qué las fuerzas equilibradas no cambian nada.",
  simplifications: ["Suelo liso: sin rozamiento", "Masa de la caja: 2 kg"],
  steps: {
    what: {
      title: "Un empujón o un tirón",
      alt: "Una cuerda tira de una caja sobre un suelo liso. Una flecha roja muestra el tirón.",
      beats: ["Una fuerza es un empujón o un tirón.", "Patear un balón es un empujón. Abrir un cajón es un tirón.", "Una fuerza puede poner algo en movimiento, acelerarlo, frenarlo, detenerlo o hacerlo girar."],
      terms: [{ word: "fuerza", meaning: "Un empujón o un tirón sobre un objeto." }],
      example: "Cuando tiras de la manija de una puerta, usas una fuerza. La puerta empieza a moverse.",
    },
    see: {
      title: "Un empujón la pone en marcha",
      alt: "Una caja está quieta. Aparece detrás una flecha roja de empuje, y la caja se desliza hacia la derecha.",
      beats: ["Esta caja está quieta sobre un suelo liso.", "Un empujón desde atrás la pone en movimiento.", "Cuando el empujón termina, la caja sigue deslizándose por el suelo."],
    },
    arrows: {
      title: "Las flechas muestran las fuerzas",
      alt: "Una cuerda tira de la caja hacia la derecha. La flecha roja de fuerza apunta hacia donde tira la cuerda.",
      beats: ["Un tirón también sirve. La cuerda arrastra la caja.", "La flecha roja muestra la fuerza. Apunta hacia donde actúa la fuerza.", "Una flecha más larga significa una fuerza mayor."],
    },
    stopping: {
      title: "Para detenerse también hace falta una fuerza",
      alt: "Una caja en movimiento frena hasta pararse mientras una flecha roja empuja su parte delantera. Su flecha azul de velocidad se encoge hasta desaparecer.",
      beats: ["Ahora la caja ya se está moviendo. La flecha azul muestra su velocidad.", "Un empujón en su parte delantera la frena y la detiene.", "Arrancar, acelerar, frenar y detenerse: todo necesita una fuerza."],
      terms: [{ word: "velocidad", meaning: "La rapidez en una dirección concreta. La flecha azul la muestra." }],
    },
    balanced: {
      title: "Fuerzas equilibradas",
      alt: "Dos cuerdas tiran de la caja hacia la izquierda y hacia la derecha con fuerzas iguales de 6 newtons. La caja no se mueve.",
      beats: ["Dos cuerdas tiran de la caja: una hacia la izquierda y otra hacia la derecha.", "Cada una tira con la misma fuerza: 6 newtons.", "Los tirones se anulan, así que la caja no se mueve. Son fuerzas equilibradas."],
      terms: [
        { word: "newton", meaning: "La unidad de fuerza, que se escribe N. Una manzana pequeña pesa alrededor de 1 newton." },
        { word: "fuerzas equilibradas", meaning: "Fuerzas iguales en tamaño y opuestas en dirección, que se anulan entre sí." },
      ],
      misconception: {
        wrong: "Si nada se mueve, no actúa ninguna fuerza.",
        right: "Las fuerzas pueden actuar y aun así anularse. De esta caja tiran fuerte hacia los dos lados, pero los tirones están equilibrados.",
      },
    },
    unbalanced: {
      title: "Fuerzas no equilibradas",
      alt: "La cuerda derecha tira con 8 newtons y la izquierda con 4. La caja acelera hacia la derecha. Una flecha de fuerza neta muestra 4 newtons.",
      beats: ["Ahora la cuerda derecha tira más fuerte: 8 newtons contra 4.", "Las fuerzas no están equilibradas, así que la caja acelera hacia el tirón más fuerte.", "La fuerza que sobra es la fuerza neta: 4 newtons hacia la derecha."],
      terms: [
        { word: "fuerzas no equilibradas", meaning: "Fuerzas que no se anulan. Cambian la forma en que se mueve un objeto." },
        { word: "fuerza neta", meaning: "Lo que queda al sumar todas las fuerzas que actúan sobre un objeto." },
      ],
    },
    law: {
      title: "Sumar fuerzas",
      alt: "La caja con un tirón de 4 newtons hacia la izquierda, uno de 8 newtons hacia la derecha y una flecha de fuerza neta de 4 newtons.",
      beats: ["Suma las fuerzas que apuntan hacia un lado. Resta las que apuntan hacia el otro.", "Aquí: 8 newtons a la derecha menos 4 newtons a la izquierda dejan 4 newtons a la derecha.", "Una fuerza neta de cero significa que las fuerzas están equilibradas."],
      law: {
        words: "Suma las fuerzas teniendo en cuenta su dirección. Si se anulan, el movimiento no cambia. Si no, la fuerza neta cambia el movimiento.",
        spoken: "La fuerza neta es igual a la fuerza hacia la derecha menos la fuerza hacia la izquierda.",
        note: "Las fuerzas se miden en newtons (N), en honor a Isaac Newton.",
        symbols: [
          { name: "Fuerza neta", unit: "newtons (N)", meaning: "La fuerza que queda después de sumarlas todas." },
          { name: "Tirón hacia la derecha", unit: "newtons (N)", meaning: "El tirón de la cuerda de la derecha." },
          { name: "Tirón hacia la izquierda", unit: "newtons (N)", meaning: "El tirón de la cuerda de la izquierda. Cuenta en contra del tirón de la derecha." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "Dos tirones iguales sobre la caja, como un juego de tirar de la cuerda que nadie gana.",
      beats: ["Las fuerzas equilibradas y no equilibradas están en todas partes."],
      examples: [
        { title: "Tirar de la cuerda", text: "Si los dos equipos tiran igual, la cuerda no se mueve. Cuando un equipo tira más fuerte, la cuerda va hacia su lado." },
        { title: "Frenar una bici", text: "Los frenos aprietan las ruedas. Eso crea una fuerza contra el movimiento, que frena la bici y la detiene." },
        { title: "Colgar un cuadro", text: "La gravedad tira del cuadro hacia abajo y el clavo lo sostiene hacia arriba. Las fuerzas se equilibran, así que se queda quieto." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Una caja de la que tiran dos cuerdas, hacia la izquierda y hacia la derecha, con la fuerza que tú elijas. Una flecha de fuerza neta muestra lo que sobra.",
      beats: ["Ajusta los dos tirones. Observa la flecha de fuerza neta y la caja."],
      controls: { left: { label: "Tirón hacia la izquierda" }, right: { label: "Tirón hacia la derecha" } },
      suggestion: "Haz que los dos tirones sean iguales. ¿Se mueve la caja?",
      goals: ["Equilibra los tirones para que la fuerza neta sea cero.", "Consigue una fuerza neta de 5 N hacia la izquierda."],
    },
    recap: {
      title: "Repaso",
      alt: "La caja acelerando hacia el tirón más fuerte.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Una fuerza es un empujón o un tirón. Se mide en newtons (N).",
        "Las fuerzas equilibradas se anulan, así que el movimiento no cambia.",
        "Las fuerzas no equilibradas dejan una fuerza neta que pone en marcha, detiene, acelera, frena o hace girar las cosas.",
      ],
      quiz: {
        question: "Dos equipos tiran de una cuerda con 300 N cada uno, en sentidos opuestos. ¿Qué le pasa a la cuerda?",
        options: ["Se mueve hacia el equipo de la izquierda", "Se queda quieta: las fuerzas están equilibradas", "Se rompe enseguida"],
        why: "Las fuerzas iguales y opuestas se anulan. La fuerza neta es cero, así que el movimiento de la cuerda no cambia.",
      },
    },
  },
};
