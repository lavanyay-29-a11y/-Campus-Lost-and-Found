
const token = localStorage.getItem("token");
const userString = localStorage.getItem("user");

// CHECK LOGIN
if (!token || !userString) {
    window.location.href = "login.html";
} else {

    const user = JSON.parse(userString);

    // DISPLAY USER DETAILS
    document.getElementById("userName").textContent =
        user.name || "Student";

    document.getElementById("userEmail").textContent =
        user.email || "Not available";

    document.getElementById("userRole").textContent =
        user.role || "Student";

    // LOGOUT
    document.getElementById("logout").addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });

    // LOAD MY CLAIMS
    async function loadClaims() {

        const container = document.getElementById("claims");

        try {

            container.innerHTML = "<p>Loading claims...</p>";

            const response = await fetch("/api/claims/my", {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const claims = await response.json();

            // DEBUG INFORMATION
            console.log("Claims API Status:", response.status);
            console.log("Claims API Response:", claims);

            if (!response.ok) {
                container.innerHTML =
                    `<p>Unable to load claims: ${claims.message || "Server error"}</p>`;
                return;
            }

            if (!Array.isArray(claims)) {
                container.innerHTML =
                    "<p>Invalid claims response from server.</p>";
                return;
            }

            if (claims.length === 0) {
                container.innerHTML =
                    "<p>You have no claims yet.</p>";
                return;
            }

            container.innerHTML = "";

            claims.forEach(claim => {

                const div = document.createElement("div");
                div.className = "dashboard-card";

                const itemName = claim.item?.title || "Item unavailable";
                const claimMessage = claim.message || "No message";
                const claimStatus = claim.status || "Pending";

                const submissionDate = claim.createdAt
                    ? new Date(claim.createdAt).toLocaleDateString("en-IN")
                    : "Date unavailable";

                div.innerHTML = `
                    <h3>Item Name: ${itemName}</h3>

                    <p>
                        <strong>Claim Message:</strong>
                        ${claimMessage}
                    </p>

                    <p>
                        <strong>Claim Status:</strong>
                        ${claimStatus}
                    </p>

                    <p>
                        <strong>Date of Submission:</strong>
                        ${submissionDate}
                    </p>
                `;

                container.appendChild(div);

            });

        } catch (error) {

            console.error("Claims loading error:", error);

            container.innerHTML =
                "<p>Unable to load claims. Please check the server.</p>";
        }
    }

    loadClaims();
}
