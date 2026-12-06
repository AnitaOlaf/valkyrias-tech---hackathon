/* =========================================================
   VIVA+ Â· dados de demonstraÃ§Ã£o
   (num app real, isto viria de uma API)
   ========================================================= */
const DADOS = {
  usuaria: { nome: "Suely" },

  /* Swipe "Do que vocÃª gosta?" (passo 8) */
  gostos: [
    { id: "cafe",       nome: "CafÃ©",        desc: "Tomar um cafÃ© e conversar",       foto: "assets/images/gosto-cafe.jpg" },
    { id: "caminhada",  nome: "Caminhada",   desc: "Caminhar no parque com amigas",   foto: "assets/images/gosto-caminhada.jpg" },
    { id: "shopping",   nome: "Shopping",    desc: "Passear e fazer compras",         foto: "assets/images/gosto-shopping.jpg" },
    { id: "artesanato", nome: "Artesanato",  desc: "Pintar e criar com as mÃ£os",      foto: "assets/images/gosto-artesanato.jpg" },
    { id: "croche",     nome: "CrochÃª",      desc: "Fazer crochÃª em grupo",           foto: "assets/images/gosto-croche.jpg" },
    { id: "danca",      nome: "DanÃ§a",       desc: "DanÃ§ar e se movimentar",          foto: "assets/images/gosto-danca.jpg" },
    { id: "igreja",     nome: "Igreja",      desc: "Grupos de oraÃ§Ã£o e de fÃ©",        foto: "assets/images/gosto-igreja.jpg" },
    { id: "exercicio",  nome: "ExercÃ­cio",   desc: "ExercÃ­cios leves e alongamento",  foto: "assets/images/gosto-exercicio.jpg" },
  ],

  /* Swipe "Descobrir lugares". match = outra mulher da regiÃ£o tambÃ©m curtiu */
  lugares: [
    { id: "tinta",   categoria: "OFICINA DE ARTE",             nome: "Tinta la Vida BSB", distancia: "800 m Â· cafÃ© a partir de R$ 10", interessadas: 3, acessivel: true, pet: false, foto: "assets/images/tinta-la-vida.jpg" },
    { id: "forro",   categoria: "DANÃ‡A",                       nome: "ForrÃ³ do GuarÃ¡",    distancia: "2,1 km Â· sÃ¡bados, 16h",          interessadas: 8, acessivel: true, pet: false, foto: "assets/images/forro-do-guara.jpg",
      match: { nome: "Ana", idade: 67, foto: "assets/images/ana.jpg", quando: "sÃ¡bado, 16h" } },
    { id: "pilates", categoria: "EXERCÃCIO Â· PARQUE DA CIDADE", nome: "Pilates no Parque", distancia: "3,4 km Â· gratuito Â· manhÃ£s",     interessadas: 5, acessivel: true, pet: true,  foto: "assets/images/pilates-parque.jpg" },
    { id: "atelie",  categoria: "ARTESANATO",                  nome: "AteliÃª da Vila",    distancia: "1,2 km Â· gratuito",              interessadas: 4, acessivel: true, pet: true,  foto: "assets/images/atelie-da-vila.jpg" },
  ],

  racas: ["Preta", "Parda", "Branca", "Amarela", "IndÃ­gena"],

  deficiencias: ["Visual", "Auditiva", "FÃ­sica", "Intelectual", "MÃºltipla", "Surdocegueira"],
  neurodivergencias: ["TEA (autismo)", "TDAH", "Dislexia", "Discalculia"],

  comorbidades: [
    "HipertensÃ£o arterial (pressÃ£o alta)",
    "Diabetes mellitus (tipo 1 ou 2)",
    "Obesidade",
    "Dislipidemia (colesterol alto)",
    "Hipotireoidismo ou hipertireoidismo",
    "DoenÃ§as cardiovasculares (coraÃ§Ã£o)",
    "DoenÃ§a renal crÃ´nica (rins)",
    "Asma",
  ],

  emergencia: [
    { rotulo: "PolÃ­cia â€“ 190", tel: "190" },
    { rotulo: "SAMU â€“ 192", tel: "192" },
  ],
};

