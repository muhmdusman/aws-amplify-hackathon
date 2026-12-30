import type { TourText } from "../../types";

export const newtonsThirdLaw: TourText = {
  title: "La tercera ley de Newton",
  blurb: "Cada empujón recibe un empujón de vuelta. Por qué las dos fuerzas nunca se anulan y por qué el más ligero se mueve más rápido.",
  simplifications: ["Pista lisa: sin rozamiento", "Carrito de 1 kg, ladrillos de 1 kg cada uno"],
  steps: {
    what: {
      title: "Cada empujón recibe otro de vuelta",
      alt: "Dos carritos que se tocan, con un resorte comprimido entre ellos.",
      beats: ["Cuando empujas algo, ese algo te empuja a ti.", "Apóyate en una pared y notarás que te empuja.", "Las fuerzas siempre van en parejas, así."],
      example: "Salta desde una barca pequeña y la barca se mueve hacia atrás mientras tú vas hacia delante.",
    },
    see: {
      title: "Separarse a empujones",
      alt: "Se suelta el resorte y los dos carritos salen disparados en sentidos opuestos a la misma rapidez.",
      beats: ["Dos carritos están juntos con un resorte comprimido entre ellos.", "Se suelta el resorte.", "Los dos carritos salen disparados, en sentidos opuestos."],
    },
    "equal-opposite": {
      title: "Iguales y opuestas",
      alt: "Durante tres segundos, dos flechas rojas de la misma longitud empujan hacia fuera: una sobre el carrito A hacia la izquierda y otra sobre el B hacia la derecha.",
      beats: ["Aquí el resorte empuja suavemente durante tres segundos enteros.", "Mientras tanto, el carrito B empuja al carrito A hacia la izquierda, a través del resorte.", "En el mismo momento, el carrito A empuja al carrito B hacia la derecha.", "Los dos empujones tienen exactamente el mismo tamaño."],
    },
    "different-objects": {
      title: "Dos objetos distintos",
      alt: "Cada flecha roja de empuje está sobre un carrito distinto. Cada carrito acelera en el sentido del empujón que recibe.",
      beats: ["Las dos fuerzas actúan sobre objetos distintos.", "Una actúa sobre el carrito A.", "La otra actúa sobre el carrito B.", "Cada carrito se mueve por la fuerza que recibe. Por eso las fuerzas no se anulan."],
      misconception: {
        wrong: "La acción y la reacción se anulan, así que nada puede moverse.",
        right: "Actúan sobre objetos distintos, así que no pueden anularse. Solo se suman las fuerzas que actúan sobre el mismo objeto.",
      },
    },
    lighter: {
      title: "El más ligero va más rápido",
      alt: "El carrito A lleva ladrillos y es cuatro veces más pesado que el B. Tras el empujón, el carrito B va cuatro veces más rápido.",
      beats: ["Ahora el carrito A tiene cuatro veces la masa del B.", "Aun así reciben un empujón del mismo tamaño.", "El carrito ligero sale cuatro veces más rápido."],
      terms: [{ word: "masa", meaning: "Cuánta materia forma un objeto, en kilogramos (kg)." }],
    },
    "same-kind": {
      title: "Las parejas son del mismo tipo",
      alt: "Los dos carritos separándose, movidos por el mismo resorte.",
      beats: ["Las dos fuerzas de una pareja son siempre del mismo tipo. Aquí, las dos son empujones a través del resorte.", "La gravedad funciona igual. La Tierra tira de ti hacia abajo, y tú tiras de la Tierra hacia arriba con la misma fuerza.", "La masa de la Tierra es enorme, así que su movimiento es demasiado pequeño para notarse."],
    },
    law: {
      title: "La tercera ley de Newton",
      alt: "Las dos flechas de empuje iguales y opuestas sobre los dos carritos.",
      beats: ["La tercera ley de Newton lo dice con palabras.", "Toda fuerza tiene una pareja: del mismo tamaño y en sentido opuesto.", "Las parejas siempre actúan sobre dos objetos distintos."],
      law: {
        words: "Cuando el objeto A empuja o tira del objeto B, B empuja o tira de A con una fuerza del mismo tamaño en sentido opuesto.",
        spoken: "La fuerza de A sobre B es igual a menos la fuerza de B sobre A.",
        note: "El signo menos significa «en sentido opuesto».",
        symbols: [
          { name: "Fuerza de A sobre B", unit: "newtons (N)", meaning: "El empujón que el carrito A da al carrito B." },
          { name: "Fuerza de B sobre A", unit: "newtons (N)", meaning: "El empujón que el carrito B da al carrito A." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "El carrito pesado y el ligero separándose.",
      beats: ["Las parejas de la tercera ley nos mueven todos los días."],
      examples: [
        { title: "Nadar", text: "Empujas el agua hacia atrás. El agua te empuja hacia delante." },
        { title: "Cohetes", text: "Un cohete expulsa gas caliente hacia abajo por sus motores. El gas empuja el cohete hacia arriba." },
        { title: "Caminar", text: "Tu pie empuja el suelo hacia atrás. El suelo te empuja hacia delante." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Dos carritos con las masas que tú elijas se separan. Las flechas muestran los empujones iguales y sus rapideces.",
      beats: ["Elige la masa de cada carrito y el empujón del resorte. Compara sus rapideces."],
      controls: { mA: { label: "Masa del carrito A" }, mB: { label: "Masa del carrito B" }, F: { label: "Empujón del resorte" } },
      suggestion: "Haz el carrito B tres veces más pesado que el A. ¿Cuál va más rápido?",
      goals: ["Haz que el carrito A salga a menos de 1 m/s.", "Haz que el carrito B salga a más de 8 m/s."],
    },
    recap: {
      title: "Repaso",
      alt: "Los empujones iguales y opuestos sobre los dos carritos.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Las fuerzas van en parejas. Si A empuja a B, B empuja a A de vuelta.",
        "Las dos fuerzas son iguales en tamaño y opuestas en sentido.",
        "Actúan sobre objetos distintos, así que nunca se anulan entre sí.",
      ],
      quiz: {
        question: "Empujas una pared con 50 N. ¿Con cuánta fuerza te empuja la pared?",
        options: ["0 N: las paredes no empujan", "50 N", "100 N"],
        why: "La tercera ley: la pared te empuja con una fuerza del mismo tamaño, 50 N, en sentido opuesto.",
      },
    },
  },
};
