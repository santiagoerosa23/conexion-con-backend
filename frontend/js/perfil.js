const token = localStorage.getItem("token");

fetch(API_URL + "/perfil/yo", {
    method: "GET",
    headers: {
        "Authorization": token
    }
})
.then(response => response.json())
.then(data => {
    console.log(data);
});