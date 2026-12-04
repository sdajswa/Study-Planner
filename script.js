
// =================================
// SIDEBAR PAGE NAVIGATION
// =================================

// Select all sidebar navigation buttons
const navigationButtons = document.querySelectorAll(".nav-item");

// Select the dashboard
const homePage = document.getElementById("homePage");

// Select the other pages
const pages = {
    calendar: document.getElementById("calendarPage"),
    timer: document.getElementById("timerPage"),
    notes: document.getElementById("notesPage"),
    progress: document.getElementById("progressPage"),
    settings: document.getElementById("settingsPage")
};


// Add a click event to every navigation button
navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Get the selected page
        const selectedPage = button.dataset.page;

        // Hide the dashboard
        homePage.hidden = true;

        // Hide all other pages
        Object.values(pages).forEach(page => {
            page.hidden = true;
        });

        // Remove the active highlight from all buttons
        navigationButtons.forEach(navButton => {
            navButton.classList.remove("active");
        });

        // Show the selected page
        if (selectedPage === "home") {
            homePage.hidden = false;
        } else if (pages[selectedPage]) {
            pages[selectedPage].hidden = false;
        }

        // Highlight the selected navigation button
        button.classList.add("active");

    });

});

// =================================
// STEP 5: POMODORO STUDY TIMER
// =================================

// Timer settings
let startingTime = 25 * 60
let remainingTime = startingTime;
let timerInterval = null;

// Timer displays
const dashboardTimer = document.getElementById("timer");
const fullTimer = document.getElementById("timerPageDisplay");
const timerMessage = document.getElementById("timerMessage");

// Format seconds into minutes and seconds
function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return String(minutes).padStart(2, "0") + ":" +
           String(remainingSeconds).padStart(2, "0");
}


// Update both timer displays
function updateTimerDisplay() {

    const formattedTime = formatTime(remainingTime);

    dashboardTimer.textContent = formattedTime;
    fullTimer.textContent = formattedTime;

}


// Start the timer
function startStudyTimer() {

    // Prevent multiple countdowns running together
    if (timerInterval !== null) {
        return;
    }

    if (remainingTime === 0) {
        timerMessage.textContent = "Timer finished! Reset to start again.";
        return;
    }

    timerMessage.textContent = "Stay focused! You can do this.";

    timerInterval = setInterval(() => {

        remainingTime--;

        updateTimerDisplay();

        if (remainingTime <= 0) {

            clearInterval(timerInterval);
            timerInterval = null;

            timerMessage.textContent = "Great work! Your study session is complete.";

            alert("Your 25-minute study session is complete!");

        }

    }, 1000);

}


// Pause the timer
function pauseStudyTimer() {

    if (timerInterval !== null) {

        clearInterval(timerInterval);
        timerInterval = null;

        timerMessage.textContent = "Timer paused.";

    }

}


// Reset the timer
function resetStudyTimer() {

    clearInterval(timerInterval);
    timerInterval = null;

    remainingTime = startingTime;

    updateTimerDisplay();

    timerMessage.textContent = "Timer reset. Ready when you are!";

}


// Dashboard buttons
document.getElementById("startTimer")
    .addEventListener("click", startStudyTimer);

document.getElementById("pauseTimer")
    .addEventListener("click", pauseStudyTimer);

document.getElementById("resetTimer")
    .addEventListener("click", resetStudyTimer);


// Full timer page buttons
document.getElementById("timerPageStart")
    .addEventListener("click", startStudyTimer);

document.getElementById("timerPagePause")
    .addEventListener("click", pauseStudyTimer);

document.getElementById("timerPageReset")
    .addEventListener("click", resetStudyTimer);


// Display the starting time
updateTimerDisplay();
// =================================
// STEP 6: TODAY'S FOCUS CHECKLIST
// =================================

const focusStorageKey = "studyPlannerFocusTasks";

// Example tasks shown when the website is used for the first time
const defaultFocusTasks = [
    { id: 1, text: "Math Assignment", completed: false },
    { id: 2, text: "Chemistry Revision", completed: true },
    { id: 3, text: "Read English Text", completed: false }
];

let focusTasks = loadFocusTasks();

function loadFocusTasks() {
    const savedTasks = localStorage.getItem(focusStorageKey);

    if (savedTasks !== null) {
        try {
            return JSON.parse(savedTasks);
        } catch (error) {
            console.error("Could not load saved focus tasks:", error);
        }
    }

    return [...defaultFocusTasks];
}

function saveFocusTasks() {
    localStorage.setItem(focusStorageKey, JSON.stringify(focusTasks));
}

