// Estado global de la aplicación
const state = {
    tasks: {},
    columns: {},
    columnOrder: []
};

// Elementos del DOM
let draggedElement = null;
let draggedTaskId = null;
let sourceColumnId = null;

// Column drag state
let draggedColumnId = null;
let draggedColumnEl = null;

// Modal state
let modalResolve = null;

// Inicializar la aplicación
function init() {
    loadFromLocalStorage();
    renderBoard();
    setupEventListeners();
}

// Cargar datos desde localStorage
function loadFromLocalStorage() {
    const savedState = localStorage.getItem('kanbanState');
    if (savedState) {
        const parsed = JSON.parse(savedState);
        state.tasks = parsed.tasks || {};
        state.columns = parsed.columns || {};
        state.columnOrder = parsed.columnOrder || Object.keys(parsed.columns || {});
    } else {
        // Estado inicial por defecto
        createDefaultBoard();
    }
}

// Guardar en localStorage
function saveToLocalStorage() {
    localStorage.setItem('kanbanState', JSON.stringify(state));
}

// Crear tablero por defecto
function createDefaultBoard() {
    const col1Id = generateId();
    const col2Id = generateId();
    const col3Id = generateId();
    
    const task1Id = generateId();
    const task2Id = generateId();
    
    state.columns = {
        [col1Id]: { id: col1Id, title: 'Por Hacer', taskIds: [task1Id] },
        [col2Id]: { id: col2Id, title: 'En Progreso', taskIds: [task2Id] },
        [col3Id]: { id: col3Id, title: 'Completado', taskIds: [] }
    };
    
    state.tasks = {
        [task1Id]: { id: task1Id, content: 'Bienvenido a tu Kanban Board' },
        [task2Id]: { id: task2Id, content: 'Arrastra las tarjetas entre columnas' }
    };

    state.columnOrder = [col1Id, col2Id, col3Id];
    
    saveToLocalStorage();
}

// Generar ID único
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Renderizar todo el tablero
function renderBoard() {
    const board = document.getElementById('board');
    board.innerHTML = '';

    if (state.columnOrder.length === 0) {
        board.appendChild(createEmptyState('No tienes ninguna tarea activa'));
        return;
    }

    state.columnOrder.forEach(columnId => {
        const column = state.columns[columnId];
        if (column) board.appendChild(createColumnElement(column));
    });
}

function createEmptyState(message) {
    const div = document.createElement('div');
    div.className = 'empty-state';
    div.innerHTML = `
        <svg class="empty-icon" xmlns="http://www.w3.org/2000/svg" height="72px" viewBox="0 -960 960 960" width="72px">
            <path d="M280-160v-441q0-33 24-56t57-23h439q33 0 56.5 23.5T880-600v320L680-80H360q-33 0-56.5-23.5T280-160ZM81-710q-6-33 13-59.5t52-32.5l434-77q33-6 59.5 13t32.5 52l10 54h-82l-7-40-433 77 40 226v279q-16-9-27.5-24T158-276L81-710Zm279 110v440h280v-160h160v-280H360Zm220 220Z"/>
        </svg>
        <p class="empty-text">${message}</p>
    `;
    return div;
}

// Crear elemento de columna
const COLUMN_COLORS = {
    default: 'rgba(255, 255, 255, 0.47)',
    red:     'rgb(237 47 47 / 17%)',
    green:   'rgb(0 255 22 / 17%)',
    blue:    'rgb(0 159 255 / 17%)',
    orange:  'rgb(255 77 7 / 17%)'
};

