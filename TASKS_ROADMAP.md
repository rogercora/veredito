# VEREDITO (Mobile) — Quadro de Tasks & Sprints

> Documento vivo de acompanhamento do projeto. Marcamos `[x]` conforme cada task é validada e testada no celular via Vercel.

---

## Concluído (Fundação + Vertical Slice Visual)
- [x] Arquitetura TypeScript modular (`engine/`, `physics/`, `entities/`, `render/`, `audio/`, `input/`, `levels/`, `ui/`, `mobile/`)
- [x] Engine WebGL2 em **PixiJS v8** + Câmera Cinematográfica centrada (zoom, pan *Look-At*, trauma shake, letterbox)
- [x] Física de precisão: Coyote Time, Jump Buffer, Pulo Variável, Agachar, Dash com afterimages, Wall-Slide & Wall-Jump, Caixas Empurráveis
- [x] Mecânicas assinatura: **Mira Tátil em Câmera Lenta (*Bullet-Time*)** para Descarga Elétrica + **Pulso de Ressonância** + Drones Sentinelas + Disjuntores + Placas de Pressão + Plataformas Espectrais
- [x] **Art Kit Pintado do Ato 1** recortado e integrado (Céu, Ruínas 2 camadas, Chão repetível, 9 Props, Primeiro Plano desfocado, Drone, Caixa, Disjuntor, Barreira, Key Art da Tela Inicial)
- [x] Animação frame-a-frame de **Caminhada (6 frames)** + **Corrida (6 frames)** + Parado, Pulo, Agachado e Raio
- [x] Áudio Procedural Adaptativo + Controles 100% Mobile (Joystick flutuante + Arco ergonômico + Botão Raio com arraste)

---

## SPRINT 0 — Deploy Contínuo (GitHub + Vercel) & Teste Real no Celular
- [x] Criar `.npmrc` com `legacy-peer-deps=true` para garantir build limpo na Vercel
- [ ] Inicializar Git (`git init`), criar repositório no GitHub e fazer o primeiro `push`
- [ ] Conectar o repositório na **Vercel** (deploy automático a cada atualização)
- [ ] Testar a URL HTTPS no celular em modo paisagem (verificar tamanho dos botões, sensibilidade do joystick, mira lenta do Raio, FPS e áudio)
- [ ] **Micro-ajustes pós-teste mobile** (calibrar tamanho/posição dos controles touch e escala visual na tela real do celular)

---

## SPRINT 1 — Sistemas de Campanha & Ato 1 Completo (*CUIDADO*: Fases 1-1 a 1-5)
- [ ] **T1.1 — Sistema de Diálogos & Escolhas Morais:** Caixa editorial fiel à arte conceitual, escolhas com peso em `care / selfish / fear / courage` e reação imediata do Guardião
- [ ] **T1.2 — Sistema de Save & Transição entre Fases:** Save automático de progresso, checkpoints dentro de cada fase e transição cinematográfica de saída → próxima tela
- [ ] **T1.3 — Dano / Detecção de Drones & Respawn no Checkpoint:** Consequência real ao ser pego no cone de busca de um Sentinela ou cair em abismo
- [ ] **T1.4 — Fase 1-2 (*O Eco das Ruas*):** Puzzles combinados de caixas, placas, plataformas espectrais e primeiro eco visual com `[Q]`
- [ ] **T1.5 — Arte da NPC Lina + Fase 1-3 (*A Menina sob a Marquise*):** Gerar sprites da Lina no Nano Banana e criar o grande encontro moral (com reação especial se disparar Raio perto dela!)
- [ ] **T1.6 — Fase 1-4 (*Avenida Partida*):** Wall-jump, Dash, Drones em patrulha e **1ª Relíquia da Origem** escondida
- [ ] **T1.7 — Fase 1-5 (*Queda do Viaduto — Clímax do Ato 1*):** Destroços caindo para estilhaçar no ar com o Raio, câmera épica e transição para o Ato 2

