/**
 * Blocos do kit de Natal da Junicoders.
 * Cada parte do kit tem o seu separador: Pinheiro e Pai Natal.
 * Os dois usam os mesmos pinos, por isso cada um vai num micro:bit diferente.
 */

enum CorEstrela {
    //% block="vermelho"
    Vermelho = 0xFF0000,
    //% block="verde"
    Verde = 0x00FF00,
    //% block="azul"
    Azul = 0x0000FF,
    //% block="amarelo"
    Amarelo = 0xFFFF00,
    //% block="laranja"
    Laranja = 0xFF4000,
    //% block="ciano"
    Ciano = 0x00FFFF,
    //% block="magenta"
    Magenta = 0xFF00FF,
    //% block="branco"
    Branco = 0xFFFFFF
}

// ---------------------------------------------------------------------------
// Brilho dos LEDs por software.
//
// O micro:bit só tem 3 (V1) ou 4 (V2) canais PWM para gravação analógica, e com
// mais LEDs a meio brilho os primeiros começavam a piscar. Por isso o brilho dos
// LEDs não usa os canais: uma tarefa em segundo plano acende os LEDs e apaga
// cada um no seu momento, 1000 vezes por segundo. O olho vê a média, ou seja,
// um LED aceso 30% do tempo parece fraco. Funciona com todos os LEDs ao mesmo
// tempo. Brilho 0 e 1023 são só desligar/ligar e não precisam da tarefa.
// A estrela RGB continua a usar os canais PWM (são só 3 pinos).
// ---------------------------------------------------------------------------

const PERIODO_BRILHO = 1000;   // µs por ciclo
const CICLOS_SEGUIDOS = 20;    // ciclos (~20 ms) antes de dar a vez ao resto do programa

let pinosBrilho: DigitalPin[] = [];
let valoresBrilho: number[] = [];   // 1..1022, na mesma ordem de pinosBrilho
let ordemPinos: DigitalPin[] = [];  // os mesmos pinos, por ordem de apagar
let ordemTempos: number[] = [];     // µs aceso em cada ciclo, por ordem crescente
let brilhoMudou = false;
let tarefaBrilhoIniciada = false;

// Tira um pino do brilho por software (passa a ser só ligado/desligado).
function tirarBrilho(pino: DigitalPin): void {
    const i = pinosBrilho.indexOf(pino);
    if (i < 0) return;
    pinosBrilho.removeAt(i);
    valoresBrilho.removeAt(i);
    brilhoMudou = true;
}

// Brilho de um LED, de 0 (apagado) a 1023 (aceso no máximo).
function escreverBrilho(pino: DigitalPin, brilho: number): void {
    if (brilho <= 0 || brilho >= 1023) {
        tirarBrilho(pino);
        pins.digitalWritePin(pino, brilho <= 0 ? 0 : 1);
        return;
    }
    const i = pinosBrilho.indexOf(pino);
    if (i >= 0) {
        if (valoresBrilho[i] == brilho) return;
        valoresBrilho[i] = brilho;
    } else {
        pinosBrilho.push(pino);
        valoresBrilho.push(brilho);
    }
    brilhoMudou = true;
    iniciarTarefaBrilho();
}

// Ordena os LEDs pelo tempo que ficam acesos em cada ciclo.
function prepararOrdem(): void {
    ordemPinos = [];
    ordemTempos = [];
    for (let i = 0; i < pinosBrilho.length; i++) {
        const tempo = Math.idiv(valoresBrilho[i] * PERIODO_BRILHO, 1023);
        let j = ordemTempos.length;
        while (j > 0 && ordemTempos[j - 1] > tempo) j--;
        ordemTempos.insertAt(j, tempo);
        ordemPinos.insertAt(j, pinosBrilho[i]);
    }
    brilhoMudou = false;
}

