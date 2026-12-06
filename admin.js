
import { auth, db } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// AUTHORISED ADMINISTRATOR
const ADMIN_UID = "F05Dqwji9yMqAhMLVITqR1H0JRt2";


// HTML ELEMENTS
const loginSection = document.getElementById("loginSection");
const adminDashboard = document.getElementById("adminDashboard");

const adminLoginForm = document.getElementById("adminLoginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

const logoutButton = document.getElementById("logoutButton");

const projectForm = document.getElementById("projectForm");
const projectTitle = document.getElementById("projectTitle");
const projectCategory = document.getElementById("projectCategory");
const projectLocation = document.getElementById("projectLocation");
const projectDescription = document.getElementById("projectDescription");
const projectImageUrl = document.getElementById("projectImageUrl");

const saveProjectButton = document.getElementById("saveProjectButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const projectMessage = document.getElementById("projectMessage");
const adminProjectList = document.getElementById("adminProjectList");
const formHeading = document.getElementById("formHeading");

let editingProjectId = null;


// CHECK ADMIN PERMISSION
function isAuthorisedAdmin() {
  return auth.currentUser?.uid === ADMIN_UID;
}


// DISPLAY MESSAGES
function showLoginMessage(message, isError = true) {
  loginMessage.textContent = message;
  loginMessage.style.color = isError ? "#c0392b" : "#16803c";
}

function showProjectMessage(message, isError = true) {
  projectMessage.textContent = message;
  projectMessage.style.color = isError ? "#c0392b" : "#16803c";
}


// LOGIN
adminLoginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = adminEmail.value.trim();
  const password = adminPassword.value;

  loginButton.disabled = true;
  loginButton.textContent = "Signing in...";

  showLoginMessage("");

  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (credential.user.uid !== ADMIN_UID) {
      await signOut(auth);
      showLoginMessage(
        "This account is not authorised to access the admin dashboard."
      );
      return;
    }

    showLoginMessage("Login successful.", false);

  } catch (error) {
    console.error("Login error:", error);

    let message = "Unable to sign in. Please try again.";

    if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/wrong-password" ||
      error.code === "auth/user-not-found"
    ) {
      message = "Incorrect email or password.";
    } else if (error.code === "auth/invalid-email") {
      message = "Please enter a valid email address.";
    } else if (error.code === "auth/too-many-requests") {
      message = "Too many attempts. Please try again later.";
    } else if (error.code === "auth/network-request-failed") {
      message = "Network error. Check your internet connection.";
    }

    showLoginMessage(message);

  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Sign In";
  }
});


// CHECK AUTHENTICATION STATUS
onAuthStateChanged(auth, async (user) => {
  if (user && user.uid === ADMIN_UID) {
    loginSection.style.display = "none";
    adminDashboard.style.display = "block";

    await loadProjects();

  } else {
    loginSection.style.display = "grid";
    adminDashboard.style.display = "none";

    if (user) {
      showLoginMessage(
        "This account is not authorised to access the admin dashboard."
      );

      try {
        await signOut(auth);
      } catch (error) {
        console.error("Unauthorised logout error:", error);
      }
    }
  }
});


// LOGOUT
logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);

    resetProjectForm();
    showLoginMessage("You have logged out.", false);

  } catch (error) {
    console.error("Logout error:", error);
    alert("Unable to log out. Please try again.");
  }
});


// LOAD PROJECTS
async function loadProjects() {
  if (!isAuthorisedAdmin()) return;

  adminProjectList.textContent = "Loading projects...";

  try {
    const snapshot = await getDocs(collection(db, "projects"));

    if (!isAuthorisedAdmin()) return;

    adminProjectList.innerHTML = "";

    if (snapshot.empty) {
      adminProjectList.textContent =
        "No projects have been added yet.";
      return;
    }

    snapshot.forEach((projectDoc) => {
      const project = projectDoc.data();

      const item = document.createElement("div");
      item.className = "admin-project-item";

      const details = document.createElement("div");

      const title = document.createElement("h4");
      title.textContent = project.title || "Untitled project";

      const category = document.createElement("p");
      category.textContent = project.category || "";

      const location = document.createElement("p");
      location.textContent = project.location || "";

      details.append(title, category, location);

      const actions = document.createElement("div");

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", () => {
        editProject(projectDoc.id, project);
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete-button";

      deleteButton.addEventListener("click", () => {
        deleteProject(projectDoc.id);
      });

      actions.append(editButton, deleteButton);
      item.append(details, actions);

      adminProjectList.appendChild(item);
    });

  } catch (error) {
    console.error("Loading projects error:", error);

    adminProjectList.textContent =
      "Could not load projects. Check your Firestore permissions and internet connection.";
  }
}


// ADD OR UPDATE PROJECT
projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!isAuthorisedAdmin()) {
    showProjectMessage("You are not authorised to perform this action.");
    return;
  }

  const projectData = {
    title: projectTitle.value.trim(),
    category: projectCategory.value.trim(),
    location: projectLocation.value.trim(),
    description: projectDescription.value.trim(),
    imageUrl: projectImageUrl.value.trim()
  };

  if (
    !projectData.title ||
    !projectData.category ||
    !projectData.description
  ) {
    showProjectMessage(
      "Please complete the project title, category and description."
    );
    return;
  }

  saveProjectButton.disabled = true;
  saveProjectButton.textContent = "Saving...";

  try {
    if (editingProjectId) {
      await updateDoc(
        doc(db, "projects", editingProjectId),
        projectData
      );

      showProjectMessage("Project updated successfully.", false);

    } else {
      await addDoc(collection(db, "projects"), {
        ...projectData,
        createdAt: serverTimestamp()
      });

      showProjectMessage("Project added successfully.", false);
    }

    resetProjectForm();
    await loadProjects();

  } catch (error) {
    console.error("Saving project error:", error);

    showProjectMessage(
      "Could not save project. Check your Firestore permissions."
    );

  } finally {
    saveProjectButton.disabled = false;
    saveProjectButton.textContent = editingProjectId
      ? "Update Project"
      : "Save Project";
  }
});


// EDIT PROJECT
function editProject(id, project) {
  if (!isAuthorisedAdmin()) return;

  editingProjectId = id;

  projectTitle.value = project.title || "";
  projectCategory.value = project.category || "";
  projectLocation.value = project.location || "";
  projectDescription.value = project.description || "";
  projectImageUrl.value = project.imageUrl || "";

  formHeading.textContent = "Edit Project";
  saveProjectButton.textContent = "Update Project";
  cancelEditButton.hidden = false;

  showProjectMessage("");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


// DELETE PROJECT
async function deleteProject(id) {
  if (!isAuthorisedAdmin()) {
    showProjectMessage("You are not authorised to delete projects.");
    return;
  }

  const confirmed = confirm(
    "Are you sure you want to delete this project?"
  );

  if (!confirmed) return;

  try {
    await deleteDoc(doc(db, "projects", id));

    showProjectMessage("Project deleted successfully.", false);

    await loadProjects();

  } catch (error) {
    console.error("Deleting project error:", error);

    showProjectMessage(
      "Could not delete project. Check your permissions."
    );
  }
}


// RESET PROJECT FORM
function resetProjectForm() {
  projectForm.reset();

  editingProjectId = null;

  formHeading.textContent = "Add New Project";
  saveProjectButton.textContent = "Save Project";
  cancelEditButton.hidden = true;
}


// CANCEL EDITING
cancelEditButton.addEventListener("click", () => {
  resetProjectForm();
  showProjectMessage("");
});
