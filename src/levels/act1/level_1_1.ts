import type { LevelDefinition } from '../LevelSchema';

/**
 * FASE 1-1 — DESPERTAR NAS CINZAS (Versão Completa de Vertical Slice)
 * Contém todas as mecânicas core jogáveis logo de cara:
 * - Movimento, Pulo, Agachar sob vigas, Dash, Wall-Jump
 * - Caixa empurrável + Placa de pressão abrindo portão
 * - Pulso de Ressonância [Q] revelando Plataformas Espectrais e atordoando Drones
 * - Descarga Elétrica com Mira Tátil em Câmera Lenta (destrói barreiras, drones e energiza disjuntor elevado)
 * - 3 Momentos de Câmera Cinematográfica dramáticos (zoom-in na poça, pan revelando o pátio do drone, vista ampla)
 */
export const LEVEL_1_1: LevelDefinition = {
  id: '1-1',
  act: 1,
  actLabel: 'ATO I',
  actTitle: 'Cuidado',
  sceneName: 'Despertar nas Cinzas',
  width: 4200,
  height: 760,
  groundY: 575,
  spawn: { x: 180, y: 575 },
  windBase: -28,

  platforms: [
    // Solo contínuo com variação natural
    { x: 0, y: 575, w: 1220, h: 220, kind: 'ground' },
    { x: 1220, y: 595, w: 580, h: 200, kind: 'ground' },
    { x: 1800, y: 575, w: 2400, h: 220, kind: 'ground' },

    // Degrau baixo inicial
    { x: 450, y: 525, w: 105, h: 50, kind: 'ruin' },

    // Viga caída (passagem baixa: agachar)
    { x: 1300, y: 495, w: 220, h: 44, kind: 'beam' },

    // Barreira frágil destrutível com Descarga Elétrica!
    { id: 'bar_1', x: 1710, y: 455, w: 32, h: 140, kind: 'ruin', destructible: true },

    // Portão controlado pela Placa de Pressão (caixa empurrável)
    { id: 'gate_1', x: 2260, y: 425, w: 26, h: 150, kind: 'wall', gateId: 'gate_plate_1' },

    // Parede vertical para Wall-Jump até as plataformas superiores
    { x: 2460, y: 315, w: 28, h: 260, kind: 'wall' },
    { x: 2630, y: 315, w: 28, h: 195, kind: 'wall' },
    { x: 2488, y: 315, w: 142, h: 22, kind: 'ledge', passable: true },

    // Portão final aberto ao energizar o Disjuntor elevado com a mira lenta do Raio!
    { id: 'gate_2', x: 3560, y: 415, w: 28, h: 160, kind: 'wall', gateId: 'gate_switch_1' },
  ],

  spectralPlatforms: [
    { id: 'sp_1', x: 2730, y: 440, w: 135, h: 18 },
    { id: 'sp_2', x: 2940, y: 365, w: 145, h: 18 },
  ],

  movables: [
    { id: 'crate_1', x: 1920, y: 521, w: 54, h: 54 },
  ],

  plates: [
    { id: 'plate_1', x: 2130, y: 575, w: 74, targetGateId: 'gate_plate_1' },
  ],

  switches: [
    // Disjuntor no alto — perfeito para testar a Mira em Câmera Lenta!
    { id: 'sw_1', x: 3440, y: 405, targetGateId: 'gate_switch_1', label: 'Energizar Disjuntor' },
  ],

  sentinels: [
    { id: 'sent_1', x: 2880, y: 470, minX: 2700, maxX: 3120, speed: 95 },
    { id: 'sent_2', x: 3320, y: 455, minX: 3180, maxX: 3490, speed: 115 },
  ],

  puddles: [
    { id: 'puddle_vision', x: 740, y: 575, w: 260, preFlashVision: true },
    { id: 'puddle_mid', x: 1860, y: 575, w: 190 },
    { id: 'puddle_end', x: 3720, y: 575, w: 240 },
  ],

  props: [
    { kind: 'ruinArch', x: 120, y: 575, scale: 1.1 },
    { kind: 'car', x: 310, y: 575, scale: 1.0 },
    { kind: 'lampPost', x: 690, y: 575, scale: 1.05 },
    { kind: 'bush', x: 640, y: 575, scale: 1.0 },
    { kind: 'bush', x: 1020, y: 575, scale: 1.2 },
    { kind: 'rubble', x: 1180, y: 575, scale: 1.0 },
    { kind: 'sign', x: 1610, y: 595, scale: 1.0 },
    { kind: 'treeDead', x: 1830, y: 575, scale: 1.15 },
    { kind: 'car', x: 2360, y: 575, scale: 1.0, flip: true },
    { kind: 'lampPost', x: 3160, y: 575, scale: 1.05 },
    { kind: 'billboard', x: 3680, y: 575, scale: 1.1 },
    { kind: 'bush', x: 3920, y: 575, scale: 1.3 },
  ],

  memories: [
    {
      id: 'mem_1_1_toy',
      x: 350,
      y: 575,
      title: 'Eco do Passado',
      text: 'Um pequeno avião de madeira intacto sobre o painel coberto de cinzas. Quem saiu daqui não teve tempo de olhar para trás.',
      journalQuote: 'Deteve-se diante de uma memória esquecida no metal frio.',
    },
    {
      id: 'mem_1_1_glass',
      x: 3190,
      y: 575,
      title: 'Vidro Vitrificado',
      text: 'O asfalto derreteu formando espirais geométricas perfeitas. Nenhuma bomba conhecida deixa marcas em espiral.',
      journalQuote: 'Notou os padrões vitrificados no solo. A curiosidade despertou.',
    },
  ],

  shards: [
    { id: 'shard_1_1_a', x: 3010, y: 315 },
  ],

  cameraZones: [
    {
      id: 'cam_puddle_closeup',
      x: 700,
      w: 320,
      zoom: 1.26,
      lookAtX: 870,
      lookAtY: 505,
      pullStrength: 0.65,
      letterbox: 0.68,
      journalTrigger: {
        id: 'journal_puddle_vision',
        title: 'Reflexo Partido',
        quote: 'Por um instante, a água refletiu um céu que não existe mais.',
        mood: 'memory',
      },
    },
    {
      // Pan cinematográfico dramático destacando a Barreira, a Caixa e o Portão à frente!
      id: 'cam_patio_reveal',
      x: 1560,
      w: 140,
      oneShot: true,
      holdDuration: 2.3,
      zoom: 0.78,
      lookAtX: 2040,
      lookAtY: 460,
      letterbox: 0.85,
      journalTrigger: {
        id: 'journal_barricade',
        title: 'Caminho Obstruído',
        quote: 'A energia do Guardião pode partir o concreto frágil diante de si.',
        mood: 'curious',
      },
    },
    {
      // Pan dramático mostrando o Drone Sentinela e o Disjuntor elevado no alto!
      id: 'cam_drone_reveal',
      x: 2660,
      w: 140,
      oneShot: true,
      holdDuration: 2.4,
      zoom: 0.76,
      lookAtX: 3150,
      lookAtY: 420,
      letterbox: 0.88,
      journalTrigger: {
        id: 'journal_sentinels',
        title: 'Sentinelas na Névoa',
        quote: 'Olhos mecânicos ainda patrulham o que restou da avenida.',
        mood: 'courage',
      },
    },
  ],

  dialogues: [
    {
      id: 'dlg_1_1_radio',
      x: 1320,
      y: 575,
      radius: 78,
      promptLabel: 'Ouvir Rádio',
      scene: {
        id: 'scene_1_1_radio',
        speaker: 'Rádio na Neblina',
        lines: [
          '“...alguém na frequência? A lanterna do abrigo falhou. Se sobrou qualquer carga por aí...”',
        ],
        choices: [
          {
            id: 'radio_care',
            label: 'Enviar um pulso de energia pelo transmissor',
            axis: 'care',
            guardianMood: 'warm',
            journalTitle: 'Sinal na Neblina',
            journalQuote: 'Dividiu a pouca luz que tinha com uma voz sem rosto na névoa.',
            responseLine:
              'O chiado cede lugar a um suspiro de alívio. A luz do Guardião aquece ao seu redor.',
            flagKey: 'radio_1_1',
            flagValue: 'answered',
          },
          {
            id: 'radio_courage',
            label: 'Responder no rádio: “Segurem firme, estou indo até aí”',
            axis: 'courage',
            guardianMood: 'courage',
            journalTitle: 'Promessa nas Cinzas',
            journalQuote: 'Prometeu presença em um mundo onde ninguém promete amanhã.',
            responseLine:
              'Um breve silêncio — depois um “obrigado” quase inaudível antes da estática voltar.',
            flagKey: 'radio_1_1',
            flagValue: 'promised',
          },
          {
            id: 'radio_selfish',
            label: 'Desligar o transmissor e guardar a carga',
            axis: 'selfish',
            guardianMood: 'recoil',
            journalTitle: 'Silêncio Calculado',
            journalQuote: 'O silêncio também é uma resposta. O Guardião recuou alguns passos.',
            responseLine:
              'A luz âmbar do aparelho se apaga. O Guardião flutua mais distante atrás de você.',
            flagKey: 'radio_1_1',
            flagValue: 'ignored',
          },
        ],
      },
    },
  ],

  exit: {
    x: 4040,
    y: 575,
    label: 'Seguir para O Eco das Ruas',
  },
};
