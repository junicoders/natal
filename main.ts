/**
 * Blocos do kit de Natal da Junicoders.
 * Cada parte do kit tem o seu separador: Pinheiro (e, mais tarde, Pai Natal).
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

/**
 * Pinheiro: 6 LEDs na árvore e uma estrela RGB no topo.
 *
 * Ligações:
 *   LED 1..6 -> P13, P14, P15, P16, P8, P9
 *   Estrela  -> vermelho P0, verde P1, azul P2
 */
//% color="#2e7d32" weight=100 icon="" block="Pinheiro"
//% groups='["LEDs", "Estrela"]'
namespace pinheiro {
    const PINOS_LEDS = [
        DigitalPin.P13,
        DigitalPin.P14,
        DigitalPin.P15,
        DigitalPin.P16,
        DigitalPin.P8,
        DigitalPin.P9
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
    //% group="LEDs" weight=100
    export function ligarLed(led: number): void {
        definirLed(led, true);
    }

    /**
     * Apaga um dos LEDs do pinheiro.
     * @param led número do LED, de 1 a 6
     */
    //% blockId=nataltech_pinheiro_desligar_led block="desligar LED $led"
    //% led.min=1 led.max=6 led.defl=1
    //% group="LEDs" weight=90
    export function desligarLed(led: number): void {
        definirLed(led, false);
    }

    /**
     * Se o LED está aceso apaga-o, se está apagado acende-o.
     * @param led número do LED, de 1 a 6
     */
    //% blockId=nataltech_pinheiro_trocar_led block="trocar LED $led"
    //% led.min=1 led.max=6 led.defl=1
    //% group="LEDs" weight=80
    export function trocarLed(led: number): void {
        const i = Math.round(led) - 1;
        if (i < 0 || i >= PINOS_LEDS.length) return;
        definirLed(led, !estados[i]);
    }

    /**
     * Acende todos os LEDs do pinheiro.
     */
    //% blockId=nataltech_pinheiro_ligar_todos block="ligar todos os LEDs"
    //% group="LEDs" weight=70
    export function ligarTodos(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, true);
    }

    /**
     * Apaga todos os LEDs do pinheiro.
     */
    //% blockId=nataltech_pinheiro_desligar_todos block="desligar todos os LEDs"
    //% group="LEDs" weight=60
    export function desligarTodos(): void {
        for (let led = 1; led <= PINOS_LEDS.length; led++) definirLed(led, false);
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
    //% group="Estrela" weight=50
    export function estrelaCor(cor: CorEstrela): void {
        estrelaRgb((cor >> 16) & 0xFF, (cor >> 8) & 0xFF, cor & 0xFF);
    }

    /**
     * Acende a estrela misturando vermelho, verde e azul (cada um de 0 a 255).
     */
    //% blockId=nataltech_pinheiro_estrela_rgb
    //% block="estrela vermelho $vermelho verde $verde azul $azul"
    //% vermelho.min=0 vermelho.max=255 vermelho.defl=255
    //% verde.min=0 verde.max=255 verde.defl=0
    //% azul.min=0 azul.max=255 azul.defl=0
    //% group="Estrela" weight=40 inlineInputMode=inline
    export function estrelaRgb(vermelho: number, verde: number, azul: number): void {
        escreverCor(AnalogPin.P0, vermelho);
        escreverCor(AnalogPin.P1, verde);
        escreverCor(AnalogPin.P2, azul);
    }

    /**
     * Apaga a estrela.
     */
    //% blockId=nataltech_pinheiro_apagar_estrela block="apagar estrela"
    //% group="Estrela" weight=30
    export function apagarEstrela(): void {
        estrelaRgb(0, 0, 0);
    }
}