function iniciarTarefaBrilho(): void {
    if (tarefaBrilhoIniciada) return;
    tarefaBrilhoIniciada = true;
    control.inBackground(() => {
        while (true) {
            // As mudanças de brilho só acontecem quando esta tarefa dá a vez,
            // por isso as listas não mudam a meio dos ciclos.
            if (brilhoMudou) prepararOrdem();
            const n = ordemPinos.length;
            if (n == 0) {
                basic.pause(20);
                continue;
            }
            for (let ciclo = 0; ciclo < CICLOS_SEGUIDOS; ciclo++) {
                for (let k = 0; k < n; k++) pins.digitalWritePin(ordemPinos[k], 1);
                let agora = 0;
                for (let k = 0; k < n; k++) {
                    const fim = ordemTempos[k];
                    if (fim > agora) {
                        control.waitMicros(fim - agora);
                        agora = fim;
                    }
                    pins.digitalWritePin(ordemPinos[k], 0);
                }
                if (PERIODO_BRILHO > agora) control.waitMicros(PERIODO_BRILHO - agora);
            }
            // Dá a vez ao resto do programa (botões, para sempre, música...).
            basic.pause(0);
        }
    });
}

/**
 * Pinheiro: 6 LEDs na árvore e uma estrela RGB no topo.
 *
 * Ligações:
 *   LED 1..6 -> P13, P14, P15, P16, P9, P8
 *   Estrela  -> vermelho P2, verde P1, azul P0
 */
//% color="#2e7d32" weight=100 icon="" block="Pinheiro"
//% groups='["LEDs Árvore", "RGB Estrela"]'
namespace pinheiro {
    const PINOS_LEDS = [
        DigitalPin.P13,
        DigitalPin.P14,
        DigitalPin.P15,
        DigitalPin.P16,
        DigitalPin.P9,
        DigitalPin.P8
    ];
    const estados = [false, false, false, false, false, false];

    /**
     * true se a estrela for um LED RGB de ânodo comum (acende com 0, apaga com 1).
     * O kit usa cátodo comum, por isso fica false.
     */
    const ESTRELA_ANODO_COMUM = false;

    // true quando a estrela tem alguma cor acesa (para "inverter estrela").
    let estrelaLigada = false;

