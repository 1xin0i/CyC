Proyecto creado por Matias Castelo - Ayuda de Claude para definición de reglas y balanceo

# Calderones y Cataclismos — reglas v2

Juego de mazmorra para 2 a 6 jugadores donde las alianzas son casi obligatorias para sobrevivir, pero gana uno solo. Las reglas de esta versión están escritas para que una app las pueda aplicar sin interpretación: donde hay una propuesta nueva, lo dice.

## Cómo se gana

Hay tres formas de ganar, y en todas gana un único jugador:

1. **Último en pie.** Si queda un solo jugador vivo, gana.
2. **Corona del Rey Caído.** Quien da el golpe final a un Boss de nivel 3 recibe la Corona del Rey Caído, un objeto especial que no está en la pila. Gana si **empieza su turno en la Entrada** con la Corona en su inventario. Mientras la lleva, se le puede robar como cualquier otro objeto (duelo, Guantelete de la envidia), y si muere queda en la habitación donde cayó.
3. **Reliquias antiguas.** Si empezás tu turno con las 3 Reliquias antiguas en tu inventario, ganás. Robar la tercera no alcanza: hay que sobrevivir hasta tu siguiente turno.

## El mapa

La mazmorra es una grilla de habitaciones cuadradas que se arma durante la partida. Cada habitación tiene una puerta en cada lado.

- **Inicio.** Todos empiezan en la **Entrada**, una habitación vacía que no sale del mazo y siempre está en el centro de la grilla.
- **Descubrir.** Desde tu habitación elegís una puerta que dé a un lugar sin habitación. Se roba la carta de arriba del mazo de habitaciones (36 cartas, mezcladas), se coloca ahí y entrás.
- **Mazo agotado.** Cuando no quedan cartas de habitación, ya no se puede descubrir. El mapa queda como está.
- **Habitaciones limpias.** Una habitación de enemigos o de Boss pasa a contar como vacía cuando mueren todos sus enemigos.

## Turnos

Los jugadores juegan de a uno, en un orden fijo que se sortea al empezar. En su turno, cada jugador tiene **un movimiento** y **una acción**, en cualquier orden.

**Movimiento** (elegir uno):

- Moverse hasta 2 habitaciones ya descubiertas (4 con Botas).
- Descubrir 1 habitación nueva y entrar en ella.

**Acción** (elegir una):

- Atacar a un enemigo o a otro jugador.
- Comprar en la tienda, si estás en una.

Reglas que cierran el turno:

- Si atacás, el turno termina después del combate: no podés moverte ni comprar después.
- Si te movés, ya no podés volver a moverte en ese turno, aunque hayas usado menos de 2 habitaciones.
- Encontrar un objeto en una habitación de ítem gasta tu acción automáticamente.
- Al empezar tu turno se resuelven primero los efectos de "al comienzo de tu turno" (Amuleto maldito, Rubí del vacío, Reliquias) y, si estás en una habitación con enemigos, sus ataques.

El jugador del turno tiene prioridad: no existen las respuestas. Si otro jugador tiene un objeto que se puede usar fuera de su turno, su efecto se resuelve después del efecto del jugador activo.

En la app, cada turno tiene un límite configurable de 90 a 120 segundos. Si se acaba, el turno termina sin acción.

## Combate

Jugadores y enemigos atacan igual: tiran dos D6 de distinto color. El dado de daño define cuánto pegan, y el dado de suerte solo decide si fallan (1) o hacen crítico (6). Que los enemigos también tiren hace que sus estadísticas se parezcan a las de un personaje y que sus golpes tengan sorpresa. *Esto es una propuesta nueva: la versión impresa no definía si los enemigos tiraban.*

**Ataque (de un jugador o de un enemigo)**

- **DMG** = dado de daño + ATK + bonus de habilidades y objetos.
- **Daño aplicado** = DMG − ARM del objetivo, **mínimo 1**. Un golpe que acierta siempre hace algo.
- **Fallo:** si el dado de suerte sale 1, el ataque falla y no hace daño. Pasa 1 de cada 6 veces.
- **Crítico:** si el dado de suerte sale 6, el ataque ignora la armadura del objetivo.
- En las divisiones se redondea siempre para abajo.

