import type { DefinicionEnemigo } from '../tipos';

// Tabla "Enemigos y bosses" del manual (reglas v2). Sin nombres a propósito.
export const ENEMIGOS = {
  comun1: {
    nombre: 'Común 1',
    tipo: 'comun',
    stats: {
      1: { hp: 32, arm: 2, atk: 6 },
      2: { hp: 48, arm: 3, atk: 8 },
      3: { hp: 54, arm: 3, atk: 10 },
    },
  },
  comun2: {
    nombre: 'Común 2',
    tipo: 'comun',
    stats: {
      1: { hp: 21, arm: 2, atk: 8 },
      2: { hp: 32, arm: 3, atk: 10 },
      3: { hp: 40, arm: 3, atk: 12 },
    },
  },
  comun3: {
    nombre: 'Común 3',
    tipo: 'comun',
    stats: {
      1: { hp: 23, arm: 4, atk: 4 },
      2: { hp: 35, arm: 5, atk: 6 },
      3: { hp: 44, arm: 5, atk: 8 },
    },
  },
  comun4: {
    nombre: 'Común 4',
    tipo: 'comun',
    stats: {
      1: { hp: 21, arm: 1, atk: 7 },
      2: { hp: 32, arm: 2, atk: 9 },
      3: { hp: 40, arm: 2, atk: 11 },
    },
  },
  comun5: {
    nombre: 'Común 5',
    tipo: 'comun',
    stats: {
      1: { hp: 34, arm: 0, atk: 5 },
      2: { hp: 51, arm: 1, atk: 7 },
      3: { hp: 65, arm: 1, atk: 9 },
    },
  },
  comun6: {
    nombre: 'Común 6',
    tipo: 'comun',
    stats: {
      1: { hp: 16, arm: 3, atk: 4 },
      2: { hp: 24, arm: 4, atk: 6 },
      3: { hp: 30, arm: 4, atk: 8 },
    },
  },
  boss1: {
    nombre: 'Boss 1',
    tipo: 'boss',
    stats: {
      1: { hp: 40, arm: 1, atk: 6 },
      2: { hp: 56, arm: 1, atk: 8 },
      3: { hp: 68, arm: 2, atk: 9 },
    },
  },
  boss2: {
    nombre: 'Boss 2',
    tipo: 'boss',
    stats: {
      1: { hp: 30, arm: 0, atk: 8 },
      2: { hp: 42, arm: 0, atk: 10 },
      3: { hp: 51, arm: 1, atk: 11 },
    },
  },
  boss3: {
    nombre: 'Boss 3',
    tipo: 'boss',
    stats: {
      1: { hp: 24, arm: 3, atk: 11 },
      2: { hp: 30, arm: 4, atk: 13 },
      3: { hp: 38, arm: 4, atk: 13 },
    },
  },
} as const satisfies Record<string, DefinicionEnemigo>;

export type IdEnemigo = keyof typeof ENEMIGOS;
