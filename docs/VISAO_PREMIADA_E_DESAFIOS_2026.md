# VEREDITO — Visão Premiada, Desafios Profundos & Estratégia de Mercado 2026

> **Propósito deste documento:** Elevar **VEREDITO** de um "bom plataforma indie" para uma **obra autoral concorrente a prêmios** (BIG Festival / Gamescom Latam, Apple Design Awards, Google Play Indie Accelerator, IGF) e comercialmente viável no cenário real de **2026**.  
> Complementa o [PLANO_MESTRE_VEREDITO_MOBILE.md](./PLANO_MESTRE_VEREDITO_MOBILE.md) e alimenta diretamente o [TASKS_ROADMAP.md](./TASKS_ROADMAP.md).

---

## 1. Diagnóstico Sincero (Onde Estamos vs. Onde Precisamos Chegar)

| Pilar | Situação Atual (Vertical Slice 1-1) | Nível Jogo Premiado 2026 |
| :--- | :--- | :--- |
| **Gameplay & Puzzles** | Pulo, dash, caixa em placa de pressão, barreira destrutível, disjuntor e drone de patrulha. Funciona bem como prova técnica, mas ainda é padrão conhecido. | **Mecânica-alma inconfundível** (*Ancorar o Guardião*, *Arqueologia do Clarão*, escolhas morais com custo físico real na jogabilidade e IA reativa). |
| **Narrativa & Moral** | No protótipo original, diálogos longos em janelas de texto interrompem a ação. | **"Mostre, não conte" + Escolha Física:** moralidade sentida na pele (sacrificar sua luz, sua rota ou sua segurança para salvar alguém), texto curto e cirúrgico. |
| **Interação Mobile** | Controles virtuais bons (joystick + arco direito + mira bullet-time). | Uso nativo da **tela tátil como ficção**: puxar o Guardião com o dedo, tocar para investigar, esfregar a tela para limpar cinzas e háptica cardíaca narrativa. |
| **Direção de Arte & Elegibilidade** | Kits gerados no Nano Banana recortados com qualidade visual já atmosférica. Excelente para prototipagem rápida. | **Transição planejada para Arte 100% Autoral** antes da submissão a prêmios (evitando desclassificação por regras anti-IA generativa de 2025–2026) + áudio foley/orquestral minimalista. |
| **Escopo** | Planejamento inicial de 25 fases (risco de repetição no meio da campanha). | **Escopo cirúrgico (15 a 18 fases sem gordura — 3 a 4 por Ato)** onde cada tela introduz *uma* ideia memorável (~3h30 a 4h30 de pura intensidade, como *Inside* e *Limbo*). |

---

## 2. Os 3 Grandes Desafios ("The Challenge") do Projeto

1. **Desafio de Design — Eliminar o "Enchimento de Linguiça":**  
   Jogadores abandonam jogos narrativos no Ato 2 quando percebem que os puzzles só mudam de lugar. Regra inegociável daqui em diante: **nenhuma fase existe apenas para ligar uma ponte à outra**. Cada fase precisa ter um gancho emocional, uma reviravolta mecânica ou um segredo do mundo.
2. **Desafio Técnico-Artístico — Consistência a 60 FPS no Celular:**  
   Manter shaders, luz dinâmica, partículas, física Verlet e sprites pintados fluindo liso em celulares intermediários sem parecer "colagem" e sem aquecer o aparelho.
3. **Desafio de Mercado 2026 — Descoberta & Confiança:**  
   As lojas mobile em 2026 sofrem com saturação de clones e custo altíssimo de anúncio (UA). Lançar pago "no escuro" na Play Store ou encher de propagandas destrói o jogo. Precisamos de **vitrine curada, compartilhamento orgânico e ponte PC/Steam**.

---

## 3. Os 5 Novos Pilares de Desafio & Gameplay

### 3.1. Mecânica-Alma: "Ancorar / Separar o Guardião" (Estilo *Planet of Lana* / *Neva*)
Em vez de o Guardião ficar apenas orbitando o ombro o tempo todo, o jogador pode **ancorar o Guardião em um ponto do cenário** (ou conectá-lo a um relé/lâmpada morta):
* **Como funciona:** Arraste o Guardião com o dedo (ou segure o botão de vínculo) até o ponto desejado. Ele fica lá sustentando uma porta aberta, iluminando uma sala à distância ou mantendo um campo seguro ativo.
* **Onde nasce a tensão:** Quanto mais você se afasta do Guardião, sua área iluminada encolhe, a borda da tela escurece em vinheta sufocante, o áudio entra em filtro abafado e a **háptica dispara batimentos cardíacos duplos**.
* **Recompensa emocional:** Resolver uma sala assustadora no escuro e ver o Guardião voar de volta para o seu ombro traz alívio físico imediato.

