const token =
    localStorage.getItem("token");

const userString =
    localStorage.getItem("user");


if (!token || !userString) {

    window.location.href =
        "login.html";
}


const user =
    JSON.parse(userString);


document.getElementById(
    "userName"
).textContent = user.name;


document.getElementById(
    "userEmail"
).textContent = user.email;


document.getElementById(
    "userRole"
).textContent = user.role;


document.getElementById(
    "logout"
).addEventListener(
    "click",
    () => {

        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "user"
        );

        window.location.href =
            "index.html";
    }
);


async function loadClaims() {

    try {

        const response =
            await fetch(
                "/api/claims/my",
                {

                    headers: {

                        "Authorization":
                            `Bearer ${token}`

                    }

                }
            );


        const claims =
            await response.json();


        const container =
            document.getElementById(
                "claims"
            );


        if (claims.length === 0) {

            container.innerHTML =
                "<p>You have no claims.</p>";

            return;
        }


        container.innerHTML = "";


        claims.forEach(claim => {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "dashboard-card";


            div.innerHTML = `

                <h3>
                    ${claim.item?.title || "Item"}
                </h3>

                <p>
                    ${claim.message}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${claim.status}
                </p>

            `;


            container.appendChild(div);

        });


    } catch (error) {

        document.getElementById(
            "claims"
        ).innerHTML =
            "<p>Unable to load claims.</p>";
    }
}


loadClaims();