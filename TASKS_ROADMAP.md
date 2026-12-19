# VEREDITO (Mobile) — Quadro de Tasks & Sprints

> Documento vivo de acompanhamento do projeto. Marcamos `[x]` conforme cada task é validada e testada no celular via Vercel.  
> **Documento estratégico complementar:** [docs/VISAO_PREMIADA_E_DESAFIOS_2026.md](./docs/VISAO_PREMIADA_E_DESAFIOS_2026.md) (novos desafios, interações táteis, escopo cirúrgico e estratégia de premiação/mercado 2026).

---

## Ponto de Retomada (Próxima Sessão)
- **Status atual (no ar em `https://vereditosurvivor.vercel.app/`):** Sprint 0 validado no celular (joystick flutuante corrigido, viewport `100dvh`, contraste figura-fundo ajustado) + `T1.1` (Diálogos & Escolhas Morais) + `T1.2` (Ancorar / Separar o Guardião) concluídos e testados.
- **Próximo passo imediato:** **`T1.3` — Sistema de Save Offline (`localStorage` / Capacitor-ready), Checkpoints & Transições Cinematográficas** ("Continuar Jornada" / "Nova Jornada" na tela inicial).
- **Fila imediata após `T1.3`:**
  - **`T1.4`** — Dano real dos Drones Sentinelas, abismo e Respawn justo no último checkpoint.
  - **`T1.5`** — *"Arqueologia do Clarão"* no Pulso `[Q]` + **Fase `1-2` (*O Eco das Ruas*)**, trazendo o primeiro puzzle desenhado especificamente para exigir *Ancorar o Guardião*.
- **Acordos mantidos:** 1 task por vez com aprovação prévia; banco de dados zero (100% offline local); escopo cirúrgico de 15–18 fases (8–14 min/fase, ~3h30–4h30 total); redesenho definitivo dos gráficos após consolidar a jogabilidade; GIF de gameplay (`docs/gameplay.gif`) aguardando clipe curto (8–12s) gravado pelo Roger.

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
- [x] Inicializar Git (`git init`), criar repositório no GitHub e fazer o primeiro `push` (`rogercora/veredito`)
- [x] Conectar o repositório na **Vercel** (deploy automático a cada atualização)
- [x] Vitrine Open Source no GitHub (`README.md` com botão Jogar Agora, `LICENSE` dupla e `CONTRIBUTING.md`)
- [ ] Gravar clipe curto (8–12s) de gameplay e converter em GIF (`docs/gameplay.gif`) para o topo do `README.md`
- [x] Testar a URL HTTPS no celular em modo paisagem (verificar tamanho dos botões, sensibilidade do joystick, mira lenta do Raio, FPS e áudio)
- [x] **Micro-ajustes pós-teste mobile** (joystick flutuante estilo PUBG Mobile corrigido com pointer isolation + `touch-action: none` + `100dvh` + ajuste de contraste figura-fundo)

---

## SPRINT 1 — Sistemas de Campanha, Mecânica-Alma & Demo Vitrine do Ato 1 (*CUIDADO*)
> **Meta Estratégica:** Fechar o Ato 1 inteiro como **Vertical Slice de Festival / Demo Gratuita** (nível vitrine para testes, publishers e eventos como BIG Festival).

- [x] **T1.1 — Sistema de Diálogos Minimalistas & Escolhas Morais:** Caixa editorial limpa fiel à arte conceitual, alinhamento em `care / selfish / fear / courage` e reação física/luminosa imediata do Guardião
- [x] **T1.2 — Mecânica-Alma: "Ancorar / Separar o Guardião":** Permitir deixar o Guardião preso em um ponto/relé para iluminar à distância ou manter porta aberta; ao se afastar, a escuridão fecha nas bordas, o áudio abafa e a **háptica simula batimento cardíaco**
- [ ] **T1.3 — Sistema de Save, Checkpoints & Transições Cinematográficas:** Save automático offline (`localStorage` + Capacitor Preferences), checkpoints seguros dentro da fase e fade fluido de saída → próxima tela
- [ ] **T1.4 — Dano, Detecção de Drones & Respawn Justo:** Consequência real ao cair no cone de busca de um Sentinela ou em abismo, com flash rápido e retorno sem frustração ao último checkpoint
- [ ] **T1.5 — "Arqueologia do Clarão" + Fase 1-2 (*O Eco das Ruas*):** Evoluir o Pulso `[Q]` para projetar silhuetas translúcidas do último segundo antes da guerra (pistas visuais sem texto) + puzzles combinados de Ancorar Guardião, caixas e plataformas espectrais
- [ ] **T1.6 — Arte da NPC Lina + Escolha Física com Custo na Fase 1-3 (*A Menina sob a Marquise*):** Gerar sprites da Lina no Nano Banana; salvar a Lina exige **sacrificar carga da própria lanterna/energia** (deixando o início da 1-4 mais escuro e tenso) + reação especial se disparar Raio perto dela
- [ ] **T1.7 — Fase 1-4 (*Avenida Partida*):** Wall-jump, Dash, Drones em patrulha, **1ª Relíquia da Origem** e primeira introdução da interação tátil **"Limpar a Cinza"** com o dedo para revelar segredo pré-guerra
- [ ] **T1.8 — Fase 1-5 (*Queda do Viaduto — Clímax do Ato 1*):** Set-piece dinâmico com destroços caindo para estilhaçar no ar com o Raio em bullet-time, câmera épica e gancho dramático para o Ato 2
- [ ] **T1.9 — Revisão de Escopo Cirúrgico (15–18 vs. 25 fases):** Validar ritmo e duração do Ato 1 completo no celular para confirmar o tamanho ideal dos Atos 2 a 5 sem fases repetitivas

