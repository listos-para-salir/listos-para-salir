import { paradas } from './roteiro-dados.js';

const pt = document.documentElement.lang.startsWith('pt');
const texto = (portugues, espanhol) => pt ? portugues : espanhol;
const gatilho = document.querySelector('.example');
const oferta = document.querySelector('.offer-box');
const dialogo = document.createElement('dialog');
dialogo.id = 'roteiro-exemplo';
dialogo.setAttribute('aria-labelledby', 'roteiro-titulo');
document.body.append(dialogo);

const fotos = {
  0: ['la-moneda', 'Palacio_de_la_Moneda_I.jpg', 'Palacio de La Moneda'],
  4: ['catedral', 'Catedral_Metropolitana_de_Santiago_I.jpg', 'Catedral Metropolitana'],
  12: ['cerro', 'Fuente_Neptuno_en_la_Terraza_del_Cerro_Santa_Luc%C3%ADa.jpg', 'Terraza Neptuno, Cerro Santa Lucía'],
};
const etiquetas = {
  historia: texto('História', 'Historia'), foto: texto('Fotografia', 'Fotografía'),
  gratis: texto('Gratuito', 'Gratis'), arte: 'Arte', compras: 'Compras',
  gastro: texto('Gastronomia', 'Gastronomía'), opcional: 'Opcional',
};
const periodos = [
  texto('Manhã · História, arquitetura e tradições', 'Mañana · Historia, arquitectura y tradiciones'),
  texto('Tarde · Gastronomia, cultura e vida urbana', 'Tarde · Gastronomía, cultura y vida urbana'),
  texto('Final de tarde · Um outro lado de Santiago', 'Atardecer · Otro lado de Santiago'),
];
const resumo = [
  [texto('Horário', 'Horario'), '09:30–20:30'],
  [texto('Região', 'Zona'), 'Santiago Centro'],
  [texto('Deslocamento', 'Traslado'), texto('Metrô e caminhada', 'Metro y caminata')],
  [texto('Distância', 'Distancia'), '5–7 km'],
  [texto('Intensidade', 'Intensidad'), 'Moderada'],
  [texto('Melhores dias', 'Días recomendados'), texto('Terça a sábado', 'Martes a sábado')],
  [texto('Perfil', 'Perfil'), texto('História, cultura, gastronomia e compras', 'Historia, cultura, gastronomía y compras')],
  [texto('Orçamento por pessoa', 'Presupuesto por persona'), 'CLP $102.000'],
];
const despesas = [
  [texto('Metrô', 'Metro'), '2.000'], [texto('Café / confeitaria', 'Café / repostería'), '6.000'],
  ['Museo Precolombino', '12.000'], ['Empanada', '3.000'], [texto('Almoço', 'Almuerzo'), '25.000'],
  [texto('Sorvete', 'Helado'), '4.000'], [texto('Compras e lembranças', 'Compras y recuerdos'), '15.000'],
  [texto('Jantar', 'Cena'), '35.000'],
];
const alternativas = [
  [texto('Gastronomia popular', 'Gastronomía popular'), 'Portal Fernández Concha'],
  [texto('Vinhos', 'Vinos'), 'Bocanáriz'], [texto('Drinks e gastronomia', 'Cócteles y cocina'), 'Chipe Libre'],
  [texto('Arte', 'Arte'), 'Museo Nacional de Bellas Artes'],
  [texto('Confeitarias', 'Pastelerías'), 'Pastelería La Colonia'],
  [texto('Padarias tradicionais', 'Panaderías tradicionales'), 'San Camilo'],
  [texto('Fotografia', 'Fotografía'), 'Paseo Nueva York · Bolsa de Comercio'],
  [texto('Gastronomia tradicional', 'Gastronomía tradicional'), 'Emporio Zunino'],
  [texto('Moda e garimpo', 'Moda de segunda mano'), 'Calle Bandera'],
  [texto('Viagem com crianças', 'Viaje con niños'), texto('Menos museus, mais parques e pausas', 'Menos museos, más parques y descansos')],
];