    function definirLed(led: number, ligado: boolean): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        estados[i] = ligado;
        escreverBrilho(PINOS_LEDS[i], ligado ? 1023 : 0);
    }

    /**
     * Acende um dos LEDs do pinheiro.
     * @param led número do LED, de 1 a 6
     */
    //% blockId=nataltech_pinheiro_ligar_led block="ligar LED $led"
    //% led.min=1 led.max=6 led.defl=1
    //% group="LEDs Árvore" weight=100
    export function ligarLed(led: number): void {
        definirLed(led, true);
    }

    /**
     * Apaga um dos LEDs do pinheiro.
     * @param led número do LED, de 1 a 6
     */
    //% blockId=nataltech_pinheiro_desligar_led block="desligar LED $led"
    //% led.min=1 led.max=6 led.defl=1
    //% group="LEDs Árvore" weight=90
    export function desligarLed(led: number): void {
        definirLed(led, false);
    }

    /**
     * Se o LED está aceso apaga-o, se está apagado acende-o.
     * @param led número do LED, de 1 a 6
     */
    //% blockId=nataltech_pinheiro_trocar_led block="inverter LED $led"
    //% led.min=1 led.max=6 led.defl=1
    //% group="LEDs Árvore" weight=80
    export function trocarLed(led: number): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        definirLed(led, !estados[i]);
    }

    /**
     * Controla o brilho de um LED do pinheiro.
     * 0 apaga o LED e 1023 acende-o no máximo.
     * Todos os LEDs podem ter um brilho a meio ao mesmo tempo.
     * @param led número do LED, de 1 a 6
     * @param brilho de 0 (apagado) a 1023 (brilho máximo)
     */
    //% blockId=nataltech_pinheiro_brilho_led block="controlar brilho do LED $led para $brilho"
    //% led.min=1 led.max=6 led.defl=1
    //% brilho.min=0 brilho.max=1023 brilho.defl=512
    //% group="LEDs Árvore" weight=75
    export function controlarBrilho(led: number, brilho: number): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        brilho = Math.max(0, Math.min(1023, Math.round(brilho)));
        estados[i] = brilho > 0;
        escreverBrilho(PINOS_LEDS[i], brilho);
    }

    /**
     * Acende todos os LEDs do pinheiro.
     */
    //% blockId=nataltech_pinheiro_ligar_todos block="ligar todos os LEDs"
    //% group="LEDs Árvore" weight=70
    export function ligarTodos(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, true);
    }

    /**
     * Apaga todos os LEDs do pinheiro.
     */
    //% blockId=nataltech_pinheiro_desligar_todos block="desligar todos os LEDs"
    //% group="LEDs Árvore" weight=60
    export function desligarTodos(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, false);
    }

    /**
     * Inverte cada LED do pinheiro: os acesos apagam-se e os apagados acendem-se.
     */
    //% blockId=nataltech_pinheiro_inverter_todos block="inverter todos os LEDs"
    //% group="LEDs Árvore" weight=55
    export function inverterTodos(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, !estados[led - 1]);
    }

    /**
     * Acende cada LED do pinheiro, um de cada vez, durante meio segundo, e
     * depois a estrela em vermelho, verde e azul.
     * Serve para ver se todos os LEDs e as três cores da estrela estão bem ligados.
     */
    //% blockId=nataltech_pinheiro_sequencia_verificacao block="sequência de verificação"
    //% group="Verificação" weight=20
    export function sequenciaVerificacao(): void {
        desligarTodos();
        apagarEstrela();
        for (let led = 1; led <= PINOS_LEDS.length; led++) {
            definirLed(led, true);
            basic.pause(500);
            definirLed(led, false);
        }
        estrelaRgb(255, 0, 0);
        basic.pause(500);
        estrelaRgb(0, 255, 0);
        basic.pause(500);
        estrelaRgb(0, 0, 255);
        basic.pause(500);
        apagarEstrela();
    }

    // Escreve uma cor (0..255) num pino da estrela. Nos extremos usa escrita
    // digital, que liberta o canal PWM (o micro:bit V1 só tem 3).
    function escreverCor(pino: AnalogPin, valor: number): void {
        valor = Math.max(0, Math.min(255, Math.round(valor)));
        if (ESTRELA_ANODO_COMUM) valor = 255 - valor;
        const digital = pino as number as DigitalPin;
        if (valor == 0) pins.digitalWritePin(digital, 0);
        else if (valor == 255) pins.digitalWritePin(digital, 1);
        else pins.analogWritePin(pino, Math.round(valor * 1023 / 255));
    }

    /**
     * Acende a estrela com uma cor da lista.
     * @param cor a cor da estrela
     */
    //% blockId=nataltech_pinheiro_estrela_cor block="estrela cor $cor"
    //% group="RGB Estrela" weight=50
    export function estrelaCor(cor: CorEstrela): void {
        estrelaRgb((cor >> 16) & 0xFF, (cor >> 8) & 0xFF, cor & 0xFF);
    }

    /**
     * Se a estrela está apagada acende-a com a cor escolhida; se está acesa apaga-a.
     * @param cor a cor com que a estrela acende
     */
    //% blockId=nataltech_pinheiro_inverter_estrela block="inverter estrela cor $cor"
    //% group="RGB Estrela" weight=45
    export function inverterEstrela(cor: CorEstrela): void {
        if (estrelaLigada) apagarEstrela();
        else estrelaCor(cor);
    }

    /**
     * Acende a estrela misturando vermelho, verde e azul (cada um de 0 a 255).
     */
    //% blockId=nataltech_pinheiro_estrela_rgb
    //% block="controlar brilho da estrela R $vermelho G $verde B $azul"
    //% vermelho.min=0 vermelho.max=255 vermelho.defl=255
    //% verde.min=0 verde.max=255 verde.defl=0
    //% azul.min=0 azul.max=255 azul.defl=0
    //% group="RGB Estrela" weight=40 inlineInputMode=inline
    export function estrelaRgb(vermelho: number, verde: number, azul: number): void {
        estrelaLigada = Math.round(vermelho) > 0 || Math.round(verde) > 0 || Math.round(azul) > 0;
        escreverCor(AnalogPin.P2, vermelho);
        escreverCor(AnalogPin.P1, verde);
        escreverCor(AnalogPin.P0, azul);
    }

    /**
     * Apaga a estrela.
     */
    //% blockId=nataltech_pinheiro_apagar_estrela block="desligar estrela"
    //% group="RGB Estrela" weight=30
    export function apagarEstrela(): void {
        estrelaRgb(0, 0, 0);
    }
}

enum PartePaiNatal {
    //% block="botas"
    Botas = 0,
    //% block="mãos"
    Maos = 1,
    //% block="cinto"
    Cinto = 2,
    //% block="gorro"
    Gorro = 3,
    //% block="saco"
    Saco = 4
}

