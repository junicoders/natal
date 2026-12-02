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
pinheiro.controlarBrilho(2, 300)
pinheiro.controlarBrilho(2, 0)
pinheiro.sequenciaVerificacao()

// Ensaios do separador Pai Natal.
paiNatal.ligar(PartePaiNatal.Botas)
paiNatal.desligar(PartePaiNatal.Botas)
paiNatal.trocar(PartePaiNatal.Saco)
paiNatal.ligarTudo()
paiNatal.desligarTudo()
for (let led = 1; led <= 9; led++) {
    paiNatal.ligarLed(led)
    basic.pause(200)
    paiNatal.desligarLed(led)
}
paiNatal.controlarBrilho(4, 700)
paiNatal.controlarBrilho(4, 0)
paiNatal.sequenciaVerificacao()
