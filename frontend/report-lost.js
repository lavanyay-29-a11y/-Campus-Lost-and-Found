
const lostForm = document.getElementById("lostForm");

lostForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");
    const message = document.getElementById("message");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const itemData = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        category: document.getElementById("category").value,
        location: document.getElementById("location").value,
        date: document.getElementById("date").value,
        type: "Lost"
    };

    try {
        const response = await fetch("/api/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(itemData)
        });

        const result = await response.json();

        if (response.ok) {
            message.textContent = "Lost item reported successfully!";
            message.style.color = "green";
            lostForm.reset();
        } else {
            message.textContent = result.message || "Unable to report item.";
            message.style.color = "red";
        }

    } catch (error) {
        console.error(error);
        message.textContent = "Server connection failed.";
        message.style.color = "red";
    }
});