**Ataques de los enemigos**

- **Daño:** como el de un jugador, con dado de daño + ATK del enemigo y dado de suerte. Los enemigos no tienen bonus de habilidades ni objetos.
- **Los enemigos atacan primero.** Al comienzo del turno de cada jugador que esté en su habitación, cada enemigo ataca una vez, antes de que ese jugador actúe.
- **Objetivo:** al azar entre los jugadores de la habitación, con más chances para quien tiene más ATK. La probabilidad de cada uno es su ATK total (personaje, objetos y bonus activos) dividido por la suma de los ATK de todos. Con un Bardo (ATK 4) y un Bárbaro (ATK 8), el Bárbaro recibe el golpe 8 de cada 12 veces y el Bardo 4 de cada 12. Nadie está a salvo, pero el que más pega es el que más recibe.

El ATK va de 2 a 9, así que pesa más que el dado: la diferencia entre personajes es mayor que la que puede dar una tirada. La dificultad está pensada así (porcentajes medidos con el simulador, peleando sin objetos):

- **Nivel 1:** un personaje solo le gana a un enemigo común entre el 40% y el 70% de las veces según su rol, y a un Boss entre el 7% y el 25%.
- **Nivel 2:** casi imposible solo (alrededor de 7% contra comunes, 1% contra bosses). Entre 3 jugadores se gana la mayoría de las peleas.
- **Nivel 3:** imposible solo. Entre 3 jugadores, cerca de la mitad de las peleas contra comunes y una de cada tres o cuatro contra bosses.

**Orden de un combate**

1. Ataques de los enemigos (si hay).
2. Jugadores involucrados y elección de objetivos.
3. Tirada de dados.
4. Cálculo de daño.
5. Uso de objetos y habilidades activas: primero el jugador del turno, después el resto en orden de turnos.
6. Aplicación del daño.
7. Conclusión: recompensas, muertes y fin del combate.

**Duelos entre jugadores**

1. Un jugador inicia el duelo contra otro de su habitación.
2. Cada otro jugador de la habitación decide si se une y a quién ataca. Los terceros solo pueden atacar al atacante o al defensor, nunca a otro tercero.
3. Todos tiran y calculan su daño.
4. El atacante aplica su daño primero: si mata a su objetivo, este no llega a pegar. Después pega el defensor, y después los terceros a la vez.
5. Quien perdió más vida en la ronda decide: seguir con otra ronda, o abandonar. Si abandona, el ganador le roba un objeto (si tiene) y el perdedor escapa a una habitación vecina ya descubierta.
6. El ganador recibe el Trofeo del último duelo hasta que otro jugador gane un duelo. Mientras lo tiene, gana 3 de oro al comienzo de cada uno de sus turnos.

## Habitaciones

El mazo tiene 36 habitaciones, más la Entrada, que siempre está en juego desde el comienzo.

| Tipo | Cartas | Qué pasa |
| --- | --- | --- |
| Enemigos | 10 | El primer jugador que entra hace aparecer un enemigo común al azar, con las estadísticas del nivel actual. Otros pueden entrar, pero nadie puede salir hasta que mueran todos los enemigos. Cada tercer jugador que entra hace aparecer un enemigo nuevo. Al morir, cada enemigo da a **todos** los jugadores de la habitación tanto oro como su HP máximo. |
| Ítem | 9 | La primera vez que cada jugador entra, roba una carta de la pila de objetos. Gasta su acción y no puede rechazarlo. |
| Vacía | 6 | Nada. |
| Duelo | 5 | El primer jugador que entra pierde su próximo turno. El siguiente que entra lo reta a duelo obligatoriamente. |
| Boss | 3 | Como la de enemigos, pero aparece un Boss al azar. Al morir el Boss, el nivel de la mazmorra sube 1 (máximo 3). |
| Tienda | 3 | Quien esté ahí puede comprar con su acción (ver Tienda). |

El **nivel de la mazmorra** empieza en 1 y define qué fila de estadísticas usan los enemigos que aparecen desde ese momento. Los que ya están en juego no cambian.

## Medidor de caos

La mazmorra reacciona a las peleas entre jugadores: cada traición suma caos, y el caos sube el nivel de los enemigos. Es un medidor público, visible siempre en pantalla. *Los valores son una propuesta inicial para ajustar jugando.*