function renderFocusTasks() {
    const focusList = document.getElementById("focusList");
    focusList.replaceChildren();

    focusTasks.forEach(task => {
        const row = document.createElement("div");
        row.className = "focus-task";

        if (task.completed) {
            row.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task complete");

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveFocusTasks();
            renderFocusTasks();
        });

        const taskText = document.createElement("span");
        taskText.className = "focus-task-text";
        taskText.textContent = task.text;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-focus-task";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", () => {
            focusTasks = focusTasks.filter(item => item.id !== task.id);
            saveFocusTasks();
            renderFocusTasks();
        });

        row.append(checkbox, taskText, deleteButton);
        focusList.appendChild(row);
    });
}

function addFocusTask() {
    const focusInput = document.getElementById("focusInput");
    const taskText = focusInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task first.");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    focusTasks.push(newTask);
    saveFocusTasks();
    renderFocusTasks();

    focusInput.value = "";
    focusInput.focus();
}

document.getElementById("addFocus").addEventListener("click", addFocusTask);

// Allow Enter to add a task
document.getElementById("focusInput").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addFocusTask();
    }
});

// Show saved tasks when the page opens
renderFocusTasks();

/* =================================
   STEP 7: REVISION SCHEDULE
================================= */

const revisionStorageKey = "studyPlannerRevisionTasks";

const defaultRevisionTasks = [
    {
        id: 1,
        subject: "Math",
        task: "Chapter 4",
        date: getNextWeekday(1),
        colour: "blue"
    },
    {
        id: 2,
        subject: "Science",
        task: "Revision",
        date: getNextWeekday(2),
        colour: "green"
    },
    {
        id: 3,
        subject: "English",
        task: "Essay",
        date: getNextWeekday(3),
        colour: "lavender"
    }
];

let revisionTasks = loadRevisionTasks();
let editingRevisionId = null;

// Return the date of the next chosen weekday.
// 0 = Sunday, 1 = Monday, 2 = Tuesday, etc.
function getNextWeekday(targetDay) {
    const date = new Date();
    const daysUntil = (targetDay - date.getDay() + 7) % 7;
    date.setDate(date.getDate() + daysUntil);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function loadRevisionTasks() {
    const savedTasks = localStorage.getItem(revisionStorageKey);

    if (savedTasks !== null) {
        try {
            return JSON.parse(savedTasks);
        } catch (error) {
            console.error("Could not load revision tasks:", error);
        }
    }

    return [...defaultRevisionTasks];
}

function saveRevisionTasks() {
    localStorage.setItem(
        revisionStorageKey,
        JSON.stringify(revisionTasks)
    );
}

function renderRevisionTasks() {
    const revisionList = document.getElementById("revisionList");
    revisionList.replaceChildren();

    revisionTasks
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .forEach(task => {
            const row = document.createElement("div");
            row.className = `revision-row ${task.colour}`;

            const details = document.createElement("span");
            details.className = "revision-details";
            details.textContent = `${task.subject} – ${task.task}`;

            const date = document.createElement("span");
            date.className = "revision-date";
            date.textContent = task.date;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                startEditingRevision(task);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                revisionTasks = revisionTasks.filter(
                    item => item.id !== task.id
                );

                saveRevisionTasks();
                renderRevisionTasks();
            });

            row.append(details, date, editButton, deleteButton);
            revisionList.appendChild(row);
        });
}

function addOrUpdateRevisionTask() {
    const subjectInput = document.getElementById("revisionSubject");
    const taskInput = document.getElementById("revisionTask");
    const dateInput = document.getElementById("revisionDate");

    const subject = subjectInput.value.trim();
    const task = taskInput.value.trim();
    const date = dateInput.value;

    if (!subject || !task || !date) {
        alert("Please enter a subject, task, and date.");
        return;
    }

    if (editingRevisionId !== null) {
        const existingTask = revisionTasks.find(
            item => item.id === editingRevisionId
        );

        if (existingTask) {
            existingTask.subject = subject;
            existingTask.task = task;
            existingTask.date = date;
        }

        editingRevisionId = null;
        document.getElementById("addRevision").textContent = "Add revision";
    } else {
        revisionTasks.push({
            id: Date.now(),
            subject,
            task,
            date,
            colour: ["blue", "green", "lavender"][
                revisionTasks.length % 3
            ]
        });
    }

    saveRevisionTasks();
    renderRevisionTasks();

    subjectInput.value = "";
    taskInput.value = "";
    dateInput.value = "";
}

function startEditingRevision(task) {
    document.getElementById("revisionSubject").value = task.subject;
    document.getElementById("revisionTask").value = task.task;
    document.getElementById("revisionDate").value = task.date;

    editingRevisionId = task.id;
    document.getElementById("addRevision").textContent = "Save changes";
}

document.getElementById("addRevision")
    .addEventListener("click", addOrUpdateRevisionTask);

renderRevisionTasks();
// Step 8: Quick Notes and Notes page

