# Contribuindo com VEREDITO

Obrigado por se interessar pelo **VEREDITO**! Este é meu primeiro jogo desenvolvido como projeto indie sério e está aberto no GitHub justamente para aprender em público, receber feedback honesto e me conectar com outros desenvolvedores e jogadores.

> **International developers:** You are very welcome here! Feel free to open Issues or Pull Requests in **English** or **Portuguese**.

---

## Como você pode ajudar

Você não precisa escrever código complexo para contribuir:

1. **Jogue e dê feedback sincero:** especialmente no celular em modo paisagem. Como ficaram a sensibilidade do joystick, o tamanho dos botões, a mira em câmera lenta do Raio e a fluidez geral?
2. **Reporte bugs ou ideias de puzzle:** abra uma [Issue no GitHub](https://github.com/rogercora/veredito/issues) descrevendo o aparelho/navegador e, se possível, com um print ou clipe curto.
3. **Sugira melhorias de código, performance ou nível:** confira as tarefas abertas em [`TASKS_ROADMAP.md`](TASKS_ROADMAP.md) antes de começar algo grande, ou abra uma Issue para alinharmos a ideia juntos.
4. **Envie Pull Requests (PRs):** correções de bugs, ajustes de acessibilidade/controles, otimizações de renderização e refatorações pontuais são muito bem-vindos.

---

## Rodando o projeto localmente

**Pré-requisitos:** Node.js (LTS recomendado) e npm. Não é necessária nenhuma chave de API.

```bash
git clone https://github.com/rogercora/veredito.git
cd veredito
npm install
npm run dev
```

O servidor de desenvolvimento abrirá em `http://localhost:3000`.

### Verificações antes de abrir um PR

Sempre rode os comandos abaixo e garanta que ambos passem sem erros:

```bash
npm run lint   # tsc --noEmit (checagem estrita de tipos TypeScript)
npm run build  # vite build (empacotamento de produção)
```

---

## Diretrizes de Engenharia e Arte

- **TypeScript estrito:** mantenha tipagem limpa e respeite a arquitetura desacoplada (`engine/`, `physics/`, `entities/`, `render/`, `audio/`, `input/`, `levels/`, `ui/`, `mobile/`).
- **Mobile-first a 60 FPS:** evite alocações desnecessárias dentro do loop de frame e sempre pense em ergonomia touch + safe areas em tela paisagem.
- **Identidade visual do Guardião:** preserve o conceito original do Guardião (núcleo branco puro compacto, aura suave, rastro luminoso contínuo e 2 anéis elípticos inclinados em rotação; filamentos aparecem apenas ao mirar/disparar a Descarga Elétrica).
- **Narrativa "Mostre, não conte":** diálogos devem permanecer curtos, sutis e minimalistas — o ambiente e a reação do Guardião contam a história.
- **PRs pequenos e focados:** uma melhoria ou correção por PR facilita muito a revisão e a conversa entre devs.

---

## Licença das Contribuições

Ao enviar uma contribuição, você concorda que:
- Contribuições de **código** seguem a licença **MIT** ([`LICENSE`](LICENSE)).
- Contribuições de **arte, áudio ou texto narrativo** seguem a licença **CC BY-NC-SA 4.0** ([`LICENSE`](LICENSE)), salvo acordo diferente registrado no PR.
