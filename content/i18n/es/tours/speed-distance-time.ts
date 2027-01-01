import type { TourText } from "../../types";

export const speedDistanceTime: TourText = {
  title: "Rapidez, distancia y tiempo",
  blurb: "¿Qué tan rápido es rápido? La rapidez es cuánto avanza algo cada segundo. Calcúlala, compárala y halla la rapidez media de un viaje real.",
  simplifications: ["Carretera recta y plana", "Los coches arrancan ya a toda velocidad", "El viaje de la rapidez media es inventado"],
  steps: {
    what: {
      title: "¿Qué tan rápido va?",
      alt: "Un coche avanza por una carretera recta marcada cada 10 m. Una flecha azul muestra su rapidez, y deja un punto cada segundo.",
      beats: ["La rapidez te dice qué tan rápido se mueve algo.", "Es cuánto avanza en cada segundo.", "Este coche avanza 10 metros cada segundo. La flecha azul muestra su rapidez."],
      terms: [{ word: "rapidez", meaning: "Cuánto avanza algo en cada segundo (o en cada hora). Se mide en metros por segundo, m/s." }],
      example: "Cuando caminas, avanzas unos 1,4 metros cada segundo. Un coche en la autopista avanza unos 30.",
    },
    see: {
      title: "Huecos iguales, rapidez constante",
      alt: "El coche deja un punto cada segundo. Todos los puntos están a 10 m unos de otros, así que su rapidez no cambia.",
      beats: ["Cada segundo, el coche deja un punto en la carretera.", "Los puntos están a la misma distancia: 10 metros.", "Distancias iguales en tiempos iguales significan una rapidez constante."],
      terms: [{ word: "rapidez constante", meaning: "Avanzar la misma distancia en cada segundo. También se dice rapidez uniforme." }],
    },
    farther: {
      title: "Más rápido llega más lejos",
      alt: "Dos coches salen a la vez. El rápido avanza 10 m cada segundo y el lento 5 m, así que a los 6 segundos el rápido ha ido el doble de lejos.",
      beats: ["Dos coches salen a la vez.", "El coche rápido avanza 10 metros cada segundo; el lento, solo 5.", "En el mismo tiempo, el coche rápido llega el doble de lejos."],
    },
    sooner: {
      title: "Más rápido tarda menos",
      alt: "Los dos coches van hasta una línea a 40 m. El rápido llega a los 4 segundos; el lento tarda 8 segundos.",
      beats: ["Ahora los dos coches van hasta una línea a 40 metros.", "El coche rápido llega en 4 segundos.", "El lento tarda 8 segundos: el doble de tiempo para el mismo viaje."],
    },
    average: {
      title: "Rapidez media",
      alt: "Un coche acelera y luego frena hasta pararse. Sus puntos están juntos al principio y al final, y separados en el medio. Recorre 60 m en 10 segundos.",
      beats: ["En los viajes reales se acelera y se frena.", "Mira los huecos: pequeños al principio, grandes en el medio y pequeños al final.", "El coche recorre 60 metros en 10 segundos: una media de 6 metros cada segundo."],
      terms: [{ word: "rapidez media", meaning: "La distancia total dividida entre el tiempo total. Es la rapidez constante que haría el mismo viaje en el mismo tiempo." }],
      misconception: {
        wrong: "La rapidez media es lo más rápido que fue el coche.",
        right: "La rapidez máxima de este coche es de 9 metros por segundo, pero su media es solo 6. Fue lento al principio y al final.",
      },
    },
    law: {
      title: "Rapidez es distancia entre tiempo",
      alt: "El coche recorre 60 m en 6 segundos con una rapidez constante de 10 m/s.",
      beats: ["Para hallar una rapidez, divide la distancia entre el tiempo que tardó.", "Este coche recorre 60 metros en 6 segundos.", "60 entre 6 es 10, así que su rapidez es de 10 metros por segundo."],
      law: {
        words: "La rapidez es la distancia recorrida dividida entre el tiempo que tardó. En un viaje con rapidez cambiante, da la rapidez media.",
        spoken: "v es igual a d dividido entre t.",
        note: "Al revés, la misma regla da una distancia (d = v × t) o un tiempo (t = d ÷ v). 1 m/s son 3,6 km/h.",
        symbols: [
          { name: "Rapidez", unit: "metros por segundo (m/s)", meaning: "Cuánto avanza en cada segundo." },
          { name: "Distancia", unit: "metros (m)", meaning: "Cuánto recorrió: lo muestran los puntos." },
          { name: "Tiempo", unit: "segundos (s)", meaning: "Cuánto tardó." },
        ],
      },
    },
    where: {
      title: "Dónde lo ves",
      alt: "Los coches rápido y lento uno al lado del otro.",
      beats: ["La rapidez, la distancia y el tiempo aparecen siempre que planeas un viaje."],
      examples: [
        { title: "Límites de velocidad", text: "Una señal de 50 significa como mucho 50 kilómetros en una hora. Son unos 14 metros cada segundo." },
        { title: "Una carrera", text: "Quien corre 100 metros en 12 segundos va a una media de algo más de 8 metros cada segundo." },
        { title: "Hora de llegada", text: "Una app de mapas divide la distancia que falta entre tu rapidez media para decirte cuándo llegarás." },
      ],
    },
    try: {
      title: "Ahora prueba tú",
      alt: "Un coche cuya rapidez y tiempo de marcha eliges tú, con la distancia que recorre.",
      beats: ["Elige la rapidez del coche y cuánto tiempo anda. Observa la distancia."],
      controls: { v: { label: "Rapidez" }, t: { label: "Tiempo de marcha" } },
      suggestion: "Deja el mismo tiempo y duplica la rapidez. ¿Qué le pasa a la distancia?",
      goals: ["Haz que el coche recorra exactamente 60 m.", "Ve lo bastante rápido para recorrer 100 m en menos de 8 s."],
    },
    recap: {
      title: "Repaso",
      alt: "El coche que acelera y frena, recorriendo 60 m en 10 segundos.",
      beats: ["Tres cosas para recordar."],
      takeaways: [
        "La rapidez es cuánto avanza algo cada segundo, en metros por segundo (m/s).",
        "La rapidez es la distancia dividida entre el tiempo: v = d ÷ t.",
        "La rapidez media es la distancia total entre el tiempo total, no la rapidez máxima.",
      ],
      quiz: {
        question: "Una bici recorre 30 m en 6 s. ¿Cuál es su rapidez media?",
        options: ["5 m/s", "36 m/s", "180 m/s"],
        why: "La rapidez es la distancia entre el tiempo: 30 metros ÷ 6 segundos = 5 metros cada segundo.",
      },
    },
  },
};
