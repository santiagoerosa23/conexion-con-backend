const parametros = new URLSearchParams(window.location.search);
let idProyecto = parametros.get('id');
const esVistaPreviaAdmin = parametros.get('preview') === 'admin';
const VERSION_AVATARES = '2';
const token = localStorage.getItem('token')

const titulo = document.getElementById('tituloProyecto');
const contenidoProyecto = document.getElementById('contenidoProyecto');
const colaboradores = document.getElementById('colaboradores');
const listaComentarios = document.getElementById('listaComentarios');
const formularioOpinion = document.getElementById('formularioOpinion');

const TIPOGRAFIAS = {
  "Inter Regular": "Inter, sans-serif",
  "Arial": "Arial, sans-serif",
  "Georgia": "Georgia, serif",
  "Courier New": "'Courier New', monospace"
};

if (token) {
  const mailLabel = document.getElementById('mailLabel')
  const mailInput = document.getElementById('mail')
  mailLabel.hidden = true
  mailInput.hidden = true
  mailInput.removeAttribute('required');

}

if (esVistaPreviaAdmin) {
  document.querySelector('.caja-comentarios').hidden = true;
  cargarVistaPreviaAdmin();
} else {
  fetch(`${API_BASE_URL}/proyectos/${idProyecto}`)
    .then(response => response.json())
    .then(data => {
      console.log('Proyecto cargado:', data);
      if (data.error) {
        window.location.href = '404.html';
        return;
      }
      mostrarProyecto(data);
      cargarDisenioPublicado();
    })
    .catch(error => {
      console.error('Error al cargar el proyecto:', error);
      titulo.textContent = 'No se pudo cargar el proyecto';
    });

  fetch(`${API_BASE_URL}/proyectos/${idProyecto}/comentarios`)
    .then(response => response.json())
    .then(data => {
      console.log('Comentarios cargados:', data);
      mostrarComentarios(data);
    })
    .catch(error => {
      console.error('Error al cargar los comentarios:', error);
    });
}

async function cargarVistaPreviaAdmin() {
  try {
    if (!token) {
      throw new Error('Iniciá sesión con una cuenta de administrador para ver la previsualización.');
    }
    if (!idProyecto) {
      throw new Error('No se indicó qué proyecto previsualizar.');
    }

    const respuestaPerfil = await fetch(`${API_BASE_URL}/perfil/yo`, {
      cache: 'no-store',
      headers: { Authorization: token }
    });
    if (!respuestaPerfil.ok) {
      throw new Error('No se pudo verificar la cuenta de administrador.');
    }

    const perfil = await respuestaPerfil.json();
    if (perfil.admin !== true) {
      throw new Error('Solo los administradores pueden previsualizar proyectos pendientes.');
    }

    const respuestaSolicitudes = await fetch(`${API_BASE_URL}/admin/proyectos/pendientes`, {
      cache: 'no-store',
      headers: { Authorization: token }
    });
    if (!respuestaSolicitudes.ok) {
      throw new Error('No se pudieron cargar las solicitudes pendientes.');
    }

    const solicitudes = await respuestaSolicitudes.json();
    const proyecto = solicitudes.find((item) => String(item.id) === String(idProyecto));
    if (!proyecto) {
      throw new Error('Este proyecto ya no está entre las solicitudes pendientes.');
    }

    mostrarProyecto({
      ...proyecto,
      titulo: proyecto.titulo || proyecto.nombre || 'Proyecto sin título',
      colaboradores: proyecto.colaboradores || proyecto.integrantes || [],
      contenidoHtml: ''
    });

    const respuestaArchivo = await fetch(`${API_BASE_URL}/proyectos/${encodeURIComponent(idProyecto)}/archivo`, {
      cache: 'no-store',
      headers: { Authorization: token }
    });
    if (!respuestaArchivo.ok) {
      throw new Error('No se pudo acceder al diseño del proyecto para la previsualización.');
    }

    const documento = extraerContenidoArchivo(await respuestaArchivo.text());
    mostrarDiseño(documento);
  } catch (error) {
    console.error('Error al cargar la previsualización del proyecto:', error);
    titulo.textContent = 'No se pudo cargar la previsualización';
    contenidoProyecto.textContent = error.message;
  }
}

function mostrarProyecto(proyecto) {
  titulo.textContent = proyecto.titulo;
  const caja = document.createElement('div');
  caja.className = 'contenido-publicado';
  caja.innerHTML = proyecto.contenidoHtml || '';
  contenidoProyecto.replaceChildren(caja);

  const colabs = proyecto.colaboradores ? proyecto.colaboradores : [];
  colaboradores.replaceChildren();
  colabs.forEach((colab) => {
    const alias = colab.alias || 'Colaborador';
    const rol = colab.rol || 'Sin rol';
    const perfil = document.createElement('div');
    perfil.className = 'colaborador-rol';
    perfil.setAttribute('aria-label', `${rol}: ${alias}`);

    const avatar = document.createElement('div');
    avatar.className = 'perfil';
    const imagen = document.createElement('img');
    imagen.src = `/Assets/${obtenerAvatarPorRol(rol)}?v=${VERSION_AVATARES}`;
    imagen.alt = `Perfil de ${alias}`;
    imagen.className = 'perfil-img';
    avatar.appendChild(imagen);

    const etiquetaAlias = document.createElement('span');
    etiquetaAlias.className = 'alias-rol';
    etiquetaAlias.textContent = alias;

    perfil.append(avatar, etiquetaAlias);
    colaboradores.appendChild(perfil);
  });
}