---

## SPRINT 2 — Ato 2 Completo (*EGOÍSMO*: Fases 2-1 a 2-5)
- [ ] **T2.1 — Art Kit do Ato 2 (Nano Banana):** Céu âmbar/musgo, ruínas tomadas por vegetação, chão com musgo, props da floresta urbana, sprites de **Clara, Tomás e Jonas**
- [ ] **T2.2 — Mecânica Nova: Condução Elétrica em Cadeia** (relés, cabos e água condutora) + Plataformas Móveis
- [ ] **T2.3 — Fases 2-1 a 2-3:** Encontro com Clara & Tomás (reagindo à sua escolha com Lina!), jardins submersos e fase de dupla rota (puzzle superior vs. stealth inferior) + **2ª Relíquia**
- [ ] **T2.4 — Fases 2-4 e 2-5:** Dilema moral de **Jonas** no depósito blindado + clímax dos portões e descida aos túneis

---

## SPRINT 3 — Ato 3 Completo (*MEDO*: Fases 3-1 a 3-5)
- [ ] **T3.1 — Art Kit do Ato 3 (Nano Banana):** Túneis de metrô abandonados, luzes vermelhas de emergência, vagões destruídos, laboratório pré-guerra e Sobreviventes do Túnel
- [ ] **T3.2 — Mecânicas Novas: Escuridão Ativa + Furtividade em Sombras + Válvulas de Vapor**
- [ ] **T3.3 — Fases 3-1 a 3-4:** Linha Morta, Vagões Silenciosos, Câmara Proibida (**3ª Relíquia** — revelação sobre o Guardião) e encontro tenso com os Sobreviventes
- [ ] **T3.4 — Fase 3-5 (*Colapso dos Trilhos — Clímax*):** Fuga cinematográfica de alta adrenalina no escuro

---

## SPRINT 4 — Ato 4 Completo (*CORAGEM*: Fases 4-1 a 4-5)
- [ ] **T4.1 — Art Kit do Ato 4 (Nano Banana):** Grande ponte de aço sob tempestade azul e relâmpagos dourados, cabos gigantes, torre metálica
- [ ] **T4.2 — Mecânica Nova: Rajadas de Vento Dinâmicas** (empurram saltos; agachar ancora; chuva inclinada)
- [ ] **T4.3 — Fases 4-1 a 4-5:** Escalada vertical, Pilar da Fita Amarela (**4ª Relíquia**), retorno emocional de **Lina & Tomás** e travessia final da ponte

---

## SPRINT 5 — Ato 5 Completo (*VEREDITO*: Fases 5-1 a 5-5) & 5 Finais
- [ ] **T5.1 — Art Kit do Ato 5 (Nano Banana):** Santuário em mármore branco rachado, espelho d'água infinito, monolitos e partículas douradas subindo
- [ ] **T5.2 — Fases 5-1 a 5-5:** Projeções luminosas de todas as suas escolhas, Puzzle de Sintonia, Câmara da Origem (**5ª Relíquia**) e Altar do Veredito
- [ ] **T5.3 — Os 5 Finais & Seleção de Atos:** *Extermínio*, *Quarentena*, *Cura*, *Sacrifício* e Final Secreto *Sintonia* + Linha do Tempo pós-jogo

---

## SPRINT 6 — Polish de Estúdio & Empacotamento Nativo Mobile (Capacitor)
- [ ] **T6.1 — Art & Juice Polish Pass:** Poeira de passos/aterrissagem, plataformas suspensas pintadas, portões pintados, balanceamento fino de dificuldade
- [ ] **T6.2 — Performance 60 FPS & Bateria:** Auto-quality manager por FPS real, compressão WebP de sprites, pré-carregamento por Ato
- [ ] **T6.3 — Capacitor Android (APK/AAB) & iOS (Xcode):** Lock landscape nativo, fullscreen imersivo, Haptics nativos, ícone do app e Splash Screen animada