function createColumnElement(column) {
    const columnDiv = document.createElement('div');
    columnDiv.className = 'column';
    columnDiv.dataset.columnId = column.id;
    columnDiv.draggable = true;

    const bgColor = COLUMN_COLORS[column.color || 'default'];
    const isDark = document.body.classList.contains('dark-mode');
    columnDiv.style.background = isDark
        ? (column.color && column.color !== 'default' ? bgColor : '#1e1e2e')
        : bgColor;

    columnDiv.innerHTML = `
        <div class="column-header">
            <input type="text" class="column-title" value="${column.title}" data-column-id="${column.id}">
            <div class="column-actions">
                <button class="btn-icon btn-delete" data-action="delete-column" data-column-id="${column.id}"></button>
            </div>
        </div>
        <div class="tasks-container" data-column-id="${column.id}"></div>
        <div class="column-footer">
            <button class="add-task-btn" data-column-id="${column.id}">+ Añadir Tarea</button>
            <div class="add-task-box" data-column-id="${column.id}" style="background:${bgColor}">
                <div class="column-color-popup hidden" data-column-id="${column.id}">
                    ${Object.entries(COLUMN_COLORS).map(([key, val]) => `
                        <button class="column-color-swatch ${(column.color || 'default') === key ? 'active' : ''}"
                            data-color="${key}"
                            data-column-id="${column.id}"
                            style="background:${val}; border: 1.5px solid rgba(0,0,0,0.15)">
                        </button>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    const tasksContainer = columnDiv.querySelector('.tasks-container');
    column.taskIds.forEach(taskId => {
        const task = state.tasks[taskId];
        if (task) {
            tasksContainer.appendChild(createTaskElement(task));
        }
    });
    
    setupColumnEventListeners(columnDiv);
    
    return columnDiv;
}

// Crear elemento de tarea
const TASK_COLORS = {
    default: '#ffffff',
    blue:    '#6ca2ffd0',
    green:   '#78ff6ccc',
    orange:  '#ff9b6cc9',
    purple:  '#b16cffcc',
    pink:    '#ff6c8cd3'
};

function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-card';
    taskDiv.draggable = true;
    taskDiv.dataset.taskId = task.id;

    const color = task.color || 'default';
    const bgColor = TASK_COLORS[color];

    taskDiv.style.background = bgColor;
    if (color === 'default') taskDiv.classList.add('color-default');
    else taskDiv.classList.remove('color-default');

    taskDiv.innerHTML = `
        <div class="task-content">
            <div class="task-text" contenteditable="true" data-task-id="${task.id}">${task.content}</div>
            <button class="task-delete" data-task-id="${task.id}">✕</button>
        </div>
        <div class="task-footer">
            <div class="color-dot" style="background:${bgColor}; border: 2px solid rgba(0,0,0,0.12)" data-task-id="${task.id}"></div>
        </div>
        <div class="color-picker-popup hidden" data-task-id="${task.id}">
            ${Object.entries(TASK_COLORS).map(([key, val]) => `
                <button class="color-swatch ${color === key ? 'active' : ''}" 
                    data-color="${key}" 
                    data-task-id="${task.id}"
                    style="background:${val}">
                </button>
            `).join('')}
        </div>
    `;

    setupTaskEventListeners(taskDiv);

    return taskDiv;
}

// Configurar event listeners de columna
function setupColumnEventListeners(columnDiv) {
    const tasksContainer = columnDiv.querySelector('.tasks-container');
    const addTaskBtn = columnDiv.querySelector('.add-task-btn');
    const deleteBtn = columnDiv.querySelector('[data-action="delete-column"]');
    const titleInput = columnDiv.querySelector('.column-title');
    
    // Drag & Drop en contenedor de tareas
    tasksContainer.addEventListener('dragover', handleDragOver);
    tasksContainer.addEventListener('drop', handleDrop);
    tasksContainer.addEventListener('dragleave', handleDragLeave);

    // Drag & Drop de columna
    columnDiv.addEventListener('dragstart', (e) => {
        // Solo iniciar si el drag viene del header (no de una tarea)
        if (e.target.closest('.task-card')) return;
        draggedColumnId = columnDiv.dataset.columnId;
        draggedColumnEl = columnDiv;
        setTimeout(() => columnDiv.classList.add('column-dragging'), 0);
        e.dataTransfer.effectAllowed = 'move';
    });

    columnDiv.addEventListener('dragend', () => {
        columnDiv.classList.remove('column-dragging');
        document.querySelectorAll('.column-drag-over').forEach(el => el.classList.remove('column-drag-over'));
        draggedColumnId = null;
        draggedColumnEl = null;
    });

    columnDiv.addEventListener('dragover', (e) => {
        if (!draggedColumnId) return;
        if (draggedColumnId === columnDiv.dataset.columnId) return;
        e.preventDefault();
        e.stopPropagation();
        columnDiv.classList.add('column-drag-over');
    });

    columnDiv.addEventListener('dragleave', () => {
        columnDiv.classList.remove('column-drag-over');
    });

    columnDiv.addEventListener('drop', (e) => {
        if (!draggedColumnId) return;
        const targetId = columnDiv.dataset.columnId;
        if (draggedColumnId === targetId) return;
        e.preventDefault();
        e.stopPropagation();
        columnDiv.classList.remove('column-drag-over');

        const fromIndex = state.columnOrder.indexOf(draggedColumnId);
        const toIndex = state.columnOrder.indexOf(targetId);
        state.columnOrder.splice(fromIndex, 1);
        state.columnOrder.splice(toIndex, 0, draggedColumnId);

        saveToLocalStorage();
        renderBoard();
    });
    
    // Añadir tarea
    addTaskBtn.addEventListener('click', () => {
        const columnId = addTaskBtn.dataset.columnId;
        addTask(columnId);
    });
    
    // Eliminar columna
    deleteBtn.addEventListener('click', () => {
        const columnId = deleteBtn.dataset.columnId;
        deleteColumn(columnId);
    });
    
    // Editar título de columna
    titleInput.addEventListener('blur', (e) => {
        const columnId = e.target.dataset.columnId;
        updateColumnTitle(columnId, e.target.value);
    });

    // Color picker de columna
    const colorBox = columnDiv.querySelector('.add-task-box');    const colorPopup = columnDiv.querySelector('.column-color-popup');

    colorBox.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.column-color-popup:not(.hidden)').forEach(p => {
            if (p !== colorPopup) p.classList.add('hidden');
        });
        colorPopup.classList.toggle('hidden');
    });

    colorPopup.querySelectorAll('.column-color-swatch').forEach(swatch => {
        swatch.addEventListener('click', (e) => {
            e.stopPropagation();
            const columnId = swatch.dataset.columnId;
            const colorKey = swatch.dataset.color;
            updateColumnColor(columnId, colorKey);
        });
    });

    document.addEventListener('click', () => {
        colorPopup.classList.add('hidden');
    });
}