| Suceso | Caos |
| --- | --- |
| Un jugador le roba un objeto a otro (duelo, Guantelete, botín) | +1 |
| Se inicia un duelo | +1 |
| Se cobra una Recompensa | +1 |
| Se activa el Rubí del vacío | +1 |
| Dos jugadores intercambian el control de sus personajes (Brazalete, Vara de la posesión) | +2 |
| Se usa la Vara del caos | +2 |
| Un jugador muere a manos de otro jugador | +3 |

Cada 10 puntos de caos, el nivel de la mazmorra sube 1, igual que al matar un Boss (máximo 3). Esto acelera el final: si el caos lleva la mazmorra al nivel 3, el próximo Boss que muera ya entrega la Corona del Rey Caído. Una mesa que se pelea mucho termina antes, y con enemigos más duros.

## Personajes

El desbalance es intencional: hay personajes claramente fuertes y otros claramente débiles, para que la mesa se una contra el que va ganando. Lo que hay que evitar es que uno fuerte gane solo sin que nadie lo pueda frenar, como pasaba con el Bárbaro.

Hay cuatro roles. Los **DPS** pegan mucho y aguantan poco. Los **balanceados** se las arreglan solos. Los **tanques** tienen mucha vida o armadura y poco ataque: sus peleas duran más y sirven para recibir golpes. Los **support** son débiles solos y sobreviven con alianzas.

*Las habilidades se están rediseñando: las de esta tabla son las anteriores y van a cambiar.*

| Personaje | Rol | HP | ARM | ATK | Habilidad | Tipo |
| --- | --- | --- | --- | --- | --- | --- |
| Bárbaro | DPS | 26 | 1 | 8 | Si su vida actual es menor a 10, +2 ATK | Pasiva |
| Mago | DPS | 25 | 0 | 9 | Puede repartir su DMG entre cualquier cantidad de objetivos | Activa |
| Hechicera | DPS | 28 | 0 | 8 | Cada ataque suyo con más de 8 de DMG le quita 2 HP | Pasiva |
| Invocador | Balanceado | 32 | 2 | 6 | Tira dos dados de daño y elige cuál usa (el de suerte va aparte) | Pasiva |
| Nigromante | Balanceado | 35 | 1 | 6 | Cuando un enemigo muere en su habitación, +2 a su HP máximo y +2 a su vida actual | Pasiva |
| Warlock | Balanceado | 36 | 2 | 5 | +3 ATK cuando ataca a otros jugadores | Pasiva |
| Druida | Tanque | 45 | 2 | 3 | Después de tirar, puede pagar 2 HP por cada +1 de DMG, tantas veces como quiera | Activa |
| Paladín | Tanque | 33 | 6 | 2 | Contra enemigos (no jugadores), su dado de daño se duplica | Pasiva |
| Clérigo | Support | 44 | 2 | 2 | Al comenzar un combate en su habitación, esté o no involucrado, elige cualquier número de jugadores: reciben +1 ARM hasta el final de ese combate | Activa |
| Bardo | Support | 34 | 1 | 4 | +50% de oro por cada enemigo que muere en su habitación. **E**n su turno puede darle oro a cualquier jugador de su habitación sin gastar acción | Pasiva |
| Alquimista | Support | 36 | 2 | 3 | Si toma una o más pociones o manzanas, +1 ARM hasta el final del próximo combate en el que participe | Pasiva |

Cambios de balance de esta versión:

- **Estadísticas reescaladas** (HP de 25 a 45, ATK de 2 a 9) para que el ATK pese más que el dado y la armadura no anule los golpes. Cada rol tiene un objetivo de victorias peleando solo contra nivel 1: DPS 60% contra comunes y 10% contra bosses, balanceados 70% y 25%, tanques 60% y 20–25%, support 40% y 10%.
- **Druida, 4 HP por +1 → 2 HP por +1.** Pagar 4 de vida por 1 de daño casi nunca convenía. Ahora puede rematar enemigos en el momento justo, que es lo que su habilidad buscaba.
- **Bardo, +50% de oro por enemigo** (la carta impresa decía +2 por jugador). Poder regalar oro sin gastar acción lo vuelve el personaje de los sobornos: débil en combate, pero fuerte comprando alianzas.

