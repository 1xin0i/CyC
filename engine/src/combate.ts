// Combate jugador contra enemigos (manual, sección "Combate").
// Todas las funciones son puras: reciben una Sala y devuelven una Sala nueva,
// sin modificar la original.

import { BALANCE_POR_DEFECTO, danioContraArmadura, validarBalance, type Balance } from './balance';
import { elegirPonderado, tirarD6 } from './dados';
import { ENEMIGOS, type IdEnemigo } from './datos/enemigos';
import { PERSONAJES, type IdPersonaje } from './datos/personajes';
import type { EstadoRng } from './rng';
import type { Enemigo, Jugador, NivelMazmorra, Sala } from './tipos';

// ---------------------------------------------------------------------------
// Creación de instancias
// ---------------------------------------------------------------------------

export function crearJugador(id: string, personaje: IdPersonaje): Jugador {
  const { hp, arm, atk } = PERSONAJES[personaje].stats;
  return { id, personaje, vida: hp, vidaMax: hp, arm, atk, oro: 0 };
}

/**
 * Copia las stats del nivel actual: si después sube el nivel, este enemigo no cambia.
 * El HP se multiplica por balance.multiplicadorHpEnemigos[nivel] (para abajo, mínimo 1).
 */
export function crearEnemigo(
  id: string,
  definicion: IdEnemigo,
  nivel: NivelMazmorra,
  balance: Balance = BALANCE_POR_DEFECTO,
): Enemigo {
  validarBalance(balance);
  const { hp: hpTabla, arm, atk } = ENEMIGOS[definicion].stats[nivel];
  const hp = Math.max(1, Math.floor(hpTabla * balance.multiplicadorHpEnemigos[nivel]));
  return { id, definicion, nivel, vida: hp, vidaMax: hp, arm, atk };
}

// ---------------------------------------------------------------------------
// Puntos de extensión (habilidades y objetos todavía no existen)
// ---------------------------------------------------------------------------

/** ATK del personaje, sin modificadores. */
export function atkBase(jugador: Jugador): number {
  return jugador.atk;
}

/**
 * ATK total: personaje + objetos + bonus activos (ej. Bárbaro con vida < 10).
 * TODO: sumar modificadores cuando existan habilidades y objetos.
 * Por ahora coincide con atkBase.
 */
export function atkEfectivo(jugador: Jugador): number {
  return atkBase(jugador);
}

/**
 * Oro que recibe un jugador cuando muere un enemigo en su habitación:
 * tanto como el HP máximo del enemigo.
 * TODO: Bardo (+50%) y Corona de la avaricia (+50%), redondeando para abajo.
 */
export function oroPorMuerte(_jugador: Jugador, enemigo: Enemigo): number {
  return enemigo.vidaMax;
}

// ---------------------------------------------------------------------------
// Fórmulas (puras, sin azar)
// ---------------------------------------------------------------------------

export type ResultadoTirada = 'fallo' | 'normal' | 'critico';

/**
 * Daño de un ataque, de jugador o de enemigo: los dos tiran igual.
 * - Dado de suerte 1: falla, 0 de daño.
 * - Dado de suerte 6: crítico, ignora la armadura.
 * - Si no: DMG − ARM, mínimo 1 (con armorHalfCap, mínimo ⌊DMG / 2⌋).
 * DMG = dado de daño + ATK.
 */
export function calcularDanio(
  dadoDanio: number,
  dadoSuerte: number,
  atk: number,
  armObjetivo: number,
  balance: Balance = BALANCE_POR_DEFECTO,
): { danio: number; resultado: ResultadoTirada } {
  validarD6(dadoDanio);
  validarD6(dadoSuerte);
  const dmg = dadoDanio + atk;
  if (dadoSuerte === 1) return { danio: 0, resultado: 'fallo' };
  if (dadoSuerte === 6) return { danio: Math.max(1, dmg), resultado: 'critico' };
  return { danio: danioContraArmadura(dmg, armObjetivo, balance), resultado: 'normal' };
}

function validarD6(valor: number): void {
  if (!Number.isInteger(valor) || valor < 1 || valor > 6) {
    throw new Error(`Un D6 va de 1 a 6, llegó ${valor}`);
  }
}

