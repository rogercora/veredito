# VEREDITO (Edição Mobile) — Plano Mestre de Produção

> **Plataforma Alvo:** 100% Mobile — Android & iOS (via Capacitor + WebGL2 / PixiJS v8)  
> **Orientação:** Paisagem (Landscape) · **Meta:** 60 FPS estáveis sem superaquecer  
> **Escopo Real:** **5 Atos (Biomas) × 5 Fases = 25 Fases Jogáveis** + Câmaras Secretas + 5 Finais  
> **Duração Estimada:** 4h a 5h30 (campanha principal) · 7h+ (100% segredos + finais alternativos)  
> **Evolução Estratégica 2026 & Backlog Vivo:** Veja [VISAO_PREMIADA_E_DESAFIOS_2026.md](./VISAO_PREMIADA_E_DESAFIOS_2026.md) e [TASKS_ROADMAP.md](../TASKS_ROADMAP.md).

---

## 1. O Que Vamos Mudar (Protótipo Atual vs. Jogo Final)

| Pilar | Protótipo Atual (`veredito.html`) | VEREDITO Final (Mobile Premium) |
| :--- | :--- | :--- |
| **Tamanho & Estrutura** | 5 fases únicas em corredor reto (acaba rápido, ritmo repetitivo). | **25 fases interconectadas** (5 por Ato), cada uma com identidade própria, ritmo alternado (exploração → puzzle → tensão → escolha moral → clímax). |
| **Gráficos** | Formas geométricas simples em Canvas 2D; fundo procedural básico; iluminação por máscara simples. | **Visual de pintura digital semi-realista em WebGL2 (PixiJS v8)**: 7 camadas de parallax orgânico, god rays volumétricos, reflexos ondulados em poças d'água, neblina rasteira animada, clima vivo por Ato, primeiro plano desfocado e **rim light dinâmico** no protagonista. |
| **Protagonista & Guardião** | Boneco minimalista rígido; Guardião como bolinha com brilho simples. | Protagonista com silhueta refinada, casaco escuro, mochila, **cachecol terracota com física de tecido ao vento** e animações fluidas (corrida com peso, escalada, agachar, canalizar raio). Guardião com núcleo orgânico e **filamentos luminosos vivos** que se conectam ao cenário, aos NPCs e à mão do jogador. |
| **Gameplay & Puzzles** | Pulo, dash, caixa básica, 1 tipo de drone e raio reto simples. | **Mira tátil com câmera lenta sutil (bullet-time)** para a Descarga Elétrica, **condução em cadeia** em circuitos/relés, **furtividade real** em sombras/vagões, **rajadas de vento** que afetam saltos, **escuridão ativa**, **perseguições/fugas cinematográficas (set-pieces)** no fim de cada Ato. |
| **Narrativa & Curiosidade** | Textos diretos explicando a situação; história previsível. | Regra **"Mostre, não conte"**: mistério crescente desde o minuto 1 sobre o que causou o Clarão e a verdadeira origem do Guardião. Pistas visuais no cenário, Ecos do Passado e consequências reais que mudam fases futuras. |
| **Controles** | Botões HTML fixos adaptados de PC. | **100% desenhado para celular:** joystick flutuante no polegar esquerdo, arco ergonômico no polegar direito, botões contextuais que somem quando não são necessários, **vibração háptica** diferenciada e suporte automático a controles Bluetooth (Backbone, Kishi, Xbox/PS). |
| **Áudio** | Sintetizador simples único. | **Áudio adaptativo por camada**: música muda suavemente quando entra em stealth, perigo ou momento emocional + sons de passos diferentes por terreno (poça, cinza, metal, pedra, madeira) + "voz" harmônica do Guardião. |

---

## 2. O Que Vamos Trazer de Novo (Os Diferenciais de Jogo Premiado)