## Enemigos y bosses

Hay 6 enemigos comunes y 3 bosses, cada uno con estadísticas para los tres niveles de la mazmorra. Los enemigos no tienen nombre a propósito: cada mesa se imagina lo que quiere, sea un troll, un goblin o un humano. En la tabla van numerados.

| Enemigo | Nivel 1 (HP / ARM / ATK) | Nivel 2 | Nivel 3 |
| --- | --- | --- | --- |
| Común 1 | 32 / 2 / 6 | 48 / 3 / 8 | 54 / 3 / 10 |
| Común 2 | 21 / 2 / 8 | 32 / 3 / 10 | 40 / 3 / 12 |
| Común 3 | 23 / 4 / 4 | 35 / 5 / 6 | 44 / 5 / 8 |
| Común 4 | 21 / 1 / 7 | 32 / 2 / 9 | 40 / 2 / 11 |
| Común 5 | 34 / 0 / 5 | 51 / 1 / 7 | 65 / 1 / 9 |
| Común 6 | 16 / 3 / 4 | 24 / 4 / 6 | 30 / 4 / 8 |
| Boss 1 | 40 / 1 / 6 | 56 / 1 / 8 | 68 / 2 / 9 |
| Boss 2 | 30 / 0 / 8 | 42 / 0 / 10 | 51 / 1 / 11 |
| Boss 3 | 24 / 3 / 11 | 30 / 4 / 13 | 38 / 4 / 13 |

El Boss 3 es un cañón de vidrio: poca vida, mucho daño. En nivel 3, cuando acierta, le saca entre 12 y 19 a un personaje de ARM 2, así que matarlo rápido entre varios es la única forma segura.

## Objetos

La pila tiene 61 objetos, y los inventarios de todos están siempre a la vista. Reglas generales:

- **Usar** un objeto aplica su efecto y lo devuelve mezclado a la pila. Los objetos **permanentes** hacen efecto mientras estén en tu inventario y no se descartan.
- Los objetos se usan en tu turno y no gastan la acción. Hay dos excepciones que se usan fuera de turno: la Vara del caos y el Amuleto de protección.
- Los efectos obligatorios se aplican aunque el jugador no quiera.

