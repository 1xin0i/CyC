import { describe, expect, it } from 'vitest';
import {
  aplicarAtaqueJugador,
  ataquesEnemigos,
  atkBase,
  calcularDanio,
  crearEnemigo,
  crearJugador,
  resolverCombate,
} from './combate';
import { crearRng } from './rng';
import type { EventoCombate } from './combate';
import type { Jugador, Sala } from './tipos';

const jugador = (sala: Sala, id: string): Jugador => {
  const j = sala.jugadores.find((x) => x.id === id);
  if (!j) throw new Error(id);
  return j;
};

describe('crear instancias', () => {
  it('el jugador arranca con vida llena y 0 de oro', () => {
    expect(crearJugador('j1', 'barbaro')).toEqual({
      id: 'j1', personaje: 'barbaro', vida: 26, vidaMax: 26, arm: 1, atk: 8, oro: 0,
    });
  });

  it('el enemigo toma las stats del nivel en que aparece', () => {
    const e = crearEnemigo('e1', 'comun1', 2);
    expect([e.vida, e.vidaMax, e.arm, e.atk, e.nivel]).toEqual([48, 48, 3, 8, 2]);
  });
});

describe('calcularDanio (jugadores y enemigos)', () => {
  it('DMG = dado de daño + ATK, menos ARM', () => {
    // 4 + 3 = 7 contra ARM 2
    expect(calcularDanio(4, 3, 3, 2)).toEqual({ danio: 5, resultado: 'normal' });
  });

  it('suerte 1: falla y no hace daño', () => {
    expect(calcularDanio(6, 1, 5, 0)).toEqual({ danio: 0, resultado: 'fallo' });
  });

  it('suerte 6: crítico, ignora la armadura', () => {
    expect(calcularDanio(4, 6, 3, 10)).toEqual({ danio: 7, resultado: 'critico' });
  });

  it('daño mínimo 1 si acierta, aunque la armadura sea mayor', () => {
    expect(calcularDanio(1, 3, 2, 20)).toEqual({ danio: 1, resultado: 'normal' });
  });

  it('rechaza dados fuera de 1..6', () => {
    expect(() => calcularDanio(0, 3, 3, 2)).toThrow();
    expect(() => calcularDanio(3, 7, 3, 2)).toThrow();
  });
});

type AtaqueEnemigo = Extract<EventoCombate, { tipo: 'ataqueEnemigo' }>;
const ataquesDe = (eventos: readonly EventoCombate[]): AtaqueEnemigo[] =>
  eventos.filter((e): e is AtaqueEnemigo => e.tipo === 'ataqueEnemigo');

