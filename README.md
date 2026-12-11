# juni-nataltech

Blocos MakeCode micro:bit do kit de Natal da Junicoders.

## Pinheiro

| Peça            | Pino |
|-----------------|------|
| LED 1           | P13  |
| LED 2           | P14  |
| LED 3           | P15  |
| LED 4           | P16  |
| LED 5           | P9   |
| LED 6           | P8   |
| Estrela (R/G/B) | P2 / P1 / P0 |

Blocos: `ligar LED`, `desligar LED`, `inverter LED`,
`controlar brilho do LED … para …` (0 a 1023),
`ligar todos os LEDs`, `desligar todos os LEDs`, `inverter todos os LEDs`, `estrela cor`,
`inverter estrela cor …` (se a estrela está apagada acende com essa cor, se está acesa apaga),
`controlar brilho da estrela R … G … B …`, `desligar estrela`,
`sequência de verificação` (acende cada LED meio segundo, um de cada vez, e depois a
estrela em vermelho, verde e azul).

## Pai Natal

Os LEDs ligam e desligam; com `controlar brilho` (0 a 1023)
também se pode escolher o brilho.

| LED | Pino | Parte |
|-----|------|-------|
| 1   | P13  | botas |
| 2   | P14  | mãos  |
| 3   | P15  | cinto |
| 4   | P16  | gorro |
| 5   | P9   | mãos  |
| 6   | P8   | saco  |
| 7   | P2   | saco  |
| 8   | P1   | saco  |
| 9   | P0   | botas |

Blocos: `ligar LED`, `desligar LED`, `inverter LED`,
`controlar brilho do LED … para …`,
`ligar todos os LEDs`, `desligar todos os LEDs`, `inverter todos os LEDs`,
`ligar [parte]`, `desligar [parte]`, `inverter [parte]`,
`sequência de verificação` (acende cada LED meio segundo, um de cada vez).

> O brilho dos LEDs é feito por software (uma tarefa em segundo plano liga e
> desliga cada LED 1000 vezes por segundo), por isso todos os LEDs podem ter um
> brilho a meio ao mesmo tempo. Enquanto há LEDs a meio brilho, o resto do
> programa corre aos bocadinhos (a cada ~20 ms). A estrela continua a usar os
> canais PWM do micro:bit.

> O Pinheiro e o Pai Natal usam os mesmos pinos: cada um vai no seu micro:bit,
> e um programa deve usar só um dos dois separadores.

## Usar como extensão

No MakeCode, **Extensões** → colar o endereço deste repositório.

#### Metadata (used for search, rendering)

* for PXT/microbit

## Música Natal

Músicas de Natal que tocam uma vez, em segundo plano, no altifalante do
micro:bit (V2). O programa continua a correr enquanto a música toca. Para a
música repetir, põe-se `tocar música` num ciclo (por exemplo `para sempre`).

| Música | |
|--------|---|
| 1 | Jingle Bells |
| 2 | We Wish You a Merry Christmas |
| 3 | Noite Feliz |
| 4 | Deck the Halls |

Blocos: `tocar música [1..4]` e `parar música`. Se a mesma música já estiver a
tocar, `tocar música` deixa-a acabar (é isso que a faz repetir num ciclo); uma
música diferente pára a que estiver a tocar e começa a nova. O pino P0 fica sem som, porque é o azul da estrela e o LED 9 do
Pai Natal.