### 3.2. Moralidade com Custo Físico Real (Adeus Escolhas Sem Peso)
No protótipo antigo, ajudar ou ignorar alguém era apenas clicar em um botão de diálogo. No VEREDITO definitivo, **ser bom custa algo no gameplay; ser egoísta facilita sua vida imediata (e pesa depois)**:
* **Ato 1 — Lina (Fase 1-3):** Para salvar a Lina presa sob o frio/vigilância, você precisa **drenar o núcleo da sua própria lanterna** (ou queimar a carga do Guardião) para reativar o aquecedor/trava dela. **Resultado imediato:** você termina o Ato 1-3 e joga o início da 1-4 com **alcance de luz reduzido e recarga do Raio mais lenta**, dependendo mais de furtividade.
* **Ato 2 — Clara & Tomás / Jonas:** Abrir o depósito blindado de Jonas para todos exige enfrentar um alarme de drones em vez de passar pela porta dos fundos com segurança.
* **Ato 4 — Ponte em Colapso:** Quem você protegeu pagando um custo físico lá atrás aparece fisicamente segurando cabos, abrindo passagens ou evitando uma morte quase certa no clímax.

### 3.3. "Arqueologia do Clarão" (Puzzles de Memória Visual)
Inspirado em *Blue Prince* e *Chants of Sennaar*, o **Pulso de Ressonância** deixa de ser apenas um radar azul para plataformas invisíveis:
* Ao pulsar perto de ruínas-chave, o Guardião projeta **silhuetas translúcidas do último segundo antes da guerra** (alguém escondendo uma bateria atrás de um carro, um símbolo rabiscado na parede indicando a ordem de 3 disjuntores, pais apontando uma saída de emergência subterrânea).
* O jogador vira **detetive do mundo**, sem uma única linha de tutorial dizendo "vá ali".

### 3.4. IA Ecológica dos Sentinelas (O Mundo Lembra Como Você Joga)
Os drones não devem ter sempre o mesmo comportamento burro de ida e volta:
* **Se você destrói muitos drones com Raio no Ato 1:** Nos Atos 2 e 3, a rede de defesa adapta-se — surgem **Sentinelas Blindados** (imunes ao Raio frontal, exigindo Pulso para expor as costas ou furtividade pura) e **Patrulhas em Dupla**.
* **Se você passa em silêncio e evita violência:** Menos unidades entram em alerta, e certas áreas têm vigilância reduzida — premiando paciência e observação.

### 3.5. Set-Pieces de Clímax Dinâmicos (1 por Ato)
Cada Ato termina com uma cena jogável inesquecível de sobrevivência/puzzle em movimento:
* **Ato 1 — Queda do Viaduto:** Destroços caem em câmera lenta relativa; você estilhaça placas de concreto no ar com a mira do Raio para abrir caminho antes de o piso ceder.
* **Ato 2 — Portões do Abrigo:** Alarme geral, água subindo eletrificada e escolha em tempo real de qual comporta abrir.
* **Ato 3 — Apagão nos Trilhos:** Escuridão absoluta em vagões desabando — você só enxerga a silhueta do túnel durante os seus próprios disparos elétricos ou faíscas dos trilhos.
* **Ato 4 — Último Vão da Ponte:** Rajadas de vento laterais empurram seus saltos (o cachecol mostra direção e força do vento; agachar ancora o personagem) sob tempestade de relâmpagos.
* **Ato 5 — Espelho das Escolhas & Altar do Veredito:** O cenário muda arquitetura, iluminação e música de acordo com seu histórico moral real até o desfecho nos **5 Finais**.

---

## 4. Novas Interações Táteis (Exclusivas Mobile-First)

Em vez de tratar o celular como um "controle de console piorado", transformamos o toque direto na tela em linguagem do jogo:

1. **Arrastar o Guardião no Mundo (Toque Direto):**
   * O jogador pode colocar o dedo diretamente no Guardião e arrastá-lo pela tela para:
     * Espiar cantos escuros antes de pular;
     * Atrair o cone de luz de um drone para o lado oposto (distração luminosa);
     * Posicionar o Guardião entre dois terminais quebrados para fechar um circuito elétrico vivo com o próprio corpo.
2. **Toque de Curiosidade ("Olha Isso"):**
   * Tocar rapidamente em qualquer objeto suspeito do cenário faz o Guardião voar até lá, inclinar o brilho e emitir um acorde harmônico suave — sinalizando se há história oculta ou pista sem poluir a tela com ícones de `!`.
