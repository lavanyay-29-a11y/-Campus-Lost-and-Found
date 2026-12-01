const itemGrid =
    document.getElementById("itemGrid");

const searchInput =
    document.getElementById("search");

const typeSelect =
    document.getElementById("type");

const searchButton =
    document.getElementById("searchButton");


async function loadItems() {

    try {

        const search =
            searchInput ? searchInput.value : "";

        const type =
            typeSelect ? typeSelect.value : "All";

        const params = new URLSearchParams();

        if (search) {
            params.append("search", search);
        }

        if (type !== "All") {
            params.append("type", type);
        }

        const response = await fetch(
            `/api/items?${params.toString()}`
        );

        const items = await response.json();

        displayItems(items);

    } catch (error) {

        itemGrid.innerHTML =
            "<p>Failed to load items.</p>";
    }
}


function displayItems(items) {

    if (items.length === 0) {

        itemGrid.innerHTML =
            "<p>No items found.</p>";

        return;
    }

    itemGrid.innerHTML = "";

    items.forEach(item => {

        const card =
            document.createElement("div");

        card.className = "item-card";

        card.innerHTML = `

            ${
                item.imageUrl
                ?
                `<img src="${item.imageUrl}" alt="${item.title}">`
                :
                ""
            }

            <span class="badge">
                ${item.type}
            </span>

            <h3>
                ${item.title}
            </h3>

            <p>
                ${item.description}
            </p>

            <p>
                <strong>Location:</strong>
                ${item.location}
            </p>

            <p>
                <strong>Status:</strong>
                ${item.status}
            </p>

            <a
                href="item-details.html?id=${item._id}"
                class="btn primary"
            >
                View Details
            </a>
        `;

        itemGrid.appendChild(card);
    });
}


if (searchButton) {

    searchButton.addEventListener(
        "click",
        loadItems
    );
}


loadItems();