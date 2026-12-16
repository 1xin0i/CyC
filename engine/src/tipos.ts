import type { IdEnemigo } from './datos/enemigos';
import type { IdPersonaje } from './datos/personajes';

// Tipos del motor. Separamos DEFINICIONES (datos fijos del manual, nunca cambian)
// de INSTANCIAS (lo que existe en una partida y sí cambia: vida, oro...).

/** El nivel de la mazmorra define qué fila de estadísticas usan los enemigos. */
export type NivelMazmorra = 1 | 2 | 3;

export interface Stats {
  readonly hp: number;
  readonly arm: number;
  readonly atk: number;
}

export type TipoHabilidad = 'pasiva' | 'activa';

export interface DefinicionPersonaje {
  readonly nombre: string;
  readonly stats: Stats;
  /** Texto del manual. La lógica de cada habilidad todavía no está implementada. */
  readonly habilidad: string;
  readonly tipoHabilidad: TipoHabilidad;
}

export type TipoEnemigo = 'comun' | 'boss';

export interface DefinicionEnemigo {
  readonly nombre: string;
  readonly tipo: TipoEnemigo;
  readonly stats: Readonly<Record<NivelMazmorra, Stats>>;
}

/** Un personaje dentro de una partida. */
export interface Jugador {
  readonly id: string;
  readonly personaje: IdPersonaje;
  readonly vida: number;
  /** Se guarda en la instancia porque puede cambiar (ej. Nigromante). */
  readonly vidaMax: number;
  readonly arm: number;
  readonly atk: number;
  readonly oro: number;
}

/**
 * Un enemigo en juego. Copia las stats del nivel en que apareció:
 * "Los que ya están en juego no cambian" aunque suba el nivel de la mazmorra.
 */
export interface Enemigo {
  readonly id: string;
  readonly definicion: IdEnemigo;
  readonly nivel: NivelMazmorra;
  readonly vida: number;
  readonly vidaMax: number;
  readonly arm: number;
  readonly atk: number;
}

/** Lo que el combate necesita saber de una habitación: quién está adentro. */
export interface Sala {
  readonly jugadores: readonly Jugador[];
  readonly enemigos: readonly Enemigo[];
}
