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

const filters = document.querySelector("#filters");
const [search, year, cinema, sort] = filters.children;
const tabs = document.querySelectorAll("nav button");
const theme = document.querySelector("#theme");
const themeKey = "ticketbox-theme";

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
        refreshCollection();
    } catch {
        addTicket.disabled = true;
        empty.textContent = "Could not read your tickets. saving is disabled to protect Your data";
    }
}



function saveTickets(updated, created = false) {
    try{
        localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
        alert( " could not save changes. check broswer storage space and permissions.");
        return false;
    }

    if (created) {
        search.value = "";
        year.value = "";
        cinema.value = "";
    }



    tickets = updated;
    refreshCollection();
    return true;
}





function showForm(record = null) {
    showView("library");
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
    card.querySelector("p").textContent = cinemaName(record);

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

    if (saveTickets(updated, !editing)) {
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

function cinemaName(record) {
    return record.cinema.trim() + "," + record.city.trim()
}

function updateOptions(select, values)  {
    const previous = select.value;
    select.options.length = 1;

    for( const label of values) {
        const option = new Option(label, label.toLowerCase());
        select.add(option);
        option.selected = option.value === previous;
    }
}

function refreshCollection() {
    const years = new Set();
    const cinemas = new Map();

    for (const record of tickets) {
        years.add(record.watched.slice(0, 4));
        const name = cinemaName(record);
        cinemas.set(name.toLowerCase(), name);
    }

    const latestFirst = [...years].sort().reverse();
    updateOptions(year, latestFirst);
    updateOptions(cinema, cinemas.values());
    renderStatistics(cinemas.size, latestFirst[0]);
    renderCollection();
}




function renderCollection() {
collection.replaceChildren();
filters.hidden = tickets.length === 0;

const query = search.value.trim().toLowerCase();
const matches = tickets.filter(record => {
    const location = cinemaName(record).toLowerCase();
    const text = record.movie.toLowerCase() + " " + location;
    return text.includes(query) && record.watched.startsWith(year.value)
        && (!cinema.value || location === cinema.value);
});

if (sort.value === "rating") {
    matches.sort((a, b) => Number(b.rating) - Number(a.rating));
} else {
    const direction = sort.value === "oldest" ? 1 : -1;
    matches.sort((a, b) => direction * a.watched.localeCompare(b.watched));
}

empty.hidden = matches.length > 0;
empty.textContent = tickets.length ? "No matching tickets." : "No tickets added yet.";

for (const record of matches) {
    collection.append(createTicket(record));
}
}

function applyTheme(value) {
    theme.value =  value === "light" ? "light" : "dark";
    document.body.classList.toggle("light", theme.value === "light");
}

function changeTheme()  {
    applyTheme(theme.value);

    try {
        localStorage.setItem(themeKey, theme.value);
    } catch {
        alert("apperance changed for this page only. the preference could not be saved.");
    }
}

function showView(view) {
    for (const tab of tabs) {
        const id = tab.getAttribute("aria-controls");
        document.getElementById(id).hidden = id !== view;
        tab.setAttribute("aria-pressed", id === view);
    }

    ticketForm.style.display = view === "library" ? "" : "none";
}

function renderStatistics(cinemaCount, latestYear) {

    const visits = Array(12).fill(0);

    
    let total = 0;
    let ratings = 0;
    let rated = 0;

for (const record of tickets) {

    if (record.watched.startsWith(latestYear)) {
    visits[Number(record.watched.slice(5, 7)) - 1]++;
}


    total += Number(record.price);

    if (record.rating) {
        ratings += Number(record.rating);
        rated++;
    }
}

document.querySelector("#movies").textContent = tickets.length;
document.querySelector("#cinemas").textContent = cinemaCount;
document.querySelector("#spent").textContent = "$" + total.toLocaleString("en-US", { maximumFractionDigits: 2 });
document.querySelector("#average").textContent = rated ? (ratings / rated).toFixed(1) + "/5" : "—";

const activity = document.querySelector("#activity");
activity.replaceChildren();

document.querySelector("#activityTitle").textContent = latestYear ? "Monthly activity · " + latestYear : "No activity yet.";

if (latestYear) {
    const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
    visits.forEach((count, month) => {
    const row = document.createElement("label");
    const bar = document.createElement("progress");
    bar.max = Math.max(...visits);
    bar.value = count;
    row.append(months[month], bar, count);
    activity.append(row);
});
}

}

for ( const tab of tabs) {
    tab.onclick = () => showView(tab.getAttribute("aria-controls"));
}

addTicket.addEventListener("click", () => showForm());
cancel.addEventListener("click", closeForm);
ticketForm.addEventListener("submit", submitTicket);
fields.photo.addEventListener("change", validatePhoto);
filters.addEventListener("input", renderCollection);
theme.onchange = changeTheme;
try {
    applyTheme(localStorage.getItem(themeKey));
} catch {
    applyTheme("dark");
}
restoreTickets();