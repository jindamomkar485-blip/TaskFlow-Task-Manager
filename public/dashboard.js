
const token = localStorage.getItem("token");

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const taskMessage = document.getElementById("taskMessage");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const logoutBtn = document.getElementById("logoutBtn");

// Check login
if (!token) {
    window.location.href = "index.html";
}

// Load all tasks
async function loadTasks() {
    try {
        const response = await fetch("/api/tasks", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const tasks = await response.json();

        if (!response.ok) {
            throw new Error(tasks.message || "Unable to load tasks");
        }

        displayTasks(tasks);
        updateStats(tasks);

    } catch (error) {
        taskMessage.textContent = error.message;
        taskMessage.style.color = "#fb7185";
    }
}

// Display tasks
function displayTasks(tasks) {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = "<p>No tasks found. Add your first task!</p>";
        return;
    }

    tasks.forEach(task => {
        const isCompleted = task.status === "Completed";

        // Task card
        const taskCard = document.createElement("div");
        taskCard.className = "task-item";
        taskCard.dataset.status = isCompleted ? "done" : "pending";

        // Task body
        const taskBody = document.createElement("div");
        taskBody.className = "task-body";

        const title = document.createElement("h3");
        title.className = "task-title";
        title.textContent = task.title;

        const description = document.createElement("p");
        description.className = "task-desc";
        description.textContent = task.description || "No description";

        const deadline = document.createElement("p");
        deadline.className = "task-meta";
        deadline.textContent =
            "Deadline: " + new Date(task.deadline).toLocaleDateString();

        const status = document.createElement("span");
        status.className = "task-badge";
        status.textContent = task.status;

        taskBody.append(title, description, deadline, status);

        // Task actions
        const taskActions = document.createElement("div");
        taskActions.className = "task-actions";

        // Complete button
        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.className = "task-complete" +
            (isCompleted ? " is-completed" : "");

        completeBtn.setAttribute(
            "aria-label",
            isCompleted ? "Mark as pending" : "Mark as completed"
        );

        completeBtn.innerHTML = `
            <span class="icon-badge">
                <svg width="13" height="13" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor"
                     stroke-width="2.5"
                     stroke-linecap="round"
                     stroke-linejoin="round">
                    <path d="M20 6 9 17l-5-5"/>
                </svg>
            </span>
            <span class="label">
                ${isCompleted ? "Mark Pending" : "Mark Completed"}
            </span>
        `;

        completeBtn.addEventListener("click", () => {
            updateTask(
                task._id,
                isCompleted ? "Pending" : "Completed"
            );
        });

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "task-delete";
        deleteBtn.setAttribute("aria-label", "Delete task");
        deleteBtn.title = "Delete task";

        deleteBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M3 6h18"/>
                <path d="M8 6V4h8v2"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6"/>
                <path d="M14 11v6"/>
            </svg>
            <span class="label">Delete</span>
        `;

        deleteBtn.addEventListener("click", () => {
            deleteTask(task._id);
        });

        // Append buttons and card
        taskActions.append(completeBtn, deleteBtn);
        taskCard.append(taskBody, taskActions);
        taskList.appendChild(taskCard);
    });
}

// Update statistics
function updateStats(tasks) {
    totalTasks.textContent = tasks.length;

    pendingTasks.textContent =
        tasks.filter(task => task.status === "Pending").length;

    completedTasks.textContent =
        tasks.filter(task => task.status === "Completed").length;
}

// Add new task
taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const taskData = {
        title: document.getElementById("taskTitle").value.trim(),
        description: document.getElementById("taskDescription").value.trim(),
        deadline: document.getElementById("taskDeadline").value
    };

    try {
        const response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to create task");
        }

        taskForm.reset();

        taskMessage.style.color = "#4ade80";
        taskMessage.textContent = "Task added successfully!";

        await loadTasks();

    } catch (error) {
        taskMessage.style.color = "#fb7185";
        taskMessage.textContent = error.message;
    }
});

// Update task status
async function updateTask(id, status) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update task");
        }

        await loadTasks();

    } catch (error) {
        taskMessage.style.color = "#fb7185";
        taskMessage.textContent = error.message;
    }
}

// Delete task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete task");
        }

        taskMessage.style.color = "#4ade80";
        taskMessage.textContent = "Task deleted successfully!";

        await loadTasks();

    } catch (error) {
        taskMessage.style.color = "#fb7185";
        taskMessage.textContent = error.message;
    }
}

// Logout
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "index.html";
});

// Initial load
if (token) {
    loadTasks();
}
