# VEREDITO — Game Design Document & Arquitetura Técnica

> **Direção Técnica & Game Design Sênior**  
> **Gênero:** Plataforma 2D Cinematográfica · Puzzles Ambientais · Narrativa Moral Pós-Apocalíptica  
> **Referências de Atmosfera & Craft:** *Unravel / Unravel Two*, *Inside*, *Limbo*, *Hollow Knight*, *Firewatch*  
> **Alvo:** Web (Desktop/Mobile) & Apps Nativos (Android / iOS via Capacitor) — **60 FPS estáveis em modo paisagem**

---

## 0. Diagnóstico do Protótipo Atual (`public/veredito.html`)

Antes de arquitetar a versão de estúdio, auditamos o protótipo jogável atual (~5.910 linhas em arquivo único) e a arte conceitual de referência ([Cap_tulo_1___Cuidado_1e8161d2.png](file:///home/roger/Documentos/veredito/public/assets/aistudio/Cap_tulo_1___Cuidado_1e8161d2.png)).

### O que já é ouro e deve ser preservado e elevado
- **Fantasia Central Única:** O Guardião como "sistema imunológico da Terra" que não julga com sermões, mas *observa em silêncio* e reage fisicamente (se aproxima, recua, muda de cor, registra no Diário).
- **Mecânica Assinatura (Descarga Elétrica + Pulso):** A sinergia visual dos filamentos luminosos ligando o Guardião à mão erguida do protagonista tem potencial icônico — une combate/destruição, puzzle elétrico e consequência moral (assustar sobreviventes).
- **Arco de NPCs Persistentes:** Lina, Jonas, Clara & Tomás criam continuidade emocional entre atos, culminando nos 4 finais (*Extermínio*, *Quarentena*, *Cura*, *Sacrifício*).
- **Fundação de Game Feel:** Coyote time, jump buffer, wall-jump, dash, caixas empurráveis, placas de pressão, áudio procedural adaptativo por escala musical de capítulo e controle de qualidade adaptativa.
- **Direção de Arte Conceitual:** A arte do Capítulo 1 define perfeitamente a assinatura visual do jogo: tipografia serifada editorial + sans-serif espaçada, HUD quase invisível, recorte de luz (rim light) ciano/dourado no protagonista de cachecol terracota, god rays volumétricos e reflexo em poça d'água.

### Limitações do protótipo que a nova arquitetura resolve
1. **Acoplamento Total:** Física, IA, renderização, narrativa e dados de fase vivem no mesmo escopo global, impedindo escalar de 5 corredores lineares para 17 cenas ricas com transições cinematográficas.
2. **Teto Gráfico do Canvas 2D:** Gradientes radiais em CPU, `createPattern` repetido e `destination-out` em canvas 2D limitam iluminação volumétrica real, reflexos com distorção na água, bloom seletivo e 6–8 camadas de parallax orgânico em celulares intermediários.
3. **Ritmo e Progressão:** Fases longas em corredor único (6.400–7.000px) diluem a curva de aprendizado. Dividir cada Ato em **3 a 4 telas/cenas interconectadas** permite introduzir 1 mecânica ou variação por cena, criar *set-pieces* memoráveis e esconder segredos ambientais sem cansar o jogador.
4. **Narrativa Explícita Demais em Alguns Pontos:** Trocar textos explicativos por *environmental storytelling* ("Mostre, não conte") — silhuetas de eventos passados, sinais de frequência desconhecida e pistas mudas sobre o que realmente causou o Clarão e o que é o Guardião.

---

## 1. Estrutura de Pastas Modular Proposta

A arquitetura separa completamente **Simulação (Engine/Domain)**, **Apresentação (WebGL2/PixiJS Renderer)**, **Interface (React HUD Minimalista)** e **Dados de Conteúdo (JSON/TS)**. A engine consegue rodar deterministicamente em fixed timestep (`60 Hz`) independente da taxa de atualização da tela (`60/90/120 Hz`).

```text
veredito/
├── capacitor.config.ts                # Configuração Android/iOS (fullscreen, landscape, splash)
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   ├── veredito.html                  # Mantido apenas como referência histórica do protótipo
│   └── assets/
│       ├── art/                       # Atlases WebP/KTX2 por Ato (parallax, props, decals, normal maps)
│       ├── audio/                     # Stems musicais leves (OGG/M4A) + impulse responses de reverb
│       └── fonts/                     # Cormorant Garamond / Cinzel (serif) + Inter / Outfit (UI)
└── src/
    ├── main.tsx                       # Bootstrap da aplicação + Capacitor lifecycle
    ├── App.tsx                        # Shell fino: Canvas WebGL + React HUD Overlay
    │
    ├── engine/                        # [CORE PURO — ZERO DEPENDÊNCIA DE DOM OU PIXI]
    │   ├── GameLoop.ts                # Fixed timestep (1/60s) + interpolação de render (alpha)
    │   ├── EventBus.ts                # Barramento tipado de eventos (colisões, escolhas, áudio, VFX)
    │   ├── StateMachine.ts            # Estados globais: TITLE, PLAYING, CUTSCENE, DIALOGUE, PAUSED, JOURNAL, ENDING
    │   ├── TimeScale.ts               # Hitstop (freeze frames de impacto) e slow-motion dramático
    │   ├── CameraSystem.ts            # Look-ahead direcional, deadzone, trauma-based shake, zonas de enquadramento
    │   ├── SaveSystem.ts              # Persistência versionada (localStorage + Capacitor Preferences)
    │   └── pools/
    │       └── ObjectPool.ts          # Pool genérico para partículas, arcos, destroços (zero GC spikes)
    │
    ├── physics/                       # [FÍSICA & MOVIMENTAÇÃO DE PRECISÃO]
    │   ├── AABB.ts                    # Detecção e resolução contínua/swept para evitar tunneling
    │   ├── PhysicsWorld.ts            # Gravidade, superfícies (lama, metal, gelo, pedra), vento por Ato
    │   ├── PlayerController.ts        # Coyote time, jump buffer, variable jump height, corner correction, wall-slide/jump, dash, stealth
    │   └── RopeClothSim.ts            # Verlet integration para cachecol terracota, cabos pendurados e fitas ao vento
    │
    ├── entities/                      # [ATORES E INTERATIVOS]
    │   ├── Entity.ts                  # Contrato base (id, transform, bounds, tags)
    │   ├── Player.ts                  # Estado do sobrevivente, postura, mochila, mão de canalização
    │   ├── Guardian.ts                # Companheiro dinâmico: IA de órbita/foco, estados emocionais, filamentos
    │   ├── abilities/
    │   │   ├── ResonancePulse.ts      # Pulso [Q]: ondas sonoras, plataformas espectrais, stun
    │   │   └── ElectricDischarge.ts   # Descarga [X/Clique/RT]: raycast, condução em cadeia, moral check
    │   ├── npcs/
    │   │   ├── NPCEntity.ts           # Comportamento reativo (olhar, recuar de raios, lanternas)
    │   │   └── NPCRelationships.ts    # Estado persistente de Lina, Jonas, Clara & Tomás
    │   ├── hazards/
    │   │   ├── SentinelDrone.ts       # Cone de visão, patrulha, alerta, stun/destruição
    │   │   ├── FallingDebris.ts       # Gatilhos de queda, aviso visual/sonoro, estilhaçamento
    │   │   └── EnvironmentalHazard.ts # Arcos elétricos, válvulas de vapor, radiação/esporos, rajadas de vento
    │   └── puzzles/
    │       ├── MovableCrate.ts        # Física de empurrar/puxar com atrito e peso
    │       ├── PressurePlate.ts       # Placas de peso + contrapesos
    │       ├── CircuitConduit.ts      # Disjuntores, relés condutores (encadeiam a Descarga Elétrica)
    │       └── SpectralPlatform.ts    # Plataformas reveladas/sustentadas por Pulso ou Descarga
    │
    ├── render/                        # [PIPELINE GRÁFICO INDIE — PIXI.JS v8 + WEBGL2 SHADERS]
    │   ├── Renderer.ts                # Orquestrador de camadas, resize dinâmico e DPR scaling
    │   ├── QualityManager.ts          # Auto-scaling em tempo real (Ultra / High / Medium / Battery)
    │   ├── layers/
    │   │   ├── ParallaxRig.ts         # 6 a 8 camadas orgânicas com profundidade Z e atmospheric perspective
    │   │   ├── WorldRenderer.ts       # Terreno composto (silhueta + textura + rim edge + decals ambientais)
    │   │   ├── CharacterRenderer.ts   # Rig procedural/modular do protagonista, NPCs e cachecol Verlet
    │   │   ├── GuardianRenderer.ts    # Núcleo orgânico + filamentos Bézier animados + halo aditivo
    │   │   ├── WaterReflection.ts     # Render-to-texture invertido em poças d'água com shader de ondulação
    │   │   ├── WeatherParticles.ts    # Cinzas, esporos, brasas, chuva inclinada, pétalas, bokeh
    │   │   └── ForegroundFrame.ts     # Primeiro plano desfocado (silhuetas de vigas, galhos, cabos)
    │   ├── lighting/
    │   │   ├── LightEngine.ts         # Lightmap offscreen multiplicativo + luzes pontuais coloridas + rim light
    │   │   ├── GodRaysPass.ts         # Feixes volumétricos inclinados reativos à câmera e nuvens
    │   │   └── PostProcessStack.ts    # Bloom seletivo, color grading (LUT por Ato), vinheta, film grain sutil
    │   └── shaders/                   # Shaders GLSL modulares (.frag / .vert)
    │       ├── waterRipple.frag
    │       ├── fogNoise.frag
    │       ├── godRays.frag
    │       ├── bloomExtract.frag
    │       └── colorGrade.frag
    │
    ├── audio/                         # [ÁUDIO HÍBRIDO: PROCEDURAL + STEMS ADAPTATIVOS]
    │   ├── AudioEngine.ts             # Web Audio API + desbloqueio mobile + ducking em diálogos
    │   ├── AdaptiveMusic.ts           # Camadas musicais por Ato e tensão (exploração / perigo / emoção)
    │   ├── FoleySystem.ts             # Passos por superfície (cinza, poça, metal, pedra, madeira), tecido, chuva
    │   └── GuardianVoice.ts           # Síntese harmônica emocional do Guardião (sem fala humana)
    │
    ├── narrative/                     # [SISTEMA MORAL, DIÁRIO & "MOSTRE, NÃO CONTE"]
    │   ├── MoralitySystem.ts          # Eixos: Cuidado, Egoísmo, Medo, Coragem + Curiosidade/Verdade
    │   ├── DialogueEngine.ts          # Árvore de diálogos com condições de flags, NPCs e consequências
    │   ├── JournalSystem.ts           # Registro do Guardião (poético, conciso, evolui conforme ações)
    │   ├── EnvironmentalCue.ts        # Gatilhos mudos (câmera enquadra um detalhe, Guardião aponta)
    │   └── EndingResolver.ts          # Cálculo dos 4 finais + 1 Final Secreto (Verdade do Guardião)
    │
    ├── input/                         # [ABSTRAÇÃO UNIFICADA DE CONTROLES]
    │   ├── InputManager.ts            # Consolida ações digitais/analógicas independente do dispositivo
    │   ├── KeyboardMouseSource.ts     # WASD/Setas, Mouse aim para Descarga, atalhos
    │   ├── GamepadSource.ts           # Polling padrão W3C (Xbox, PlayStation, Backbone/Kishi Bluetooth)
    │   └── TouchSource.ts             # Estado do joystick flutuante e botões contextuais
    │
    ├── levels/                        # [CONTEÚDO DATA-DRIVEN — 5 ATOS × 3–4 TELAS]
    │   ├── LevelSchema.ts             # Tipagem estrita + validador das telas (JSON/TS)
    │   ├── LevelLoader.ts             # Pré-carregamento da próxima tela + transições sem corte brusco
    │   ├── palettes.ts                # Paletas, LUTs, clima e assinatura luminosa dos 5 Atos
    │   ├── act1/                      # 1-1.ts, 1-2.ts, 1-3.ts, 1-4.ts
    │   ├── act2/                      # 2-1.ts, 2-2.ts, 2-3.ts
    │   ├── act3/                      # 3-1.ts, 3-2.ts, 3-3.ts, 3-4.ts
    │   ├── act4/                      # 4-1.ts, 4-2.ts, 4-3.ts
    │   └── act5/                      # 5-1.ts, 5-2.ts, 5-3.ts
    │
    ├── ui/                            # [OVERLAY REACT ULTRA-MINIMALISTA]
    │   ├── HUD.tsx                    # Bolinhas de progresso do Ato, botão Diário e Pausa (idêntico à arte)
    │   ├── DialogueBox.tsx            # Tipografia serifada elegante + escolhas limpas sem poluição
    │   ├── GuardianToast.tsx          # "REGISTRO DO GUARDIÃO" discreto no canto inferior direito
    │   ├── WorldPrompt.tsx            # Ícones diegéticos sutis ([E] Falar, [Q], [X])
    │   ├── JournalModal.tsx           # Caderno de observações do Guardião + Fragmentos de Verdade
    │   ├── TitleScreen.tsx            # Tela inicial viva rodando sobre o cenário real do Ato 1
    │   └── TouchOverlay.tsx           # Controles touch ergonômicos com safe-areas
    │
    └── mobile/                        # [CAMADA NATIVA CAPACITOR]
        ├── MobileBridge.ts            # Wrapper seguro (no-op na Web, nativo no Android/iOS)
        ├── HapticsManager.ts          # Vibrações sutis: pulso, raio, aterrissagem, batimento do Guardião
        └── ViewportGuard.ts           # Lock landscape, safe-area insets, aviso de rotação na Web mobile
```

---

## 2. Pipeline Gráfico e de Iluminação (Visual de Estúdio Indie)

Para alcançar a qualidade visual da arte conceitual ([Cap_tulo_1___Cuidado_1e8161d2.png](file:///home/roger/Documentos/veredito/public/assets/aistudio/Cap_tulo_1___Cuidado_1e8161d2.png)) a **60 FPS estáveis tanto no navegador quanto no celular**, abandonamos o Canvas 2D puro e adotamos **PixiJS v8 (WebGL2)** com **shaders GLSL customizados**.

### Por que PixiJS v8 + Shaders GLSL (e não Three.js pesado ou Canvas 2D)?
- **Performance Mobile:** Batching automático de sprites e render targets leves em GPU garantem 60 FPS mesmo em aparelhos Android intermediários, com footprint de bundle muito menor que engines 3D completas.
- **Controle Artístico 2D:** Permite misturar arte pintada em alta resolução (silhuetas orgânicas, texturas de ruínas, vegetação), animação procedural suave (cachecol Verlet, filamentos Bézier do Guardião) e iluminação pós-processada em GPU.

### Arquitetura de Renderização em 10 Camadas (Back-to-Front)

| Ordem | Camada | Profundidade (Parallax) | Técnicas Visuais |
| :---: | :--- | :---: | :--- |
| **0** | **Céu & Horizonte Dinâmico** | `0.00x` | Gradiente multi-stop + nuvens lentas em shader FBM + lua/clarão difuso |
| **1** | **Fundo Distante (Horizonte)** | `0.08x` | Cordilheiras, torres destruídas ou abóbadas da caverna com *atmospheric haze* |
| **2** | **Fundo Médio-Longe** | `0.18x` | Silhuetas arquitetônicas com janelas acesas/apagadas e perspectiva aérea |
| **3** | **God Rays Volumétricos (Fundo)** | `0.25x` | Feixes de luz inclinados (`godRays.frag`) atravessando frestas e ruínas |
| **4** | **Fundo Médio-Perto** | `0.42x` | Carros abandonados, postes tortos, raízes gigantes, vegetação com *wind sway* em vertex shader |
| **5** | **Neblina Rasteira (Traseira)** | `0.65x` | Camada de névoa orgânica animada por ruído Perlin (`fogNoise.frag`) |
| **6** | **Plano de Jogo (World + Entities)** | `1.00x` | Terreno com textura rochosa/orgânica + **Rim Light dinâmico** nos contornos, **Poças d'água** com reflexo invertido + ondulação (`waterRipple.frag`), Protagonista (casaco escuro, mochila, cachecol terracota Verlet), NPCs, Guardião (orbe + filamentos) |
| **7** | **Partículas & Clima Dinâmico** | `0.90x – 1.15x` | Cinzas (Ato 1), esporos dourados (Ato 2), brasas/fumaça (Ato 3), chuva + relâmpagos (Ato 4), pétalas/poeira luminosa (Ato 5) + partículas **bokeh** fora de foco |
| **8** | **Iluminação Dinâmica & Bloom** | Tela (`0.5x` res) | **Lightmap multiplicativo** (escuridão ambiente colorida, nunca preto puro) + **Luzes pontuais aditivas** (Guardião, lanternas, disjuntores, Descarga Elétrica) + **Rim Light direcional** calculado em relação à posição do Guardião |
| **9** | **Primeiro Plano Desfocado (Foreground)** | `1.28x – 1.45x` | Silhuetas escuras nas bordas (galhos, vigas retorcidas, cabos, folhas) com leve blur Gaussiano para efeito cinematográfico de profundidade de campo (*Inside / Unravel*) |
| **10** | **Pós-Processamento Final** | Tela (`1.0x` res) | **Bloom seletivo** (apenas pixels acima de threshold de luminância: núcleo do Guardião, raios, janelas quentes), **Color Grading por Ato**, vinheta suave e grão de filme microscópico |

### Assinatura Visual do Protagonista & Guardião
- **Protagonista:** Silhueta legível contra qualquer fundo graças a um **rim light (luz de recorte) dinâmico** cuja cor e lado acompanham a posição em tempo real do Guardião (ciano/dourado). O **cachecol terracota** simulado por física Verlet serve simultaneamente como ponto focal de cor quente, indicador de direção do vento e feedback cinético de pulos/dashes.
- **Guardião:** Núcleo incandescente + halo volumétrico + 3 a 5 filamentos luminosos senoidais que se estendem organicamente em direção ao que chama sua atenção (um objeto de memória, um NPC falando, ou a mão do protagonista ao carregar a Descarga Elétrica).
- **UI Ultra-Minimalista (Fiel à Arte Conceitual):**
  - Zero barras de vida ou mana numéricas. Cooldowns são comunicados **diegeticamente** (o brilho do núcleo do Guardião e o tremor dos filamentos indicam quando Pulso `[Q]` e Descarga `[X]` estão prontos).
  - Indicador superior de progresso em bolinhas sutis; título do Ato aparece com tipografia serifada editorial e desaparece suavemente; "Registro do Guardião" entra como um cartão translúcido discreto no canto inferior direito.

---

## 3. Mapa de Progressão dos 5 Atos (17 Telas Interconectadas)

### Arco de Mistério Central ("Mostre, não conte")
Desde o primeiro minuto, o jogador percebe pequenas anomalias que despertam curiosidade crescente sem jamais receber um "textão" expositivo:
- **Pista 1 (Ato 1):** Cratera sem radiação letal, mas com vidro vitrificado em padrões geométricos orgânicos — *o Clarão não foi só humano?*
- **Pista 2 (Ato 2):** Plantas crescem mais rápido exatamente onde o Guardião passa; desenhos infantis na parede mostram "estrelas que desceram antes das bombas".
- **Pista 3 (Ato 3):** Nos túneis antigos, gravações mudas e esquemas militares mostram que a humanidade *tentou capturar* um primeiro fragmento do Guardião antes da guerra.
- **Pista 4 (Ato 4):** Os drones sentinelas não reagem ao Guardião como inimigo — alguns hesitam, reconhecendo sua frequência.
- **Pista 5 (Ato 5):** O Santuário revela a verdade silenciosa: o Guardião é uma consciência simbiótica antiga da própria Terra, desperta sempre que uma espécie dominante ameaça o bioma inteiro.

---

### ATO 1 — CUIDADO (*Ruínas da Cidade*)
**Paleta:** Cinzas, cinza-azulado petróleo + luz ciano e recorte dourado.  
**Clima:** Cinzas caindo em câmera lenta, garoa fina intermitente, poças d'água reflexivas.  
**Tema Moral:** Empatia diante da escassez.

| Tela | Nome | Mecânica Introduzida / Combinada | Dif. | Ritmo | Gancho de Curiosidade & Segredo |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1-1** | **Cinzas do Amanhã** | Movimento com peso, pulo responsivo (coyote/buffer), agachar sob vigas, interação `[E]`. O Guardião desperta e começa a seguir o jogador. | 1/10 | Descoberta / Silêncio | Ao passar sobre a primeira poça d'água, o reflexo mostra o céu *antes* do Clarão por 1 segundo. **Segredo:** 1º Eco do Passado (brinquedo intacto num carro). |
| **1-2** | **Fios Soltos** | Empurrar objetos (caixas), placas de pressão, primeiro **Pulso de Ressonância `[Q]`** revelando plataformas espectrais. | 2/10 | Puzzle calmo | Quando o Pulso atinge um muro rachado, revela silhuetas luminosas de pessoas correndo na hora do Clarão. **Segredo:** 1º Fragmento de Ressonância no topo de um ônibus tombado. |
| **1-3** | **A Menina sob a Marquise** | **Descarga Elétrica `[X]`** (destruir barreira frágil + energizar disjuntor à distância). **Encontro Moral: Lina** (criança faminta). | 3/10 | Emoção / Escolha | O Guardião estende um filamento suave até Lina enquanto ela fala. Se o jogador disparar o raio perto dela, ela recua e o Guardião registra no Diário. **Escolha:** Dividir ração / Dar um pedaço / Seguir em frente. |
| **1-4** | **Viaduto Partido** | **Wall-jump** + **Dash** combinados com destroços em queda e primeiro Drone Sentinela (evitar ou destruir com Descarga). | 4/10 | Tensão crescente | No último pilar, um terminal apagado exibe o símbolo do Guardião gravado em metal *antes* da guerra — primeiro grande choque de curiosidade. |

---

### ATO 2 — EGOÍSMO (*O Abrigo Disputado*)
**Paleta:** Verde musgo profundo, natureza retomando ruínas de concreto + luz âmbar dourada.  
**Clima:** Esporos flutuantes, raios de sol filtrados por folhagem densa, vento moderado.  
**Tema Moral:** Propriedade, poder e exclusão quando há recursos limitados.

| Tela | Nome | Mecânica Introduzida / Combinada | Dif. | Ritmo | Gancho de Curiosidade & Segredo |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **2-1** | **Raízes sobre o Aço** | **Condução em Cadeia**: disparar a Descarga Elétrica em relés/cabos energiza circuitos inteiros fora da linha de visão. Plataformas móveis. | 4/10 | Exploração | Flores bioluminescentes desabrocham instantaneamente onde o Pulso `[Q]` passa. **Encontro:** Clara & Tomás (reagem ao que você fez com Lina no Ato 1). |
| **2-2** | **A Comporta de Jonas** | Puzzles verticais com contrapesos, plataformas que desabam e drones em patrulha dupla. **Rotas alternativas:** caminho superior (puzzle técnico) vs. caminho inferior (furtivo). | 5/10 | Puzzle + Stealth | Murais infantis no concreto mostram uma "luz com fios" protegendo árvores — pista de que o Guardião já foi visto antes. **Segredo:** Câmara escondida atrás de barreira frágil com 2º Eco. |
| **2-3** | **O Preço do Abrigo** | **Encontro Moral: Jonas** no depósito blindado. Se confrontado ou se o jogador usar força/raio perto da porta, muda a postura de Jonas e do grupo. | 5/10 | Clímax dramático | A câmera enquadra o interior do abrigo: há comida para dezenas de pessoas, mas cadeados demais. **Escolha:** Pressionar Jonas a abrir para todos / Negociar só para si / Ignorar e descer aos túneis. |

---

### ATO 3 — MEDO (*Túneis Subterrâneos*)
**Paleta:** Vermelho queimado, laranja de emergência, ferrugem e escuridão profunda.  
**Clima:** Brasas lentas, vapor pressurizado, piscar de lâmpadas de emergência, claustrofobia.  
**Tema Moral:** Paranoia coletiva e violência preventiva contra o desconhecido.

| Tela | Nome | Mecânica Introduzida / Combinada | Dif. | Ritmo | Gancho de Curiosidade & Segredo |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **3-1** | **Linha Morta** | **Escuridão Ativa**: o raio de luz do Guardião é sua principal fonte de visão; usar `[Q]` ilumina o túnel inteiro brevemente, mas alerta drones próximos. Válvulas de vapor. | 6/10 | Suspense | Trilhos de metrô cheios de malas abandonadas em fila perfeita — ninguém correu, todos pararam para olhar algo no teto. |
| **3-2** | **Estação Silêncio** | **Furtividade Ambiental**: agachar atrás de vagões e pilares para evitar cones de busca de sentinelas reforçados; neutralizar arcos elétricos com Descarga `[X]`. | 6/10 | Stealth tenso | **Segredo Crucial:** Laboratório improvisado atrás de porta energizada com 3 relés. Mostra cápsulas vazias e um diagrama de ressonância idêntico ao Guardião. |
| **3-3** | **Os Olhos no Escuro** | **Encontro Moral: Sobreviventes do Túnel** (encurralados pelo pavor, confundem o Guardião com uma arma). | 6/10 | Tensão emocional | O Guardião *recua fisicamente* para trás do jogador, diminuindo sua luz para parecer inofensivo. **Escolha:** Aproximar-se devagar e acalmar / Passar em silêncio sem ajudar / Intimidar com Descarga Elétrica (impacto forte no Diário). |
| **3-4** | **Colapso dos Trilhos** | **Set-Piece de Fuga/Ritmo:** Túnel desabando atrás do jogador — combina dash, wall-jump, plataformas espectrais em sequência rápida e estilhaçamento de destroços no ar com `[X]`. | 7/10 | Adrenalina pura | A saída se abre bruscamente para o vento frio e o horizonte azul da tempestade, criando o maior contraste visual e sonoro do jogo. |

---

### ATO 4 — CORAGEM (*A Grande Ponte em Colapso*)
**Paleta:** Azul profundo noturno, aço molhado, tempestade + relâmpagos e ouro luminoso.  
**Clima:** Chuva inclinada, rajadas de vento periódicas que empurram o jogador, clarões de trovão revelando a silhueta inteira da ponte.  
**Tema Moral:** Sacrifício e solidariedade sob risco real.

| Tela | Nome | Mecânica Introduzida / Combinada | Dif. | Ritmo | Gancho de Curiosidade & Segredo |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **4-1** | **Cabos ao Vento** | **Rajadas de Vento Dinâmicas** (avisadas pelo cachecol terracota e partículas horizontais): afetam saltos e dashes; agachar ancora o personagem. | 7/10 | Épico / Desafiador | No horizonte, além da neblina da ponte, vê-se pela primeira vez um feixe vertical dourado subindo até as nuvens — o Santuário. |
| **4-2** | **O Pilar Central** | **Maestria de Mecânicas:** Combinação de plataformas espectrais temporizadas (`[Q]`/`[X]`), condução em cadeia sob chuva, sentinelas aéreos e blocos móveis em contrapeso. | 8/10 | Teste de habilidade | A fita amarela amarrada no pilar central (referência ao protótipo) balança violentamente. **Segredo:** Último Fragmento de Verdade em uma viga inferior acessível apenas por wall-jump + dash no tempo do vento. |
| **4-3** | **A Margem que Cede** | **Clímax Moral da Ponte (Lina & Tomás):** Se Lina foi ajudada no Ato 1, ela aparece usando a manta e segura a trava auxiliar; caso contrário, Tomás luta sozinho. | 8/10 | Clímax emocional | Enquanto a estrutura range, o Guardião vibra em dourado puro pela primeira vez. **Escolha:** Segurar o contrapeso para os outros passarem / Correr primeiro / Improvisar amarra e dividir o risco. |

---

### ATO 5 — VEREDITO (*Santuário da Terra*)
**Paleta:** Branco mineral, mármore rachado, água espelhada e ouro luminoso.  
**Clima:** Silêncio absoluto, pétalas e partículas de ouro subindo lentamente (gravidade invertida sutil).  
**Tema Moral:** Consequência e responsabilidade — o espelho de quem você foi.

| Tela | Nome | Mecânica Introduzida / Combinada | Dif. | Ritmo | Gancho de Curiosidade & Segredo |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **5-1** | **Corredor dos Ecos** | Sem inimigos. Ao caminhar sobre o espelho d'água, **ecos visuais** das suas escolhas (Lina, Jonas, Túneis, Ponte) se materializam em luz ao usar `[Q]`. | 2/10 | Contemplativo | Os reflexos na água mostram o impacto real de cada escolha no destino daqueles sobreviventes. |
| **5-2** | **A Memória da Terra** | Puzzle simbólico final de **Sintonia**: alinhar 3 pilares de ressonância com Pulso + Descarga sem violência. Se o jogador coletou os **4 Segredos de Verdade**, uma 4ª câmara oculta se abre revelando a origem do Guardião. | 4/10 | Revelação | Sem texto longo: um mural vivo de luz mostra o planeta curando-se de extinções passadas — o Guardião é o "anticorpo" da própria biosfera. |
| **5-3** | **Diante da Terra** | **Altar do Veredito.** Confronto final silencioso e poético com o Guardião. A arquitetura do Santuário muda de cor conforme seu perfil moral. | 1/10 | Catarse / Finais | **5 Finais possíveis:** *Extermínio*, *Quarentena*, *Cura*, *Sacrifício* e o **Final Secreto: *Sintonia*** (desbloqueado ao combinar empatia/coragem + descoberta da origem do Guardião, onde a humanidade não é apenas perdoada, mas desperta uma nova aliança com a Terra). |

### Curva de Dificuldade & Ritmo (Visão Geral)
```text
Dificuldade
 9 |                                             [4-2][4-3]
 8 |                                        [4-1]
 7 |                              [3-4]
 6 |                    [3-1][3-2][3-3]
 5 |           [2-2][2-3]
 4 |      [1-4][2-1]                                       [5-2]
 3 |  [1-3]
 2 |[1-2]                                              [5-1]
 1 |[1-1]                                                       [5-3]
   +----------------------------------------------------------------> Progresso
     Ato 1 (Cuidado) | Ato 2 (Egoísmo) | Ato 3 (Medo) | Ato 4 (Coragem) | Ato 5 (Veredito)
```
> O pico de desafio mecânico acontece no **Ato 4 (4-2 e 4-3)**, seguido por uma descompressão emocional intencional no **Ato 5**, para que o Veredito final tenha peso narrativo e não frustração mecânica.

---

## 4. Estratégia de Adaptação Mobile (Android / iOS via Capacitor)

O jogo será construído desde o dia 1 como **Web-First & Mobile-Native Ready**, empacotado com **Capacitor 6+** para Android e iOS sem reescrever a engine.

### 4.1 Controles Ergonômicos em Modo Paisagem
- **Lado Esquerdo — Joystick Flutuante Dinâmico:** Em vez de setas rígidas, tocar em qualquer ponto da metade esquerda cria o centro do analógico virtual sob o polegar. Arrastar para baixo aciona *agachar/furtividade* suavemente com zona morta calibrada.
- **Lado Direito — Cluster em Arco Natural (Thumb Arc):**
  - **Pulo (Botão Principal — maior, base inferior direita):** suporte a *hold* para pulo variável + swipe curto para *wall-jump* natural.
  - **Descarga Elétrica `[X]` (Acima/esquerda do Pulo):** permite tocar para disparar na direção atual ou *segurar e arrastar levemente* para mirar com precisão.
  - **Dash (Direita do Pulo):** acionamento instantâneo com feedback visual no cachecol.
  - **Pulso `[Q]` (Topo do arco):** anel sutil que brilha quando carregado.
  - **Interagir `[E]` (Contextual):** só aparece próximo a NPCs, memórias ou alavancas — reduzindo poluição visual em 40% durante plataforma.
- **Detecção Inteligente de Input:** Se um **Gamepad Bluetooth** (Xbox, DualSense, Backbone, Razer Kishi) ou teclado for conectado no celular/tablet, o overlay touch desaparece automaticamente em `0.3s` e retorna ao primeiro toque na tela.
- **Feedback Háptico (`@capacitor/haptics`):**
  - *Light Impact:* aterrissagem, passos em metal, ativar placa.
  - *Medium Impact:* Dash, Pulso de Ressonância.
  - *Heavy Impact:* Descarga Elétrica rompendo barreira ou destruindo drone.

### 4.2 Safe Areas, Aspect Ratios e Orientação
- **Trava de Paisagem (`@capacitor/screen-orientation`):** Lock automático em `landscape` nos apps nativos; na Web mobile, um overlay elegante convida o jogador a girar o aparelho em modo retrato.
- **Tela Imersiva (`@capacitor/status-bar`):** Status bar e navigation bar ocultas em modo imersivo.
- **Safe Areas Reais:** Todo elemento de HUD e controles touch respeita `env(safe-area-inset-left/right/top/bottom)` para não colidir com *Dynamic Island*, notches ou barras de gesto.
- **Câmera Adaptativa para Ultrawide (19.5:9 / 20:9):** Altura virtual fixa em `720px` (como no protótipo), expandindo horizontalmente o campo de visão sem distorcer o jogo nem cortar a parte superior/inferior.

### 4.3 Orçamento de Performance (60 FPS Estáveis)
- **Resolução Dinâmica & DPR Cap:**
  - Desktop/Tablets potentes: `DPR <= 2.0`, Lightmap `0.5x`, Bloom + Film Grain ativos.
  - Smartphones intermediários (High): `DPR <= 1.5`, Lightmap `0.5x`, Bloom ativo, Film Grain simplificado.
  - Modo Econômico / Auto-downgrade (se FPS < 52 por 2.5s): `DPR = 1.0`, partículas em 50%, reflexos de água em modo estático suave, sem blur no primeiro plano.
- **Zero GC Spikes:** `ObjectPool` para partículas, segmentos de raios, poeira e textos flutuantes — nenhuma alocação de objeto no loop de renderização (`draw`).
- **Gestão de Memória de Texturas:** Atlases carregados *por Ato* (descarregando o Ato anterior da GPU na transição) e comprimidos em WebP / KTX2.
- **Ciclo de Vida Mobile (`@capacitor/app`):** Ao minimizar o app ou receber chamada, o jogo pausa automaticamente, suspende o `AudioContext` e salva o checkpoint atual.

---

## 5. Roadmap de Execução em Fases

| Fase | Escopo | Entregável Jogável |
| :---: | :--- | :--- |
| **Fase 1** | **Fundação da Engine & Vertical Slice Visual (Tela 1-1)** | Arquitetura TypeScript modular, PixiJS v8 + shaders (parallax 7 camadas, lightmap, god rays, reflexo em poça), física refinada do protagonista (cachecol Verlet) e Guardião com filamentos na **Tela 1-1**. |
| **Fase 2** | **Ato 1 Completo (Telas 1-1 a 1-4) + Core Gameplay** | Pulso `[Q]`, Descarga Elétrica `[X]`, puzzles, primeiro Sentinela, encontro moral com **Lina**, Diário do Guardião, áudio híbrido e HUD minimalista completo. |
| **Fase 3** | **Atos 2 e 3 (Telas 2-1 a 3-4)** | Condução em cadeia, rotas stealth/puzzle, **Jonas**, **Clara & Tomás**, escuridão ativa dos túneis, sobreviventes assustados e fuga cinematográfica (3-4). |
| **Fase 4** | **Atos 4 e 5 (Telas 4-1 a 5-3) + 5 Finais** | Vento dinâmico e tempestade na Ponte, clímax com Lina & Tomás, Santuário da Terra, 4 Finais + Final Secreto *Sintonia*. |
| **Fase 5** | **Polish de Estúdio & Empacotamento Mobile (Capacitor)** | Controles touch flutuantes, hápticos, profiling 60 FPS em dispositivos reais, balanceamento final de dificuldade e build Android/iOS. |

---

> **Próximo passo:** Aguardando sua aprovação deste documento (ou ajustes nos Atos, mecânicas ou stack técnica) para iniciarmos a **Fase 1 — Fundação da Engine & Vertical Slice Visual da Tela 1-1**.

