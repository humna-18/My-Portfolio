
// Automatically update copyright year
document.getElementById("year").textContent =
    new Date().getFullYear();

$(document).ready(function () {

    // Close mobile menu after clicking a link
    $(".nav-link").on("click", function () {
        $(".navbar-collapse").collapse("hide");
    });

    // Navbar scroll effect
    $(window).on("scroll", function () {
        if ($(window).scrollTop() > 50) {
            $(".navbar").addClass("scrolled");
        } else {
            $(".navbar").removeClass("scrolled");
        }
    });

    // Scroll reveal animation
    const revealElements = document.querySelectorAll(
        ".section .container > *, .skill-card, .project-card, .experience-card"
    );

    revealElements.forEach(function (element) {
        element.classList.add("reveal");
    });

    // Reveal elements when they enter the screen
    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    revealElements.forEach(function (element) {
        observer.observe(element);
    });

});
