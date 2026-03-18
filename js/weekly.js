const DAYS = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
const DAY_LABELS = { lunes:'Lunes', martes:'Martes', miercoles:'Miércoles', jueves:'Jueves', viernes:'Viernes', sabado:'Sábado', domingo:'Domingo' };

const WEEK_COLORS = {
    default: '#ffffff',
    blue:    '#6ca2ff',
    green:   '#78ff6c',
    orange:  '#ff9b6c',
    purple:  '#b16cff',
    pink:    '#ff6c8c'
};

// Estado
let weekState = { tasks: {}, days: {} };
let draggedTaskId = null;
let draggedFromDay = null;
let modalResolve = null;

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadWeekState();
    renderWeekBoard();
    setupWeekModal();
    setupWeeklySidebar();
    document.getElementById('addWeeklyTaskBtn').addEventListener('click', openAddTaskModal);
});

function setupWeeklySidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const menuBtn = document.getElementById('menuBtn');
    const closeBtn = document.getElementById('closeSidebar');

    menuBtn.addEventListener('click', () => {
        sidebar.classList.add('active');
        overlay.classList.add('active');
    });

    const close = () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    };

    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', close);

    // Botón configuración
    const settingsBtn = document.querySelector('[data-action="settings"]');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            close();
            openSettingsModal();
        });
    }
}

function loadWeekState() {
    const saved = localStorage.getItem('weeklyState');
    if (saved) {
        weekState = JSON.parse(saved);
    } else {
        DAYS.forEach(d => { weekState.days[d] = { taskIds: [] }; });
        saveWeekState();
    }
    // Asegurar que todos los días existen
    DAYS.forEach(d => { if (!weekState.days[d]) weekState.days[d] = { taskIds: [] }; });
}

function saveWeekState() {
    localStorage.setItem('weeklyState', JSON.stringify(weekState));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Render
function renderWeekBoard() {
    const board = document.getElementById('weeklyBoard');
    board.innerHTML = '';

    const totalTasks = Object.keys(weekState.tasks).length;

    if (totalTasks === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state empty-state-week';
        empty.innerHTML = `
            <svg class="empty-icon" xmlns="http://www.w3.org/2000/svg" height="72px" viewBox="0 -960 960 960" width="72px">
                <path d="M280-160v-441q0-33 24-56t57-23h439q33 0 56.5 23.5T880-600v320L680-80H360q-33 0-56.5-23.5T280-160ZM81-710q-6-33 13-59.5t52-32.5l434-77q33-6 59.5 13t32.5 52l10 54h-82l-7-40-433 77 40 226v279q-16-9-27.5-24T158-276L81-710Zm279 110v440h280v-160h160v-280H360Zm220 220Z"/>
            </svg>
            <p class="empty-text">No tienes ninguna tarea esta semana</p>
        `;
        board.appendChild(empty);
        return;
    }

    DAYS.forEach(day => {
        board.appendChild(createDayColumn(day));
    });
}

function createDayColumn(day) {
    const col = document.createElement('div');
    col.className = 'day-column';
    col.dataset.day = day;

    const header = document.createElement('div');
    header.className = 'day-header';
    header.textContent = DAY_LABELS[day];
    col.appendChild(header);

    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'day-tasks';
    tasksContainer.dataset.day = day;

    const dayData = weekState.days[day];
    (dayData.taskIds || []).forEach(taskId => {
        const task = weekState.tasks[taskId];
        if (task) tasksContainer.appendChild(createWeekCard(task));
    });

    // Drop listeners en la COLUMNA ENTERA para mayor área de drop
    col.addEventListener('dragover', (e) => {
        if (!draggedTaskId) return;
        e.preventDefault();
        tasksContainer.classList.add('drag-over');

        const after = getAfterElement(tasksContainer, e.clientY);
        tasksContainer.querySelectorAll('.weekly-placeholder').forEach(p => p.remove());
        const ph = document.createElement('div');
        ph.className = 'weekly-placeholder';
        if (after) tasksContainer.insertBefore(ph, after);
        else tasksContainer.appendChild(ph);
    });

    col.addEventListener('dragleave', (e) => {
        // Solo limpiar si el cursor sale de la columna entera
        if (!col.contains(e.relatedTarget)) {
            tasksContainer.classList.remove('drag-over');
            tasksContainer.querySelectorAll('.weekly-placeholder').forEach(p => p.remove());
        }
    });

    col.addEventListener('drop', (e) => {
        if (!draggedTaskId) return;
        e.preventDefault();
        const toDay = col.dataset.day;
        tasksContainer.classList.remove('drag-over');
        tasksContainer.querySelectorAll('.weekly-placeholder').forEach(p => p.remove());

        const after = getAfterElement(tasksContainer, e.clientY);

        weekState.days[draggedFromDay].taskIds = weekState.days[draggedFromDay].taskIds.filter(id => id !== draggedTaskId);

        if (after) {
            const afterId = after.dataset.taskId;
            const idx = weekState.days[toDay].taskIds.indexOf(afterId);
            weekState.days[toDay].taskIds.splice(idx, 0, draggedTaskId);
        } else {
            weekState.days[toDay].taskIds.push(draggedTaskId);
        }

        saveWeekState();
        renderWeekBoard();
        draggedTaskId = null;
        draggedFromDay = null;
    });

    col.appendChild(tasksContainer);
    return col;
}

function createWeekCard(task) {
    const card = document.createElement('div');
    card.className = 'weekly-card';
    card.draggable = true;
    card.dataset.taskId = task.id;

    const color = task.color || 'default';
    const bg = WEEK_COLORS[color];
    card.style.background = bg;
    if (color === 'default') card.classList.add('color-default');
    else card.classList.remove('color-default');

    card.innerHTML = `
        <div class="weekly-card-content">
            <div class="weekly-card-text" contenteditable="true" data-task-id="${task.id}">${task.content}</div>
            <button class="weekly-card-delete" data-task-id="${task.id}">✕</button>
        </div>
        <div class="weekly-card-footer">
            <div class="weekly-color-dot" style="background:${bg}" data-task-id="${task.id}"></div>
        </div>
        <div class="weekly-color-popup hidden">
            ${Object.entries(WEEK_COLORS).map(([key, val]) => `
                <button class="weekly-color-swatch ${color === key ? 'active' : ''}"
                    data-color="${key}" style="background:${val}"></button>
            `).join('')}
        </div>
    `;

    // Drag
    card.addEventListener('dragstart', (e) => {
        draggedTaskId = task.id;
        draggedFromDay = findDayOfTask(task.id);
        setTimeout(() => card.classList.add('dragging'), 0);
        e.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        document.querySelectorAll('.weekly-placeholder').forEach(p => p.remove());
        document.querySelectorAll('.day-tasks.drag-over').forEach(el => el.classList.remove('drag-over'));
    });

    // Editar texto
    const textEl = card.querySelector('.weekly-card-text');
    textEl.addEventListener('blur', () => {
        weekState.tasks[task.id].content = textEl.textContent.trim();
        saveWeekState();
    });
    textEl.addEventListener('mousedown', e => e.stopPropagation());

    // Eliminar
    card.querySelector('.weekly-card-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteWeekTask(task.id);
    });

    // Color dot
    const dot = card.querySelector('.weekly-color-dot');
    const popup = card.querySelector('.weekly-color-popup');
    dot.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.weekly-color-popup:not(.hidden)').forEach(p => {
            if (p !== popup) p.classList.add('hidden');
        });
        popup.classList.toggle('hidden');
    });
    popup.querySelectorAll('.weekly-color-swatch').forEach(sw => {
        sw.addEventListener('click', (e) => {
            e.stopPropagation();
            weekState.tasks[task.id].color = sw.dataset.color;
            saveWeekState();
            renderWeekBoard();
        });
    });
    document.addEventListener('click', () => popup.classList.add('hidden'));

    return card;
}

