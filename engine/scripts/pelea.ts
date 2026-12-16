// Bucle de pelea compartido por los scripts de simulación.
//
// NO es el sistema de turnos del juego: es un bucle simplificado para medir
// balance. Supuestos:
// - Cada ronda juega cada jugador vivo, en orden. Al comienzo de su turno el
//   enemigo lo ataca una vez (ataquesEnemigos) y después el jugador le pega.
// - Nadie huye: el manual dice que nadie sale hasta que mueran los enemigos.
// - Sin habilidades, objetos ni pociones (todavía no existen en el motor).
// - Todos empiezan con la vida completa.

import {
  BALANCE_POR_DEFECTO,
  ataqueJugador,
  ataquesEnemigos,
  crearEnemigo,
  crearJugador,
  type Balance,
  type EstadoRng,
  type IdEnemigo,
  type IdPersonaje,
  type NivelMazmorra,
  type Sala,
} from '../src/index';

const MAX_RONDAS = 500; // red de seguridad: con daño mínimo 1 siempre termina antes

export interface Pelea {
  personajes: IdPersonaje[];
  enemigo: IdEnemigo;
  nivel: NivelMazmorra;
  victoria: boolean;
  rondas: number;
  muertos: number;
  vidaPerdida: number; // suma entre todos los jugadores
}

export function simularPelea(
  personajes: readonly IdPersonaje[],
  enemigo: IdEnemigo,
  nivel: NivelMazmorra,
  rngInicial: EstadoRng,
  balance: Balance = BALANCE_POR_DEFECTO,
): { pelea: Pelea; rng: EstadoRng } {
  const opciones = { balance };
  let rng = rngInicial;
  let sala: Sala = {
    jugadores: personajes.map((p, i) => crearJugador(`j${i}`, p)),
    enemigos: [crearEnemigo('e', enemigo, nivel, balance)],
  };
  const vidaInicial = sala.jugadores.reduce((s, j) => s + j.vida, 0);
  const ids = sala.jugadores.map((j) => j.id);

  const terminar = (victoria: boolean, rondas: number) => ({
    pelea: {
      personajes: [...personajes],
      enemigo,
      nivel,
      victoria,
      rondas,
      muertos: sala.jugadores.filter((j) => j.vida === 0).length,
      vidaPerdida: vidaInicial - sala.jugadores.reduce((s, j) => s + j.vida, 0),
    },
    rng,
  });

  for (let ronda = 1; ronda <= MAX_RONDAS; ronda++) {
    for (const id of ids) {
      if (!vivo(sala, id)) continue;

      const fase = ataquesEnemigos(sala, rng, opciones);
      sala = fase.sala;
      rng = fase.rng;
      if (sala.jugadores.every((j) => j.vida === 0)) return terminar(false, ronda);
      if (!vivo(sala, id)) continue;

      const ataque = ataqueJugador(sala, id, 'e', rng, opciones);
      sala = ataque.sala;
      rng = ataque.rng;
      if (sala.enemigos[0]?.vida === 0) return terminar(true, ronda);
    }
  }
  throw new Error('La pelea no terminó: revisar el motor');
}

function vivo(sala: Sala, id: string): boolean {
  return (sala.jugadores.find((j) => j.id === id)?.vida ?? 0) > 0;
}

/** Arma una tabla alineada: primera columna a la izquierda, el resto a la derecha. */
export function formatearTabla(encabezado: string[], filas: string[][]): string[] {
  const anchos = encabezado.map((h, i) => Math.max(h.length, ...filas.map((f) => f[i]!.length)));
  const linea = (celdas: string[]) =>
    '| ' +
    celdas.map((c, i) => (i === 0 ? c.padEnd(anchos[i]!) : c.padStart(anchos[i]!))).join(' | ') +
    ' |';
  return [
    linea(encabezado),
    '|' + anchos.map((a, i) => (i === 0 ? '-'.repeat(a + 2) : '-'.repeat(a + 1) + ':')).join('|') + '|',
    ...filas.map(linea),
  ];
}

export function imprimirTabla(titulo: string, encabezado: string[], filas: string[][]): void {
  console.log(`\n### ${titulo}\n`);
  for (const l of formatearTabla(encabezado, filas)) console.log(l);
}

/** Imprime varias tablas una al lado de la otra, cada una con su título arriba. */
export function imprimirLadoALado(
  titulo: string,
  tablas: { titulo: string; lineas: string[] }[],
  separacion = '   ',
): void {
  const anchos = tablas.map((t) => Math.max(t.titulo.length, ...t.lineas.map((l) => l.length)));
  const alto = Math.max(...tablas.map((t) => t.lineas.length));
  console.log(`\n### ${titulo}\n`);
  console.log(tablas.map((t, i) => t.titulo.padEnd(anchos[i]!)).join(separacion).trimEnd());
  for (let fila = 0; fila < alto; fila++) {
    console.log(
      tablas.map((t, i) => (t.lineas[fila] ?? '').padEnd(anchos[i]!)).join(separacion).trimEnd(),
    );
  }
}
