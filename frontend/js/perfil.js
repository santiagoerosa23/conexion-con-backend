const token = localStorage.getItem("token");
const nombrePerfil = document.getElementById("nombrePerfil")
const chipAdmin = document.getElementById("chipAdmin")
const fotoPerfil = document.getElementById("fotoPerfil")
const Publicados = document.getElementById("proyectosPublicados")
const NoPublicados = document.getElementById("proyectosNoPublicados")

fetch(API_URL + "/perfil/yo", {
    method: "GET",
    headers: {
        "Authorization": token
    }

})
    .then(response => response.json())
    .then(data => {
    console.log(data);
    nombrePerfil.textContent = data.nombre;
    fotoPerfil.src = API_URL + "/media/" + data.foto;
    if (data.admin)
        chipAdmin.hidden = false;



})
fetch(API_URL + "/proyectos/mios", {
    method: "GET",
    headers: {
        "Authorization": token
    }
})
    .then(response => response.json())
    .then(data => {
        data.forEach(proyecto => {
            const div = document.createElement("div");
            const imagen = document.createElement("img");
            const titulo = document.createElement("h3");
        
            titulo.textContent = proyecto.titulo;
            imagen.src = API_URL + "/media/" + proyecto.miniatura;
        
            div.appendChild(imagen);
            div.appendChild(titulo);
        
            if (proyecto.estado === "publico") {
                div.classList.add("proyecto");
                Publicados.appendChild(div);
                imagen.classList.add("proyecto-miniatura");
            } else {
                div.classList.add("proyecto-no-publicado");
                NoPublicados.appendChild(div);
                imagen.classList.add("miniatura-no-publicado");
            }
        });
})
