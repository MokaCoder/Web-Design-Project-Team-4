// Contact page form handling. Bootstrap provides the validation styling.
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("contactForm");
    const feedback = document.getElementById("formFeedback");

    if (!form) return;

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        event.stopPropagation();
        form.classList.add("was-validated");

        if (!form.checkValidity()) {
            feedback.textContent = "Please complete the required fields.";
            return;
        }

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value;
        const message = document.getElementById("message").value.trim();
        const body = "Name: " + name + "\nEmail: " + email + "\n\n" + message;
        const mailto = "mailto:hello@4books.example?subject=" +
            encodeURIComponent(subject + " - Contact form") + "&body=" + encodeURIComponent(body);

        feedback.textContent = "Your email app will open with your message ready to send.";
        window.location.href = mailto;
    });
});

// Initialize Leaflet Map
const map = L.map('map').setView([53.3498, -6.2603], 13);

// Add OpenStreetMap tiles
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Add marker
const marker = L.marker([53.3498, -6.2603]).addTo(map);

// Add popup
marker.bindPopup("<b>4Books</b><br>Visit us!").openPopup();