/**
 * Pai Natal: 9 LEDs (todos digitais) espalhados pelo boneco.
 *
 * Ligações:
 *   LED 1..9 -> P13, P14, P15, P16, P9, P8, P2, P1, P0
 *   botas = LEDs 1 e 9, mãos = 2 e 5, cinto = 3, gorro = 4, saco = 6, 7 e 8
 */
//% color="#c62828" weight=90 icon="" block="Pai Natal"
//% groups='["LEDs Pai Natal", "Partes"]'
namespace paiNatal {
    const PINOS_LEDS = [
        DigitalPin.P13,
        DigitalPin.P14,
        DigitalPin.P15,
        DigitalPin.P16,
        DigitalPin.P9,
        DigitalPin.P8,
        DigitalPin.P2,
        DigitalPin.P1,
        DigitalPin.P0
    ];
    const estados = [false, false, false, false, false, false, false, false, false];

    // LEDs (de 1 a 9) de cada parte, pela ordem do enum PartePaiNatal.
    const LEDS_DAS_PARTES = [
        [1, 9],    // botas
        [2, 5],    // mãos
        [3],       // cinto
        [4],       // gorro
        [6, 7, 8]  // saco
    ];

    function definirLed(led: number, ligado: boolean): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        estados[i] = ligado;
        escreverBrilho(PINOS_LEDS[i], ligado ? 1023 : 0);
    }

    function definirParte(parte: PartePaiNatal, ligado: boolean): void {
        const leds = LEDS_DAS_PARTES[parte];
        if (!leds) return;
        for (const led of leds) definirLed(led, ligado);
    }

    /**
     * Acende uma parte do Pai Natal.
     * @param parte a parte a acender
     */
    //% blockId=nataltech_painatal_ligar_parte block="ligar $parte"
    //% group="Partes" weight=100
    export function ligar(parte: PartePaiNatal): void {
        definirParte(parte, true);
    }

    /**
     * Apaga uma parte do Pai Natal.
     * @param parte a parte a apagar
     */
    //% blockId=nataltech_painatal_desligar_parte block="desligar $parte"
    //% group="Partes" weight=90
    export function desligar(parte: PartePaiNatal): void {
        definirParte(parte, false);
    }

    /**
     * Se a parte está acesa apaga-a, se está apagada acende-a.
     * @param parte a parte a inverter
     */
    //% blockId=nataltech_painatal_trocar_parte block="inverter $parte"
    //% group="Partes" weight=80
    export function trocar(parte: PartePaiNatal): void {
        const leds = LEDS_DAS_PARTES[parte];
        if (!leds) return;
        definirParte(parte, !estados[leds[0] - 1]);
    }

    /**
     * Acende todos os LEDs do Pai Natal.
     */
    //% blockId=nataltech_painatal_ligar_tudo block="ligar todos os LEDs"
    //% group="LEDs Pai Natal" weight=120
    export function ligarTudo(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, true);
    }

    /**
     * Apaga todos os LEDs do Pai Natal.
     */
    //% blockId=nataltech_painatal_desligar_tudo block="desligar todos os LEDs"
    //% group="LEDs Pai Natal" weight=110
    export function desligarTudo(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, false);
    }

    /**
     * Inverte cada LED do Pai Natal: os acesos apagam-se e os apagados acendem-se.
     */
    //% blockId=nataltech_painatal_inverter_todos block="inverter todos os LEDs"
    //% group="LEDs Pai Natal" weight=105
    export function inverterTodos(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, !estados[led - 1]);
    }

    /**
     * Acende um LED do Pai Natal pelo número.
     * @param led número do LED, de 1 a 9
     */
    //% blockId=nataltech_painatal_ligar_led block="ligar LED $led"
    //% led.min=1 led.max=9 led.defl=1
    //% group="LEDs Pai Natal" weight=150
    export function ligarLed(led: number): void {
        definirLed(led, true);
    }

    /**
     * Apaga um LED do Pai Natal pelo número.
     * @param led número do LED, de 1 a 9
     */
    //% blockId=nataltech_painatal_desligar_led block="desligar LED $led"
    //% led.min=1 led.max=9 led.defl=1
    //% group="LEDs Pai Natal" weight=140
    export function desligarLed(led: number): void {
        definirLed(led, false);
    }

    /**
     * Se o LED está aceso apaga-o, se está apagado acende-o.
     * @param led número do LED, de 1 a 9
     */
    //% blockId=nataltech_painatal_inverter_led block="inverter LED $led"
    //% led.min=1 led.max=9 led.defl=1
    //% group="LEDs Pai Natal" weight=135
    export function inverterLed(led: number): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        definirLed(led, !estados[i]);
    }

    /**
     * Controla o brilho de um LED do Pai Natal.
     * 0 apaga o LED e 1023 acende-o no máximo.
     * Todos os LEDs podem ter um brilho a meio ao mesmo tempo.
     * @param led número do LED, de 1 a 9
     * @param brilho de 0 (apagado) a 1023 (brilho máximo)
     */
    //% blockId=nataltech_painatal_brilho_led block="controlar brilho do LED $led para $brilho"
    //% led.min=1 led.max=9 led.defl=1
    //% brilho.min=0 brilho.max=1023 brilho.defl=512
    //% group="LEDs Pai Natal" weight=130
    export function controlarBrilho(led: number, brilho: number): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        brilho = Math.max(0, Math.min(1023, Math.round(brilho)));
        estados[i] = brilho > 0;
        escreverBrilho(PINOS_LEDS[i], brilho);
    }

    /**
     * Acende cada LED do Pai Natal, um de cada vez, durante meio segundo.
     * Serve para ver se todos os LEDs estão bem ligados.
     */
    //% blockId=nataltech_painatal_sequencia_verificacao block="sequência de verificação"
    //% group="Verificação" weight=20
    export function sequenciaVerificacao(): void {
        desligarTudo();
        for (let led = 1; led <= PINOS_LEDS.length; led++) {
            definirLed(led, true);
            basic.pause(500);
            definirLed(led, false);
        }
    }
}

