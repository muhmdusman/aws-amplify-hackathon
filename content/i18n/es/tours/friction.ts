import type { TourText } from "../../types";

export const friction: TourText = {
  title: "El rozamiento",
  blurb: "La fuerza que impide que las cosas se deslicen: por qué una caja no se mueve al principio y luego, de repente, resbala.",
  simplifications: ["Valores típicos de rozamiento (tabla de OpenStax)", "El tirón crece de forma constante"],
  steps: {
    what: {
      title: "La fuerza que se opone a deslizar",
      alt: "Una caja sobre un suelo de madera con una cuerda atada.",
      beats: ["Frótate las manos. Notas que se resisten y se calientan.", "Esa resistencia es el rozamiento. Actúa siempre que las superficies se frotan o intentan deslizarse.", "Sin él no podrías caminar, escribir ni sujetar una taza."],
      terms: [{ word: "rozamiento", meaning: "Una fuerza entre dos superficies que se opone a que se deslicen una sobre otra. También se llama fricción." }],
      example: "Los zapatos se agarran al suelo gracias al rozamiento. Sobre hielo hay muy poco, así que resbalas.",
    },
    see: {
      title: "Tira de una caja",
      alt: "Una cuerda tira de una caja cada vez más fuerte. La caja se queda quieta un rato y luego, de repente, se desliza.",
      beats: ["Alguien tira de la caja con una cuerda, cada vez más fuerte.", "Al principio, la caja no se mueve nada.", "Luego se suelta de golpe y se desliza."],
    },
    static: {
      title: "El rozamiento que mantiene las cosas quietas",
      alt: "Mientras la caja está quieta, una flecha de rozamiento hacia atrás crece hasta igualar exactamente la flecha del tirón.",
      beats: ["Mientras la caja sigue quieta, el rozamiento iguala exactamente el tirón.", "Tira más fuerte y el rozamiento crece para igualarlo.", "Es el rozamiento estático: el rozamiento sobre algo que no se mueve."],
      terms: [{ word: "rozamiento estático", meaning: "El rozamiento que impide que algo empiece a deslizarse." }],
      misconception: {
        wrong: "El rozamiento solo actúa sobre cosas que se mueven.",
        right: "El rozamiento estático también actúa sobre objetos quietos. Iguala tu tirón, hasta que tiras más fuerte que su límite.",
      },
    },
    graph: {
      title: "Soltarse",
      alt: "Una gráfica de fuerza frente a tiempo. El rozamiento sube con el tirón y baja un poco cuando la caja empieza a deslizarse.",
      beats: ["Esta gráfica muestra el tirón y el rozamiento a lo largo del tiempo.", "El rozamiento sube con el tirón, hasta llegar a su límite.", "Entonces la caja resbala y el rozamiento baja un poco. Ese rozamiento menor es el rozamiento dinámico.", "Luego quien tira afloja hasta igualarlo, así que la caja se desliza a rapidez constante."],
      terms: [{ word: "rozamiento dinámico", meaning: "El rozamiento sobre algo que ya se desliza. Suele ser algo menor que el máximo del rozamiento estático." }],
    },
    surfaces: {
      title: "Rugoso y liso",
      alt: "Se tira igual de tres cajas sobre hielo, madera y goma. La del hielo resbala primero; la de la goma aguanta más.",
      beats: ["Ahora se tira igual de tres cajas, sobre hielo, madera y goma.", "La caja del hielo resbala casi enseguida.", "Sobre la goma, el agarre es el más fuerte, así que hace falta el mayor tirón."],
    },
    heavier: {
      title: "Las cajas pesadas se agarran más",
      alt: "Dos cajas sobre madera, de 4 kg y 8 kg. La pesada tiene una fuerza normal mayor y necesita el doble de tirón para empezar a deslizarse.",
      beats: ["Esta caja pesa el doble, así que aprieta hacia abajo el doble.", "El suelo también empuja hacia arriba con más fuerza. Ese empuje es la fuerza normal.", "El doble de fuerza normal significa el doble de agarre antes de resbalar."],
      terms: [{ word: "fuerza normal", meaning: "El empuje de una superficie hacia arriba sobre un objeto que aprieta contra ella." }],
    },
    law: {
      title: "La regla del rozamiento",
      alt: "La caja de la que se tira, con las flechas de rozamiento, tirón y fuerza normal.",
      beats: ["Esta regla dice cuánto agarre puede dar una superficie.", "La letra griega μ (se lee «mi») es un número que dice cuánto se agarran dos superficies.", "Duplica la fuerza normal y el rozamiento máximo también se duplica."],
      law: {
        words: "El rozamiento máximo que puede dar una superficie es una fracción fija de la fuerza normal. La fracción depende de las dos superficies.",
        spoken: "El rozamiento máximo es igual a mi por la fuerza normal.",
        note: "El rozamiento dinámico usa la misma regla con un μ menor.",
        symbols: [
          { name: "Rozamiento máximo", unit: "newtons (N)", meaning: "El mayor agarre antes de que la caja resbale." },
          { name: "Coeficiente de rozamiento", unit: "sin unidad", meaning: "Cuánto se agarran las dos superficies: unos 0,1 en hielo, 0,5 en madera y 1,0 la goma sobre hormigón." },
          { name: "Fuerza normal", unit: "newtons (N)", meaning: "El suelo empujando la caja hacia arriba." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "Cajas sobre hielo, madera y goma.",
      beats: ["A veces queremos más rozamiento y a veces menos."],
      examples: [
        { title: "Frenos", text: "Las pastillas de freno rozan la rueda. El rozamiento frena la bici o el coche, y calienta los frenos." },
        { title: "Ruedas", text: "Una rueda que rueda tiene mucho menos rozamiento que algo que se desliza. Por eso los carros y las maletas tienen ruedas." },
        { title: "Carreteras heladas", text: "Se echa arena o gravilla sobre el hielo. Sube el rozamiento, así que los neumáticos y los zapatos se agarran." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Una caja sobre la superficie y con la masa que tú elijas, de la que se tira cada vez más fuerte.",
      beats: ["Elige la superficie y la masa de la caja. Observa cuándo empieza a deslizarse."],
      controls: { surface: { label: "Superficie", options: ["Hielo", "Madera", "Goma"] }, m: { label: "Masa de la caja" } },
      suggestion: "Cambia de madera a hielo. ¿Cuánto más fácil es poner la caja a deslizar?",
      goals: ["Encuentra una caja que resbale con menos de 2 N de tirón.", "Haz que una caja aguante más de 60 N."],
    },
    recap: {
      title: "Repaso",
      alt: "La caja sujeta por el rozamiento estático y luego deslizándose.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "El rozamiento se opone al deslizamiento. También actúa sobre objetos quietos: es el rozamiento estático.",
        "El rozamiento estático tiene un límite. Si tiras más fuerte, el objeto se desliza.",
        "Las superficies que agarran más y los objetos más pesados dan más rozamiento.",
      ],
      quiz: {
        question: "Una caja pesada no se mueve cuando la empujas suavemente. ¿Qué tamaño tiene la fuerza de rozamiento?",
        options: ["Cero", "La misma que tu empujón", "Mayor que tu empujón"],
        why: "La caja no se mueve, así que las fuerzas se equilibran: el rozamiento estático iguala exactamente tu empujón.",
      },
    },
  },
};