| Objeto | Cant. | Efecto | Tipo |
| --- | --- | --- | --- |
| Recompensa | 7 | Al obtenerla se vota en secreto a un jugador; si hay empate, todos los empatados son objetivo. El primero que dañe a un objetivo gana 10 de oro. Las Recompensas se acumulan: si un jugador tiene varias encima, quien lo dañe primero las cobra todas | Se usa al obtenerla |
| Casco oxidado | 6 | +1 ARM. Si ya tenés uno, el nuevo vuelve a la pila | Permanente |
| Manzana | 6 | Cura 3 HP | Se usa |
| Cáliz de restauración | 5 | Cura la mitad de tu HP máximo, pero perdés tu próximo turno | Se usa |
| Amuleto maldito | 4 | Al comienzo de tu turno: pagás 3 de oro para dárselo a otro jugador, o recibís 2 de daño | Permanente, obligatorio |
| Poción de transformación | 4 | Escapás de la habitación actual a una vecina descubierta, evitando todo combate, y descartás otro objeto tuyo. Sin otro objeto no se puede usar | Se usa |
| Pergamino de teletransportación | 3 | Teletransporta a dos jugadores cualesquiera (no hace falta que seas uno de ellos) a la misma habitación descubierta, la que elijas. Si es de duelo, se enfrentan en el acto | Se usa |
| Pergamino de transmutación | 3 | Tus ataques ignoran la armadura hasta el final del turno | Se usa |
| Daga maldita | 3 | +2 ATK. Cada ataque tuyo que quita vida te quita 1 HP | Permanente |
| Amuleto de protección | 2 | Cuando te atacan, desvía ese daño a otro jugador de la habitación que no te esté atacando. Requiere al menos 3 personajes en la habitación | Se usa, fuera de turno |
| Farol sombrío | 2 | Cambiás un objeto tuyo (puede ser el Farol) por uno nuevo de la pila, pero aparece un enemigo en tu habitación. El efecto del objeto descartado se pierde, salvo el del Brazalete | Se usa |
| Orbe de control mental | 2 | Al obtenerlo elegís dos jugadores. Mientras lo tengas, cada vez que esos dos estén en la misma habitación, entran en duelo | Permanente |
| Brazalete de la amistad | 2 | Si dos jugadores tienen un Brazalete, intercambian el control de sus personajes, con objetos, oro y estadísticas | Permanente |
| Vara de la posesión | 2 | Elegís un jugador y controlás su personaje en su próximo turno. Si sigue vivo, él controla el tuyo en tu próximo turno | Se usa |
| Dado maldito | 1 | Obliga a un jugador a repetir su tirada de combate. Hay que estar involucrado en ese combate | Se usa |
| Guantelete de la envidia | 1 | Le robás un objeto a otro jugador. Solo en tu turno y fuera de combate | Se usa |
| Pergamino de la venganza | 1 | Al obtenerlo elegís un jugador. Todo otro jugador que lo dañe gana 5 de oro | Permanente |
| Espada de la venganza | 1 | +2 ATK, pero cada jugador que te dañe en combate gana 5 de oro | Permanente |
| Vara del caos | 1 | Se puede usar en la fase de objetos de cualquier combate del mapa: todo el daño que haga un jugador ese turno se lo hace a sí mismo | Se usa, fuera de turno |
| Rubí del vacío | 1 | Al comienzo de tu turno, cambiás el Rubí por un objeto de otro jugador, elegido por vos | Permanente, obligatorio |
| Corona de la avaricia | 1 | +50% de oro al matar enemigos (sobre la recompensa base), pero quien te ataca gana +3 ATK | Permanente |
| Reliquia antigua | 3 | −1 ARM y +3 de oro al comienzo de tu turno, acumulables. Con las 3 al comenzar tu turno, ganás | Permanente |

Objeto especial, fuera de la pila: la **Corona del Rey Caído** (ver Cómo se gana).

## Tienda

Comprar gasta la acción del turno, pero con esa acción se puede comprar todo lo que alcance el oro.

| Artículo | Precio | Efecto |
| --- | --- | --- |
| Poción | 2 de oro | Va a tu inventario y cura 3 HP al usarla. Cada jugador puede llevar hasta 5, para que nadie se vuelva inmortal |
| Recompensa | 5 de oro | Buscás una Recompensa en la pila y la sumás a tu inventario |
| Botas | 7 de oro | Te movés hasta 4 habitaciones descubiertas en vez de 2. Permanente |
| Espada larga | 10 de oro | +1 ATK. Permanente |
| Pergamino de la venganza | 10 de oro | Buscás ese objeto en la pila y lo sumás a tu inventario. Si alguien ya lo tiene, no está a la venta |
| Pergamino de necromancia | 12 de oro | Revivís a un jugador muerto si estás en la habitación donde murió |

## Muerte y resurrección

Un personaje muere cuando su vida llega a 0, y su jugador queda fuera hasta que alguien lo reviva. La vida nunca supera el HP máximo del personaje.

- **Botín.** El muerto suelta un solo objeto, elegido al azar entre los que pueden estar en la pila (los de la tienda no cuentan). Un jugador que esté en la habitación puede usar su acción para tomarlo. El resto de sus objetos vuelve a la pila y su oro se pierde. Así matar a alguien tiene premio, pero no alcanza para arrasar. La Corona del Rey Caído es la excepción: siempre queda en la habitación.
- **Resurrección.** Con el Pergamino de necromancia, en la habitación donde murió. El revivido vuelve con la mitad de su HP máximo, sin objetos ni oro, y juega en su lugar habitual del orden de turnos.
- **Los muertos votan.** Los jugadores muertos siguen votando cuando aparece una Recompensa. Siguen en la partida y pueden vengarse de quien los mató.

**Espíritus.** Si un jugador pasa 3 de sus turnos muerto, vuelve como Espíritu en la habitación donde murió. Un Espíritu no puede ganar, pero sigue jugando su turno para perseguir a los vivos:

