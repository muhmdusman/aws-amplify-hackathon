import type { TourText } from "../../types";

export const simplePendulum: TourText = {
  title: "El péndulo simple",
  blurb: "¿Qué fija el tiempo de una oscilación? La longitud y la gravedad. El peso de la bola no influye, y las oscilaciones grandes tuercen la regla.",
  simplifications: ["El hilo no se estira, no hay resistencia del aire", "La masa se trata como un punto"],
  steps: {
    what: {
      title: "¿Qué es un péndulo?",
      alt: "Una pesa colgada de un hilo cuelga de un soporte y oscila suavemente. Las etiquetas señalan el pivote, el hilo y la bola.",
      beats: ["Un péndulo es una bola pesada colgada de un hilo. Oscila de un lado a otro.", "La bola pesada del extremo cuelga de un punto fijo, el pivote.", "El péndulo oscila de forma regular, una y otra vez, mientras nada lo detenga."],
      terms: [
        { word: "péndulo", meaning: "Un objeto pesado colgado de un hilo o una varilla que oscila de un lado a otro." },
        { word: "bola", meaning: "La pieza pesada del extremo de un péndulo. También se llama masa pendular." },
        { word: "pivote", meaning: "El punto fijo del que cuelga el péndulo." },
      ],
      example: "Un columpio del parque es un péndulo. También lo es la varilla larga que oscila dentro de un reloj de pie antiguo.",
    },
    see: {
      title: "Míralo oscilar",
      alt: "El péndulo oscila a izquierda y derecha siguiendo un arco discontinuo. Un contador muestra el número de oscilaciones y el tiempo de cada una.",
      beats: ["Apartamos un poco la bola hacia un lado y la soltamos.", "Oscila hasta el otro lado y luego vuelve.", "Una oscilación completa, ida y vuelta, tarda siempre lo mismo. Ese tiempo es el periodo."],
      terms: [{ word: "periodo", meaning: "El tiempo de una oscilación completa, ida y vuelta." }],
    },
    gravity: {
      title: "La gravedad la hace volver",
      alt: "Una flecha roja muestra la gravedad tirando de la bola hacia abajo. Otra flecha roja muestra la parte de ese tirón a lo largo de la trayectoria, hacia el centro.",
      beats: ["La gravedad tira de la bola hacia abajo. Ese tirón es el peso de la bola.", "Cuando la bola está apartada, parte de ese tirón actúa a lo largo de su camino, de vuelta hacia el centro.", "Cuanto más apartada está la bola, más fuerte es ese tirón de vuelta."],
      terms: [{ word: "peso", meaning: "El tirón de la gravedad sobre un objeto." }],
    },
    overshoot: {
      title: "Se pasa del centro",
      alt: "Una flecha azul muestra la velocidad de la bola: la más larga en el punto más bajo, cero en cada extremo.",
      beats: ["Al bajar hacia el centro, la bola acelera. La flecha azul crece.", "Es más rápida en el punto más bajo, así que no puede pararse allí. Se pasa.", "Al otro lado, la gravedad la frena hasta que se para un instante. Luego vuelve."],
    },
    mass: {
      title: "Pesada o ligera: la misma oscilación",
      alt: "Dos péndulos con hilos iguales oscilan juntos, al mismo ritmo. Una bola es veinte veces más pesada que la otra.",
      beats: ["Estas dos bolas cuelgan de hilos iguales. Una es veinte veces más pesada.", "Oscilan juntas, al mismo ritmo. La masa no cambia el periodo.", "La gravedad tira más de la bola pesada. Pero a la bola pesada también le cuesta más acelerar.", "Los dos efectos se compensan exactamente."],
      misconception: {
        wrong: "Una bola más pesada oscila más rápido.",
        right: "El periodo no depende de la masa de la bola. Una bola pesada recibe un tirón mayor, pero también tiene más inercia, y las dos cosas se compensan.",
      },
    },
    length: {
      title: "Un hilo más largo oscila más despacio",
      alt: "Un péndulo con un hilo de 0,5 m oscila dos veces por cada oscilación de un péndulo con un hilo de 2 m.",
      beats: ["Ahora los hilos son distintos: 0,5 m y 2 m.", "El péndulo largo tarda el doble en cada oscilación.", "¿Por qué? Con el mismo ángulo, la gravedad tira de las dos bolas igual de fuerte. Pero la del largo tiene más camino que recorrer.", "Cuatro veces la longitud da el doble de periodo."],
    },
    "gravity-strength": {
      title: "Con menos gravedad oscila más despacio",
      alt: "Dos péndulos iguales, uno en la Tierra y otro en la Luna. El de la Luna oscila mucho más despacio.",
      beats: ["Mismo hilo, pero un péndulo está en la Luna, donde la gravedad es unas seis veces más débil.", "Al péndulo de la Luna lo hace volver un tirón más suave, así que oscila más despacio.", "Su periodo es unas dos veces y media más largo."],
    },
    law: {
      title: "La regla del péndulo",
      alt: "El péndulo oscilando, con la longitud del hilo y el tirón de la gravedad resaltados al leer cada símbolo.",
      beats: ["Junta la longitud y la gravedad y obtienes una sola regla.", "En ella no aparece la masa.", "El signo igual ondulado significa «casi igual». La regla funciona mejor con oscilaciones pequeñas."],
      law: {
        words: "Con oscilaciones pequeñas, el periodo solo depende de la longitud del hilo y de la intensidad de la gravedad. No depende de la masa de la bola.",
        spoken: "T es aproximadamente dos pi por la raíz cuadrada de L entre g.",
        note: "≈ significa «casi igual». Para oscilaciones de menos de unos 15°, la regla acierta con menos de medio por ciento de error.",
        symbols: [
          { name: "Periodo", unit: "segundos (s)", meaning: "El tiempo de una oscilación completa, ida y vuelta." },
          { name: "Longitud", unit: "metros (m)", meaning: "Desde el pivote hasta el centro de la bola." },
          { name: "Intensidad de la gravedad", unit: "newtons por kilogramo (N/kg)", meaning: "Unos 9,8 en la Tierra y 1,6 en la Luna." },
          { name: "Pi", unit: "sin unidad", meaning: "El número de los círculos, alrededor de 3,14." },
        ],
      },
    },
    "big-swings": {
      title: "Solo para oscilaciones pequeñas",
      alt: "Una gráfica de cuánto más tarda una oscilación real que lo que dice la regla, frente al ángulo. La regla es una línea discontinua plana en cero; la del péndulo real sube al crecer la oscilación.",
      beats: ["La regla supone oscilaciones pequeñas. ¿Qué pasa con las grandes?", "Esta gráfica muestra cuánto más tarda una oscilación real que lo que dice la regla. La línea discontinua plana es la regla.", "Hasta unos 15°, coinciden con menos de medio por ciento de diferencia. A 60°, una oscilación real tarda un 7% más."],
    },
    where: {
      title: "Dónde lo ves",
      alt: "Un péndulo corto y uno largo oscilando a distinto ritmo.",
      beats: ["Una oscilación regular hace útil al péndulo."],
      examples: [
        { title: "Relojes de péndulo", text: "Un reloj cuenta las oscilaciones de su péndulo para medir el tiempo. Subir o bajar la masa ajusta el reloj." },
        { title: "Columpios", text: "Las cadenas largas oscilan despacio y las cortas, rápido. Quién se siente en el columpio casi no importa." },
        { title: "Metrónomos", text: "Los músicos usan un metrónomo para llevar el ritmo. Mover su pesa cambia el tiempo de cada oscilación." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un péndulo cuya longitud de hilo, masa de la bola y ángulo de oscilación eliges tú. Las lecturas comparan su periodo real con la regla.",
      beats: ["Cambia la longitud, la masa y el tamaño de la oscilación. Observa el periodo."],
      controls: { L: { label: "Longitud del hilo" }, m: { label: "Masa de la bola" }, amp: { label: "Ángulo de oscilación" } },
      suggestion: "Haz el hilo cuatro veces más largo. ¿Qué le pasa al periodo?",
      goals: ["Haz que una oscilación tarde más de 3 s.", "Haz que la regla de oscilaciones pequeñas falle en más de un 5%."],
    },
    recap: {
      title: "Repaso",
      alt: "La bola ligera y la pesada oscilando al mismo ritmo.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "El periodo es el tiempo de una oscilación completa, ida y vuelta.",
        "Un hilo más largo o una gravedad más débil alargan el periodo. La masa no cambia nada.",
        "T ≈ 2π√(L/g) funciona bien con oscilaciones pequeñas. Las grandes tardan un poco más.",
      ],
      quiz: {
        question: "Cambias la bola por otra el doble de pesada. ¿Qué le pasa al periodo?",
        options: ["Se duplica", "Se reduce a la mitad", "No cambia"],
        why: "La masa no aparece en T ≈ 2π√(L/g). El tirón mayor y la inercia mayor se compensan.",
      },
    },
  },
};
