
/* ==========================================
   LMN CONSTRUCTION & CONSULTATION
   Project Management System
   Temporary local storage version
========================================== */

// 1. GENERAL SETTINGS

const STORAGE_KEY = "lmnConstructionProjects";

const MAX_IMAGE_SIZE = 700 * 1024; // 700 KB

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// 2. LOAD PROJECTS SAFELY

function loadProjects() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return [];

        const data = JSON.parse(saved);

        if (!Array.isArray(data)) return [];

        return data.filter(project =>
            project &&
            typeof project.id === "string" &&
            typeof project.title === "string"
        );

    } catch (error) {
        console.error("Could not load saved projects:", error);
        return [];
    }
}

let projects = loadProjects();
let editingId = null;


// 3. GET WEBSITE ELEMENTS

const projectSection = document.getElementById("projects");
const projectGrid = document.getElementById("projectGrid");

if (!projectSection || !projectGrid) {
    console.error("Project section or project gallery is missing.");
} else {

    // 4. CREATE MANAGEMENT DASHBOARD

    const management = document.createElement("div");
    management.className = "management";

    management.innerHTML = `
        <button type="button" class="btn" id="manageBtn">
            Manage Projects
        </button>

        <div class="admin-panel" id="adminPanel" hidden>

            <h2>Project Management</h2>

            <p>Add, edit and update your construction projects.</p>

            <form id="projectForm">

                <input
                    type="text"
                    id="projectTitle"
                    placeholder="Project title"
                    maxlength="100"
                    required
                >

                <input
                    type="text"
                    id="projectCategory"
                    placeholder="Project category"
                    maxlength="80"
                    required
                >

                <input
                    type="text"
                    id="projectLocation"
                    placeholder="Project location"
                    maxlength="100"
                >

                <textarea
                    id="projectDescription"
                    placeholder="Project description"
                    maxlength="1000"
                    required
                ></textarea>

                <label for="projectImage">
                    Upload project photograph
                </label>

                <input
                    type="file"
                    id="projectImage"
                    accept="image/jpeg,image/png,image/webp"
                >

                <p>
                    Maximum image size: 700 KB.
                </p>

                <button
                    type="submit"
                    class="btn"
                    id="saveBtn"
                >
                    Add Project
                </button>

                <button
                    type="button"
                    class="cancel-btn"
                    id="cancelBtn"
                    hidden
                >
                    Cancel Editing
                </button>

            </form>

            <h3>Existing Projects</h3>

            <div id="adminProjectList"></div>

            <p class="admin-warning">
                This temporary dashboard is not protected by
                administrator authentication.
            </p>

        </div>
    `;

    projectSection.appendChild(management);


    // 5. CONNECT DASHBOARD ELEMENTS

    const manageBtn = document.getElementById("manageBtn");
    const adminPanel = document.getElementById("adminPanel");
    const projectForm = document.getElementById("projectForm");
    const projectImage = document.getElementById("projectImage");
    const adminProjectList = document.getElementById("adminProjectList");

    const titleInput = document.getElementById("projectTitle");
    const categoryInput = document.getElementById("projectCategory");
    const locationInput = document.getElementById("projectLocation");
    const descriptionInput = document.getElementById("projectDescription");

    const saveBtn = document.getElementById("saveBtn");
    const cancelBtn = document.getElementById("cancelBtn");


    // 6. SAVE PROJECTS

    function saveProjects(updatedProjects) {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedProjects)
            );

            projects = updatedProjects;

            return true;

        } catch (error) {
            console.error("Project storage error:", error);

            alert(
                "Could not save this project. " +
                "Your browser storage may be full. " +
                "Try a smaller photograph."
            );

            return false;
        }
    }


    // 7. OPEN AND CLOSE DASHBOARD

    manageBtn.addEventListener("click", () => {

        adminPanel.hidden = !adminPanel.hidden;

        manageBtn.textContent = adminPanel.hidden
            ? "Manage Projects"
            : "Close Project Manager";

    });


    // 8. DISPLAY PUBLIC PROJECTS

    function displayProjects() {

        projectGrid.innerHTML = "";

        if (projects.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "Our project gallery is being updated. " +
                "Check back soon.";

            projectGrid.appendChild(message);

            return;
        }

        projects.forEach(project => {

            const card = document.createElement("article");
            card.className = "project-card";

            if (project.image) {

                const img = document.createElement("img");

                img.src = project.image;
                img.alt = project.title;
                img.loading = "lazy";

                card.appendChild(img);

            } else {

                const placeholder = document.createElement("div");

                placeholder.className = "project-placeholder";
                placeholder.textContent = "Project photograph coming soon";

                card.appendChild(placeholder);

            }

            const info = document.createElement("div");
            info.className = "project-info";

            const title = document.createElement("h3");
            title.textContent = project.title;

            const category = document.createElement("p");
            category.textContent = project.category;

            const location = document.createElement("p");

            location.textContent = project.location
                ? "Location: " + project.location
                : "";

            const description = document.createElement("p");
            description.textContent = project.description;

            info.append(
                title,
                category,
                location,
                description
            );

            card.appendChild(info);

            projectGrid.appendChild(card);

        });

    }


    // 9. DISPLAY DASHBOARD PROJECTS

    function displayAdminProjects() {

        adminProjectList.innerHTML = "";

        if (projects.length === 0) {

            adminProjectList.textContent =
                "No projects have been added yet.";

            return;
        }

        projects.forEach(project => {

            const item = document.createElement("div");

            item.className = "admin-project";

            const name = document.createElement("strong");

            name.textContent = project.title;

            const editBtn = document.createElement("button");

            editBtn.type = "button";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", () => {
                editProject(project.id);
            });

            const deleteBtn = document.createElement("button");

            deleteBtn.type = "button";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", () => {
                deleteProject(project.id);
            });

            item.append(
                name,
                editBtn,
                deleteBtn
            );

            adminProjectList.appendChild(item);

        });

    }


    // 10. ADD OR UPDATE PROJECTS

    projectForm.addEventListener("submit", event => {

        event.preventDefault();

        const title = titleInput.value.trim();
        const category = categoryInput.value.trim();
        const location = locationInput.value.trim();
        const description = descriptionInput.value.trim();

        const file = projectImage.files[0];

        if (!title || !category || !description) {

            alert("Please complete all required fields.");

            return;
        }

        if (file) {

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {

                alert("Please upload a JPG, PNG or WebP photograph.");

                return;
            }

            if (file.size > MAX_IMAGE_SIZE) {

                alert("Photograph must be smaller than 700 KB.");

                return;
            }

        }

        const existingProject = projects.find(
            project => project.id === editingId
        );

        function completeSave(image) {

            const project = {

                id: editingId || (
                    typeof crypto.randomUUID === "function"
                        ? crypto.randomUUID()
                        : Date.now().toString()
                ),

                title,
                category,
                location,
                description,

                image: image || existingProject?.image || ""

            };

            let updatedProjects;

            if (editingId) {

                updatedProjects = projects.map(item =>
                    item.id === editingId ? project : item
                );

            } else {

                updatedProjects = [...projects, project];

            }

            if (!saveProjects(updatedProjects)) return;

            resetForm();

            refreshProjects();

            alert("Project saved successfully!");

        }

        if (file) {

            const reader = new FileReader();

            reader.onload = () => {
                completeSave(reader.result);
            };

            reader.onerror = () => {

                alert("Unable to read the selected photograph.");

            };

            reader.readAsDataURL(file);

        } else {

            completeSave("");

        }

    });


    // 11. EDIT PROJECT

    function editProject(id) {

        const project = projects.find(
            item => item.id === id
        );

        if (!project) return;

        editingId = id;

        titleInput.value = project.title;
        categoryInput.value = project.category;
        locationInput.value = project.location || "";
        descriptionInput.value = project.description;

        saveBtn.textContent = "Update Project";

        cancelBtn.hidden = false;

        adminPanel.hidden = false;

        manageBtn.textContent = "Close Project Manager";

        projectForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }


    // 12. DELETE PROJECT

    function deleteProject(id) {

        const confirmed = confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        const updatedProjects = projects.filter(
            project => project.id !== id
        );

        if (!saveProjects(updatedProjects)) return;

        if (editingId === id) {
            resetForm();
        }

        refreshProjects();

        alert("Project deleted successfully!");

    }


    // 13. RESET FORM

    function resetForm() {

        projectForm.reset();

        editingId = null;

        saveBtn.textContent = "Add Project";

        cancelBtn.hidden = true;

    }


    // 14. CANCEL EDITING

    cancelBtn.addEventListener("click", () => {

        resetForm();

    });


    // 15. REFRESH PROJECT SECTIONS

    function refreshProjects() {

        displayProjects();

        displayAdminProjects();

    }


    // 16. INITIALIZE WEBSITE

    refreshProjects();

}