describe('ataquesEnemigos', () => {
  it('cada enemigo ataca una vez; con un solo jugador, siempre a él', () => {
    const sala: Sala = {
      jugadores: [crearJugador('p', 'paladin')], // 33 HP, ARM 6
      enemigos: [crearEnemigo('a', 'comun1', 1), crearEnemigo('b', 'comun2', 1)], // ATK 6 y 8
    };
    const r = ataquesEnemigos(sala, crearRng(1));
    const ataques = ataquesDe(r.eventos);
    expect(ataques.map((a) => [a.enemigoId, a.objetivoId])).toEqual([['a', 'p'], ['b', 'p']]);
    const total = ataques.reduce((s, a) => s + a.danio, 0);
    expect(jugador(r.sala, 'p').vida).toBe(33 - total);
  });

  it('el enemigo tira dados y usa la misma fórmula que un jugador', () => {
    const sala: Sala = {
      jugadores: [crearJugador('p', 'paladin')], // ARM 6
      enemigos: [crearEnemigo('e', 'comun2', 1)], // ATK 8
    };
    const vistos = new Set<string>();
    let rng = crearRng(9);
    for (let i = 0; i < 500; i++) {
      const r = ataquesEnemigos(sala, rng);
      rng = r.rng;
      const [a] = ataquesDe(r.eventos);
      if (!a) throw new Error('sin ataque');
      expect(calcularDanio(a.dadoDanio, a.dadoSuerte, 8, 6)).toEqual({
        danio: a.danio,
        resultado: a.resultado,
      });
      vistos.add(a.resultado);
    }
    // En 500 ataques aparecen los tres resultados: el enemigo también falla y hace críticos.
    expect(vistos).toEqual(new Set(['fallo', 'normal', 'critico']));
  });

  it('elige objetivo ponderado por ATK: Bárbaro 8/12, Bardo 4/12', () => {
    const sala: Sala = {
      jugadores: [crearJugador('bardo', 'bardo'), crearJugador('barbaro', 'barbaro')],
      enemigos: [crearEnemigo('e', 'comun3', 1)],
    };
    const n = 35_000;
    let alBarbaro = 0;
    let rng = crearRng(77);
    for (let i = 0; i < n; i++) {
      const r = ataquesEnemigos(sala, rng);
      if (r.eventos[0]?.tipo === 'ataqueEnemigo' && r.eventos[0].objetivoId === 'barbaro') {
        alBarbaro++;
      }
      rng = r.rng;
    }
    // Con n = 35.000 la desviación estándar de la proporción es ~0,0024.
    // Tolerancia 0,01 ≈ 4 desviaciones: detecta un sesgo real sin fallar por azar.
    expect(Math.abs(alBarbaro / n - 8 / 12)).toBeLessThan(0.01);
  });

  it('acepta otro criterio de peso (para comparar ATK base vs. con modificadores)', () => {
    const sala: Sala = {
      jugadores: [crearJugador('bardo', 'bardo'), crearJugador('barbaro', 'barbaro')],
      enemigos: [crearEnemigo('e', 'comun3', 1)],
    };
    // Peso que solo elige al Bardo: prueba que la opción se usa de verdad.
    const soloBardo = (j: Jugador) => (j.personaje === 'bardo' ? 1 : 0);
    let rng = crearRng(3);
    for (let i = 0; i < 200; i++) {
      const r = ataquesEnemigos(sala, rng, { pesoObjetivo: soloBardo });
      expect(r.eventos[0]).toMatchObject({ objetivoId: 'bardo' });
      rng = r.rng;
    }
    // Y atkBase funciona como criterio.
    expect(() => ataquesEnemigos(sala, crearRng(1), { pesoObjetivo: atkBase })).not.toThrow();
  });

  it('si un enemigo mata a alguien, los siguientes eligen entre los vivos', () => {
    const casiMuerto: Jugador = { ...crearJugador('debil', 'mago'), vida: 1, atk: 1000 };
    const sala: Sala = {
      jugadores: [casiMuerto, crearJugador('sano', 'clerigo')],
      enemigos: [crearEnemigo('a', 'comun1', 1), crearEnemigo('b', 'comun1', 1)],
    };
    // Con ATK 1000 el primer golpe casi seguro va al débil; buscamos semillas
    // donde además acierte (con dado de suerte 1 el enemigo falla).
    let probados = 0;
    for (let semilla = 0; semilla < 50; semilla++) {
      const r = ataquesEnemigos(sala, crearRng(semilla));
      const primero = r.eventos[0];
      if (primero?.tipo !== 'ataqueEnemigo' || primero.objetivoId !== 'debil') continue;
      if (primero.danio === 0) continue;
      probados++;
      expect(r.eventos[1]).toEqual({ tipo: 'muerteJugador', jugadorId: 'debil', enemigoId: 'a' });
      expect(r.eventos[2]).toMatchObject({ tipo: 'ataqueEnemigo', enemigoId: 'b', objetivoId: 'sano' });
    }
    expect(probados).toBeGreaterThan(30);
  });

  it('la vida no baja de 0 y los enemigos muertos no atacan', () => {
    const sala: Sala = {
      jugadores: [{ ...crearJugador('j', 'mago'), vida: 2 }],
      enemigos: [
        { ...crearEnemigo('muerto', 'boss3', 3), vida: 0 },
        crearEnemigo('vivo', 'boss3', 3),
      ],
    };
    const r = ataquesEnemigos(sala, crearRng(1));
    const ataques = ataquesDe(r.eventos);
    expect(ataques).toHaveLength(1);
    expect(jugador(r.sala, 'j').vida).toBe(Math.max(0, 2 - ataques[0]!.danio));
  });

  it('no modifica la sala original', () => {
    const sala: Sala = {
      jugadores: [crearJugador('j', 'bardo')],
      enemigos: [crearEnemigo('e', 'comun1', 1)],
    };
    const copia: unknown = JSON.parse(JSON.stringify(sala));
    ataquesEnemigos(sala, crearRng(1));
    expect(sala).toEqual(copia);
  });
});

