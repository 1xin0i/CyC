// Constantes de balance: perillas para probar variantes de las reglas sin
// tocar el resto del motor. Los valores por defecto son las reglas del manual.
//
// Se pasan como parámetro a las funciones de combate (no son una variable
// global modificable): así dos simulaciones con balances distintos pueden
// correr a la vez sin pisarse, y las funciones siguen siendo puras. Más
// adelante el Balance va a vivir dentro del estado de la partida.

import type { NivelMazmorra } from './tipos';

export interface Balance {
  /**
   * Si es true, el daño recibido nunca baja de la mitad del DMG del atacante
   * (jugador o enemigo), redondeado para abajo, mínimo 1.
   * Daño = max(DMG − ARM, ⌊DMG / 2⌋, 1). No es regla del manual: propuesta.
   */
  readonly armorHalfCap: boolean;
  /**
   * HP de los enemigos = HP de la tabla × multiplicador del nivel en que
   * aparecen, redondeado para abajo, mínimo 1. El oro que dan al morir sigue
   * siendo su HP máximo, así que también se multiplica.
   */
  readonly multiplicadorHpEnemigos: Readonly<Record<NivelMazmorra, number>>;
}

export const BALANCE_POR_DEFECTO: Balance = {
  armorHalfCap: false,
  multiplicadorHpEnemigos: { 1: 1.0, 2: 1.0, 3: 1.0 },
};

/** Tira un error si algún valor no tiene sentido (ej. multiplicador 0 o negativo). */
export function validarBalance(balance: Balance): void {
  for (const [nivel, m] of Object.entries(balance.multiplicadorHpEnemigos)) {
    if (!Number.isFinite(m) || m <= 0) {
      throw new Error(`Multiplicador de HP del nivel ${nivel} inválido: ${m}`);
    }
  }
}

/**
 * Daño de un golpe que acierta y NO ignora la armadura.
 * Manual: DMG − ARM, mínimo 1. Con armorHalfCap, nunca menos de ⌊DMG / 2⌋.
 */
export function danioContraArmadura(dmg: number, arm: number, balance: Balance): number {
  const piso = balance.armorHalfCap ? Math.floor(dmg / 2) : 0;
  return Math.max(1, dmg - arm, piso);
}
