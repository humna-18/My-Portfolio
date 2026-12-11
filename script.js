
// Automatically update copyright year
document.getElementById("year").textContent =
    new Date().getFullYear();

// jQuery: Close mobile menu after clicking a link
$(document).ready(function () {

    $(".nav-link").on("click", function () {
        $(".navbar-collapse").collapse("hide");
    });

});
