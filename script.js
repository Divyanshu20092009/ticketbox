const addTicket = document.querySelector("#addTicket");
let tickets = [];
let editing = null;
const names = ["movie", "city", "showtime", "cinema", "watched", "seat", "price", "rating", "memory"];
const ticketForm = document.querySelector("#ticketForm");
const heading = ticketForm.querySelector("h2");
const submitButton = ticketForm.querySelector("button");
const cancel = document.querySelector("#cancel");
const fields = ticketForm.elements;
const collection = document.querySelector("#collection");
const ticket = document.querySelector("#ticket");
const storageKey = "ticketbox-tickets";
const empty = document.querySelector("#empty");
const removePhoto = document.querySelector("#removePhoto");

function restoreTickets() {
    try {
        const saved = localStorage.getItem(storageKey);
        const records = saved === null ? [] : JSON.parse(saved);

        if (!Array.isArray(records)) {
            throw new Error("Invalid collection");
        }


        for (const record of records) {
            const hasFields = names.every(name => typeof record[name] === "string");

            if (!hasFields  || !record.movie || !record.cinema || !record.city || !record.watched) {
                throw new Error("Invalid ticket");
            }

            if (record.photo && !record.photo.startsWith("data:image/")) {
                throw new Error("Invalid photograph");
            
            }
        }

         tickets = records;
        renderCollection();
    } catch {
        addTicket.disabled = true;
        empty.textContent = "Could not read your tickets. saving is disabled to protect Your data";
    }
}



function saveTickets(updated) {
    try{
        localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
        alert( " could not save changes. check broswer storage space and permissions.");
        return false;
    }
    tickets = updated;
    renderCollection();
    return true;
}





function showForm(record = null) {
    closeForm();

    if (record) {
        editing = record;

        for (const name of names) {
            fields[name].value = record[name];
        }

        heading.textContent = "Edit ticket";
        submitButton.textContent = "save Changes"
        removePhoto.parentElement.hidden = !record.photo;
    }

    ticketForm.hidden = false;
    fields.movie.focus();
}

function closeForm() {
    editing = null;
    heading.textContent = "Add ticket";
    submitButton.textContent = "Create Ticket"
    ticketForm.reset();
    fields.photo.setCustomValidity("");
    ticketForm.hidden =  true;
    removePhoto.parentElement.hidden = true;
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

    removePhoto.parentElement.hidden = !editing || !editing.photo || Boolean(file);
    photo.reportValidity();
}


function createTicket(record) {
    const card = ticket.content.querySelector("article").cloneNode(true);

if (record.photo) {
        const image = card.querySelector("img");
        image.src = record.photo;
        image.hidden = false;
    }



    card.querySelector("h2").textContent = record.movie;
    card.querySelector("p").textContent = record.cinema + " ," + record.city;

    const date = new Date(record.watched).toLocaleDateString("en-GB", {
        dateStyle: "long",
        timeZone: "UTC"
    });


    const details = [date];
    if (record.showtime) {
        details.push(record.showtime);
    }
    if (record.seat) {
        details.push("seat " + record.seat);
    }
    if (record.price){
        details.push("$" + record.price);
    }
    if (record.rating) {
    details.push(record.rating + "/5");
}


    const summary = card.querySelector(".details"); 
    summary.textContent = details.join(" . ");
    
    const memory = record.memory;
    if (memory) {
        summary.textContent += "\n" + memory; 
    }

    card.querySelector(".edit").onclick = () => showForm(record);
    card.querySelector(".delete").onclick = () => deleteTicket(record);

    return card;
}




function submitTicket(event) {
    const file = fields.photo.files[0];
     event.preventDefault(); 

    if (document.body.inert) {
        return;
    }
    
     const record = {};

     for ( const name of names) {
        record[name] = fields[name].value.trim();
     }

    if (!file) {
        record.photo = editing && !removePhoto.checked ? editing.photo : "";
        saveTicket(record);
        return;
    }

    const reader = new FileReader();
    document.body.inert = true;

    reader.onloadend = function () {
        document.body.inert = false;

        if (!reader.result) {
            alert("could not read the photograph. choose the file again.");
            return;
        }

        record.photo = reader.result;
        saveTicket(record);
    };
    reader.readAsDataURL(file);
}
    


function saveTicket(record) {
    const updated = tickets.slice();
    if (editing) {
        updated[tickets.indexOf(editing)] = record;
    } else {
        updated.push(record);
    }

    if (saveTickets(updated)) {
        closeForm();
    }
}

function deleteTicket(record) {
    if (!confirm("Delete this ticket?")) {
        return;
    }

    const updated = tickets.filter(item => item !== record);

    if (saveTickets(updated) && editing === record) {
        closeForm();
    }
}




function renderCollection() {
collection.replaceChildren();
empty.hidden = tickets.length > 0;

for (const record of tickets) {
    collection.append(createTicket(record));
}
}


addTicket.addEventListener("click", () => showForm());
cancel.addEventListener("click", closeForm);
ticketForm.addEventListener("submit", submitTicket);
fields.photo.addEventListener("change", validatePhoto);
restoreTickets();