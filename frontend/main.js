document.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");

    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const dashboardLink = document.getElementById("dashboardLink");
    const logoutLink = document.getElementById("logoutLink");

    if (token) {

        if (loginLink) {
            loginLink.classList.add("hidden");
        }

        if (registerLink) {
            registerLink.classList.add("hidden");
        }

        if (dashboardLink) {
            dashboardLink.classList.remove("hidden");
        }

        if (logoutLink) {
            logoutLink.classList.remove("hidden");

            logoutLink.addEventListener("click", () => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                window.location.href = "index.html";
            });
        }
    }
});