enum MusicaNatal
{
    //% block="1"
    Musica1 = 1,
    //% block="2"
    Musica2 = 2,
    //% block="3"
    Musica3 = 3,
    //% block="4"
    Musica4 = 4
}

/**
 * Música Natal: músicas de Natal que tocam uma vez, em segundo plano, no
 * altifalante do micro:bit (V2). O programa continua enquanto a música toca, por
 * isso dá para acender o pinheiro ao som da música. Para repetir, põe-se o bloco
 * num ciclo (por exemplo "para sempre").
 *
 * Músicas: 1 = Jingle Bells, 2 = We Wish You a Merry Christmas, 3 = Noite Feliz, 4 = Deck the Halls.
 * O pino P0 fica sem som (é o azul da estrela e o LED 9 do Pai Natal).
 */
//% color="#6a1b9a" weight=80 icon="\uf001" block="Música Natal"
namespace musicaNatal {
    // Cada vez que se toca ou pára uma música, a geração muda: o ciclo em
    // segundo plano da música anterior vê isso e termina.
    let geracao = 0;
    // A música que está a tocar agora (0 = nenhuma).
    let musicaAtual = 0;

    // [frequências (Hz), durações (ms), [um tempo (ms), silêncio entre notas (ms)]]
    function dadosMusica(musica: MusicaNatal): number[][] {
        switch (musica) {
        // Jingle Bells: 51 notas, um tempo = 350 ms
        case MusicaNatal.Musica1:
            return [
                [
                    330, 330, 330, 330, 330, 330, 330, 392, 262, 294, 330, 349,
                    349, 349, 349, 349, 330, 330, 330, 330, 330, 294, 294, 330,
                    294, 392, 330, 330, 330, 330, 330, 330, 330, 392, 262, 294,
                    330, 349, 349, 349, 349, 349, 330, 330, 330, 330, 392, 392,
                    349, 294, 262
                ],
                [
                    350, 350, 700, 350, 350, 700, 350, 350, 525, 175, 1400, 350,
                    350, 525, 175, 350, 350, 350, 175, 175, 350, 350, 350, 350,
                    700, 700, 350, 350, 700, 350, 350, 700, 350, 350, 525, 175,
                    1400, 350, 350, 525, 175, 350, 350, 350, 175, 175, 350, 350,
                    350, 350, 1400
                ],
                [350, 30]
            ];
        // We Wish You a Merry Christmas: 30 notas, um tempo = 400 ms
        case MusicaNatal.Musica2:
            return [
                [
                    392, 523, 523, 587, 523, 494, 440, 440, 440, 587, 587, 659,
                    587, 523, 494, 392, 392, 659, 659, 698, 659, 587, 523, 440,
                    392, 392, 440, 587, 494, 523
                ],
                [
                    400, 400, 200, 200, 200, 200, 400, 400, 400, 400, 200, 200,
                    200, 200, 400, 400, 400, 400, 200, 200, 200, 200, 400, 400,
                    200, 200, 400, 400, 400, 800
                ],
                [400, 25]
            ];
        // Noite Feliz: 46 notas, um tempo = 280 ms
        case MusicaNatal.Musica3:
            return [
                [
                    392, 440, 392, 330, 392, 440, 392, 330, 587, 587, 494, 523,
                    523, 392, 440, 440, 523, 494, 440, 392, 440, 392, 330, 440,
                    440, 523, 494, 440, 392, 440, 392, 330, 587, 587, 698, 587,
                    494, 523, 659, 523, 392, 330, 392, 349, 294, 262
                ],
                [
                    420, 140, 280, 840, 420, 140, 280, 840, 560, 280, 840, 560,
                    280, 840, 560, 280, 420, 140, 280, 420, 140, 280, 840, 560,
                    280, 420, 140, 280, 420, 140, 280, 840, 560, 280, 420, 140,
                    280, 840, 840, 280, 280, 280, 420, 140, 280, 1680
                ],
                [280, 20]
            ];
        // Deck the Halls: 68 notas, um tempo = 430 ms
        case MusicaNatal.Musica4:
            return [
                [
                    392, 349, 330, 294, 262, 294, 330, 262, 294, 330, 349, 294,
                    330, 294, 262, 247, 262, 392, 349, 330, 294, 262, 294, 330,
                    262, 294, 330, 349, 294, 330, 294, 262, 247, 262, 294, 330,
                    349, 294, 330, 349, 392, 294, 330, 370, 392, 440, 494, 523,
                    494, 440, 392, 392, 349, 330, 294, 262, 294, 330, 262, 440,
                    440, 440, 440, 392, 349, 330, 294, 262
                ],
                [
                    645, 215, 430, 430, 430, 430, 430, 430, 215, 215, 215, 215,
                    645, 215, 430, 430, 860, 645, 215, 430, 430, 430, 430, 430,
                    430, 215, 215, 215, 215, 645, 215, 430, 430, 860, 645, 215,
                    430, 430, 645, 215, 430, 430, 215, 215, 430, 215, 215, 430,
                    430, 430, 860, 645, 215, 430, 430, 430, 430, 430, 430, 215,
                    215, 215, 215, 645, 215, 430, 430, 860
                ],
                [430, 25]
            ];
        }
        return [[], [], [400, 25]];
    }