const quickNotes = document.getElementById("quickNotes");
const quickNotesStorageKey = "studyPlannerQuickNotes";

// Load the saved dashboard Quick Note
if (quickNotes) {
  quickNotes.value = localStorage.getItem(quickNotesStorageKey) || "";

  // Save automatically whenever the user types
  quickNotes.addEventListener("input", () => {
    localStorage.setItem(quickNotesStorageKey, quickNotes.value);
  });
}

// Notes page
const notesStorageKey = "studyPlannerNotes";
const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const notesList = document.getElementById("notesList");
const saveNoteButton = document.getElementById("saveNoteButton");
const cancelNoteEdit = document.getElementById("cancelNoteEdit");

let notes = JSON.parse(localStorage.getItem(notesStorageKey) || "[]");
let editingNoteId = null;

function saveNotes() {
  localStorage.setItem(notesStorageKey, JSON.stringify(notes));
}

function renderNotes() {
  notesList.innerHTML = "";

  if (notes.length === 0) {
    notesList.textContent = "No notes yet. Add your first note above.";
    return;
  }

  notes.forEach((note) => {
    const card = document.createElement("article");
    card.className = "note-card";

    const title = document.createElement("h3");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content;

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.type = "button";
    editButton.addEventListener("click", () => {
      noteTitle.value = note.title;
      noteContent.value = note.content;
      editingNoteId = note.id;
      saveNoteButton.textContent = "Save Changes";
      cancelNoteEdit.hidden = false;
      noteTitle.focus();
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      notes = notes.filter((item) => item.id !== note.id);
      saveNotes();
      renderNotes();

      if (editingNoteId === note.id) {
        resetNoteForm();
      }
    });

    card.append(title, content, editButton, deleteButton);
    notesList.appendChild(card);
  });
}

function resetNoteForm() {
  noteForm.reset();
  editingNoteId = null;
  saveNoteButton.textContent = "Add Note";
  cancelNoteEdit.hidden = true;
}

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();

  if (!title || !content) {
    return;
  }

  if (editingNoteId !== null) {
    notes = notes.map((note) =>
      note.id === editingNoteId
        ? { ...note, title, content }
        : note
    );
  } else {
    notes.push({
      id: Date.now(),
      title,
      content
    });
  }

  saveNotes();
  renderNotes();
  resetNoteForm();
});

cancelNoteEdit.addEventListener("click", resetNoteForm);

renderNotes();
// Step 9: Functional Progress Tracker

function updateStudyProgress() {

    const tasks = JSON.parse(
        localStorage.getItem("studyPlannerFocusTasks") || "[]"
    );

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("homeProgressPercent")
        .textContent = percentage + "%";

    document.getElementById("homeProgressCount")
        .textContent = completed + " / " + total;

    document.getElementById("pageProgressPercent")
        .textContent = percentage + "%";

    document.getElementById("totalTasks")
        .textContent = total;

    document.getElementById("completedTasks")
        .textContent = completed;

    document.getElementById("pendingTasks")
        .textContent = pending;

    const progressBackground = `conic-gradient(
        #81c7a5 ${percentage}%,
        #e5e7eb ${percentage}%
    )`;

    document.getElementById("homeProgressCircle")
        .style.background = progressBackground;

    document.getElementById("pageProgressCircle")
        .style.background = progressBackground;

    document.getElementById("progressMessage")
        .textContent = total === 0
        ? "Add a task to start tracking your progress."
        : completed === total
        ? "Great work! All your tasks are completed."
        : "Keep working towards your study goals!";
}

// Update whenever the Focus checklist changes

const progressObserver = new MutationObserver(
    updateStudyProgress
);

progressObserver.observe(
    document.getElementById("focusList"),
    {
        childList: true,
        subtree: true,
        attributes: true
    }
);

document.getElementById("focusList")
    .addEventListener("change", updateStudyProgress);

updateStudyProgress();
// Step 10: Functional Calendar

let calendarDate = new Date();
let selectedCalendarDate = new Date();

const calendarGrid = document.getElementById("calendarGrid");

function calendarDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function renderStudyCalendar() {

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = calendarDateKey(new Date());

    document.getElementById("calendarMonth").textContent =
        calendarDate.toLocaleDateString("en-GB", {
            month: "long",
            year: "numeric"
        });

    calendarGrid.innerHTML = "";

    // Empty spaces before the first day

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-empty";
        calendarGrid.appendChild(empty);
    }

    // Create each day of the month

    for (let day = 1; day <= totalDays; day++) {

        const date = new Date(year, month, day);
        const dateKey = calendarDateKey(date);

        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "calendar-day";
        cell.textContent = day;

        if (dateKey === today) {
            cell.classList.add("today");
        }

        if (dateKey === calendarDateKey(selectedCalendarDate)) {
            cell.classList.add("selected");
        }

        // Display scheduled revision tasks

        const dayTasks = revisionTasks.filter(
            task => task.date === dateKey
        );

        dayTasks.forEach(task => {
            const event = document.createElement("span");
            event.className = "calendar-event";
            event.textContent = task.subject;
            cell.appendChild(event);
        });

        cell.addEventListener("click", () => {
            selectedCalendarDate = date;
            renderStudyCalendar();
        });

        calendarGrid.appendChild(cell);
    }

    renderSelectedCalendarTasks();
    renderUpcomingDeadlines();
}