// Configurar event listeners de tarea
function setupTaskEventListeners(taskDiv) {
    const taskText = taskDiv.querySelector('.task-text');
    const deleteBtn = taskDiv.querySelector('.task-delete');
    
    // Drag events
    taskDiv.addEventListener('dragstart', handleDragStart);
    taskDiv.addEventListener('dragend', handleDragEnd);
    
    // Editar tarea
    taskText.addEventListener('blur', (e) => {
        const taskId = e.target.dataset.taskId;
        updateTaskContent(taskId, e.target.textContent);
    });
    
    // Prevenir drag cuando se edita
    taskText.addEventListener('mousedown', (e) => {
        e.stopPropagation();
    });
    
    // Eliminar tarea
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const taskId = deleteBtn.dataset.taskId;
        deleteTask(taskId);
    });

    // Color dot — abrir/cerrar picker
    const colorDot = taskDiv.querySelector('.color-dot');
    const colorPopup = taskDiv.querySelector('.color-picker-popup');

    colorDot.addEventListener('click', (e) => {
        e.stopPropagation();
        // Cerrar cualquier otro popup abierto
        document.querySelectorAll('.color-picker-popup:not(.hidden)').forEach(p => {
            if (p !== colorPopup) p.classList.add('hidden');
        });
        colorPopup.classList.toggle('hidden');
    });

    // Seleccionar color
    colorPopup.querySelectorAll('.color-swatch').forEach(swatch => {
        swatch.addEventListener('click', (e) => {
            e.stopPropagation();
            const taskId = swatch.dataset.taskId;
            const colorKey = swatch.dataset.color;
            updateTaskColor(taskId, colorKey);
        });
    });

    // Cerrar popup al hacer click fuera
    document.addEventListener('click', () => {
        colorPopup.classList.add('hidden');
    });
}

// Handlers de Drag & Drop
function handleDragStart(e) {
    draggedElement = e.target;
    draggedTaskId = e.target.dataset.taskId;
    
    // Encontrar columna origen
    const column = e.target.closest('.column');
    sourceColumnId = column.dataset.columnId;
    
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    
    // Limpiar placeholders
    document.querySelectorAll('.placeholder').forEach(p => p.remove());
    document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    
    draggedElement = null;
    draggedTaskId = null;
    sourceColumnId = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const container = e.currentTarget;
    container.classList.add('drag-over');
    
    const afterElement = getDragAfterElement(container, e.clientY);
    const dragging = document.querySelector('.dragging');
    
    // Remover placeholders existentes
    container.querySelectorAll('.placeholder').forEach(p => p.remove());
    
    // Crear placeholder
    if (dragging) {
        const placeholder = document.createElement('div');
        placeholder.className = 'placeholder';
        
        if (afterElement == null) {
            container.appendChild(placeholder);
        } else {
            container.insertBefore(placeholder, afterElement);
        }
    }
}

