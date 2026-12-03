
console.log("Admin Dashboard JavaScript Loaded");

// GET LOGIN DETAILS
const token = localStorage.getItem("token");
const userString = localStorage.getItem("user");

// GET HTML ELEMENTS
const claimsContainer = document.getElementById("claims");
const logoutButton = document.getElementById("logout");

// CHECK LOGIN AND ADMIN ACCESS
if (!token || !userString) {
    window.location.replace("login.html");
} else {
    try {
        const user = JSON.parse(userString);

        if (user.role !== "Admin") {
            alert("Access denied! Admin only.");
            window.location.replace("dashboard.html");
        } else {
            loadAllClaims();
        }

    } catch (error) {
        console.error("User data error:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.replace("login.html");
    }
}

// LOGOUT FUNCTION
if (logoutButton) {
    logoutButton.addEventListener("click", function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        alert("Logged out successfully!");
        window.location.replace("login.html");
    });
}

// LOAD ALL CLAIMS
async function loadAllClaims() {
    try {
        claimsContainer.innerHTML = "Loading claims...";

        const response = await fetch("/api/claims", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const claims = await response.json();

        console.log("Admin claims:", claims);

        if (!response.ok) {
            claimsContainer.textContent =
                claims.message || "Unable to load claims.";
            return;
        }

        if (!Array.isArray(claims)) {
            claimsContainer.textContent =
                "Invalid response from server.";
            return;
        }

        claimsContainer.innerHTML = "";

        if (claims.length === 0) {
            claimsContainer.textContent = "No claims submitted yet.";
            return;
        }

        // DISPLAY EACH CLAIM
        claims.forEach(function (claim) {

            const card = document.createElement("div");
            card.className = "claim-card";

            const itemName = claim.item?.title || "Item unavailable";
            const studentName = claim.claimant?.name || "Unknown student";
            const studentEmail = claim.claimant?.email || "Not available";
            const message = claim.message || "No message";
            const status = claim.status || "Pending";

            const date = claim.createdAt
                ? new Date(claim.createdAt).toLocaleDateString("en-IN")
                : "Date unavailable";

            const heading = document.createElement("h3");
            heading.textContent = "Item: " + itemName;
            card.appendChild(heading);

            const details = [
                "Student Name: " + studentName,
                "Student Email: " + studentEmail,
                "Claim Message: " + message,
                "Claim Status: " + status,
                "Date of Submission: " + date
            ];

            details.forEach(function (detail) {
                const paragraph = document.createElement("p");
                paragraph.textContent = detail;
                card.appendChild(paragraph);
            });

            // ALWAYS SHOW BUTTONS FOR PENDING CLAIMS
            if (String(status).trim().toLowerCase() === "pending") {

                const approveButton = document.createElement("button");

                approveButton.textContent = "Approve";
                approveButton.style.backgroundColor = "#198754";
                approveButton.style.color = "white";
                approveButton.style.padding = "12px 25px";
                approveButton.style.margin = "10px";
                approveButton.style.border = "none";
                approveButton.style.borderRadius = "6px";
                approveButton.style.cursor = "pointer";

                approveButton.addEventListener("click", function () {
                    updateClaim(claim._id, "Approved");
                });

                const rejectButton = document.createElement("button");

                rejectButton.textContent = "Reject";
                rejectButton.style.backgroundColor = "#dc3545";
                rejectButton.style.color = "white";
                rejectButton.style.padding = "12px 25px";
                rejectButton.style.margin = "10px";
                rejectButton.style.border = "none";
                rejectButton.style.borderRadius = "6px";
                rejectButton.style.cursor = "pointer";

                rejectButton.addEventListener("click", function () {
                    updateClaim(claim._id, "Rejected");
                });

                card.appendChild(approveButton);
                card.appendChild(rejectButton);

            } else {
                const message = document.createElement("p");
                message.textContent = "This claim has already been processed.";
                card.appendChild(message);
            }

            claimsContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Claims loading error:", error);
        claimsContainer.textContent =
            "Unable to connect to the server.";
    }
}

// UPDATE CLAIM STATUS
async function updateClaim(claimId, status) {

    try {
        const response = await fetch("/api/claims/" + claimId, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                status: status
            })
        });

        const result = await response.json();

        console.log("Update result:", result);

        if (!response.ok) {
            alert(result.message || "Unable to update claim.");
            return;
        }

        alert("Claim " + status + " successfully!");

        // RELOAD CLAIMS
        loadAllClaims();

    } catch (error) {
        console.error("Claim update error:", error);
        alert("Something went wrong while updating the claim.");
    }
}


 
