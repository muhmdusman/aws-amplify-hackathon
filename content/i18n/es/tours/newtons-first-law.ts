import type { TourText } from "../../types";

export const newtonsFirstLaw: TourText = {
  title: "La primera ley de Newton y la inercia",
  blurb: "Por qué un disco que se desliza frena, por qué no frenaría sin rozamiento y por qué te vas hacia delante cuando el autobús frena.",
  simplifications: ["Valores de rozamiento típicos, no medidos", "Parte de arriba del carrito lisa", "Sin resistencia del aire"],
  steps: {
    what: {
      title: "Las cosas siguen haciendo lo que hacen",
      alt: "Un carrito que lleva una bola choca contra un bloque. El carrito se para, pero la bola sigue y cae por delante.",
      beats: ["Una bola en el suelo se queda quieta hasta que algo la empuja.", "Algo que se mueve sigue moviéndose hasta que algo lo detiene.", "Los objetos siguen haciendo lo que ya hacen, a menos que una fuerza los haga cambiar."],
      terms: [{ word: "fuerza", meaning: "Un empujón o un tirón." }],
      example: "Cuando un autobús frena de golpe, tu cuerpo sigue moviéndose hacia delante. Por eso te vas hacia el frente.",
    },
    see: {
      title: "El mismo empujón, tres suelos",
      alt: "Tres discos sobre una alfombra rugosa, un suelo de madera y hielo reciben el mismo empujón. El de la alfombra se para primero; el del hielo llega más lejos.",
      beats: ["Cada disco recibe exactamente el mismo empujón.", "Sobre la alfombra rugosa, el disco se para casi enseguida.", "Sobre el suelo de madera, se desliza un poco más.", "Sobre el hielo, se desliza mucho antes de pararse."],
    },
    friction: {
      title: "¿Qué los frena?",
      alt: "A cámara lenta, flechas rojas de rozamiento apuntan hacia atrás en cada disco. La de la alfombra es la más larga; la del hielo, diminuta.",
      beats: ["Después del empujón, nada empuja los discos hacia delante. Aun así, todos frenan.", "La causa es el rozamiento: una fuerza del suelo que actúa contra el deslizamiento.", "La alfombra rugosa roza mucho, así que su rozamiento es grande. Ese disco se para pronto.", "El hielo apenas roza, así que su rozamiento es diminuto. Ese disco sigue deslizándose."],
      terms: [{ word: "rozamiento", meaning: "Una fuerza entre dos superficies que se frotan. Actúa contra el deslizamiento. También se llama fricción." }],
    },
    "no-friction": {
      title: "Quita el rozamiento",
      alt: "Un disco sobre un suelo sin rozamiento sigue deslizándose a la misma velocidad. Su flecha azul de velocidad nunca cambia de longitud.",
      beats: ["Ahora imagina un suelo sin ningún rozamiento.", "Después del empujón, nada empuja el disco hacia delante ni lo frena.", "Así que sigue a la misma rapidez, en línea recta, para siempre."],
      misconception: {
        wrong: "Las cosas que se mueven necesitan una fuerza para seguir moviéndose.",
        right: "No la necesitan. Las fuerzas aceleran, frenan o hacen girar las cosas. Sin rozamiento, un disco que se desliza nunca se para.",
      },
    },
    inertia: {
      title: "La inercia",
      alt: "Un carrito y la bola que lleva se mueven juntos. El bloque para el carrito; la bola mantiene su velocidad y sale despedida por delante.",
      beats: ["Los objetos se resisten a cualquier cambio en su movimiento. Esto se llama inercia.", "Este carrito lleva una bola. Los dos van a la misma rapidez.", "El bloque para el carrito. Nada para la bola.", "Así que la bola sigue hacia delante y sale despedida."],
      terms: [{ word: "inercia", meaning: "La resistencia de un objeto a cualquier cambio en su movimiento." }],
    },
    mass: {
      title: "Más masa, más inercia",
      alt: "Un disco de 1 kg y uno de 4 kg reciben el mismo empujón. El pesado sale a un cuarto de la rapidez.",
      beats: ["Estos dos discos reciben el mismo empujón. Uno tiene cuatro veces más masa.", "El disco pesado acelera mucho menos. Tiene más inercia.", "Más masa significa más inercia. Las cosas pesadas cuestan más de poner en marcha y de parar."],
      terms: [{ word: "masa", meaning: "Cuánta materia tiene un objeto, medida en kilogramos (kg)." }],
    },
    law: {
      title: "La primera ley de Newton",
      alt: "Un disco se desliza a rapidez constante sin ninguna fuerza sobre él.",
      beats: ["Isaac Newton escribió esto en 1687. Es su primera ley del movimiento.", "Lo que está quieto sigue quieto. Lo que se mueve sigue en línea recta a rapidez constante.", "Solo una fuerza no equilibrada puede cambiar eso."],
      terms: [{ word: "fuerza no equilibrada", meaning: "Una fuerza que no queda anulada por otra que empuja o tira en sentido contrario." }],
      law: {
        words: "Un objeto sigue quieto, o sigue moviéndose a rapidez constante en línea recta, a menos que actúe sobre él una fuerza no equilibrada.",
        spoken: "Si la fuerza neta es cero, la velocidad no cambia.",
        note: "La flecha ⟹ significa «lleva a».",
        symbols: [
          { name: "Fuerza neta", unit: "newtons (N)", meaning: "Todas las fuerzas sobre el objeto sumadas. Cero significa que se equilibran, o que no hay ninguna." },
          { name: "Velocidad", unit: "metros por segundo (m/s)", meaning: "Rapidez y dirección juntas. No cambiar significa no acelerar, no frenar y no girar." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "Otra vez el carrito y la bola: el carrito se para y la bola sigue, como un pasajero sin cinturón.",
      beats: ["Puedes ver la primera ley todos los días."],
      examples: [
        { title: "Cinturones de seguridad", text: "Cuando un coche frena de golpe, tu cuerpo sigue hacia delante. El cinturón da la fuerza que te detiene." },
        { title: "El truco del mantel", text: "Tira rápido de un mantel liso y los platos se quedan en su sitio. Tienden a seguir en reposo." },
        { title: "Sondas espaciales", text: "En el espacio casi no hay aire ni rozamiento. Una sonda sigue avanzando cuando se apaga su motor." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un disco sobre un suelo cuyo rozamiento eliges tú. Las flechas muestran su velocidad y el rozamiento que actúa sobre él.",
      beats: ["Cambia el rozamiento del suelo y la rapidez del empujón. Observa las flechas."],
      controls: { mu: { label: "Rozamiento" }, v0: { label: "Rapidez del empujón" } },
      suggestion: "Pon el rozamiento a 0. ¿Se para el disco alguna vez?",
      goals: ["Haz que el disco se deslice más de 3 m antes de pararse.", "Haz que el disco no se pare nunca."],
    },
    recap: {
      title: "Repaso",
      alt: "Un disco sigue deslizándose a rapidez constante sin rozamiento.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Los objetos siguen haciendo lo que hacen: estar quietos o moverse en línea recta a rapidez constante.",
        "Solo una fuerza no equilibrada cambia el movimiento. Normalmente, el rozamiento es la fuerza que frena las cosas.",
        "La inercia es la resistencia al cambio. Más masa significa más inercia.",
      ],
      quiz: {
        question: "Un disco se desliza sobre hielo sin ningún rozamiento. ¿Qué le pasa?",
        options: ["Frena y se para", "Sigue a la misma rapidez", "Acelera"],
        why: "Sin rozamiento, no actúa ninguna fuerza no equilibrada sobre él, así que su velocidad no puede cambiar.",
      },
    },
  },
};