// ---------------------------------------------------------------------------
// Eventos: el registro de lo que pasó, para mostrarlo en la UI o depurar
// ---------------------------------------------------------------------------

export type EventoCombate =
  | {
      tipo: 'ataqueEnemigo';
      enemigoId: string;
      objetivoId: string;
      dadoDanio: number;
      dadoSuerte: number;
      resultado: ResultadoTirada;
      danio: number;
    }
  | {
      tipo: 'ataqueJugador';
      jugadorId: string;
      enemigoId: string;
      dadoDanio: number;
      dadoSuerte: number;
      resultado: ResultadoTirada;
      danio: number;
    }
  | { tipo: 'muerteJugador'; jugadorId: string; enemigoId: string }
  | { tipo: 'muerteEnemigo'; enemigoId: string; jugadorId: string }
  | { tipo: 'oro'; jugadorId: string; cantidad: number; enemigoId: string };

export interface ResultadoCombate {
  readonly sala: Sala;
  readonly rng: EstadoRng;
  readonly eventos: readonly EventoCombate[];
}

export interface OpcionesCombate {
  /**
   * Peso de cada jugador al sortear a quién ataca un enemigo.
   * Por defecto atkEfectivo (con modificadores); se puede pasar atkBase para comparar.
   */
  readonly pesoObjetivo?: (jugador: Jugador) => number;
  /** Variantes de reglas. Por defecto, las del manual. */
  readonly balance?: Balance;
}

const estaVivo = (x: { vida: number }): boolean => x.vida > 0;

// ---------------------------------------------------------------------------
// Fase de enemigos
// ---------------------------------------------------------------------------

/**
 * Se resuelve al comienzo del turno de cada jugador que esté en la sala.
 * Cada enemigo vivo ataca una vez a un jugador vivo de la sala, elegido al
 * azar con probabilidad ATK / suma de ATKs, y tira dado de daño y dado de
 * suerte (en ese orden) igual que un jugador. Si un enemigo mata a alguien,
 * los siguientes eligen solo entre los que siguen vivos.
 */
export function ataquesEnemigos(
  sala: Sala,
  rng: EstadoRng,
  opciones: OpcionesCombate = {},
): ResultadoCombate {
  const peso = opciones.pesoObjetivo ?? atkEfectivo;
  const balance = opciones.balance ?? BALANCE_POR_DEFECTO;
  let jugadores = sala.jugadores;
  let estado = rng;
  const eventos: EventoCombate[] = [];

  for (const enemigo of sala.enemigos.filter(estaVivo)) {
    const vivos = jugadores.filter(estaVivo);
    if (vivos.length === 0) break;

    const eleccion = elegirPonderado(estado, vivos, peso);
    const dadoDanio = tirarD6(eleccion.rng);
    const dadoSuerte = tirarD6(dadoDanio.rng);
    estado = dadoSuerte.rng;
    const objetivo = eleccion.valor;

    const { danio, resultado } = calcularDanio(
      dadoDanio.valor,
      dadoSuerte.valor,
      enemigo.atk,
      objetivo.arm,
      balance,
    );
    const vida = Math.max(0, objetivo.vida - danio);
    jugadores = reemplazar(jugadores, { ...objetivo, vida });

    eventos.push({
      tipo: 'ataqueEnemigo',
      enemigoId: enemigo.id,
      objetivoId: objetivo.id,
      dadoDanio: dadoDanio.valor,
      dadoSuerte: dadoSuerte.valor,
      resultado,
      danio,
    });
    if (vida === 0) {
      eventos.push({ tipo: 'muerteJugador', jugadorId: objetivo.id, enemigoId: enemigo.id });
    }
  }

  return { sala: { ...sala, jugadores }, rng: estado, eventos };
}

// ---------------------------------------------------------------------------
// Ataque de un jugador
// ---------------------------------------------------------------------------

