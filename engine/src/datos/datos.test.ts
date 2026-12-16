import { describe, expect, it } from 'vitest';
import { ENEMIGOS } from './enemigos';
import { PERSONAJES } from './personajes';

describe('personajes', () => {
  it('son 11', () => {
    expect(Object.keys(PERSONAJES)).toHaveLength(11);
  });

  it('coinciden con la tabla del manual', () => {
    const tabla = Object.fromEntries(
      Object.values(PERSONAJES).map((p) => [p.nombre, [p.stats.hp, p.stats.arm, p.stats.atk]]),
    );
    expect(tabla).toEqual({
      // DPS
      Bárbaro: [26, 1, 8],
      Mago: [25, 0, 9],
      Hechicera: [28, 0, 8],
      // Balanceados
      Invocador: [32, 2, 6],
      Nigromante: [35, 1, 6],
      Warlock: [36, 2, 5],
      // Tanques
      Druida: [45, 2, 3],
      Paladín: [33, 6, 2],
      // Support
      Clérigo: [44, 2, 2],
      Bardo: [34, 1, 4],
      Alquimista: [36, 2, 3],
    });
  });
});

describe('enemigos', () => {
  it('son 6 comunes y 3 bosses', () => {
    const valores = Object.values(ENEMIGOS);
    expect(valores.filter((e) => e.tipo === 'comun')).toHaveLength(6);
    expect(valores.filter((e) => e.tipo === 'boss')).toHaveLength(3);
  });

  it('coinciden con la tabla del manual (HP / ARM / ATK por nivel)', () => {
    const tabla = Object.fromEntries(
      Object.values(ENEMIGOS).map((e) => [
        e.nombre,
        ([1, 2, 3] as const).map((n) => `${e.stats[n].hp}/${e.stats[n].arm}/${e.stats[n].atk}`),
      ]),
    );
    expect(tabla).toEqual({
      'Común 1': ['32/2/6', '48/3/8', '54/3/10'],
      'Común 2': ['21/2/8', '32/3/10', '40/3/12'],
      'Común 3': ['23/4/4', '35/5/6', '44/5/8'],
      'Común 4': ['21/1/7', '32/2/9', '40/2/11'],
      'Común 5': ['34/0/5', '51/1/7', '65/1/9'],
      'Común 6': ['16/3/4', '24/4/6', '30/4/8'],
      'Boss 1': ['40/1/6', '56/1/8', '68/2/9'],
      'Boss 2': ['30/0/8', '42/0/10', '51/1/11'],
      'Boss 3': ['24/3/11', '30/4/13', '38/4/13'],
    });
  });
});