// Display tasks for the selected date

function renderSelectedCalendarTasks() {

    const dateKey = calendarDateKey(selectedCalendarDate);

    document.getElementById("selectedDateTitle").textContent =
        selectedCalendarDate.toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    const taskContainer =
        document.getElementById("selectedDateTasks");

    taskContainer.innerHTML = "";

    const tasks = revisionTasks.filter(
        task => task.date === dateKey
    );

    if (tasks.length === 0) {
        taskContainer.textContent = "No tasks scheduled.";
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "calendar-task";
        item.textContent = `${task.subject}: ${task.task}`;
        taskContainer.appendChild(item);
    });
}

// Display upcoming deadlines

function renderUpcomingDeadlines() {

    const container =
        document.getElementById("upcomingDeadlines");

    container.innerHTML = "";

    const today = calendarDateKey(new Date());

    const upcoming = revisionTasks
        .filter(task => task.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5);

    if (upcoming.length === 0) {
        container.textContent = "No upcoming deadlines.";
        return;
    }

    upcoming.forEach(task => {
        const item = document.createElement("div");
        item.className = "calendar-task";

        item.textContent =
            `${task.date} — ${task.subject}: ${task.task}`;

        container.appendChild(item);
    });
}

// Calendar navigation

document.getElementById("previousMonth")
    .addEventListener("click", () => {
        calendarDate = new Date(
            calendarDate.getFullYear(),
            calendarDate.getMonth() - 1,
            1
        );

        renderStudyCalendar();
    });

document.getElementById("nextMonth")
    .addEventListener("click", () => {
        calendarDate = new Date(
            calendarDate.getFullYear(),
            calendarDate.getMonth() + 1,
            1
        );

        renderStudyCalendar();
    });

document.getElementById("todayButton")
    .addEventListener("click", () => {
        calendarDate = new Date();
        selectedCalendarDate = new Date();
        renderStudyCalendar();
    });

// Update calendar whenever revision tasks change

const calendarObserver = new MutationObserver(
    renderStudyCalendar
);

calendarObserver.observe(
    document.getElementById("revisionList"),
    {
        childList: true,
        subtree: true
    }
);

renderStudyCalendar();
// Step 11: Functional Settings

const settingsStorageKey = "studyPlannerSettings";

const defaultSettings = {
    name: "",
    theme: "light",
    duration: 25
};

let plannerSettings = {
    ...defaultSettings,
    ...JSON.parse(
        localStorage.getItem(settingsStorageKey) || "{}"
    )
};

const displayNameInput =
    document.getElementById("displayName");

const themeSelect =
    document.getElementById("themeSelect");

const studyDuration =
    document.getElementById("studyDuration");

function applyPlannerSettings() {

    // Apply website theme

    document.body.classList.toggle(
        "dark-mode",
        plannerSettings.theme === "dark"
    );

    // Personalise website heading

    document.querySelector(".logo h1").textContent =
        plannerSettings.name
        ? plannerSettings.name + "'s Study Planner"
        : "Study Planner";

    // Update timer if duration changes

    const newDuration = plannerSettings.duration * 60;

    if (startingTime !== newDuration) {
        startingTime = newDuration;
        resetStudyTimer();
    }

    // Update Settings inputs

    displayNameInput.value = plannerSettings.name;
    themeSelect.value = plannerSettings.theme;
    studyDuration.value = plannerSettings.duration;
}

function savePlannerSettings() {

    plannerSettings = {
        name: displayNameInput.value.trim(),
        theme: themeSelect.value,
        duration: Number(studyDuration.value)
    };

    localStorage.setItem(
        settingsStorageKey,
        JSON.stringify(plannerSettings)
    );

    applyPlannerSettings();

    document.getElementById("settingsMessage")
        .textContent = "Settings saved successfully!";
}

document.getElementById("saveSettings")
    .addEventListener("click", savePlannerSettings);

// Restore default settings

document.getElementById("resetSettings")
    .addEventListener("click", () => {

        plannerSettings = { ...defaultSettings };

        localStorage.setItem(
            settingsStorageKey,
            JSON.stringify(plannerSettings)
        );

        applyPlannerSettings();

        document.getElementById("settingsMessage")
            .textContent = "Default settings restored!";
    });

applyPlannerSettings();