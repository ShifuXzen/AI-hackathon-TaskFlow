const STORAGE_KEY = "taskflow.tasks";

const taskForm = document.querySelector("#taskForm");
const taskNameInput = document.querySelector("#taskName");
const taskSubjectInput = document.querySelector("#taskSubject");
const taskDeadlineInput = document.querySelector("#taskDeadline");
const taskRecurringInput = document.querySelector("#taskRecurring");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const taskCountLabel = document.querySelector("#taskCountLabel");
const filterButtons = document.querySelectorAll(".filter-button");
const sortModeSelect = document.querySelector("#sortMode");
const printButton = document.querySelector("#printButton");

const totalTasksEl = document.querySelector("#totalTasks");
const openTasksEl = document.querySelector("#openTasks");
const doneTasksEl = document.querySelector("#doneTasks");
const overdueTasksEl = document.querySelector("#overdueTasks");
const completedThisWeekEl = document.querySelector("#completedThisWeek");
const busiestSubjectEl = document.querySelector("#busiestSubject");
const averageCompletionGapEl = document.querySelector("#averageCompletionGap");

let tasks = [];
let currentFilter = "all";
let currentSort = "deadline";
let draggedTaskId = null;
let isPrintMode = false;

function loadTasks() {
    const storedTasks = localStorage.getItem(STORAGE_KEY);

    if (!storedTasks) {
        tasks = [];
        return;
    }

    try {
        const parsedTasks = JSON.parse(storedTasks);
        tasks = Array.isArray(parsedTasks) ? parsedTasks.map(normalizeTask) : [];
        saveTasks();
    } catch {
        tasks = [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(name, subject, deadline, recurring) {
    tasks.push(createTask({
        name,
        subject,
        deadline,
        recurring
    }));

    saveTasks();
    renderTasks();
}

function renderTasks() {
    taskList.replaceChildren();

    const visibleTasks = getVisibleTasks();

    updateStats();
    updateCountLabel(visibleTasks.length);
    emptyState.classList.toggle("visible", visibleTasks.length === 0);

    visibleTasks.forEach((task) => {
        taskList.appendChild(createTaskCard(task));
    });
}

function getUrgency(deadline) {
    const daysUntilDeadline = getDaysUntilDeadline(deadline);

    if (daysUntilDeadline < 0) {
        return "overdue";
    }

    if (daysUntilDeadline <= 2) {
        return "urgent";
    }

    if (daysUntilDeadline <= 7) {
        return "soon";
    }

    return "later";
}

function toggleDone(taskId) {
    let recurringTaskToCreate = null;

    tasks = tasks.map((task) => {
        if (task.id !== taskId) {
            return task;
        }

        const willBeDone = !task.done;
        const updatedTask = {
            ...task,
            done: willBeDone,
            completedAt: willBeDone ? new Date().toISOString() : null
        };

        if (willBeDone && task.recurring && !task.recurrenceCreated) {
            updatedTask.recurrenceCreated = true;
            recurringTaskToCreate = createTask({
                name: task.name,
                subject: task.subject,
                deadline: addDaysToDateString(task.deadline, 7),
                recurring: true
            });
        }

        return updatedTask;
    });

    if (recurringTaskToCreate) {
        tasks.push(recurringTaskToCreate);
    }

    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderTasks();
}

function createTaskCard(task) {
    const urgency = task.done ? "done" : getUrgency(task.deadline);
    const taskCard = document.createElement("article");
    taskCard.className = `task-card ${urgency}`;
    taskCard.dataset.id = task.id;
    taskCard.draggable = currentSort === "manual" && !isPrintMode;

    if (task.done) {
        taskCard.classList.add("done");
    }

    if (taskCard.draggable) {
        taskCard.addEventListener("dragstart", handleDragStart);
        taskCard.addEventListener("dragover", handleDragOver);
        taskCard.addEventListener("dragleave", handleDragLeave);
        taskCard.addEventListener("drop", handleDrop);
        taskCard.addEventListener("dragend", handleDragEnd);
    }

    const checkbox = document.createElement("input");
    checkbox.className = "task-check";
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Markeer ${task.name} als ${task.done ? "openstaand" : "afgerond"}`);
    checkbox.addEventListener("change", () => toggleDone(task.id));

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.name;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const subject = document.createElement("span");
    subject.textContent = task.subject;

    const separator = document.createElement("span");
    separator.setAttribute("aria-hidden", "true");
    separator.textContent = "|";

    const deadline = document.createElement("time");
    deadline.dateTime = task.deadline;
    deadline.textContent = formatDeadline(task.deadline);

    const badge = document.createElement("span");
    badge.className = `badge ${urgency}`;
    badge.textContent = getUrgencyLabel(urgency);

    meta.append(subject, separator, deadline, badge);

    if (task.recurring) {
        const recurringBadge = document.createElement("span");
        recurringBadge.className = "badge recurring";
        recurringBadge.textContent = "Wekelijks";
        meta.append(recurringBadge);
    }

    content.append(title, meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Verwijder";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    taskCard.append(checkbox, content, deleteButton);
    return taskCard;
}

function getVisibleTasks() {
    const displayTasks = currentSort === "deadline" || isPrintMode
        ? [...tasks].sort(compareTasksByDeadline)
        : [...tasks];

    return displayTasks.filter((task) => {
        if (isPrintMode) {
            return true;
        }

        if (currentFilter === "open") {
            return !task.done;
        }

        if (currentFilter === "done") {
            return task.done;
        }

        return true;
    });
}

function updateStats() {
    const doneTasks = tasks.filter((task) => task.done).length;
    const overdueTasks = tasks.filter((task) => !task.done && getUrgency(task.deadline) === "overdue").length;
    const completedThisWeek = tasks.filter(wasCompletedThisWeek).length;
    const busiestSubject = getBusiestOpenSubject();
    const averageCompletionGap = getAverageCompletionGap();

    totalTasksEl.textContent = tasks.length;
    openTasksEl.textContent = tasks.length - doneTasks;
    doneTasksEl.textContent = doneTasks;
    overdueTasksEl.textContent = overdueTasks;
    completedThisWeekEl.textContent = completedThisWeek;
    busiestSubjectEl.textContent = busiestSubject;
    averageCompletionGapEl.textContent = formatAverageCompletionGap(averageCompletionGap);
}

function updateCountLabel(count) {
    if (count === 0) {
        taskCountLabel.textContent = "Geen taken";
        return;
    }

    taskCountLabel.textContent = count === 1 ? "1 taak zichtbaar" : `${count} taken zichtbaar`;
}

function getBusiestOpenSubject() {
    const openTasksBySubject = tasks.reduce((subjects, task) => {
        if (task.done) {
            return subjects;
        }

        const subject = task.subject.trim();
        subjects[subject] = (subjects[subject] || 0) + 1;
        return subjects;
    }, {});

    let busiestSubject = "-";
    let highestAmount = 0;

    Object.entries(openTasksBySubject).forEach(([subject, amount]) => {
        if (amount > highestAmount) {
            busiestSubject = `${subject} (${amount})`;
            highestAmount = amount;
        }
    });

    return busiestSubject;
}

function getAverageCompletionGap() {
    const completionGaps = tasks
        .filter((task) => task.done && task.completedAt)
        .map((task) => {
            return getDayDifference(parseDateOnly(task.completedAt), parseLocalDate(task.deadline));
        });

    if (completionGaps.length === 0) {
        return null;
    }

    const totalGap = completionGaps.reduce((total, gap) => total + gap, 0);
    return totalGap / completionGaps.length;
}

function wasCompletedThisWeek(task) {
    if (!task.done || !task.completedAt) {
        return false;
    }

    const completedDate = parseDateOnly(task.completedAt);
    const weekStart = getStartOfWeek(new Date());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    return completedDate >= weekStart && completedDate < weekEnd;
}

function printTasks() {
    const previousFilter = currentFilter;
    const previousSort = currentSort;

    isPrintMode = true;
    currentFilter = "all";
    currentSort = "deadline";
    document.body.classList.add("print-mode");
    renderTasks();

    const restoreScreen = () => {
        isPrintMode = false;
        currentFilter = previousFilter;
        currentSort = previousSort;
        sortModeSelect.value = currentSort;
        document.body.classList.remove("print-mode");
        renderTasks();
    };

    window.addEventListener("afterprint", restoreScreen, { once: true });
    window.print();

    if (!("onafterprint" in window)) {
        restoreScreen();
    }
}

function handleDragStart(event) {
    draggedTaskId = event.currentTarget.dataset.id;
    event.currentTarget.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", draggedTaskId);
}

function handleDragOver(event) {
    event.preventDefault();

    if (event.currentTarget.dataset.id !== draggedTaskId) {
        event.dataTransfer.dropEffect = "move";
        setDragPositionClass(event.currentTarget, getDropPosition(event));
    }
}

function handleDragLeave(event) {
    event.currentTarget.classList.remove("drag-over-before", "drag-over-after");
}

function handleDrop(event) {
    event.preventDefault();

    const targetTaskId = event.currentTarget.dataset.id;
    const sourceTaskId = event.dataTransfer.getData("text/plain") || draggedTaskId;
    const position = getDropPosition(event);

    clearDragStyles();
    reorderTasks(sourceTaskId, targetTaskId, position);
}

function handleDragEnd() {
    draggedTaskId = null;
    clearDragStyles();
}

function reorderTasks(sourceTaskId, targetTaskId, position) {
    if (!sourceTaskId || !targetTaskId || sourceTaskId === targetTaskId) {
        return;
    }

    const sourceIndex = tasks.findIndex((task) => task.id === sourceTaskId);
    const targetIndex = tasks.findIndex((task) => task.id === targetTaskId);

    if (sourceIndex === -1 || targetIndex === -1) {
        return;
    }

    const [movedTask] = tasks.splice(sourceIndex, 1);
    const updatedTargetIndex = tasks.findIndex((task) => task.id === targetTaskId);
    const insertIndex = position === "after" ? updatedTargetIndex + 1 : updatedTargetIndex;
    tasks.splice(insertIndex, 0, movedTask);

    saveTasks();
    renderTasks();
}

function getDropPosition(event) {
    const cardBounds = event.currentTarget.getBoundingClientRect();
    const cardMiddle = cardBounds.top + cardBounds.height / 2;

    return event.clientY > cardMiddle ? "after" : "before";
}

function setDragPositionClass(card, position) {
    card.classList.toggle("drag-over-before", position === "before");
    card.classList.toggle("drag-over-after", position === "after");
}

function clearDragStyles() {
    document.querySelectorAll(".task-card").forEach((card) => {
        card.classList.remove("dragging", "drag-over-before", "drag-over-after");
    });
}

function createTask({ name, subject, deadline, recurring }) {
    return {
        id: createTaskId(),
        name,
        subject,
        deadline,
        done: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
        recurring: Boolean(recurring),
        recurrenceCreated: false
    };
}

function normalizeTask(task) {
    return {
        id: String(task.id || createTaskId()),
        name: String(task.name || ""),
        subject: String(task.subject || ""),
        deadline: String(task.deadline || formatDateForStorage(new Date())),
        done: Boolean(task.done),
        completedAt: task.completedAt || (task.done ? task.createdAt || new Date().toISOString() : null),
        createdAt: task.createdAt || new Date().toISOString(),
        recurring: Boolean(task.recurring),
        recurrenceCreated: Boolean(task.recurrenceCreated)
    };
}

function compareTasksByDeadline(firstTask, secondTask) {
    const dateDifference = parseLocalDate(firstTask.deadline) - parseLocalDate(secondTask.deadline);

    if (dateDifference !== 0) {
        return dateDifference;
    }

    return new Date(firstTask.createdAt) - new Date(secondTask.createdAt);
}

function getUrgencyLabel(urgency) {
    const labels = {
        overdue: "Verlopen",
        urgent: "Urgent",
        soon: "Deze week",
        later: "Later",
        done: "Afgerond"
    };

    return labels[urgency];
}

function getDaysUntilDeadline(deadline) {
    return getDayDifference(getToday(), parseLocalDate(deadline));
}

function getDayDifference(startDate, endDate) {
    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    return Math.round((endDate - startDate) / millisecondsPerDay);
}

function parseLocalDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function parseDateOnly(dateValue) {
    const date = new Date(dateValue);
    date.setHours(0, 0, 0, 0);
    return date;
}

function getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

function getStartOfWeek(date) {
    const start = parseDateOnly(date);
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diff);
    return start;
}

function addDaysToDateString(dateString, days) {
    const date = parseLocalDate(dateString);
    date.setDate(date.getDate() + days);
    return formatDateForStorage(date);
}

function formatDateForStorage(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDeadline(deadline) {
    return parseLocalDate(deadline).toLocaleDateString("nl-NL", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function formatAverageCompletionGap(averageGap) {
    if (averageGap === null) {
        return "-";
    }

    const roundedGap = Math.round(averageGap * 10) / 10;
    const absoluteGap = Math.abs(roundedGap);

    if (roundedGap === 0) {
        return "Op deadline";
    }

    if (roundedGap > 0) {
        return `${absoluteGap} dagen vroeg`;
    }

    return `${absoluteGap} dagen laat`;
}

function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = taskNameInput.value.trim();
    const subject = taskSubjectInput.value.trim();
    const deadline = taskDeadlineInput.value;
    const recurring = taskRecurringInput.checked;

    if (!name || !subject || !deadline) {
        return;
    }

    addTask(name, subject, deadline, recurring);
    taskForm.reset();
    taskNameInput.focus();
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach((filterButton) => {
            filterButton.classList.toggle("active", filterButton === button);
        });

        renderTasks();
    });
});

sortModeSelect.addEventListener("change", () => {
    currentSort = sortModeSelect.value;
    renderTasks();
});

printButton.addEventListener("click", printTasks);

loadTasks();
renderTasks();
