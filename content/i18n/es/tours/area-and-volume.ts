import type { TourText } from "../../types";

export const areaAndVolume: TourText = {
  title: "Área y volumen: ¿cuánto cabe?",
  blurb: "Por qué el área de un suelo es largo por ancho y el volumen de una caja es largo por ancho por alto. Luego, los litros y la trampa de duplicar.",
  simplifications: ["Los lados miden metros enteros", "Las cajas y las habitaciones son rectángulos perfectos", "El cristal del tanque no tiene grosor"],
  steps: {
    what: {
      title: "Espacio plano y espacio lleno",
      alt: "Un suelo cubierto de baldosas cuadradas y, encima, una caja que se llena de cubos, capa a capa.",
      beats: ["El área es cuánta superficie plana cubre algo.", "El volumen es cuánto espacio ocupa algo, o cuánto cabe dentro."],
      terms: [
        { word: "área", meaning: "Cuánta superficie plana cubre una figura, contada en cuadrados, como metros cuadrados." },
        { word: "volumen", meaning: "Cuánto espacio llena o contiene algo, contado en cubos, como metros cúbicos, o en litros." },
      ],
      example: "La pintura que necesitas para una pared depende de su área. El agua de una botella es un volumen.",
    },
    see: {
      title: "Cubrir un suelo",
      alt: "Baldosas cuadradas de 1 metro de lado cubren, una a una, un suelo de 4 metros de largo y 3 de ancho. Hacen falta 12.",
      beats: ["Este suelo mide 4 metros de largo y 3 de ancho.", "Baldosas cuadradas de 1 metro de lado lo cubren una a una.", "Hacen falta 12 baldosas, así que el área del suelo es de 12 metros cuadrados."],
    },
    rows: {
      title: "Filas por columnas",
      alt: "El mismo suelo: 4 baldosas en cada fila y 3 filas.",
      beats: ["Cuenta las baldosas de una fila: 4.", "Hay 3 filas.", "Así que el área es 4 por 3, que da 12. No hace falta contar cada baldosa."],
    },
    layers: {
      title: "Llenar una caja, capa a capa",
      alt: "Una caja de 4 m de largo, 3 m de ancho y 2 m de alto se llena de cubos de 1 metro: 12 en la capa de abajo y 12 en la de arriba.",
      beats: ["Ahora llena una caja de 4 metros de largo, 3 de ancho y 2 de alto con cubos de 1 metro.", "La capa de abajo es igual que el suelo: 12 cubos.", "Dos capas hacen 24 cubos. El volumen es de 24 metros cúbicos."],
    },
    double: {
      title: "Duplica cada lado: 8 veces más",
      alt: "Un bloque de 2 cubos por lado (8 cubos) duplica su largo, luego su ancho y luego su alto, y termina con 64 cubos.",
      beats: ["Empieza con un bloque de 2 cubos de largo, 2 de ancho y 2 de alto: 8 cubos.", "Duplica el largo y el volumen se duplica a 16. Duplica el ancho: 32.", "Duplica también el alto: 64 cubos, 8 veces lo del principio."],
      misconception: {
        wrong: "Una caja el doble de grande en cada dirección contiene el doble.",
        right: "Contiene 8 veces más. Cada lado duplicado vuelve a duplicar el volumen: 2 por 2 por 2.",
      },
    },
    law: {
      title: "Las reglas del área y el volumen",
      alt: "La caja de 4 por 3 por 2 llenándose con 24 cubos.",
      beats: ["Multiplica el largo por el ancho para obtener el área del suelo.", "Luego multiplica por el alto para obtener el volumen.", "Aquí: 4 × 3 × 2 = 24 metros cúbicos."],
      law: {
        words: "El área de un rectángulo es su largo por su ancho. El volumen de una caja es su largo por su ancho por su alto.",
        spoken: "V es igual a l por w por h.",
        note: "El área del suelo es l × w, así que el volumen es el área del suelo por el alto. Las áreas van en unidades cuadradas (m²) y los volúmenes en cúbicas (m³).",
        symbols: [
          { name: "Volumen", unit: "metros cúbicos (m³)", meaning: "Cuántos cubos de 1 metro caben dentro." },
          { name: "Largo", unit: "metros (m)", meaning: "Lo larga que es la caja." },
          { name: "Ancho", unit: "metros (m)", meaning: "Lo ancha que es." },
          { name: "Alto", unit: "metros (m)", meaning: "Lo alta que es: el número de capas." },
        ],
      },
    },
    litres: {
      title: "Los litros también son volumen",
      alt: "Una pecera de 50 cm de largo, 30 cm de ancho y 40 cm de alto se llena de agua hasta arriba: 60 litros. Al lado, un cubo de 10 cm contiene 1 litro.",
      beats: ["Un litro es el espacio dentro de un cubo de 10 centímetros de lado.", "Esta pecera mide 50 cm de largo, 30 cm de ancho y 40 cm de alto.", "Eso da 5 × 3 × 4 = 60 cubos de un litro: la pecera contiene 60 litros."],
      terms: [{ word: "litro", meaning: "Una unidad de volumen: el espacio dentro de un cubo de 10 cm. 1000 litros llenan un metro cúbico." }],
    },
    where: {
      title: "Dónde lo ves",
      alt: "La caja llenándose de cubos, como cajas cargadas en una furgoneta.",
      beats: ["El área y el volumen te dicen cuánto comprar y cuánto cabrá."],
      examples: [
        { title: "Pintar una habitación", text: "Un bote de pintura dice cuántos metros cuadrados cubre. Calcula el área de las paredes para saber cuántos botes comprar." },
        { title: "Una mudanza", text: "El espacio de carga de una furgoneta es un volumen. Las cajas caben en filas y capas, igual que los cubos." },
        { title: "El agua en casa", text: "Una bañera contiene unos 235 litros. Un depósito de agua de 1 metro cúbico contiene 1000 litros." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Una caja cuyo largo, ancho y alto eliges tú se llena de cubos.",
      beats: ["Elige el largo, el ancho y el alto. Mira cómo se llena la caja."],
      controls: { l: { label: "Largo" }, w: { label: "Ancho" }, h: { label: "Alto" } },
      suggestion: "Haz la caja el doble de larga. ¿Qué le pasa al volumen?",
      goals: ["Construye una caja en la que quepan exactamente 60 cubos.", "Construye una caja en la que quepan 100 cubos o más."],
    },
    recap: {
      title: "Repaso",
      alt: "La caja llenándose de cubos, capa a capa.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "El área es el espacio plano, contado en cuadrados: largo × ancho.",
        "El volumen es el espacio de dentro, contado en cubos: largo × ancho × alto.",
        "Duplica cada lado de una caja y cabrá 8 veces más.",
      ],
      quiz: {
        question: "Una caja mide 3 m de largo, 2 m de ancho y 2 m de alto. ¿Cuál es su volumen?",
        options: ["7 m³", "12 m³", "24 m³"],
        why: "El volumen es largo × ancho × alto: 3 × 2 × 2 = 12 metros cúbicos. Sumar los lados (7) es un despiste frecuente.",
      },
    },
  },
};