- Su única estadística es ATK 3 fijo. No tiene vida ni armadura: nadie lo puede atacar, y los enemigos lo ignoran.
- Se mueve hasta 2 habitaciones descubiertas, y puede entrar y salir de habitaciones con enemigos.
- Como acción, puede **atacar** a un jugador vivo de su habitación (dado de daño + ATK 3, con dado de suerte como cualquier ataque) o intentar **robarle** un objeto, que consigue si el dado de suerte sale 5 o 6. El Espíritu no tiene inventario: lo robado vuelve a la pila, y suma caos como cualquier robo.
- No puede elegir al mismo jugador dos turnos seguidos, para que la venganza no se vuelva un castigo eterno contra uno solo.
- Si alguien usa el Pergamino de necromancia en la habitación donde murió, revive normalmente y deja de ser Espíritu.

## Ideas para la versión digital

La app quita los límites del papel, pero conviene que la primera versión use las reglas ya probadas y sumar estas ideas de a una, después de jugarla. Así se sabe qué cambio produjo qué efecto.

- **Pasillos y esquinas.** Habitaciones con 1, 2 o 3 puertas. Un pasillo obliga a todos a pasar por el mismo lugar, como un duelo forzado, y un callejón sin salida puede ser una trampa.
- **Enemigos generados.** En vez de 9 cartas fijas, estadísticas al azar dentro de un rango por nivel. También permite niveles 4 y 5 si el caos sigue subiendo.
- **Mazos según la cantidad de jugadores.** Más habitaciones y más copias de cada objeto en partidas grandes, sin el costo de imprimir.
- **Aspecto de los enemigos.** Para no darles identidad fija, la app puede mostrar una silueta en sombra, o un aspecto al azar distinto cada vez que aparece uno, sin que cambie sus estadísticas.

## Cambios respecto de la versión impresa

La columna Origen distingue lo que ya se jugó de lo que todavía hay que probar en la mesa.

| Tema | Versión impresa (v1) | Esta versión (v2) | Origen |
| --- | --- | --- | --- |
| Dados | D20 y D6, sin definir | Dado de daño y dado de suerte (dos D6). El D20 se elimina | Partidas de prueba |
| Fallo y crítico | No existían | Dado de suerte: 1 falla, 6 ignora la armadura | Propuesta |
| Daño de enemigos | Sin definir si tiran | Tiran como los jugadores: dado de daño + ATK y dado de suerte | Decidido |
| Daño mínimo | 0 si no pasa la armadura | 1 si el golpe acierta | Propuesta |
| Orden en combate con enemigos | Primero el jugador | Primero los enemigos, al azar con más chances para el de más ATK | Partidas de prueba |
| Movimiento | 3 habitaciones (5 con Botas) | 2 habitaciones (4 con Botas) | Partidas de prueba |
| Victoria por Boss | Gana "un jugador o un grupo" | Golpe final + llevar la Corona a la Entrada | Partidas de prueba |
| Medidor de caos | No existía | Las peleas entre jugadores suben el nivel de la mazmorra | Decidido |
| Usar objetos | Sin definir | No gasta la acción | Decidido |
| Pociones de tienda | Se toman al comprarlas | Objeto de inventario, máximo 5 | Decidido |
| Botín al morir | Sin definir | Un objeto al azar de la pila; el resto vuelve a la pila | Decidido |
| Trofeo del último duelo | 5 de oro por turno | 3 de oro por turno | Decidido |
| Bardo | +2 de oro por jugador | +50% de oro por enemigo, y soborno sin acción | Partidas de prueba + decidido |
| Estadísticas de personajes y enemigos | Escala chica (HP 19–26, ATK 2–6) | Reescaladas por rol (HP 25–45, ATK 2–9) y por nivel | Simulador |
| Druida | 4 HP por +1 de DMG | 2 HP por +1 de DMG | Propuesta |
| Nigromante | "+2 a su total de vidas" | +2 HP máximo y +2 de vida actual | Aclaración |
| Lista de componentes | 4 "Pociones de restauración" | 4 Pociones de transformación | Corrección |

## Decisiones abiertas

Todas las reglas que la app necesita están definidas.

No quedan decisiones abiertas. Lo marcado como propuesta en el manual queda para validar jugando, idealmente con un simulador de combates antes de la primera partida.
