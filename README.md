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
`controlar brilho do LED … para …` (gravação analógica, 0 a 1023),
`ligar todos os LEDs`, `desligar todos os LEDs`, `estrela cor`,
`controlar brilho da estrela R … G … B …`, `desligar estrela`,
`sequência de verificação` (acende cada LED meio segundo, um de cada vez).

## Pai Natal

Os LEDs ligam e desligam; com `controlar brilho` (gravação analógica, 0 a 1023)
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

Blocos: `ligar [parte]`, `desligar [parte]`, `trocar [parte]`,
`ligar o Pai Natal todo`, `desligar o Pai Natal todo`,
`ligar LED … do Pai Natal`, `desligar LED … do Pai Natal`,
`controlar brilho do LED … do Pai Natal para …`,
`sequência de verificação do Pai Natal` (acende cada LED meio segundo, um de cada vez).

> No micro:bit V1 só 3 pinos de cada vez podem ter um brilho a meio (entre 1 e
> 1022); 0 e 1023 não contam para esse limite.

> O Pinheiro e o Pai Natal usam os mesmos pinos: cada um vai no seu micro:bit,
> e um programa deve usar só um dos dois separadores.

## Usar como extensão

No MakeCode, **Extensões** → colar o endereço deste repositório.

#### Metadata (used for search, rendering)

* for PXT/microbit