describe('aplicarAtaqueJugador', () => {
  const sala: Sala = {
    jugadores: [crearJugador('alq', 'alquimista'), crearJugador('bardo', 'bardo')],
    enemigos: [crearEnemigo('e', 'comun1', 1)], // 32 HP, ARM 2
  };

  it('aplica el daño al enemigo', () => {
    // 4 + ATK 3 − ARM 2 = 5
    const r = aplicarAtaqueJugador(sala, 'alq', 'e', 4, 3);
    expect(r.sala.enemigos[0]?.vida).toBe(27);
    expect(r.eventos).toEqual([
      { tipo: 'ataqueJugador', jugadorId: 'alq', enemigoId: 'e', dadoDanio: 4, dadoSuerte: 3, resultado: 'normal', danio: 5 },
    ]);
  });

  it('al morir el enemigo, cada jugador vivo de la sala gana su HP máximo en oro', () => {
    const herido: Sala = {
      ...sala,
      jugadores: [...sala.jugadores, { ...crearJugador('muerto', 'mago'), vida: 0 }],
      enemigos: [{ ...crearEnemigo('e', 'comun1', 1), vida: 3 }],
    };
    const r = aplicarAtaqueJugador(herido, 'alq', 'e', 4, 3);
    expect(r.sala.enemigos[0]?.vida).toBe(0);
    expect(jugador(r.sala, 'alq').oro).toBe(32);
    expect(jugador(r.sala, 'bardo').oro).toBe(32);
    expect(jugador(r.sala, 'muerto').oro).toBe(0);
    expect(r.eventos).toContainEqual({ tipo: 'muerteEnemigo', enemigoId: 'e', jugadorId: 'alq' });
  });

  it('un fallo no hace daño ni da oro', () => {
    const r = aplicarAtaqueJugador(
      { ...sala, enemigos: [{ ...crearEnemigo('e', 'comun1', 1), vida: 1 }] },
      'alq', 'e', 6, 1,
    );
    expect(r.sala.enemigos[0]?.vida).toBe(1);
    expect(jugador(r.sala, 'alq').oro).toBe(0);
  });

  it('no se puede atacar estando muerto ni a un enemigo muerto', () => {
    const conMuertos: Sala = {
      jugadores: [{ ...crearJugador('j', 'mago'), vida: 0 }, crearJugador('k', 'mago')],
      enemigos: [{ ...crearEnemigo('e', 'comun1', 1), vida: 0 }, crearEnemigo('f', 'comun1', 1)],
    };
    expect(() => aplicarAtaqueJugador(conMuertos, 'j', 'f', 3, 3)).toThrow();
    expect(() => aplicarAtaqueJugador(conMuertos, 'k', 'e', 3, 3)).toThrow();
  });
});

describe('resolverCombate', () => {
  it('los enemigos atacan primero, después el jugador', () => {
    const sala: Sala = {
      jugadores: [crearJugador('j', 'hechicera')],
      enemigos: [crearEnemigo('e', 'comun2', 1)],
    };
    const r = resolverCombate(sala, 'j', 'e', crearRng(10));
    expect(r.eventos.map((e) => e.tipo)).toEqual(['ataqueEnemigo', 'ataqueJugador']);
  });

  it('si el enemigo mata al jugador, el jugador no llega a atacar', () => {
    const sala: Sala = {
      jugadores: [{ ...crearJugador('j', 'mago'), vida: 1 }],
      enemigos: [crearEnemigo('e', 'comun1', 1)],
    };
    // Buscamos una semilla en la que el enemigo acierte (con suerte 1 falla).
    let probados = 0;
    for (let semilla = 0; semilla < 30; semilla++) {
      const r = resolverCombate(sala, 'j', 'e', crearRng(semilla));
      if (r.eventos[0]?.tipo === 'ataqueEnemigo' && r.eventos[0].danio === 0) continue;
      probados++;
      expect(r.eventos.map((e) => e.tipo)).toEqual(['ataqueEnemigo', 'muerteJugador']);
      expect(r.sala.enemigos[0]?.vida).toBe(32);
    }
    expect(probados).toBeGreaterThan(15);
  });

  it('es reproducible: misma semilla, mismo resultado', () => {
    const sala: Sala = {
      jugadores: [crearJugador('a', 'druida'), crearJugador('b', 'warlock')],
      enemigos: [crearEnemigo('e', 'boss1', 2)],
    };
    expect(resolverCombate(sala, 'a', 'e', crearRng(555))).toEqual(
      resolverCombate(sala, 'a', 'e', crearRng(555)),
    );
  });
});