function obtenerAvatarPorRol(rol) {
  const rolNormalizado = (rol || '').toLowerCase();
  if (rolNormalizado.includes('front')) return 'frontendPfp.png';
  if (rolNormalizado.includes('back')) return 'backendPfp.png';
  if (rolNormalizado.includes('hardware')) return 'hardwarePfp.png';
  if (rolNormalizado.includes('timi')) return 'timiPfp.png';
  if (rolNormalizado.includes('full')) return 'fullstackPfp.png';
  return 'perfil.svg';
}

function cargarDisenioPublicado() {
  fetch(`${API_BASE_URL}/proyectos/${idProyecto}/archivo-publico`)
    .then(respuesta => {
      if (!respuesta.ok) throw new Error('No se pudo cargar el diseño');
      return respuesta.text();
    })
    .then(texto => {
      const documento = extraerContenidoArchivo(texto);
      mostrarDiseño(documento);
    })
    .catch(error => {
      console.error('No se pudo cargar el diseño publicado:', error);
    });
}

function extraerContenidoArchivo(textoRespuesta) {
  if (!textoRespuesta.trim()) {
    return { version: 1, elementos: [] };
  }

  const respuesta = JSON.parse(textoRespuesta);
  let documento = respuesta;

  if (respuesta.contenido) {
    documento = JSON.parse(respuesta.contenido);
  }

  if (documento && documento.elementos) {
    return documento;
  }

  return { version: 1, elementos: [] };
}

function aplicarEstilosPublicados(elemento, datos) {
  const estilos = datos.estilos ? datos.estilos : {};
  for (const propiedad in estilos) {
    if (estilos[propiedad]) {
      elemento.style.setProperty(propiedad, estilos[propiedad]);
    }
  }

  if (datos.tipografia && TIPOGRAFIAS[datos.tipografia]) {
    elemento.style.fontFamily = TIPOGRAFIAS[datos.tipografia];
  }
}

function mostrarDiseño(documento) {
  const caja = document.createElement('div');
  caja.className = 'contenido-publicado';

  const elementos = documento.elementos || [];
  for (const datos of elementos) {
    const elemento = crearElementoPublicado(datos);
    if (elemento) caja.appendChild(elemento);
  }

  contenidoProyecto.replaceChildren(caja);
}

function crearElementoPublicado(datos) {
  if (!datos || !datos.tipo) return null;

  if (datos.tipo === 'imagen') {
    const caja = document.createElement('div');
    caja.classList.add('elemento', 'imagen-editor');
    const imagen = document.createElement('img');
    imagen.alt = datos.alt || 'Imagen';
    if (datos.src) imagen.src = datos.src;
    else caja.classList.add('sin-archivo');
    caja.appendChild(imagen);
    aplicarEstilosPublicados(caja, datos);
    return caja;
  }

  if (datos.tipo === 'video') {
    const caja = document.createElement('div');
    caja.classList.add('elemento', 'video-editor');
    const video = document.createElement('video');
    video.controls = true;
    if (datos.src) video.src = datos.src;
    else caja.classList.add('sin-archivo');
    caja.appendChild(video);
    aplicarEstilosPublicados(caja, datos);
    return caja;
  }

  let tag = 'div';
  if (datos.tipo === 'texto' && ['h1', 'h2', 'h3', 'p', 'span', 'div'].includes(datos.tag)) {
    tag = datos.tag;
  }
  if (datos.tipo === 'divisor') tag = 'hr';

  const elemento = document.createElement(tag);
  elemento.classList.add('elemento');

  if (datos.tipo === 'texto') elemento.classList.add('texto-editor');
  if (datos.tipo === 'divisor') elemento.classList.add('divisor-editor');
  if (datos.tipo === 'contenedor') elemento.classList.add('contenedor-editor');
  if (datos.tipo === 'fila') elemento.classList.add('fila-editor');
  if (datos.tipo === 'columna') elemento.classList.add('columna-editor');

  if (datos.tipo === 'texto' && datos.contenido) {
    elemento.textContent = datos.contenido;
  }

  aplicarEstilosPublicados(elemento, datos);

  if (Array.isArray(datos.hijos)) {
    for (const hijo of datos.hijos) {
      const elementoHijo = crearElementoPublicado(hijo);
      if (elementoHijo) elemento.appendChild(elementoHijo);
    }
  }

  return elemento;
}


function mostrarComentarios(lista) {
  if (lista.length === 0) {
    listaComentarios.innerHTML = '<p class="texto">Todavía no hay comentarios.</p>';
    return;
  }
  listaComentarios.innerHTML = '';
  lista.forEach(comentario => {
    listaComentarios.innerHTML += `
    <div class="comentario">
      <p class="nombredeusuario">${comentario.username}</p>
      <p class="comentario-texto">${comentario.contenido}</p>
    </div>
    `;
  });
}

formularioOpinion.addEventListener('submit', (event) => {
  event.preventDefault();

  const datos = {
    nombre: event.target.nombre.value,
    contenido: event.target.contenido.value
  };
  const headers = { 'Content-Type': 'application/json' };

  if (token) {
    headers.Authorization = token;
  } else {
    datos.mail = event.target.mail.value;
  }

  fetch(`${API_BASE_URL}/proyectos/${idProyecto}/comentarios`, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(datos)
  })
    .then(response => {
      if (response.ok) {
        alert('Comentario enviado a revisión. Cuando un admin lo apruebe va a aparecer acá.');
        formularioOpinion.reset();
      } else {
        return response.json().then(data => alert('Error: ' + data.error));
      }
    })
    .catch(error => console.error('Error al enviar el comentario:', error));
});