/** Tira dado de daño y dado de suerte (en ese orden) y aplica el ataque. */
export function ataqueJugador(
  sala: Sala,
  jugadorId: string,
  enemigoId: string,
  rng: EstadoRng,
  opciones: OpcionesCombate = {},
): ResultadoCombate {
  const dadoDanio = tirarD6(rng);
  const dadoSuerte = tirarD6(dadoDanio.rng);
  const { sala: nueva, eventos } = aplicarAtaqueJugador(
    sala,
    jugadorId,
    enemigoId,
    dadoDanio.valor,
    dadoSuerte.valor,
    opciones,
  );
  return { sala: nueva, rng: dadoSuerte.rng, eventos };
}

/**
 * Aplica un ataque con los dados ya tirados. Separado de ataqueJugador para
 * poder testear cada caso con dados fijos (y para el futuro Dado maldito).
 * Si el enemigo muere, cada jugador vivo de la sala recibe oro.
 */
export function aplicarAtaqueJugador(
  sala: Sala,
  jugadorId: string,
  enemigoId: string,
  dadoDanio: number,
  dadoSuerte: number,
  opciones: OpcionesCombate = {},
): { sala: Sala; eventos: EventoCombate[] } {
  const atacante = buscar(sala.jugadores, jugadorId, 'jugador');
  const enemigo = buscar(sala.enemigos, enemigoId, 'enemigo');
  if (!estaVivo(atacante)) throw new Error(`El jugador ${jugadorId} está muerto y no puede atacar`);
  if (!estaVivo(enemigo)) throw new Error(`El enemigo ${enemigoId} ya está muerto`);

  const { danio, resultado } = calcularDanio(
    dadoDanio,
    dadoSuerte,
    atkEfectivo(atacante),
    enemigo.arm,
    opciones.balance ?? BALANCE_POR_DEFECTO,
  );
  const vida = Math.max(0, enemigo.vida - danio);
  const enemigoGolpeado: Enemigo = { ...enemigo, vida };
  const eventos: EventoCombate[] = [
    { tipo: 'ataqueJugador', jugadorId, enemigoId, dadoDanio, dadoSuerte, resultado, danio },
  ];

  let jugadores = sala.jugadores;
  if (vida === 0) {
    eventos.push({ tipo: 'muerteEnemigo', enemigoId, jugadorId });
    jugadores = jugadores.map((j) => {
      if (!estaVivo(j)) return j;
      const cantidad = oroPorMuerte(j, enemigoGolpeado);
      eventos.push({ tipo: 'oro', jugadorId: j.id, cantidad, enemigoId });
      return { ...j, oro: j.oro + cantidad };
    });
  }

  return {
    sala: { jugadores, enemigos: reemplazar(sala.enemigos, enemigoGolpeado) },
    eventos,
  };
}

// ---------------------------------------------------------------------------
// Combate completo de un turno
// ---------------------------------------------------------------------------

/**
 * Turno de `jugadorId` en una sala con enemigos, cuando elige atacar:
 * 1. Atacan los enemigos (una vez cada uno).
 * 2. Si el jugador sigue vivo, ataca a `enemigoId`.
 *
 * Si el jugador no ataca en su turno, el sistema de turnos debería llamar solo
 * a ataquesEnemigos: los enemigos atacan igual.
 */
export function resolverCombate(
  sala: Sala,
  jugadorId: string,
  enemigoId: string,
  rng: EstadoRng,
  opciones: OpcionesCombate = {},
): ResultadoCombate {
  const fase1 = ataquesEnemigos(sala, rng, opciones);
  const atacante = buscar(fase1.sala.jugadores, jugadorId, 'jugador');
  if (!estaVivo(atacante)) return fase1;

  const fase2 = ataqueJugador(fase1.sala, jugadorId, enemigoId, fase1.rng, opciones);
  return { sala: fase2.sala, rng: fase2.rng, eventos: [...fase1.eventos, ...fase2.eventos] };
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

function buscar<T extends { id: string }>(lista: readonly T[], id: string, que: string): T {
  const item = lista.find((x) => x.id === id);
  if (!item) throw new Error(`No hay ningún ${que} con id ${id} en la sala`);
  return item;
}

function reemplazar<T extends { id: string }>(lista: readonly T[], nuevo: T): readonly T[] {
  return lista.map((x) => (x.id === nuevo.id ? nuevo : x));
}