3. **"Limpar a Cinza" com o Dedo (Relíquias & Murais):**
   * Ao encontrar uma das **5 Relíquias da Origem** ou o mural do Ato 5, a tela abre um close tátil coberto de poeira radioativa/cinza: o jogador **esfrega o dedo sobre a tela** para limpar o vidro/pedra e revelar fotografias ou esquemas científicos da origem do Guardião (com som de atrito e háptica suave).
4. **Háptica Narrativa Diferenciada (`MobileBridge` + Capacitor Haptics):**
   * *Batimento cardíaco:* dois toques leves acelerando quando está longe do Guardião ou oculto sob um drone.
   * *Tensão do Raio:* vibração contínua crescente durante o bullet-time da mira + estalo seco no disparo.
   * *Vento / Desabamento:* tremor grave de baixa frequência sincronizado com a câmera.
5. **Cartão Compartilhável do Veredito (Viral Loop 2026):**
   * Ao final de cada Ato ou ao zerar, botão elegante de **"Gerar Cartão da Jornada"**: exporta uma imagem vertical/quadrada minimalista com o retrato do seu protagonista, alinhamento moral, sobreviventes salvos e qual final foi alcançado — pronta para WhatsApp, Instagram Stories, TikTok e X.

---

## 5. Estratégia de Sucesso & Prêmios em 2026

### 5.1. Regra de Ouro do Escopo: Qualidade de 15–18 Fases > Quantidade de 25
* **Referência real:** *Limbo* (~3h30), *Inside* (~3h30), *GRIS* (~4h). Nenhum deles tem "fases de encheção".
* **Ajuste inteligente:** Podemos trabalhar o mapa dos **5 Atos com 3 a 4 fases cirúrgicas cada (15 a 18 fases no total)** como campanha principal fechada e impecável — com opção futura de expansão gratuita (DLC/Update) se houver demanda. Isso **dobra nossas chances de realmente terminar o jogo com nível de estúdio**.

### 5.2. Modelo de Distribuição & Monetização
1. **Sem anúncios forçados, sem microtransações predatórias:** Propaganda destrói imersão narrativa.
2. **Ato 1 Gratuito ("Vitrine Completa") + Desbloqueio Único:** O jogador joga o Ato 1 inteiro de graça (40–50 min com final dramático no Viaduto). Se apaixonar pela história e pelo Guardião, paga uma única vez para liberar Atos 2 a 5.
3. **Alvo de Parcerias & Curadoria (B2B 2026):** Usar o **Ato 1 completo e polido** como peça de pitch para:
   * **Gamescom Latam / BIG Festival** (São Paulo — porta de entrada real para publishers e prêmios latino-americanos/globais);
   * **Google Play Indie Games Accelerator / Apple Arcade / Netflix Games / Crunchyroll Game Vault**;
   * **Ponte PC/Steam + Mobile:** Aproveitar que a arquitetura já é WebGL2 + TypeScript para futuramente empacotar versão **PC/Steam (com controle nativo)** — usando wishlists, demos de Steam Next Fest e YouTubers como motor de descoberta orgânica para a versão mobile.

### 5.3. Plano Honesto Sobre Arte & Prêmios (Regra Anti-IA de 2025–2026)
* **Fase Atual (Pré-produção / Vertical Slice / Validação de Gameplay):** Manter Nano Banana para produzir rápido, testar escalas, câmeras, parallax e provar que o jogo é divertido e emocionante.
* **Fase Pré-Lançamento / Premiação (Pós-Ato 1 aprovado):** Antes de submeter a grandes festivais ou lançar comercialmente como "indie premiado", substituir/finalizar os sprites e cenários por **arte 100% autoral humana** (ilustrador indie usando nossa direção de arte já validada como concept art, ou pintura manual + animação esquelética leve) e **trilha sonora autoral/foley de alta fidelidade**. Isso garante elegibilidade total em qualquer prêmio internacional e blinda o jogo contra rejeição da comunidade.

---

## 6. Resumo do Que Entra Imediatamente no Roadmap

As seguintes evoluções passam a fazer parte oficial do [TASKS_ROADMAP.md](./TASKS_ROADMAP.md):
* **Sprint 1:** Ancorar/Separar o Guardião (tensão no escuro), Escolha Física com Custo de Gameplay na Lina (1-3), Arqueologia do Clarão com `[Q]` e Meta de **"Demo Vitrine do Ato 1"**.
* **Sprint 2:** Toque Direto para Arrastar o Guardião (ponte elétrica / distração de drones) + IA Ecológica dos Sentinelas (blindagem adaptativa).
* **Sprint 3–5:** Interação Tátil "Limpar a Cinza" nas Relíquias da Origem + Set-Pieces únicos por Ato.
* **Sprint 6:** Cartão Compartilhável do Veredito + Plano de Passe Autoral de Arte & Áudio de Cinema + Submissão Vitrine/PC-Steam & Mobile.

