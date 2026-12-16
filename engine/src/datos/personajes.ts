import type { DefinicionPersonaje } from '../tipos';

// Tabla "Personajes" del manual (reglas v2).
// `as const satisfies` valida la forma contra el tipo y a la vez conserva las
// claves literales, para que IdPersonaje sea 'alquimista' | 'barbaro' | ...
export const PERSONAJES = {
  // DPS:
  barbaro: {
    nombre: 'Bárbaro',
    stats: { hp: 26, arm: 1, atk: 8 },
    habilidad: '',
    tipoHabilidad: 'pasiva',
  },
  mago: {
    nombre: 'Mago',
    stats: { hp: 25, arm: 0, atk: 9 },
    habilidad: '',
    tipoHabilidad: 'activa',
  },
  hechicera: {
    nombre: 'Hechicera',
    stats: { hp: 28, arm: 0, atk: 8 },
    habilidad: '',
    tipoHabilidad: 'pasiva',
  },
  //Well-rounded
  invocador: {
    nombre: 'Invocador',
    stats: { hp: 32, arm: 2, atk: 6 },
    habilidad: '',
    tipoHabilidad: 'pasiva',
  },
  nigromante: {
    nombre: 'Nigromante',
    stats: { hp: 35, arm: 1, atk: 6 },
    habilidad:
      '',
    tipoHabilidad: 'pasiva',
  },
  warlock: {
    nombre: 'Warlock',
    stats: { hp: 36, arm: 2, atk: 5 },
    habilidad: '',
    tipoHabilidad: 'pasiva',
  },
  //Tanque:
  druida: {
    nombre: 'Druida',
    stats: { hp: 45, arm: 2, atk: 3 },
    habilidad: '',
    tipoHabilidad: 'activa',
  },
  paladin: {
    nombre: 'Paladín',
    stats: { hp: 33, arm: 6, atk: 2 },
    habilidad: '',
    tipoHabilidad: 'pasiva',
  },
  //Support:
  clerigo: {
    nombre: 'Clérigo',
    stats: { hp: 44, arm: 2, atk: 2 },
    habilidad:
      '',
    tipoHabilidad: 'activa',
  },
  bardo: {
    nombre: 'Bardo',
    stats: { hp: 34, arm: 1, atk: 4 },
    habilidad:
      '',
    tipoHabilidad: 'pasiva',
  },
  alquimista: {
    nombre: 'Alquimista',
    stats: { hp: 36, arm: 2, atk: 3 },
    habilidad:
      '',
    tipoHabilidad: 'pasiva',
  },
} as const satisfies Record<string, DefinicionPersonaje>;

export type IdPersonaje = keyof typeof PERSONAJES;
