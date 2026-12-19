<div align="center">

<img src="public/assets/art/act1/processed/title_bg.jpg" alt="VEREDITO — Ato 1: Cuidado" width="100%" />

# VEREDITO

*Após o clarão, o que restou da humanidade está sendo observado em silêncio.*

<br />

<a href="https://vereditosurvivor.vercel.app/">
  <img src="https://img.shields.io/badge/%E2%96%B6%20JOGAR%20AGORA-Web%20%26%20Mobile-00b8d9?style=for-the-badge&logo=vercel&logoColor=white" alt="Jogar VEREDITO agora na Web e Mobile" />
</a>

<br /><br />

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PixiJS v8](https://img.shields.io/badge/PixiJS-v8_WebGL2-e72264?style=flat-square)
![Mobile First](https://img.shields.io/badge/Mobile--First-Landscape_60_FPS-2ea44f?style=flat-square)
![Status](https://img.shields.io/badge/Status-Ato_1_Vertical_Slice-f59e0b?style=flat-square)
![License](https://img.shields.io/badge/License-MIT_%2B_CC_BY--NC--SA_4.0-6366f1?style=flat-square)

</div>

---

## Sobre o Jogo

**VEREDITO** é um jogo indie 2D pós-apocalíptico de plataforma, puzzles ambientais e escolhas morais — desenvolvido em público como projeto open source com foco em **Mobile (Android/iOS via Capacitor)** e jogável imediatamente no navegador.

Após uma guerra nuclear, um **Guardião luminoso** — metáfora de um *"sistema imunológico da Terra"* — desperta para observar os últimos sobreviventes (**Lina, Jonas, Clara & Tomás**) e decidir se a humanidade merece continuar existindo. Sem facções políticas, sem longas paredes de texto: **mostre, não conte**.

### Os 5 Atos Planejados

| Ato | Tema | Cenário & Atmosfera |
| :---: | :--- | :--- |
| **1** | **CUIDADO** | Ruínas da cidade sob chuva fina — cinzas, azul-ardósia e luz ciano/dourada |
| **2** | **EGOÍSMO** | O abrigo disputado — verde musgo, natureza retomando e âmbar |
| **3** | **MEDO** | Túneis subterrâneos — vermelho queimado, laranja e escuridão profunda |
| **4** | **CORAGEM** | A grande ponte em colapso — tempestade, azul profundo e relâmpagos |
| **5** | **VEREDITO** | Santuário da Terra — mármore rachado, ouro luminoso e múltiplos finais |

---

## O que já está jogável (Vertical Slice — Ato 1)

- **Cenário pintado em camadas (parallax)** com atmosfera pós-apocalíptica, neblina, poças reflexivas e primeiro plano desfocado.
- **Movimentação precisa:** caminhada e corrida (6 frames cada), *coyote time*, *jump buffer*, pulo variável, agachar, *dash* com rastros, *wall-slide* e *wall-jump*, além de caixas empurráveis.
- **Guardião companheiro:** orbita com luz suave, rastro luminoso contínuo e reage ao movimento e às ações do jogador.
- **Mira tátil em câmera lenta (*Bullet-Time*)** para a **Descarga Elétrica** (energizar disjuntores, destruir barreiras e neutralizar Drones Sentinelas).
- **Pulso de Ressonância** para revelar plataformas espectrais e perturbar armadilhas.
- **Câmera cinematográfica** com zoom dinâmico, zonas de *look-at* para revelar pontos de interesse e tremor de impacto.
- **Áudio procedural adaptativo** (Web Audio API) sem arquivos pesados.
- **Suporte nativo a Touch (mobile paisagem), Teclado/Mouse e Gamepad Bluetooth.**

---

## Controles

| Ação | Mobile (Touch) | Desktop (Teclado / Mouse) | Gamepad |
| :--- | :--- | :--- | :--- |
| **Mover** | Joystick flutuante (esquerda) | `A` / `D` ou `←` / `→` | Analógico Esquerdo / D-Pad |
| **Agachar** | Joystick para baixo | `S` ou `↓` | Analógico p/ baixo / D-Pad ↓ |
| **Pular / Wall-jump** | Botão `PULAR` | `Espaço`, `W` ou `↑` | Botão `A` |
| **Dash** | Botão `DASH` | `Shift` ou `K` | `X` ou `RB` |
| **Interagir** | Botão `INTERAGIR` | `E` ou `Enter` | `B` |
| **Pulso de Ressonância** | Botão `PULSO` | `Q` ou `F` | `Y` ou `LB` |
| **Descarga Elétrica** | Segurar e arrastar `RAIO` *(câmera lenta)* | Segurar e arrastar Mouse *(câmera lenta)* ou `X` / `C` | `RT` |

---

## Arquitetura Modular (`src/`)

```text
src/
├── audio/      # Áudio procedural adaptativo (Web Audio API)
├── engine/     # Loop principal, câmera cinematográfica e gerenciamento de estado
├── entities/   # Protagonista, Guardião, Sentinelas e objetos interativos
├── input/      # Unificação de Touch, Teclado/Mouse e Gamepad
├── levels/     # Definições de fases e zonas de câmera (Ato 1 — level_1_1.ts)
├── mobile/     # Utilitários de tela cheia, orientação e safe areas mobile
├── physics/    # Física 2D, colisões, wall-jump, caixas e plataformas espectrais
├── render/     # Engine WebGL2 em PixiJS v8, parallax, iluminação e efeitos
└── ui/         # HUD minimalista, tela inicial e controles touch ergonômicos
```

---

## Rodar Localmente

**Pré-requisitos:** Node.js e npm. *(Nenhuma chave de API é necessária.)*

```bash
git clone https://github.com/rogercora/veredito.git
cd veredito
npm install
npm run dev
```

Depois abra `http://localhost:3000` no navegador (ou pelo IP local no celular em modo paisagem).

Para checar tipos e gerar build de produção:

```bash
npm run lint   # tsc --noEmit
npm run build  # vite build
```

---

## Documentação do Projeto

- [`TASKS_ROADMAP.md`](TASKS_ROADMAP.md) — Quadro vivo de sprints e próximas tasks.
- [`docs/VISAO_PREMIADA_E_DESAFIOS_2026.md`](docs/VISAO_PREMIADA_E_DESAFIOS_2026.md) — Visão estratégica, novos desafios e interações mobile-first.
- [`docs/PLANO_MESTRE_VEREDITO_MOBILE.md`](docs/PLANO_MESTRE_VEREDITO_MOBILE.md) — Planejamento de produção mobile em fases.
- [`docs/GAME_DESIGN_AND_ARCHITECTURE.md`](docs/GAME_DESIGN_AND_ARCHITECTURE.md) — GDD inicial, direção de arte e arquitetura técnica.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Como testar, reportar bugs e contribuir com o código.

---

## Comunidade & Contribuições

Este é o **meu primeiro jogo desenvolvido** — e abri o repositório justamente porque quero construir algo com alma, aprender em público e trocar ideia com outros devs e jogadores.

- **Testou no celular ou no PC?** Abra uma [Issue](https://github.com/rogercora/veredito/issues) contando o que sentiu (o que funcionou, o que travou e o que pode ficar mais marcante).
- **Gostou da proposta?** Deixe uma ⭐ no repositório para acompanhar a evolução do Ato 1 ao Ato 5!
- **Quer ajudar no código ou dar dicas de arquitetura/level design?** Confira o [`CONTRIBUTING.md`](CONTRIBUTING.md) — *Pull Requests e feedback técnico (em Português ou Inglês) são muito bem-vindos!*

---

## Licença

Este projeto usa **Licença Dupla** (detalhes completos em [`LICENSE`](LICENSE)):

- **Código-fonte (`src/`, configurações e scripts):** [MIT License](LICENSE) — livre para estudar, modificar e contribuir.
- **Arte, áudio, personagens e narrativa (`public/assets/`, `public/veredito.html` e documentos criativos):** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) — compartilhamento e estudo não comerciais com crédito; uso comercial requer permissão por escrito do autor.