1. **Mira Tátil com "Respiro de Tempo" (Exclusivo para Mobile):**  
   Em jogos 2D no celular, mirar poderes costuma ser difícil. Em VEREDITO, quando o jogador **segura e arrasta o botão da Descarga Elétrica**, o tempo desacelera suavemente para `35%` por até 1,5s enquanto os filamentos do Guardião desenham uma linha luminosa de mira até o alvo. Ao soltar, o raio dispara com impacto seco (*hitstop* + vibração háptica + clarão na tela). Fica absurdamente satisfatório de jogar no touch.
2. **Condução Elétrica em Cadeia:**  
   O raio não serve só para quebrar barreiras: ele pode atingir um poste/cabo partido e **saltar em cadeia** por água, trilhos ou relés para abrir portas distantes, acender luzes de emergência ou sobrecarregar drones atrás de paredes.
3. **O Guardião Como Personagem Vivo (Sem Falar Demais):**  
   Ele reage a tudo fisicamente: se aproxima de objetos curiosos para chamar sua atenção, encolhe e escurece quando você é egoísta ou assusta um sobrevivente, e brilha em dourado quente quando você demonstra coragem.
4. **Set-Pieces Cinematográficos no Fim de Cada Ato:**  
   Cada um dos 5 Atos termina com uma sequência memorável (estilo *Inside* / *Ori*): desabamento do viaduto (Ato 1), invasão/evacuação do abrigo (Ato 2), fuga nos trilhos desabando no escuro (Ato 3), travessia da ponte sob tempestade e raios (Ato 4) e o Julgamento no Santuário (Ato 5).
5. **Mistério Profundo + 5º Final Secreto (*Sintonia*):**  
   Além dos 4 finais morais (*Extermínio*, *Quarentena*, *Cura*, *Sacrifício*), jogadores curiosos que encontrarem as **5 Relíquias da Origem** escondidas nos 5 Atos descobrem a verdade sobre o Guardião e destravam o final secreto verdadeiro.
6. **Rejogabilidade & Seleção de Atos:**  
   Após zerar, o jogador libera a **Linha do Tempo das Escolhas** para rejogar qualquer Ato, testar outras decisões morais, buscar os 25 Fragmentos de Ressonância e ver todos os finais.

---

## 3. Quantas Fases? Por Que 5 Atos NÃO Ficam Pequenos

Muita gente confunde **Ato (Bioma/Capítulo)** com **Fase**.  
Jogos indie premiados como *Inside* (~3h30), *Limbo* (~3h30) e *GRIS* (~4h) não precisam de 100 fases repetitivas — eles brilham porque **cada tela tem uma ideia nova e memorável**.

Para VEREDITO ter porte de jogo completo e nunca parecer curto, vamos estruturar em **5 Atos × 5 Fases = 25 Fases Jogáveis** (cada fase com duração média de 8 a 14 minutos na primeira jogada, somando **4h a 5h30 de campanha**):

### Mapa Completo das 25 Fases

#### ATO 1 — CUIDADO (*Ruínas da Cidade*) — Cinzas, azul-petróleo, ciano e ouro
- **1-1 · Despertar nas Cinzas:** Tutorial orgânico sem texto (movimento, pulo, agachar, poças reflexivas). O Guardião desperta. *Gancho:* reflexo na poça mostra a cidade antes do Clarão.
- **1-2 · O Eco das Ruas:** Empurrar objetos, placas de pressão e **Pulso de Ressonância** revelando plataformas espectrais e silhuetas do passado.
- **1-3 · A Menina sob a Marquise:** **Descarga Elétrica** (quebrar barreira + ativar disjuntor). **Encontro Moral: Lina** (dividir ração / dar metade / seguir).
- **1-4 · Avenida Partida:** **Wall-jump**, **Dash** e primeiros **Drones Sentinelas** (passar furtivo ou destruir). *Segredo:* 1ª Relíquia da Origem.
- **1-5 · Queda do Viaduto (Clímax do Ato 1):** Set-piece de travessia em estrutura cedendo com destroços caindo para estilhaçar no ar com o raio.

