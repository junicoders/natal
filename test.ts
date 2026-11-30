// Ensaios do separador Pinheiro (não são incluídos nos projetos dos alunos).
pinheiro.ligarTodos()
basic.pause(500)
pinheiro.desligarTodos()
for (let led = 1; led <= 6; led++) {
    pinheiro.ligarLed(led)
    basic.pause(200)
    pinheiro.desligarLed(led)
}
pinheiro.trocarLed(3)
pinheiro.estrelaCor(CorEstrela.Amarelo)
pinheiro.estrelaRgb(255, 100, 0)
pinheiro.apagarEstrela()