// Drag & Drop handlers (ya integrados en createDayColumn)

function getAfterElement(container, y) {
    const cards = [...container.querySelectorAll('.weekly-card:not(.dragging)')];
    return cards.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset, element: child };
        return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function findDayOfTask(taskId) {
    return DAYS.find(d => weekState.days[d].taskIds.includes(taskId));
}

function deleteWeekTask(taskId) {
    DAYS.forEach(d => {
        weekState.days[d].taskIds = weekState.days[d].taskIds.filter(id => id !== taskId);
    });
    delete weekState.tasks[taskId];
    saveWeekState();
    renderWeekBoard();
}

// Modal
function setupWeekModal() {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalClose').addEventListener('click', () => closeModal(null));
    document.getElementById('modalCancel').addEventListener('click', () => closeModal(null));
    document.getElementById('modalConfirm').addEventListener('click', () => {
        const day = document.getElementById('modalDaySelect').value;
        const text = document.getElementById('modalInput').value.trim();
        closeModal({ day, text });
    });
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(null); });
    document.getElementById('modalInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const day = document.getElementById('modalDaySelect').value;
            const text = document.getElementById('modalInput').value.trim();
            closeModal({ day, text });
        }
    });
}

function closeModal(result) {
    document.getElementById('modalOverlay').classList.remove('active');
    if (modalResolve) { modalResolve(result); modalResolve = null; }
}

function openAddTaskModal() {
    return new Promise((resolve) => {
        modalResolve = resolve;
        document.getElementById('modalTitle').textContent = 'Nueva Tarea Semanal';
        document.getElementById('modalMessage').textContent = 'Selecciona el día y escribe la tarea:';
        document.getElementById('modalMessage').style.display = 'block';
        document.getElementById('modalDaySelect').style.display = 'block';
        document.getElementById('modalDaySelect').value = '';
        document.getElementById('modalInput').style.display = 'block';
        document.getElementById('modalInput').value = '';
        document.getElementById('modalInput').placeholder = 'Ej: Ir al gimnasio...';
        document.getElementById('modalConfirm').textContent = 'Añadir';
        document.getElementById('modalConfirm').className = 'btn-primary';
        document.getElementById('modalOverlay').classList.add('active');
        setTimeout(() => document.getElementById('modalDaySelect').focus(), 100);
    }).then(result => {
        if (!result || !result.day || !result.text) return;
        const taskId = generateId();
        weekState.tasks[taskId] = { id: taskId, content: result.text, color: 'default' };
        weekState.days[result.day].taskIds.push(taskId);
        saveWeekState();
        renderWeekBoard();
    });
}
