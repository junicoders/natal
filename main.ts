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

// Gravação analógica num LED (0..1023). Nos extremos usa escrita digital, que
// liberta o canal PWM: o micro:bit V1 só tem 3 para todos os pinos.
function escreverBrilho(pino: DigitalPin, brilho: number): void {
    if (brilho <= 0) pins.digitalWritePin(pino, 0);
    else if (brilho >= 1023) pins.digitalWritePin(pino, 1);
    else pins.analogWritePin(pino as number as AnalogPin, brilho);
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

    function definirLed(led: number, ligado: boolean): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        estados[i] = ligado;
        pins.digitalWritePin(PINOS_LEDS[i], ligado ? 1 : 0);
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
     * Controla o brilho de um LED do pinheiro com gravação analógica.
     * 0 apaga o LED e 1023 acende-o no máximo.
     * No micro:bit V1 só 3 pinos de cada vez podem ter um brilho a meio
     * (e a estrela também os usa).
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
     * Acende a estrela misturando vermelho, verde e azul (cada um de 0 a 255).
     */
    //% blockId=nataltech_pinheiro_estrela_rgb
    //% block="controlar brilho da estrela R $vermelho G $verde B $azul"
    //% vermelho.min=0 vermelho.max=255 vermelho.defl=255
    //% verde.min=0 verde.max=255 verde.defl=0
    //% azul.min=0 azul.max=255 azul.defl=0
    //% group="RGB Estrela" weight=40 inlineInputMode=inline
    export function estrelaRgb(vermelho: number, verde: number, azul: number): void {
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
        pins.digitalWritePin(PINOS_LEDS[i], ligado ? 1 : 0);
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
     * @param parte a parte a trocar
     */
    //% blockId=nataltech_painatal_trocar_parte block="trocar $parte"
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
    //% group="Partes" weight=70
    export function ligarTudo(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, true);
    }

    /**
     * Apaga todos os LEDs do Pai Natal.
     */
    //% blockId=nataltech_painatal_desligar_tudo block="desligar todos os LEDs"
    //% group="Partes" weight=60
    export function desligarTudo(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, false);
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
     * Controla o brilho de um LED do Pai Natal com gravação analógica.
     * 0 apaga o LED e 1023 acende-o no máximo.
     * No micro:bit V1 só 3 LEDs de cada vez podem ter um brilho a meio.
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
