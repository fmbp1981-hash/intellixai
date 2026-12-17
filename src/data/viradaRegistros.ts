import yoloTurma1 from "@/assets/virada/yolo-turma-1.jpeg.asset.json";
import yoloTurma2 from "@/assets/virada/yolo-turma-2.jpeg.asset.json";
import yoloInstrutor from "@/assets/virada/yolo-instrutor.jpeg.asset.json";
import yoloVideoInstrutor from "@/assets/virada/yolo-instrutor-video.mp4.asset.json";
import yoloVideoInstrutorPoster from "@/assets/virada/yolo-instrutor-video-poster.jpg.asset.json";
import yoloVideoParticipantes from "@/assets/virada/yolo-participantes-video.mp4.asset.json";
import yoloVideoParticipantesPoster from "@/assets/virada/yolo-participantes-video-poster.jpg.asset.json";
import frameInstrutorTela from "@/assets/virada/yolo-frame-instrutor-tela.jpg.asset.json";
import frameInstrutorExplica from "@/assets/virada/yolo-frame-instrutor-explica.jpg.asset.json";
import frameParticipantesAtentos from "@/assets/virada/yolo-frame-participantes-atentos.jpg.asset.json";
import frameInstrutorApontando from "@/assets/virada/yolo-frame-instrutor-apontando.jpg.asset.json";
import frameParticipantePergunta from "@/assets/virada/yolo-frame-participante-pergunta.jpg.asset.json";
import frameMaosNaMassa from "@/assets/virada/yolo-frame-maos-na-massa.jpg.asset.json";

export type Midia = {
  tipo: "image" | "video";
  url: string;
  alt: string;
  poster?: string;
};

export type RegistroTurma = {
  id: string;
  cliente: string;
  formato: string;
  data: string;
  local: string;
  descricao: string;
  midias: Midia[];
  /** Reel público do Instagram (incorporado só quando o visitante clica). */
  instagramReel?: { url: string; perfil: string; colaboracao?: string };
  /** Cópia do Reel hospedada no próprio site (toca sem carregar o Instagram). */
  reelVideo?: { url: string; poster: string };
  /** O que a equipe aprendeu / destaques da turma. */
  destaques?: string[];
  citacao?: string;
};

export const registrosVirada: RegistroTurma[] = [
  {
    id: "clinica-lacos-2026-11-12",
    cliente: "Clínica Laços",
    formato: "In Company",
    data: "12 de novembro de 2026",
    local: "Recife · PE · equipe de psicologia",
    descricao:
      "Três horas, ferramentas gratuitas e nenhum dado de paciente: a equipe de psicologia da Clínica Laços aprendeu a usar IA na rotina de trabalho, com casos montados ao vivo durante a imersão.",
    midias: [],
    reelVideo: {
      url: "/virada/clinica-lacos-reel.mp4",
      poster: "/virada/clinica-lacos-reel-poster.jpg",
    },
    instagramReel: {
      url: "https://www.instagram.com/reel/DfsEp2goAhi/",
      perfil: "@clinica_lacos",
      colaboracao: "com @ai_intellix e @fmbp1981",
    },
    destaques: [
      "Criar um carrossel para o Instagram em minutos",
      "Receber todo dia às 7h o resumo dos e-mails e da agenda",
      "Transformar a reunião da equipe em plano de ação",
      "Estudar artigos científicos com a fonte citada em cada resposta",
    ],
    citacao:
      "A IA cuida do repetitivo. O cuidado continua sendo de quem atende.",
  },
  {
    id: "yolo-coliving-2026-08-27",
    cliente: "Yolo Coliving",
    formato: "In Company",
    data: "27 de agosto de 2026",
    local: "Recife · PE",
    descricao:
      "Equipe capacitada nas principais ferramentas de IA aplicadas à rotina comercial e operacional, com casos práticos construídos ao vivo durante a imersão.",
    midias: [
      {
        tipo: "video",
        url: yoloVideoInstrutor.url,
        poster: yoloVideoInstrutorPoster.url,
        alt: "Vídeo do instrutor da IntelliX.AI conduzindo o treinamento de IA na Yolo Coliving",
      },
      {
        tipo: "video",
        url: yoloVideoParticipantes.url,
        poster: yoloVideoParticipantesPoster.url,
        alt: "Vídeo dos participantes praticando com ferramentas de IA durante a Virada Inteligente",
      },
      {
        tipo: "image",
        url: yoloTurma1.url,
        alt: "Turma da Yolo Coliving reunida ao final da imersão Virada Inteligente",
      },
      {
        tipo: "image",
        url: yoloTurma2.url,
        alt: "Foto oficial da equipe da Yolo Coliving após o treinamento de IA da IntelliX.AI",
      },
      {
        tipo: "image",
        url: yoloInstrutor.url,
        alt: "Instrutor da IntelliX.AI conduzindo a imersão Virada Inteligente na Yolo Coliving",
      },
      {
        tipo: "image",
        url: frameInstrutorTela.url,
        alt: "Instrutor da IntelliX.AI apresentando ferramentas de IA na tela durante o treinamento",
      },
      {
        tipo: "image",
        url: frameInstrutorApontando.url,
        alt: "Instrutor demonstrando um fluxo de automação na tela para a equipe da Yolo Coliving",
      },
      {
        tipo: "image",
        url: frameInstrutorExplica.url,
        alt: "Instrutor explicando aplicações práticas de Inteligência Artificial para a rotina da empresa",
      },
      {
        tipo: "image",
        url: frameParticipantePergunta.url,
        alt: "Participante tirando dúvidas com o instrutor durante a imersão Virada Inteligente",
      },
      {
        tipo: "image",
        url: frameMaosNaMassa.url,
        alt: "Participantes colocando a mão na massa com ferramentas de IA no notebook",
      },
      {
        tipo: "image",
        url: frameParticipantesAtentos.url,
        alt: "Equipe da Yolo Coliving acompanhando a demonstração de ferramentas de IA",
      },
    ],
  },
];
