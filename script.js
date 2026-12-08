
import { db } from "./firebase.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// =====================================
// MOBILE NAVIGATION
// =====================================

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");

    navToggle.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// =====================================
// FOOTER YEAR
// =====================================

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// =====================================
// PROJECT GALLERY
// =====================================

const projectGrid = document.getElementById("projectGrid");

function createMessage(message, className = "gallery-message") {
  const element = document.createElement("p");
  element.className = className;
  element.textContent = message;
  return element;
}

function validImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// =====================================
// PROJECT IMAGE VIEWER
// =====================================

function createImageViewer() {
  const viewer = document.createElement("div");
  viewer.className = "project-viewer";
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Project image viewer");
  viewer.hidden = true;

  const closeButton = document.createElement("button");
  closeButton.className = "viewer-close";
  closeButton.type = "button";
  closeButton.textContent = "×";
  closeButton.setAttribute("aria-label", "Close image viewer");

  const image = document.createElement("img");
  image.alt = "Enlarged project photograph";

  viewer.append(closeButton, image);
  document.body.appendChild(viewer);

  function closeViewer() {
    viewer.hidden = true;
    document.body.classList.remove("viewer-open");
  }

  closeButton.addEventListener("click", closeViewer);

  viewer.addEventListener("click", event => {
    if (event.target === viewer) {
      closeViewer();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !viewer.hidden) {
      closeViewer();
    }
  });

  return {
    open(src, alt) {
      image.src = src;
      image.alt = alt;
      viewer.hidden = false;
      document.body.classList.add("viewer-open");
      closeButton.focus();
    }
  };
}

const imageViewer = createImageViewer();

// =====================================
// PROJECT CARD
// =====================================

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  // Project image
  if (validImageUrl(project.imageUrl)) {
    const imageWrapper = document.createElement("div");
    imageWrapper.className = "project-image-wrapper";

    const image = document.createElement("img");
    image.className = "project-image";
    image.src = project.imageUrl;
    image.alt = project.title
      ? `${project.title} - LMN project`
      : "LMN construction project";

    image.loading = "lazy";
    image.decoding = "async";

    image.addEventListener("error", () => {
      imageWrapper.remove();
    });

    image.addEventListener("click", () => {
      imageViewer.open(image.src, image.alt);
    });

    image.style.cursor = "zoom-in";

    imageWrapper.appendChild(image);
    card.appendChild(imageWrapper);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "project-image-placeholder";
    placeholder.textContent = "LMN PROJECT";
    card.appendChild(placeholder);
  }

  // Project details
  const content = document.createElement("div");
  content.className = "project-content";

  const category = document.createElement("span");
  category.className = "project-category";
  category.textContent = project.category || "Construction Project";

  const title = document.createElement("h3");
  title.textContent = project.title || "Construction Project";

  const location = document.createElement("p");
  location.className = "project-location";
  location.textContent = project.location
    ? `⌖ ${project.location}`
    : "";

  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = project.description || "More details about this project will be available soon.";

  content.append(category, title);

  if (project.location) {
    content.appendChild(location);
  }

  content.appendChild(description);

  // Read more / show less
  if (project.description && project.description.length > 180) {
    description.classList.add("description-collapsed");

    const readMore = document.createElement("button");
    readMore.type = "button";
    readMore.className = "read-more-button";
    readMore.textContent = "Read More";

    readMore.addEventListener("click", () => {
      const expanded = description.classList.toggle("description-expanded");
      description.classList.toggle("description-collapsed", !expanded);
      readMore.textContent = expanded ? "Show Less" : "Read More";
    });

    content.appendChild(readMore);
  }

  card.appendChild(content);

  return card;
}

// =====================================
// LOAD PROJECTS FROM FIRESTORE
// =====================================

async function loadProjects() {
  if (!projectGrid) return;

  projectGrid.replaceChildren();
  projectGrid.appendChild(
    createMessage("Loading our latest projects...")
  );

  try {
    const snapshot = await getDocs(collection(db, "projects"));

    const projects = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    // Newest projects first
    projects.sort((a, b) => {
      return (b.createdAt?.seconds || 0) -
             (a.createdAt?.seconds || 0);
    });

    projectGrid.replaceChildren();

    if (projects.length === 0) {
      projectGrid.appendChild(
        createMessage("Our project gallery is being updated. Please check back soon.")
      );
      return;
    }

    projects.forEach(project => {
      projectGrid.appendChild(createProjectCard(project));
    });

  } catch (error) {
    console.error("Could not load projects:", error);

    projectGrid.replaceChildren();
    projectGrid.appendChild(
      createMessage("We couldn't load our projects right now. Please try again later.")
    );
  }
}

loadProjects();
