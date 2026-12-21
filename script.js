const addTicket = document.querySelector("#addTicket");
const ticketForm = document.querySelector("#ticketForm");
const cancel = document.querySelector("#cancel");
const fields = ticketForm.elements;

function showForm() {
    ticketForm.hidden = false;
    fields.movie.focus();
}

function closeForm() {
    ticketForm.requestFullscreen();
    ticketForm.hidden =  true;
    addTicket.focus();
}

function addToCollection(event) {
    event.preventDefault();
}


addTicket.addEventListener("click", showForm);
cancel.addEventListener("click", closeForm);
ticketForm.addEventListener("submit", addToCollection);