const addTicket = document.querySelector("#addTicket");
const ticketForm = document.querySelector("#ticketForm");
const cancel = document.querySelector("#cancel");
const fields = ticketForm.elements;
const collection = document.querySelector("#collection");
const ticket = document.querySelector("#ticket");
const empty = document.querySelector("#empty");

function showForm() {
    ticketForm.hidden = false;
    fields.movie.focus();
}

function closeForm() {
    ticketForm.reset();
    fields.photo.setCustomValidity("");
    ticketForm.hidden =  true;
    addTicket.focus();
}

function validatePhoto() {
    const photo = fields.photo;
    const file = photo.files[0];
    photo.setCustomValidity("");
    const types = photo.accept.split(",");

    if (file && !types.includes(file.type)) {
        photo.setCustomValidity("Choose a JPEG, PNG or WebP image.");
    }
    else if (file && file.size > 1000000) {
        photo.setCustomValidity("Choose an image of 1 MB or less.");
    }

    photo.reportValidity();
}

function createTicket() {
    const card = ticket.content.querySelector("article").cloneNode(true);
    const file = fields.photo.files[0];
    if (file) {
        const image = card.querySelector("img");
        image.src = URL.createObjectURL(file);
        image.hidden = false;
    }



    card.querySelector("h2").textContent = fields.movie.value.trim();
    card.querySelector("p").textContent = fields.cinema.value.trim() + "," + fields.city.value.trim();
    const date = fields.watched.valueAsDate.toLocaleDateString("en-GB", {
        dateStyle: "long",
        timeZone: "UTC"
    });
    const details = [date];
    if (fields.showtime.value) {
        details.push(fields.showtime.value);
    }
    if (fields.seat.value.trim()) {
        details.push("seat " + fields.seat.value.trim());
    }
    if (fields.price.value) {
        details.push("$" + fields.price.value);
    }
    if (fields.rating.value) {
        details.push(fields.rating.value + "/5");
    }
    const summary = card.querySelector(".details");
    summary.textContent = details.join(" . ");
    
    const memory = fields.memory.value.trim();
    if (memory) {
        summary.textContent += "\n" + memory;
    }

    return card;
}


function addToCollection(event) {
    event.preventDefault();
    collection.append(createTicket());
    empty.hidden = true;
    closeForm();
}


addTicket.addEventListener("click", showForm);
cancel.addEventListener("click", closeForm);
ticketForm.addEventListener("submit", addToCollection);
fields.photo.addEventListener("change", validatePhoto);