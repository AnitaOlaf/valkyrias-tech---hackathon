/* =========================================================
   VIVA+ · dados de demonstração
   (num app real, isto viria de uma API)
   ========================================================= */
const DADOS = {
  usuaria: { nome: "Suely" },

  /* Swipe "Do que você gosta?" (passo 8) */
  gostos: [
    { id: "cafe",       nome: "Café",        desc: "Tomar um café e conversar",       foto: "img/gosto-cafe.jpg" },
    { id: "caminhada",  nome: "Caminhada",   desc: "Caminhar no parque com amigas",   foto: "img/gosto-caminhada.jpg" },
    { id: "shopping",   nome: "Shopping",    desc: "Passear e fazer compras",         foto: "img/gosto-shopping.jpg" },
    { id: "artesanato", nome: "Artesanato",  desc: "Pintar e criar com as mãos",      foto: "img/gosto-artesanato.jpg" },
    { id: "croche",     nome: "Crochê",      desc: "Fazer crochê em grupo",           foto: "img/gosto-croche.jpg" },
    { id: "danca",      nome: "Dança",       desc: "Dançar e se movimentar",          foto: "img/gosto-danca.jpg" },
    { id: "igreja",     nome: "Igreja",      desc: "Grupos de oração e de fé",        foto: "img/gosto-igreja.jpg" },
    { id: "exercicio",  nome: "Exercício",   desc: "Exercícios leves e alongamento",  foto: "img/gosto-exercicio.jpg" },
  ],

  /* Swipe "Descobrir lugares". match = outra mulher da região também curtiu */
  lugares: [
    { id: "tinta",   categoria: "OFICINA DE ARTE",             nome: "Tinta la Vida BSB", distancia: "800 m · café a partir de R$ 10", interessadas: 3, acessivel: true, pet: false, foto: "img/tinta-la-vida.jpg" },
    { id: "forro",   categoria: "DANÇA",                       nome: "Forró do Guará",    distancia: "2,1 km · sábados, 16h",          interessadas: 8, acessivel: true, pet: false, foto: "img/forro-do-guara.jpg",
      match: { nome: "Ana", idade: 67, foto: "img/ana.jpg", quando: "sábado, 16h" } },
    { id: "pilates", categoria: "EXERCÍCIO · PARQUE DA CIDADE", nome: "Pilates no Parque", distancia: "3,4 km · gratuito · manhãs",     interessadas: 5, acessivel: true, pet: true,  foto: "img/pilates-parque.jpg" },
    { id: "atelie",  categoria: "ARTESANATO",                  nome: "Ateliê da Vila",    distancia: "1,2 km · gratuito",              interessadas: 4, acessivel: true, pet: true,  foto: "img/atelie-da-vila.jpg" },
  ],

  racas: ["Preta", "Parda", "Branca", "Amarela", "Indígena"],

  deficiencias: ["Visual", "Auditiva", "Física", "Intelectual", "Múltipla", "Surdocegueira"],
  neurodivergencias: ["TEA (autismo)", "TDAH", "Dislexia", "Discalculia"],

  comorbidades: [
    "Hipertensão arterial (pressão alta)",
    "Diabetes mellitus (tipo 1 ou 2)",
    "Obesidade",
    "Dislipidemia (colesterol alto)",
    "Hipotireoidismo ou hipertireoidismo",
    "Doenças cardiovasculares (coração)",
    "Doença renal crônica (rins)",
    "Asma",
  ],

  emergencia: [
    { rotulo: "Polícia – 190", tel: "190" },
    { rotulo: "SAMU – 192", tel: "192" },
  ],
};