#### ATO 2 — EGOÍSMO (*O Abrigo Disputado*) — Verde musgo, vegetação retomando e âmbar
- **2-1 · Raízes sobre o Aço:** **Condução Elétrica em Cadeia** em cabos e relés. Encontro com **Clara & Tomás** (reagem à sua escolha com Lina).
- **2-2 · Jardins Submersos:** Puzzles com água condutora + plataformas móveis + flores que reagem ao Pulso.
- **2-3 · As Comportas:** Fase de dupla rota — caminho superior (plataforma + puzzle) ou inferior (furtividade entre drones). *Segredo:* 2ª Relíquia da Origem.
- **2-4 · O Preço do Abrigo:** **Encontro Moral: Jonas** no depósito blindado cheio de mantimentos trancados.
- **2-5 · Portões Fechados (Clímax do Ato 2):** Consequência imediata da escolha com Jonas — tensão no pátio do abrigo e descida forçada aos túneis sob alerta de sentinelas.

#### ATO 3 — MEDO (*Túneis Subterrâneos*) — Vermelho queimado, laranja, ferrugem e breu
- **3-1 · Linha Morta:** **Escuridão Ativa** (a luz do Guardião é sua visão) + válvulas de vapor pressurizado.
- **3-2 · Vagões Silenciosos:** **Furtividade Pura** sob cones de luz de drones reforçados + neutralização de arcos elétricos.
- **3-3 · Câmara Proibida:** Puzzle elétrico complexo em laboratório pré-guerra abandonado. *Segredo:* 3ª Relíquia da Origem (provas de que humanos tentaram capturar um fragmento do Guardião).
- **3-4 · Os Olhos no Escuro:** **Encontro Moral: Sobreviventes do Túnel** em pânico, confundindo o Guardião com uma arma.
- **3-5 · Colapso dos Trilhos (Clímax do Ato 3):** Fuga cinematográfica de alta adrenalina — túneis desabando atrás de você, combinando dash, wall-jump, plataformas espectrais e raio em movimento.

#### ATO 4 — CORAGEM (*A Grande Ponte em Colapso*) — Azul tempestade, aço molhado e dourado
- **4-1 · Cabos ao Vento:** **Rajadas de Vento Dinâmicas** que alteram saltos (o cachecol avisa a direção e força do vento; agachar ancora).
- **4-2 · Torre de Aço:** Escalada vertical sob chuva e relâmpagos combinando wall-jump, relés elétricos e sentinelas aéreos.
- **4-3 · O Pilar da Fita Amarela:** Fase mais desafiadora em habilidade/puzzle do jogo inteiro. *Segredo:* 4ª Relíquia da Origem.
- **4-4 · A Margem que Cede:** **Encontro Moral Final da Travessia (Lina & Tomás):** se Lina foi ajudada no Ato 1, ela volta para ajudar a segurar a trava.
- **4-5 · Último Vão (Clímax do Ato 4):** Travessia épica sob tempestade total até o feixe dourado além da neblina.

#### ATO 5 — VEREDITO (*Santuário da Terra*) — Branco, mármore rachado, espelho d'água e ouro
- **5-1 · Espelho das Escolhas:** Caminhada contemplativa onde o Pulso revela projeções luminosas das consequências reais de cada decisão sua nos Atos 1–4.
- **5-2 · Prova de Sintonia:** Puzzle elegante sem violência combinando Pulso + Descarga em harmonia com 3 monolitos.
- **5-3 · Câmara da Origem:** *Segredo:* 5ª Relíquia da Origem + mural vivo revelando o que o Guardião realmente é (o anticorpo simbiótico do planeta).
- **5-4 · Ascensão Dourada:** Sequência poética final onde a arquitetura do Santuário muda de cor conforme seu alinhamento moral.
- **5-5 · O Veredito (Altar da Terra):** Confronto final com o Guardião e desfecho em um dos **5 Finais** (*Extermínio*, *Quarentena*, *Cura*, *Sacrifício* ou *Sintonia*).

---

## 4. Arquitetura Técnica (100% Mobile-Only)