function handleDragLeave(e) {
    if (e.target.classList.contains('tasks-container')) {
        e.target.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    
    const container = e.currentTarget;
    const targetColumnId = container.dataset.columnId;
    container.classList.remove('drag-over');
    
    // Remover placeholders
    container.querySelectorAll('.placeholder').forEach(p => p.remove());
    
    if (!draggedTaskId || !sourceColumnId) return;
    
    const afterElement = getDragAfterElement(container, e.clientY);
    
    // Actualizar estado
    moveTask(draggedTaskId, sourceColumnId, targetColumnId, afterElement);
}

// Obtener elemento después del cursor
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Mover tarea entre columnas
function moveTask(taskId, fromColumnId, toColumnId, afterElement) {
    // Remover de columna origen
    state.columns[fromColumnId].taskIds = state.columns[fromColumnId].taskIds.filter(id => id !== taskId);
    
    // Añadir a columna destino
    if (afterElement) {
        const afterTaskId = afterElement.dataset.taskId;
        const afterIndex = state.columns[toColumnId].taskIds.indexOf(afterTaskId);
        state.columns[toColumnId].taskIds.splice(afterIndex, 0, taskId);
    } else {
        state.columns[toColumnId].taskIds.push(taskId);
    }
    
    saveToLocalStorage();
    renderBoard();
}

// Añadir nueva tarea
async function addTask(columnId) {
    const content = await showInputModal(
        'Nueva Tarea',
        'Escribe el contenido de la tarea:',
        'Ej: Revisar documentación...'
    );
    
    if (!content) return;
    
    const taskId = generateId();
    state.tasks[taskId] = {
        id: taskId,
        content: content
    };
    
    state.columns[columnId].taskIds.push(taskId);
    
    saveToLocalStorage();
    renderBoard();
}

// Actualizar contenido de tarea
function updateTaskContent(taskId, content) {
    if (state.tasks[taskId]) {
        state.tasks[taskId].content = content.trim();
        saveToLocalStorage();
    }
}

// Actualizar color de tarea
function updateTaskColor(taskId, colorKey) {
    if (state.tasks[taskId]) {
        state.tasks[taskId].color = colorKey;
        saveToLocalStorage();
        renderBoard();
    }
}

// Eliminar tarea
async function deleteTask(taskId) {
    const confirmed = await showConfirmModal(
        'Eliminar Tarea',
        '¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer.'
    );
    
    if (!confirmed) return;
    
    // Remover de todas las columnas
    Object.values(state.columns).forEach(column => {
        column.taskIds = column.taskIds.filter(id => id !== taskId);
    });
    
    // Eliminar tarea
    delete state.tasks[taskId];
    
    saveToLocalStorage();
    renderBoard();
}

// Añadir nueva columna
async function addColumn() {
    const title = await showInputModal(
        'Nueva Columna',
        'Escribe el nombre de la columna:',
        'Ej: Por Hacer, En Progreso...'
    );
    
    if (!title) return;
    
    const columnId = generateId();
    state.columns[columnId] = {
        id: columnId,
        title: title,
        taskIds: []
    };
    state.columnOrder.push(columnId);
    
    saveToLocalStorage();
    renderBoard();
}

// Actualizar título de columna
function updateColumnTitle(columnId, title) {
    if (state.columns[columnId]) {
        state.columns[columnId].title = title.trim();
        saveToLocalStorage();
    }
}

// Actualizar color de columna
function updateColumnColor(columnId, colorKey) {
    if (state.columns[columnId]) {
        state.columns[columnId].color = colorKey;
        saveToLocalStorage();
        renderBoard();
    }
}

// Eliminar columna
async function deleteColumn(columnId) {
    const taskCount = state.columns[columnId].taskIds.length;
    const message = taskCount > 0 
        ? `Esta columna contiene ${taskCount} tarea(s). ¿Estás seguro de eliminarla junto con todas sus tareas?`
        : '¿Estás seguro de que deseas eliminar esta columna?';
    
    const confirmed = await showConfirmModal('Eliminar Columna', message);
    
    if (!confirmed) return;
    
    // Eliminar todas las tareas de la columna
    state.columns[columnId].taskIds.forEach(taskId => {
        delete state.tasks[taskId];
    });
    
    delete state.columns[columnId];
    state.columnOrder = state.columnOrder.filter(id => id !== columnId);
    
    saveToLocalStorage();
    renderBoard();
}

// Configurar listeners globales
function setupEventListeners() {
    document.getElementById('addColumnBtn').addEventListener('click', addColumn);
    setupModalListeners();
    setupSidebarListeners();
}

// Sistema de Modales
function setupModalListeners() {
    const overlay = document.getElementById('modalOverlay');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const confirmBtn = document.getElementById('modalConfirm');
    const input = document.getElementById('modalInput');
    
    // Cerrar modal
    const closeModal = (result = null) => {
        overlay.classList.remove('active');
        if (modalResolve) {
            modalResolve(result);
            modalResolve = null;
        }
    };
    
    closeBtn.addEventListener('click', () => closeModal(null));
    cancelBtn.addEventListener('click', () => closeModal(null));
    
    confirmBtn.addEventListener('click', () => {
        const value = input.value.trim();
        closeModal(value || true);
    });
    
    // Cerrar al hacer clic fuera
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeModal(null);
        }
    });
    
    // Enter para confirmar
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const value = input.value.trim();
            closeModal(value || true);
        }
    });
}