---

## SPRINT 2 — Ato 2 (*EGOÍSMO*) + Interações Táteis Avançadas & IA Ecológica
- [ ] **T2.1 — Art Kit do Ato 2 (Nano Banana):** Céu âmbar/musgo, ruínas tomadas por vegetação, chão com musgo, props da floresta urbana, sprites de **Clara, Tomás e Jonas**
- [ ] **T2.2 — Toque Direto no Guardião (Mobile-First):** Arrastar o Guardião diretamente com o dedo na cena para espiar cantos escuros, distrair drones com isca luminosa ou fechar circuitos partidos com o próprio corpo; toque rápido em objetos suspeitos para o Guardião investigar
- [ ] **T2.3 — Condução Elétrica em Cadeia & IA Ecológica dos Drones:** Relés, cabos e água condutora + **Drones Adaptativos** (se o jogador destruiu muitos Sentinelas no Ato 1, surgem unidades blindadas frontais e patrulhas em dupla)
- [ ] **T2.4 — Fases do Ato 2 (Clara & Tomás, Comportas e Dilema de Jonas):** Reação direta à escolha da Lina; dupla rota (puzzle superior vs. furtividade inferior); escolha moral de **Jonas** com custo real de alarme/risco + **2ª Relíquia da Origem** ("Limpar a Cinza") + Clímax de inundação elétrica descendo aos túneis

---

## SPRINT 3 — Ato 3 (*MEDO*: Túneis Subterrâneos)
- [ ] **T3.1 — Art Kit do Ato 3 (Nano Banana):** Túneis de metrô abandonados, luzes vermelhas de emergência, vagões destruídos, laboratório pré-guerra e Sobreviventes do Túnel
- [ ] **T3.2 — Escuridão Ativa, Furtividade em Sombras & Válvulas de Vapor:** Gameplay onde a luz do Guardião (carregada ou ancorada) é a única visão segura + cones térmicos de drones reforçados
- [ ] **T3.3 — Fases do Ato 3 + Laboratório Proibido (**3ª Relíquia**):** Grande virada narrativa descobrindo que humanos tentaram capturar o núcleo do Guardião antes do Clarão + encontro tenso com sobreviventes em pânico
- [ ] **T3.4 — Clímax (*Apagão e Colapso dos Trilhos*):** Fuga cinematográfica onde parte do túnel só se ilumina no instante dos seus disparos elétricos ou faíscas dos trilhos

---

## SPRINT 4 — Ato 4 (*CORAGEM*: A Grande Ponte em Colapso)
- [ ] **T4.1 — Art Kit do Ato 4 (Nano Banana):** Grande ponte de aço sob tempestade azul e relâmpagos dourados, cabos gigantes, torre metálica
- [ ] **T4.2 — Rajadas de Vento Dinâmicas:** Vento lateral físico altera saltos (o cachecol terracota e a chuva inclinada avisam direção/intensidade; agachar ancora o personagem)
- [ ] **T4.3 — Fases do Ato 4 + Retorno de Lina & Tomás:** Escalada vertical, **4ª Relíquia**, recompensa emocional física de quem você salvou com custo no Ato 1 e travessia épica do **Último Vão**

---

## SPRINT 5 — Ato 5 (*VEREDITO*: Santuário da Terra) & Os 5 Finais
- [ ] **T5.1 — Art Kit do Ato 5 (Nano Banana):** Santuário em mármore branco rachado, espelho d'água infinito, monolitos e partículas douradas subindo
- [ ] **T5.2 — Espelho das Escolhas & Câmara da Origem (**5ª Relíquia**):** Projeções vivas de cada consequência dos Atos 1–4 + puzzle harmônico final sem violência
- [ ] **T5.3 — Os 5 Finais & Linha do Tempo:** *Extermínio*, *Quarentena*, *Cura*, *Sacrifício* e Final Secreto *Sintonia* + Seleção de Atos pós-jogo
- [ ] **T5.4 — Cartão Compartilhável do Veredito (Viral Loop):** Gerador em 1 toque de pôster minimalista elegante com alinhamento moral, sobreviventes e final alcançado pronto para WhatsApp/Instagram/TikTok

---

## SPRINT 6 — Polish de Estúdio, Passe Autoral & Lançamento (Mobile + Ponte Steam)
- [ ] **T6.1 — Art & Juice Polish Pass:** Poeira de passos/aterrissagem, plataformas e portões pintados, háptica narrativa refinada e balanceamento fino da curva de dificuldade
- [ ] **T6.2 — Performance 60 FPS & Bateria:** Auto-quality manager por FPS real, compressão WebP de sprites, pré-carregamento assíncrono por Ato
- [ ] **T6.3 — Plano de Arte 100% Autoral & Áudio de Cinema (Elegibilidade a Prêmios):** Substituição/finalização dos assets de prototipagem por arte humana autoral consistente + gravação de trilha minimalista e foley detalhado para submissão sem restrições em festivais (BIG Festival, Apple Design Awards, IGF, Google Play Indie)
- [ ] **T6.4 — Capacitor Android (APK/AAB) & iOS (Xcode) + Ponte PC/Steam:** Lock landscape nativo, fullscreen imersivo, Haptics nativos, ícone/Splash Screen; empacotamento opcional desktop (Tauri/Electron) para usar Steam/YouTubers como motor de descoberta; modelo **Ato 1 Grátis + Desbloqueio Único** (zero anúncios)
