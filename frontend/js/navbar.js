const tokenNavbar = localStorage.getItem("token");
const iniciarSesion = document.querySelector(".navbar-guest");
const misProyectos = document.querySelector(".mis-proyectos");
const perfilNavbar = document.querySelector(".navbar-profile");
const cerrarSesion = document.querySelector(".cerrar-sesion-dropdown");
if (tokenNavbar) {
    iniciarSesion.hidden = true;
    misProyectos.hidden = false;
    perfilNavbar.hidden = false;
} else {
    iniciarSesion.hidden = false;
    misProyectos.hidden = true;
    perfilNavbar.hidden = true;
}
cerrarSesion.addEventListener("click", () => {
    localStorage.removeItem("token");
});