// Mostrar modal de input
function showInputModal(title, message = '', placeholder = '') {
    return new Promise((resolve) => {
        modalResolve = resolve;
        
        const overlay = document.getElementById('modalOverlay');
        const modalTitle = document.getElementById('modalTitle');
        const modalMessage = document.getElementById('modalMessage');
        const modalInput = document.getElementById('modalInput');
        const confirmBtn = document.getElementById('modalConfirm');
        
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalMessage.style.display = message ? 'block' : 'none';
        modalInput.style.display = 'block';
        modalInput.value = '';
        modalInput.placeholder = placeholder;
        
        confirmBtn.textContent = 'Aceptar';
        confirmBtn.className = 'btn-primary';
        
        overlay.classList.add('active');
        
        // Focus en el input
        setTimeout(() => modalInput.focus(), 100);
    });
}

// Mostrar modal de confirmación
function showConfirmModal(title, message) {
    return new Promise((resolve) => {
        modalResolve = resolve;
        
        const overlay = document.getElementById('modalOverlay');
        const modalTitle = document.getElementById('modalTitle');
        const modalMessage = document.getElementById('modalMessage');
        const modalInput = document.getElementById('modalInput');
        const confirmBtn = document.getElementById('modalConfirm');
        
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalMessage.style.display = 'block';
        modalInput.style.display = 'none';
        
        confirmBtn.textContent = 'Eliminar';
        confirmBtn.className = 'btn-danger';
        
        overlay.classList.add('active');
    });
}

// Sistema de Sidebar
function setupSidebarListeners() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const menuBtn = document.getElementById('menuBtn');
    const closeBtn = document.getElementById('closeSidebar');
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    
    // Abrir sidebar
    menuBtn.addEventListener('click', () => {
        sidebar.classList.add('active');
        overlay.classList.add('active');
    });
    
    // Cerrar sidebar
    const closeSidebar = () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    };
    
    closeBtn.addEventListener('click', closeSidebar);
    overlay.addEventListener('click', closeSidebar);
    
    // Acciones del sidebar
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const action = item.dataset.action;
            handleSidebarAction(action);
            closeSidebar();
        });
    });
}

// Manejar acciones del sidebar
async function handleSidebarAction(action) {
    switch(action) {
        case 'trash':
            await showTrashModal();
            break;
        case 'table-mode':
            showTableMode();
            break;
        case 'weekly':
            window.location.href = 'weekly.html';
            break;
        case 'settings':
            openSettingsModal();
            break;
    }
}



// Mostrar modo tabla (próximamente)
function showTableMode() {
    alert('📊 Modo Tabla próximamente. Visualiza tus tareas en formato de tabla.');
}

// Mostrar configuración
async function showSettingsModal() {
    await showInputModal(
        '⚙️ Configuración',
        'Opciones de configuración próximamente. Personaliza tu experiencia.',
        ''
    );
}

// Iniciar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
