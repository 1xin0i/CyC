import { describe, expect, it } from 'vitest';
import { BALANCE_POR_DEFECTO, danioContraArmadura, validarBalance, type Balance } from './balance';
import {
  aplicarAtaqueJugador,
  ataquesEnemigos,
  calcularDanio,
  crearEnemigo,
  crearJugador,
} from './combate';
import { crearRng } from './rng';
import type { Sala } from './tipos';

const conCap: Balance = { ...BALANCE_POR_DEFECTO, armorHalfCap: true };
const conHp = (m1: number, m2: number, m3: number): Balance => ({
  ...BALANCE_POR_DEFECTO,
  multiplicadorHpEnemigos: { 1: m1, 2: m2, 3: m3 },
});

describe('balance por defecto = reglas del manual', () => {
  it('sin armorHalfCap y con multiplicadores en 1', () => {
    expect(BALANCE_POR_DEFECTO).toEqual({
      armorHalfCap: false,
      multiplicadorHpEnemigos: { 1: 1, 2: 1, 3: 1 },
    });
  });
});

describe('armorHalfCap', () => {
  it('apagado: DMG − ARM, mínimo 1', () => {
    expect(danioContraArmadura(7, 6, BALANCE_POR_DEFECTO)).toBe(1);
  });

  it('prendido: nunca menos de la mitad del DMG, redondeada para abajo', () => {
    expect(danioContraArmadura(7, 6, conCap)).toBe(3); // ⌊7/2⌋ = 3 > 7 − 6 = 1
    expect(danioContraArmadura(8, 8, conCap)).toBe(4);
  });

  it('prendido: si DMG − ARM es mayor que la mitad, gana DMG − ARM', () => {
    expect(danioContraArmadura(14, 2, conCap)).toBe(12);
  });

  it('prendido: mínimo 1 aunque la mitad redondee a 0', () => {
    expect(danioContraArmadura(1, 5, conCap)).toBe(1);
  });

  it('se aplica al DMG de cualquier ataque, sin tocar fallo ni crítico', () => {
    // dado 2 + ATK 3 = 5 contra ARM 5
    expect(calcularDanio(2, 3, 3, 5).danio).toBe(1);
    expect(calcularDanio(2, 3, 3, 5, conCap).danio).toBe(2);
    expect(calcularDanio(2, 1, 3, 5, conCap)).toEqual({ danio: 0, resultado: 'fallo' });
    expect(calcularDanio(2, 6, 3, 5, conCap)).toEqual({ danio: 5, resultado: 'critico' });
  });

  it('llega hasta la fase de enemigos y al ataque de jugador vía opciones', () => {
    const sala: Sala = {
      jugadores: [crearJugador('p', 'paladin')], // ARM 6, ATK 2
      enemigos: [crearEnemigo('e', 'comun3', 1)], // ARM 4, ATK 4
    };
    // Con la misma semilla salen los mismos dados: solo cambia la regla.
    // Buscamos una semilla con golpe normal (sin fallo ni crítico) para ver el piso.
    let probados = 0;
    for (let semilla = 0; semilla < 50; semilla++) {
      const sin = ataquesEnemigos(sala, crearRng(semilla)).eventos[0];
      const con = ataquesEnemigos(sala, crearRng(semilla), { balance: conCap }).eventos[0];
      if (sin?.tipo !== 'ataqueEnemigo' || con?.tipo !== 'ataqueEnemigo') throw new Error();
      if (sin.resultado !== 'normal') continue;
      probados++;
      const dmg = sin.dadoDanio + 4;
      expect(sin.danio).toBe(Math.max(1, dmg - 6));
      expect(con.danio).toBe(Math.max(1, dmg - 6, Math.floor(dmg / 2)));
    }
    expect(probados).toBeGreaterThan(20);

    // Paladín: dado 2 + ATK 2 = 4 contra ARM 4 → 1 sin regla, 2 con regla (⌊4/2⌋).
    expect(aplicarAtaqueJugador(sala, 'p', 'e', 2, 3).eventos[0]).toMatchObject({ danio: 1 });
    const ataque = aplicarAtaqueJugador(sala, 'p', 'e', 2, 3, { balance: conCap });
    expect(ataque.eventos[0]).toMatchObject({ danio: 2 });
  });
});

describe('multiplicadorHpEnemigos', () => {
  it('multiplica el HP del nivel en que aparece el enemigo', () => {
    const e = crearEnemigo('e', 'comun1', 2, conHp(1, 1.5, 1)); // 48 × 1.5
    expect([e.vida, e.vidaMax]).toEqual([72, 72]);
  });

  it('solo usa el multiplicador de su nivel', () => {
    expect(crearEnemigo('e', 'comun1', 1, conHp(1, 2, 3)).vidaMax).toBe(32);
    expect(crearEnemigo('e', 'comun1', 3, conHp(1, 2, 3)).vidaMax).toBe(162);
  });

  it('redondea para abajo, mínimo 1', () => {
    expect(crearEnemigo('e', 'comun1', 2, conHp(1, 1.3, 1)).vidaMax).toBe(62); // 62,4
    expect(crearEnemigo('e', 'boss3', 1, conHp(0.01, 1, 1)).vidaMax).toBe(1);
  });

  it('no cambia ARM ni ATK', () => {
    const e = crearEnemigo('e', 'comun1', 2, conHp(1, 3, 1));
    expect([e.arm, e.atk]).toEqual([3, 8]);
  });

  it('el oro al morir sigue al HP máximo multiplicado', () => {
    const sala: Sala = {
      jugadores: [crearJugador('j', 'mago')],
      enemigos: [{ ...crearEnemigo('e', 'comun1', 1, conHp(2, 1, 1)), vida: 1 }],
    };
    const r = aplicarAtaqueJugador(sala, 'j', 'e', 3, 3);
    expect(r.sala.jugadores[0]?.oro).toBe(64);
  });

  it('rechaza multiplicadores 0, negativos o no numéricos', () => {
    expect(() => validarBalance(conHp(1, 0, 1))).toThrow();
    expect(() => validarBalance(conHp(-1, 1, 1))).toThrow();
    expect(() => crearEnemigo('e', 'comun1', 1, conHp(NaN, 1, 1))).toThrow();
  });
});
