import type { TourText } from "../../types";

export const springsAndStretching: TourText = {
  title: "Resortes y estiramiento",
  blurb: "Tira de un resorte el doble de fuerte y se estira el doble, hasta que tiras demasiado. La ley de Hooke y dónde deja de cumplirse.",
  simplifications: ["El resorte no tiene masa", "El rebote se apaga enseguida", "Cada pesa ranurada es de 100 g", "La curva a 4 N es un valor de ejemplo"],
  steps: {
    what: {
      title: "Los resortes tiran de vuelta",
      alt: "Un resorte cuelga de un soporte. Una flecha tira de su extremo hacia abajo y el resorte se alarga; una barra al lado muestra la longitud extra. Luego el tirón se para y el resorte vuelve rebotando a su longitud inicial.",
      beats: ["Tira de un resorte y se alarga. Cuanto más fuerte tiras, más se alarga.", "La longitud extra es el estiramiento.", "Suéltalo y vuelve a su longitud inicial."],
      terms: [{ word: "estiramiento", meaning: "Cuánto se alarga el resorte cuando se tira de él. También se llama alargamiento." }],
      example: "Una cama elástica se estira cuando caes en ella y luego te empuja hacia arriba.",
    },
    see: {
      title: "Cuélgale una pesa",
      alt: "Se cuelga una pesa de 100 g del resorte. El resorte se estira, rebota y se queda unos 10 cm más largo.",
      beats: ["Colgamos una pesa de 100 g del resorte.", "El resorte se estira, rebota y se queda quieto.", "Ahora mide unos 10 cm más que antes."],
    },
    balance: {
      title: "Por qué deja de estirarse",
      alt: "Dos flechas rojas iguales sobre la pesa: su peso hacia abajo y el tirón del resorte hacia arriba.",
      beats: ["El peso de la pesa tira del resorte hacia abajo.", "El resorte estirado tira de la pesa hacia arriba. Cuanto más se estira, más fuerte tira.", "Se para donde los dos tirones son iguales. Entonces las fuerzas se equilibran."],
    },
    double: {
      title: "El doble de tirón, el doble de estiramiento",
      alt: "Se añaden pesas de una en una. Cada pesa de 100 g alarga el resorte unos 10 cm, así que el estiramiento crece en pasos iguales.",
      beats: ["Cada pocos segundos añadimos otra pesa de 100 g.", "Cada una estira el resorte unos 10 cm más.", "Dos pesas, el doble de estiramiento. Cuatro pesas, cuatro veces el estiramiento."],
      misconception: {
        wrong: "El doble de peso hace que el resorte mida el doble.",
        right: "Lo que se duplica es el estiramiento, la longitud extra. La longitud inicial del resorte no cambia, así que el resorte entero acaba midiendo menos del doble.",
      },
    },
    stiff: {
      title: "Resortes rígidos y blandos",
      alt: "Un resorte blando y uno rígido sostienen cada uno 200 g. El rígido se estira la mitad.",
      beats: ["Estos dos resortes sostienen los mismos 200 g.", "El resorte rígido se estira solo la mitad que el blando.", "Su rigidez es el doble: tira el doble de fuerte con el mismo estiramiento."],
      terms: [{ word: "rigidez", meaning: "Lo difícil que es estirar un resorte: el tirón en newtons por cada metro de estiramiento. También se llama constante elástica." }],
    },
    graph: {
      title: "Una gráfica en línea recta",
      alt: "Una gráfica del tirón frente al estiramiento. Los dos resortes dan rectas que pasan por cero; la del resorte rígido es el doble de empinada.",
      beats: ["Dibuja el tirón sobre un resorte frente a su estiramiento.", "Cada resorte da una recta que pasa por cero. Eso significa que el estiramiento es proporcional al tirón.", "La recta del resorte rígido es más empinada. La inclinación es la rigidez."],
    },
    law: {
      title: "La ley de Hooke",
      alt: "Pesas añadidas de una en una al resorte blando, con el tirón y el estiramiento a la vista.",
      beats: ["Esta regla se llama ley de Hooke, por el científico que la describió primero.", "El tirón sobre un resorte es igual a su rigidez por su estiramiento.", "Compruébalo: 0,98 newtons sobre un resorte de rigidez 10 dan un estiramiento de 0,098 m, unos 10 cm."],
      law: {
        words: "El tirón sobre un resorte es su rigidez multiplicada por su estiramiento, mientras no se estire demasiado.",
        spoken: "F es igual a k por x.",
        note: "Los científicos escriben el tirón del propio resorte como F = −kx: el signo menos significa que tira hacia atrás, contra el estiramiento.",
        symbols: [
          { name: "Tirón sobre el resorte", unit: "newtons (N)", meaning: "Aquí, el peso que cuelga de él." },
          { name: "Rigidez", unit: "newtons por metro (N/m)", meaning: "Lo difícil que es estirar el resorte. La de este es 10." },
          { name: "Estiramiento", unit: "metros (m)", meaning: "Cuánto se ha alargado el resorte." },
        ],
      },
    },
    limit: {
      title: "Solo hasta cierto punto",
      alt: "Una gráfica del tirón frente al estiramiento de un resorte estirado de más: la línea es recta hasta 4 N y luego se curva porque el estiramiento crece más rápido que el tirón.",
      beats: ["Tira demasiado y la regla deja de cumplirse.", "Pasados unos 4 newtons, la línea se curva. Cada newton extra lo estira más que el anterior.", "Tira aún más y pasa su límite elástico. Entonces, al soltarlo, se queda más largo."],
      terms: [{ word: "límite elástico", meaning: "Lo máximo que se puede estirar un resorte para que aún vuelva a su longitud inicial." }],
    },
    where: {
      title: "Dónde lo ves",
      alt: "El resorte blando y el rígido uno al lado del otro.",
      beats: ["Los resortes miden, amortiguan y guardan empujones y tirones."],
      examples: [
        { title: "Dinamómetros y básculas de equipaje", text: "El estiramiento del resorte muestra el tirón. El doble de tirón, el doble de estiramiento, así que las marcas están igual de separadas." },
        { title: "La suspensión de un coche", text: "Resortes rígidos sostienen el coche y suavizan los baches de la carretera." },
        { title: "Colchones y camas elásticas", text: "Muchos resortes pequeños se estiran o se aplastan y luego te empujan de vuelta." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un resorte cuya rigidez y carga eliges tú, con su estiramiento a la vista.",
      beats: ["Elige la rigidez del resorte y la masa. Observa el estiramiento."],
      controls: { k: { label: "Rigidez" }, m: { label: "Masa colgada" } },
      suggestion: "Duplica la masa. ¿Se duplica también el estiramiento?",
      goals: ["Haz que el resorte se estire más de 30 cm.", "Consigue un estiramiento de menos de 3 cm."],
    },
    recap: {
      title: "Repaso",
      alt: "Pesas añadidas de una en una, que estiran el resorte en pasos iguales.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "Un resorte estirado tira de vuelta. Deja de estirarse cuando su tirón iguala la carga.",
        "El doble de tirón da el doble de estiramiento: la ley de Hooke, F = kx.",
        "Un resorte más rígido tiene una k mayor. Si se estira de más, deja de cumplir la regla.",
      ],
      quiz: {
        question: "Un resorte se estira 6 cm con una carga de 3 N. ¿Cuánto se estira con 6 N?",
        options: ["6 cm", "12 cm", "18 cm"],
        why: "El doble de tirón da el doble de estiramiento, mientras el resorte no se estire de más.",
      },
    },
  },
};