- **Engine de Renderização:** **PixiJS v8 (WebGL2)** com shaders GLSL customizados (`godRays`, `waterRipple`, `fogNoise`, `bloom`, `colorGrade`).
- **Simulação Desacoplada:** TypeScript estrito com *fixed timestep* (`60 Hz`), *Object Pooling* (zero travadinhas de Garbage Collector no celular) e fases em arquivos modulares (`src/levels/act1/1-1.ts` até `act5/5-5.ts`).
- **UI Minimalista:** React leve apenas para HUD, Diário, Diálogos e Overlay Touch (respeitando `safe-area-inset` para notches e ilhas dinâmicas).
- **Empacotamento Nativo:** **Capacitor** gerando projetos nativos **Android (Gradle/APK/AAB)** e **iOS (Xcode/IPA)** com plugins oficiais:
  - `@capacitor/screen-orientation` (trava em modo paisagem)
  - `@capacitor/status-bar` (tela cheia imersiva)
  - `@capacitor/haptics` (vibração tátil fina)
  - `@capacitor/app` (pausa automática ao minimizar ou receber ligação)
  - `@capacitor/preferences` (save seguro e instantâneo offline)
- **Qualidade Adaptativa Automática:** O jogo monitora o FPS em tempo real e ajusta silenciosamente DPR, partículas e blur para manter **60 FPS estáveis** desde celulares intermediários até topo de linha, sem drenar bateria.

---

## 5. Planejamento Completo de Produção (8 Fases de Desenvolvimento)

Cada fase abaixo termina com uma **versão jogável e testável** (no navegador em modo celular e no APK/emulador Android), para você jogar, aprovar e pedir ajustes antes de avançarmos.

### FASE 1 — Fundação da Engine + Vertical Slice Visual (Fase 1-1)
- **Objetivo:** Provar o salto gráfico, a câmera cinematográfica e o *game feel* mobile logo de cara.
- **Entregas:**
  - Estrutura de pastas TypeScript modular + instalação de **PixiJS v8** e **Capacitor**.
  - Pipeline gráfico **Art-Swappable** em WebGL2: funciona com arte procedural/estilizada de alto nível e permite plugar desenhos/PNGs customizados do criador em qualquer camada (parallax, props, terreno, personagem) sem mexer na lógica.
  - 7 camadas de parallax orgânico, god rays, neblina rasteira, poça d'água com reflexo ondulado, lightmap dinâmico e primeiro plano desfocado.
  - **Câmera Cinematográfica (`CameraSystem`)**: look-ahead orgânico, zonas de **zoom in/out**, **panning direcionado (Look-At)** para destacar eventos e segredos da fase, *trauma shake* e *letterbox* sutil em momentos-chave.
  - Protagonista redesenhado (casaco, mochila, **cachecol terracota com física Verlet**, rim light dinâmico).
  - Guardião vivo (núcleo + halo + filamentos orgânicos).
  - Física de precisão (coyote time, jump buffer, pulo variável, agachar) + **controles touch mobile** (joystick flutuante + botões em arco).
  - **Fase 1-1 jogável** com o primeiro gancho de curiosidade na poça d'água e momentos de câmera dirigidos.
- **Critério de Aprovação:** Você abre no celular, sente a resposta dos controles e olha para a tela pensando *"isso parece um jogo indie de estúdio"*.

### FASE 2 — Mecânicas Core, Puzzles, Diário & Áudio Adaptativo
- **Objetivo:** Implementar todo o kit de jogabilidade que sustenta as 25 fases.
- **Entregas:**
  - **Pulso de Ressonância** (revela plataformas espectrais, ecos do passado e atordoa drones).
  - **Descarga Elétrica com Mira Tátil + Bullet-Time sutil** (quebra barreiras, energiza disjuntores, destrói drones, assusta NPCs).
  - **Wall-jump, Dash, empurrar caixas e placas de pressão**.
  - Sistema Moral + **Diário do Guardião** + Caixa de Diálogo minimalista (idêntica à arte conceitual do Capítulo 1).
  - Sistema de áudio híbrido (música adaptativa + passos por superfície + harmônicos do Guardião) + **Haptics mobile**.

