"use strict";

/* ===== EDIT THIS: WhatsApp number with country code, digits only.
   Format: country code followed by the number, with no +, spaces or dashes. ===== */
const WHATSAPP_NUMBER = "94434 55930";

const $ = (selector) => document.querySelector(selector);
const header = $("#header");
const menu = $("#menu");
const menuBtn = $("#menuBtn");

/* ===== Mobile menu ===== */
function setMenu(open) {
  menu.classList.toggle("show", open);
  header.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("show")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("show")) {
    setMenu(false);
    menuBtn.focus();
  }
});
window.matchMedia("(min-width: 921px)").addEventListener("change", () => setMenu(false));

/* ===== Header background and active link ===== */
const sections = document.querySelectorAll("main section[id]");
const navLinks = menu.querySelectorAll("a:not(.btn)");

function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 20);
  let current = "home";
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
  navLinks.forEach((link) => link.classList.toggle("active", link.hash === `#${current}`));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ===== Scroll reveal ===== */
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* ===== WhatsApp ===== */
const isConfigured = () => /^\d{10,15}$/.test(WHATSAPP_NUMBER);
const NOT_SET = "WhatsApp number not added yet. Set WHATSAPP_NUMBER in script.js.";

function openWhatsApp(text, statusEl) {
  if (!isConfigured()) {
    statusEl.textContent = NOT_SET;
    return false;
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  statusEl.textContent = "Opening WhatsApp. Press send there to deliver your message.";
  return true;
}

$("#whatsappBtn").addEventListener("click", (e) => {
  e.preventDefault();
  openWhatsApp("Hello JK Computer Services, I need help.", $("#waStatus"));
});

/* ===== "Enquire now" pre-fills the message ===== */
document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const message = $("#message");
    if (!message.value.trim() || message.dataset.auto === "true") {
      message.value = `I would like to enquire about ${link.dataset.service}.`;
      message.dataset.auto = "true";
    }
  });
});

/* ===== Form validation ===== */
const form = $("#contactForm");
const fields = [form.elements.namedItem("name"), form.elements.namedItem("phone"), form.elements.namedItem("message")];

const validators = {
  name: (v) => (v.length < 2 ? "Please enter your name (at least 2 characters)." : ""),
  phone: (v) => {
    const digits = v.replace(/\D/g, "").length;
    return /^\+?[\d\s()-]+$/.test(v) && digits >= 10 && digits <= 15 ? "" : "Please enter a valid phone number (10 to 15 digits).";
  },
  message: (v) => (v.length < 10 ? "Please describe your need (at least 10 characters)." : ""),
};

function validate(field) {
  const error = validators[field.name](field.value.trim());
  field.setAttribute("aria-invalid", String(Boolean(error)));
  $(`#${field.name}Error`).textContent = error;
  return !error;
}

fields.forEach((field) => {
  field.addEventListener("blur", () => { if (field.value) validate(field); });
  field.addEventListener("input", () => {
    field.dataset.auto = "false";
    $("#formStatus").textContent = "";
    if (field.getAttribute("aria-invalid") === "true") validate(field);
  });
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const invalid = fields.filter((field) => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  const [name, phone, message] = fields.map((field) => field.value.trim());
  openWhatsApp(`Hello JK Computer Services,\nName: ${name}\nPhone: ${phone}\nMessage: ${message}`, $("#formStatus"));
});

/* ===== Footer year ===== */
$("#year").textContent = new Date().getFullYear();
