const formulario = document.getElementById("login");
const usuario = document.getElementById("usuario");
const password = document.getElementById("password");

formulario.addEventListener("submit", iniciarSesion);

function iniciarSesion(event) {
    event.preventDefault();

    const dni = usuario.value;
    const pass = password.value;

    const datos = {
        dni: dni,
        pass: pass
    };

    fetch(API_URL + "/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    })
    .then(response => response.json())
    .then(data => {
        if (data.token) {
            localStorage.setItem("token", data.token);
            console.log("Sesión iniciada correctamente");
            window.location.href = "perfil.html";
        } else {
            console.log(data.error);
        }
    });
}