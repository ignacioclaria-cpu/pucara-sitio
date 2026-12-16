window.SITE = {
  nome: "PUCARÁ",

  whatsapp: {
    numero: "5493513543444",
    mensagem: "Hola, estoy interesado en sus productos",
  },

  contato: {
    email: "socialpucara@gmail.com",
    // Opcional: clave de Web3Forms (https://web3forms.com). Si está vacío, usa FormSubmit.
    web3formsChave: "",
    assunto: "Nuevo contacto desde el sitio web de PUCARÁ",
  },

  // Preventa del disyuntor. Precios en pesos argentinos.
  producto: {
    nome: "Auto extintor PUCARÁ para tableros eléctricos",
    precoMinorista: 45000,
    // Escalones mayoristas: desde "min" unidades se aplica "desconto" (0.20 = 20%)
    escalones: [
      { min: 50, desconto: 0.20 },
      { min: 100, desconto: 0.30 },
      { min: 500, desconto: 0.40 },
    ],
    sena: 0.20,
    // Link de pago de Mercado Pago para la seña (a definir). Si queda vacío,
    // la solicitud se envía por correo y PUCARÁ le manda el link de pago al cliente.
    mercadoPagoLink: "",
    // Video de cómo funciona (a futuro), por ejemplo "assets/video/como-funciona.mp4"
    video: "assets/video/como-funciona.mp4",
    videoPoster: "assets/video/como-funciona.webp",
    assunto: "Nueva solicitud de PREVENTA desde el sitio de PUCARÁ",
  },

  // Medición de la pauta. Pegá los IDs cuando los tengas (quedan vacíos = no se carga nada).
  analitica: {
    metaPixel: "",   // ej. "123456789012345"
    ga4: "",         // ej. "G-XXXXXXXXXX"
  },

  // Landing /preventa: meta de unidades y reservas confirmadas (actualizar a mano).
  // Si "reservadas" queda en null, la barra de avance no se muestra.
  meta: {
    objetivo: 3000,
    reservadas: null,
  },

  frames: {
    total: 160,
    desktop: "assets/frames/desktop/f_{n}.webp",
    mobile: "assets/frames/mobile/f_{n}.webp",
  },
};
