// Simple script for page interactions

document.addEventListener("DOMContentLoaded", function () {
  // Highlight active link
  const links = document.querySelectorAll(".navbar-links a");
  links.forEach((link) => {
    if (link.href === window.location.href) {
      link.classList.add("active");
    }
  });

  // Placeholder for future game logic
  console.log("MEODA-17 Frontend Loaded");
});