
import { db } from "./firebase.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Footer year
const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Public project gallery
const projectGrid = document.getElementById("projectGrid");

async function loadProjects() {
  if (!projectGrid) return;

  projectGrid.replaceChildren();

  const loading = document.createElement("p");
  loading.textContent = "Loading our projects...";
  projectGrid.appendChild(loading);

  try {
    const snapshot = await getDocs(collection(db, "projects"));

    const projects = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    projects.sort((a, b) =>
      (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
    );

    projectGrid.replaceChildren();

    if (projects.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Our project gallery will be updated soon.";
      projectGrid.appendChild(empty);
      return;
    }

    projects.forEach(project => {
      const card = document.createElement("article");
      card.className = "project-card";

      if (
        typeof project.imageUrl === "string" &&
        project.imageUrl.startsWith("https://")
      ) {
        const image = document.createElement("img");
        image.className = "project-image";
        image.src = project.imageUrl;
        image.alt = project.title || "Construction project";
        image.loading = "lazy";
        card.appendChild(image);
      }

      const content = document.createElement("div");
      content.className = "project-content";

      const title = document.createElement("h3");
      title.textContent = project.title || "Construction Project";

      const category = document.createElement("p");
      category.textContent = project.category || "";

      const location = document.createElement("p");
      location.textContent = project.location || "";

      const description = document.createElement("p");
      description.textContent = project.description || "";

      content.append(title, category, location, description);
      card.appendChild(content);
      projectGrid.appendChild(card);
    });

  } catch (error) {
    console.error("Could not load projects:", error);

    projectGrid.replaceChildren();

    const message = document.createElement("p");
    message.textContent = "Our projects are temporarily unavailable. Please try again later.";
    projectGrid.appendChild(message);
  }
}

loadProjects();