    /**
     * Toca uma música de Natal uma vez, em segundo plano. Se essa música já
     * estiver a tocar, deixa-a acabar (assim, num ciclo, a música toca até ao
     * fim e depois recomeça). Outra música pára a que estiver a tocar.
     * @param musica a música a tocar
     */
    //% blockId=nataltech_musica_tocar block="tocar música $musica"
    //% weight=100
    export function tocar(musica: MusicaNatal): void {
        if (musicaAtual == musica) return;
        parar();
        const minha = geracao;
        const dados = dadosMusica(musica);
        const notas = dados[0];
        const duracoes = dados[1];
        const tempo = dados[2][0];
        const silencio = dados[2][1];
        if (notas.length == 0) return;
        pins.setAudioPinEnabled(false);
        music.setBuiltInSpeakerEnabled(true);
        musicaAtual = musica;
        control.inBackground(() => {
            for (let i = 0; i < notas.length; i++) {
                if (geracao != minha) return;
                music.playTone(notas[i], duracoes[i] - silencio);
                if (geracao != minha) return;
                basic.pause(silencio);
            }
            // Dois tempos de silêncio no fim, para que num ciclo a música não
            // recomece colada ao fim.
            basic.pause(tempo * 2);
            if (geracao == minha) musicaAtual = 0;
        });
    }

    /**
     * Pára a música que estiver a tocar.
     */
    //% blockId=nataltech_musica_parar block="parar música"
    //% weight=90
    export function parar(): void {
        geracao++;
        musicaAtual = 0;
        music.stopAllSounds();
    }
}