const numero = indice => String(indice + 1).padStart(2, '0');
const link = (url, rotulo) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${rotulo}</a>`;
const lista = itens => itens.map(([rotulo, valor]) => `<div><dt>${rotulo}</dt><dd>${valor}</dd></div>`).join('');
const mapaUrl = nome => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${nome}, Santiago, Chile`)}`;

function foto(indice) {
  const [arquivo, fonte, alt] = fotos[indice];
  return `<figure>
    <img src="${new URL(`santiago-${arquivo}.jpg`, import.meta.url)}" alt="${alt}" loading="lazy">
    <figcaption>${link(`https://commons.wikimedia.org/wiki/File:${fonte}`, 'Rjcastillo')} · ${link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}</figcaption>
  </figure>`;
}

function card(parada, indice) {
  const { hora, nome, tempo, tags, endereco, dica, site } = parada;
  return `<article id="roteiro-parada-${indice}" class="roteiro-parada" tabindex="-1">
    <h4><span>${numero(indice)} · <time datetime="${hora}">${hora}</time></span> ${nome}</h4>
    <div class="roteiro-tags">${tags.map(tag => `<span>${etiquetas[tag]}</span>`).join('')}<span>${tempo} min</span></div>
    <p>${pt ? parada.pt : parada.es}</p>
    ${endereco ? `<p><strong>${texto('Endereço', 'Dirección')}:</strong> ${endereco}</p>` : ''}
    ${dica ? `<p class="roteiro-dica"><strong>${texto('Dica da Thaís', 'Consejo de Thaís')}:</strong> ${texto(...dica)}</p>` : ''}
    <div class="roteiro-links">
      ${link(mapaUrl(nome), texto('Abrir no mapa ↗', 'Abrir en el mapa ↗'))}
      ${site ? link(site, texto('Site oficial ↗', 'Sitio oficial ↗')) : ''}
    </div>
    ${fotos[indice] && indice !== 0 ? foto(indice) : ''}
  </article>`;
}

function montar() {
  dialogo.innerHTML = `
    <div class="roteiro-barra">
      <span>Listos para salir · ${texto('Prévia do roteiro', 'Vista previa del itinerario')}</span>
      <button type="button" autofocus aria-label="${texto('Fechar prévia', 'Cerrar vista previa')}">×</button>
    </div>
    <div class="roteiro-conteudo">
      <div class="roteiro-capa">
        <div>
          <p class="eyebrow">${texto('Dia 01 · Santiago Centro', 'Día 01 · Santiago Centro')}</p>
          <h2 id="roteiro-titulo">${texto('Santiago além dos cartões-postais', 'Santiago más allá de las postales')}</h2>
          <p>${texto('Se a gente tivesse um dia pra caminhar pelo centro de Santiago, eu começaria pela La Moneda. No caminho, te levaria pra comer uma empanada e conhecer uma loja de chapéus com um macaquinho que bate na vitrine. Bora?', 'Si tuviéramos un día para recorrer el centro de Santiago a pie, yo partiría en La Moneda. De camino, te llevaría a comer una empanada y a conocer una sombrerería con un monito que golpea la vitrina. ¿Vamos?')}</p>
        </div>
        ${foto(0)}
      </div>
      <dl class="roteiro-resumo">${lista(resumo)}</dl>
      <section class="roteiro-mapa">
        <h3>${texto('Veja o percurso', 'Explora el recorrido')}</h3>
        <p>${texto('Toque em um número para ver a parada. O traçado liga os pontos em ordem, sem indicar as ruas a seguir.', 'Toca un número para ver la parada. El trazado une los puntos en orden sin indicar qué calles seguir.')}</p>
        <div class="roteiro-mapa-grafico"></div>
        <small>© ${link('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')}</small>
      </section>
      ${periodos.map((periodo, i) => {
        const limites = [0, 7, 14, paradas.length];
        return `<section class="roteiro-periodo"><h3>${periodo}</h3>
          ${paradas.slice(limites[i], limites[i + 1]).map((parada, j) => card(parada, limites[i] + j)).join('')}
        </section>`;
      }).join('')}
      <section class="roteiro-periodo">
        <h3>${texto('Orçamento estimado do dia', 'Presupuesto estimado del día')}</h3>
        <dl class="roteiro-despesas">${lista([...despesas.map(([item, valor]) => [item, `CLP $${valor}`]), ['Total', 'CLP $102.000']])}</dl>
        <p>${texto('Estimativa por pessoa. Os valores de alimentação, transporte e compras são referências de planejamento; confirme também ingressos e horários antes de sair.', 'Estimación por persona. Los valores de alimentación, transporte y compras son orientativos; confirma también entradas y horarios antes de salir.')}</p>
      </section>
      <section class="roteiro-periodo">
        <h3>${texto('Personalize sua experiência', 'Personaliza tu experiencia')}</h3>
        <dl class="roteiro-resumo">${lista(alternativas)}</dl>
      </section>
      <section class="roteiro-oferta">
        <p class="eyebrow">${texto('Isso é só um dia.', 'Esto es solo un día.')}</p>
        <h3>${texto('Imagine o que podemos fazer com toda a sua viagem.', 'Imagina lo que podemos hacer con todo tu viaje.')}</h3>
        <p>${texto('Cada lugar, cada parada, cada experiência. Tudo pensado para você aproveitar o Chile sem perder tempo tentando descobrir o que fazer.', 'Cada lugar, cada parada, cada experiencia. Todo pensado para que disfrutes Chile sin perder tiempo decidiendo qué hacer.')}</p>
        <p><strong>${texto('Seu estilo. Seu orçamento. Seu ritmo. Sua viagem.', 'Tu estilo. Tu presupuesto. Tu ritmo. Tu viaje.')}</strong></p>
        <p>${oferta.querySelector('h3').textContent} · <strong>${oferta.querySelector('.price').textContent}</strong></p>
        <p>${texto('O Chile está te esperando. ¿Listos para salir?', 'Chile te está esperando. ¿Listos para salir?')}</p>
      </section>
    </div>`;
  const contratar = oferta.querySelector('.cta').cloneNode(true);
  contratar.textContent = texto('Garanta meu roteiro personalizado', 'Asegura mi itinerario personalizado');
  dialogo.querySelector('.roteiro-oferta').append(contratar);
  dialogo.querySelector('button').addEventListener('click', () => dialogo.close());
  montarMapa();
}

function montarMapa() {
  const zoom = 15;
  const mundo = 256 * 2 ** zoom;
  const pontos = paradas.map(({ local: [lat, lon] }) => {
    const seno = Math.sin(lat * Math.PI / 180);
    return [mundo * (lon + 180) / 360, mundo * (0.5 - Math.log((1 + seno) / (1 - seno)) / (4 * Math.PI))];
  });
  const esquerda = Math.floor(Math.min(...pontos.map(([x]) => x))) - 58;
  const topo = Math.floor(Math.min(...pontos.map(([, y]) => y))) - 56;
  const largura = 440;
  const altura = 320;
  const tiles = [];
  for (let x = Math.floor(esquerda / 256); x * 256 < esquerda + largura; x++) {
    for (let y = Math.floor(topo / 256); y * 256 < topo + altura; y++) {
      tiles.push(`<image href="https://tile.openstreetmap.org/${zoom}/${x}/${y}.png" x="${x * 256 - esquerda}" y="${y * 256 - topo}" width="256" height="256"/>`);
    }
  }
  // Afasta números próximos, mantendo a ligação visual com a coordenada.
  const desvios = [
    [-25, -24], [-32, 20], [9, 23], [-20, 6], [8, -15], [14, -23],
    [-26, -12], [-14, 26], [-6, -18], [-5, -33], [16, 20], [25, -7],
    [0, 0], [11, 22], [-12, -16], [22, 22], [-12, 37], [-26, -12],
  ];
  const locais = pontos.map(([x, y]) => [x - esquerda, y - topo]);
  const marcadores = locais.map(([x, y], i) => {
    const [dx, dy] = desvios[i];
    const mx = x + dx;
    const my = y + dy;
    return `<line x1="${x}" y1="${y}" x2="${mx}" y2="${my}"/>
      <a href="#roteiro-parada-${i}" aria-label="${numero(i)} · ${paradas[i].nome}">
        <circle cx="${mx}" cy="${my}" r="12"/><text x="${mx}" y="${my}">${numero(i)}</text>
      </a>`;
  }).join('');
  const grafico = dialogo.querySelector('.roteiro-mapa-grafico');
  grafico.innerHTML = `<svg viewBox="0 0 ${largura} ${altura}" aria-label="${texto('Mapa das paradas em Santiago Centro', 'Mapa de las paradas en Santiago Centro')}">
    ${tiles.join('')}<polyline points="${locais.map(ponto => ponto.join(',')).join(' ')}"/>${marcadores}</svg>`;
  grafico.addEventListener('click', event => {
    const marcador = event.target.closest('a');
    if (!marcador) return;
    event.preventDefault();
    const parada = dialogo.querySelector(marcador.getAttribute('href'));
    parada.focus({ preventScroll: true });
    parada.scrollIntoView({ block: 'start' });
  });
}

gatilho.addEventListener('click', () => {
  if (!dialogo.firstElementChild) montar();
  dialogo.showModal();
  dialogo.scrollTop = 0;
});
