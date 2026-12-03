
const itemGrid = document.getElementById("itemGrid");


// POPUP DESIGN
const modalStyle = document.createElement("style");

modalStyle.textContent = `
    .claim-modal {
        display: none;
        position: fixed;
        z-index: 1000;
        inset: 0;
        background: rgba(0,0,0,0.6);
        justify-content: center;
        align-items: center;
        padding: 15px;
    }

    .claim-modal-content {
        background: white;
        padding: 25px;
        border-radius: 12px;
        width: 100%;
        max-width: 450px;
    }

    .claim-modal-content h2 {
        margin-bottom: 15px;
        color: #263b5e;
    }

    .claim-modal-content textarea {
        width: 100%;
        min-height: 120px;
        padding: 12px;
        margin: 15px 0;
        border: 1px solid #ccc;
        border-radius: 6px;
        resize: vertical;
    }

    .claim-modal-content button {
        padding: 10px 18px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        margin-right: 8px;
    }

    .submit-claim {
        background: #2878d0;
        color: white;
    }

    .close-claim {
        background: #ddd;
        color: #333;
    }

    .claim-btn {
        background: #27834c;
        color: white;
        padding: 10px 18px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        margin-top: 12px;
    }

    .claim-btn:hover {
        background: #1d663b;
    }

    #claimMessage {
        margin-top: 12px;
        overflow-wrap: anywhere;
    }
`;

document.head.appendChild(modalStyle);


// CREATE POPUP
const modal = document.createElement("div");

modal.className = "claim-modal";

modal.innerHTML = `
    <div class="claim-modal-content">

        <h2>Claim This Item</h2>

        <p>Explain why this item belongs to you.</p>

        <form id="claimForm">

            <textarea
                id="claimText"
                placeholder="Enter your claim message..."
                required
            ></textarea>

            <button type="submit" class="submit-claim">
                Submit Claim
            </button>

            <button type="button" class="close-claim">
                Cancel
            </button>

            <p id="claimMessage"></p>

        </form>

    </div>
`;

document.body.appendChild(modal);

let selectedItemId = null;


// CLOSE POPUP
function closeModal() {
    modal.style.display = "none";
    document.getElementById("claimForm").reset();
    document.getElementById("claimMessage").textContent = "";
}

document.querySelector(".close-claim")
    .addEventListener("click", closeModal);

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        closeModal();
    }
});


// OPEN CLAIM POPUP
function openClaimForm(itemId) {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login before claiming an item.");
        window.location.href = "login.html";
        return;
    }

    selectedItemId = itemId;

    modal.style.display = "flex";
}


// SUBMIT CLAIM
document.getElementById("claimForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const message = document.getElementById("claimText").value.trim();

        const claimMessage = document.getElementById("claimMessage");

        if (!message) {
            claimMessage.textContent = "Please enter a claim message.";
            return;
        }

        claimMessage.textContent = "Submitting claim...";

        try {

            const response = await fetch("/api/claims", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    itemId: selectedItemId,
                    message: message
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Claim submission failed");
            }

            claimMessage.textContent = "Claim submitted successfully!";
            claimMessage.style.color = "green";

            setTimeout(closeModal, 1500);

        } catch (error) {

            claimMessage.textContent = error.message;
            claimMessage.style.color = "red";

        }

    });


// LOAD ITEMS
async function loadItems() {

    itemGrid.innerHTML = "<p>Loading items...</p>";

    const search = document.getElementById("search").value.trim();
    const type = document.getElementById("type").value;

    try {

        const params = new URLSearchParams();

        if (search) {
            params.append("search", search);
        }

        if (type !== "All") {
            params.append("type", type);
        }

        const response = await fetch(`/api/items?${params.toString()}`);

        const items = await response.json();

        if (!response.ok) {
            throw new Error(items.message || "Failed to load items");
        }

        itemGrid.innerHTML = "";

        if (!Array.isArray(items) || items.length === 0) {
            itemGrid.innerHTML = "<p>No items found.</p>";
            return;
        }

        items.forEach(item => {

            const card = document.createElement("div");
            card.className = "item-card";

            if (item.imageUrl) {

                const image = document.createElement("img");

                image.src = item.imageUrl;
                image.alt = item.title || "Item image";
                image.onerror = () => image.remove();

                card.appendChild(image);
            }

            const title = document.createElement("h3");
            title.textContent = item.title;
            card.appendChild(title);

            const description = document.createElement("p");
            description.textContent = item.description;
            card.appendChild(description);

            const category = document.createElement("p");
            category.textContent = "Category: " + item.category;
            card.appendChild(category);

            const location = document.createElement("p");
            location.textContent = "Location: " + item.location;
            card.appendChild(location);

            const date = document.createElement("p");
            date.textContent = "Date: " +
                new Date(item.date).toLocaleDateString();

            card.appendChild(date);

            const itemType = document.createElement("p");
            itemType.textContent = "Type: " + item.type;
            card.appendChild(itemType);

            // SHOW CLAIM BUTTON ONLY FOR ACTIVE FOUND ITEMS
            if (item.type === "Found" && item.status === "Active") {

                const claimButton = document.createElement("button");

                claimButton.textContent = "Claim Item";
                claimButton.className = "claim-btn";

                claimButton.addEventListener("click", function() {
                    openClaimForm(item._id);
                });

                card.appendChild(claimButton);
            }

            itemGrid.appendChild(card);

        });

    } catch (error) {

        console.error("Items loading error:", error);

        itemGrid.innerHTML =
            "<p>Unable to load items. Please try again.</p>";
    }
}


// SEARCH BUTTON
document.getElementById("searchButton")
    .addEventListener("click", loadItems);


// SEARCH USING ENTER
document.getElementById("search")
    .addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            loadItems();
        }

    });


// FILTER BY TYPE
document.getElementById("type")
    .addEventListener("change", loadItems);


// INITIAL LOAD
loadItems();