### FASE 3 — Ato 1 Completo: CUIDADO (Fases 1-1 a 1-5)
- **Objetivo:** Fechar o primeiro Ato inteiro do começo ao clímax.
- **Entregas:**
  - Construção das fases **1-2, 1-3 (Encontro com Lina), 1-4 (Drones + Wall-jump/Dash) e 1-5 (Queda do Viaduto)**.
  - 5 Fragmentos de Ressonância + 1ª Relíquia da Origem + Ecos do Passado.
  - Transições cinematográficas entre telas + sistema de Checkpoints e Save automático.

### FASE 4 — Ato 2 Completo: EGOÍSMO (Fases 2-1 a 2-5)
- **Objetivo:** Introduzir o bioma verde musgo/âmbar e puzzles mais inteligentes.
- **Entregas:**
  - Nova paleta, clima de esporos dourados, vegetação animada ao vento.
  - Mecânica nova: **Condução Elétrica em Cadeia** (relés, cabos, água condutora) + plataformas móveis.
  - Fases **2-1 a 2-5** incluindo **Clara & Tomás** (reagindo à Lina), rotas alternativas e o dilema completo de **Jonas**.

### FASE 5 — Ato 3 Completo: MEDO (Fases 3-1 a 3-5)
- **Objetivo:** Subir a tensão com atmosfera claustrofóbica, furtividade e perseguição.
- **Entregas:**
  - Paleta vermelho queimado/escuridão + brasas + vapor pressurizado.
  - Mecânicas novas: **Escuridão Ativa** + **Furtividade em vagões/sombras** + drones reforçados.
  - Fases **3-1 a 3-5** incluindo o Laboratório Pré-Guerra (grande revelação de curiosidade), Sobreviventes do Túnel e a fuga épica **Colapso dos Trilhos**.

### FASE 6 — Ato 4 Completo: CORAGEM (Fases 4-1 a 4-5)
- **Objetivo:** Clímax de desafio mecânico e emocional sob tempestade.
- **Entregas:**
  - Paleta azul tempestade/ouro + chuva inclinada + clarões de relâmpago.
  - Mecânica nova: **Rajadas de Vento Dinâmicas** integradas ao cachecol e à física de pulo.
  - Fases **4-1 a 4-5** culminando em **A Margem que Cede** (retorno de Lina se ajudada no Ato 1) e **Último Vão**.

### FASE 7 — Ato 5 Completo: VEREDITO (Fases 5-1 a 5-5) + Os 5 Finais
- **Objetivo:** Fechar a narrativa com catarse emocional e rejogabilidade.
- **Entregas:**
  - Bioma Santuário (mármore branco, espelho d'água, partículas douradas subindo).
  - Fases **5-1 a 5-5** com projeções das suas escolhas, Câmara da Origem e Altar do Veredito.
  - **5 Finais completos** (*Extermínio*, *Quarentena*, *Cura*, *Sacrifício* e *Sintonia*) + créditos elegantes + **Seleção de Atos / Linha do Tempo** pós-jogo.

### FASE 8 — Polish de Estúdio, Otimização 60 FPS & Build Mobile (Android / iOS)
- **Objetivo:** Transformar o jogo completo em um produto pronto para publicar.
- **Entregas:**
  - Profiling de FPS, memória e bateria; ajuste fino de dificuldade em todas as 25 fases.
  - Menu principal vivo (câmera sobre o Ato 1), opções de acessibilidade/sensibilidade do touch, ícone do app e splash screen animada.
  - Geração e validação dos projetos nativos **Capacitor Android (APK/AAB)** e **iOS (Xcode)** com safe areas, trava landscape e modo offline 100% funcional.

---

> **Status Atual:** Planejamento aprovado aguardando seu **"Pode começar a Fase 1!"** (ou qualquer ajuste que você queira fazer nas 25 fases ou nas mecânicas).

