// home.js

// Highlight current page in navbar
document.addEventListener("DOMContentLoaded", () => {
  const currentPage = window.location.pathname.split("/").pop();
  const navLinks = document.querySelectorAll(".navbar-links a");

  navLinks.forEach(link => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
});

// Real-time placeholder example using socket.io
// Future scope: use this when games or notifications need real-time updates
/*
const socket = io();

// For example: Notify user of a new game invite or message
socket.on("notification", (data) => {
  alert(🔔 ${data.message});
});
*/