let d = new Date();
document.getElementById("year").innerHTML = `&copy; ${d.getFullYear()}  &#10070; Darwin J. Tovar &#10070; Venezuela`;
document.getElementById("lastModified").textContent = "Last Modification: " + document.lastModified;

document.querySelector("#hamburger").addEventListener("click", function() {
    const nav = document.querySelector(".nav-home");
    nav.classList.toggle("show");
    if (nav.classList.contains("show")) {
        document.getElementById("hamburger").textContent = "X";
    }
    else {
        document.getElementById("hamburger").textContent = "☰";
    }
});
import { places } from "../data/discover.mjs";

const discoverContainer = document.getElementById("discover");

function renderPlaces(placeList) {
  if (!discoverContainer) return;
  discoverContainer.innerHTML = "";

  placeList.forEach((place, index) => {
    const card = document.createElement("article");
    card.classList.add("discover-card", `place-${index + 1}`);

    const title = document.createElement("h2");
    title.textContent = place.name;

    const figure = document.createElement("figure");
    const img = document.createElement("img");
    img.src = place.image;
    img.alt = place.name;
    img.width = 300;
    img.height = 200;
    img.loading = "lazy";
    figure.appendChild(img);

    const address = document.createElement("address");
    address.textContent = place.address;

    const description = document.createElement("p");
    description.textContent = place.description;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "learn more";

    card.append(title, figure, address, description, button);
    discoverContainer.appendChild(card);
  });
}

renderPlaces(places);

