// settings.js — compartido entre index.html y weekly.html

const SYSTEM_COLORS = {
    default: { from: '#c4c1c1ff', to: '#c6c6c7ff', wave: '#d6d6d6c5' },
    pink:    { from: '#f8c7cfff', to: '#f5afbeff', wave: '#ffccd5' },
    blue:    { from: '#c1d2f7ff', to: '#b2c7faff', wave: '#98b6eeff' },
    orange:  { from: '#fcccb9ff', to: '#fdc0aaff', wave: '#f7ae8cff' }
};

const FONT_SIZES = { small: '12px', medium: '14px', large: '16px', xlarge: '18px' };

let cfg = {
    fontSize: 'medium',
    darkMode: false,
    systemColor: 'default'
};

function loadSettings() {
    const saved = localStorage.getItem('kiroSettings');
    if (saved) cfg = { ...cfg, ...JSON.parse(saved) };
    applySettings();
}

function saveSettings() {
    localStorage.setItem('kiroSettings', JSON.stringify(cfg));
    applySettings();
}

function applySettings() {
    const root = document.documentElement;

    root.style.setProperty('--card-font-size', FONT_SIZES[cfg.fontSize] || '14px');

    if (cfg.darkMode) {
        root.style.setProperty('--bg-from', '#1c1c36');
        root.style.setProperty('--bg-to', '#16213e');
        root.style.setProperty('--wave-color', '#2a2a4a');
        document.body.classList.add('dark-mode');
    } else {
        const col = SYSTEM_COLORS[cfg.systemColor] || SYSTEM_COLORS.default;
        root.style.setProperty('--bg-from', col.from);
        root.style.setProperty('--bg-to', col.to);
        root.style.setProperty('--wave-color', col.wave);
        document.body.classList.remove('dark-mode');
    }

    document.documentElement.classList.remove('dark-mode-early');

    const colorBtns = document.querySelectorAll('.sys-color-btn');
    colorBtns.forEach(btn => {
        btn.disabled = cfg.darkMode;
        btn.style.opacity = cfg.darkMode ? '0.35' : '1';
        btn.style.cursor = cfg.darkMode ? 'not-allowed' : 'pointer';
        btn.style.pointerEvents = cfg.darkMode ? 'none' : 'auto';
    });
    const colorSection = document.querySelector('.color-section-wrapper');
    if (colorSection) colorSection.style.opacity = cfg.darkMode ? '0.4' : '1';

    // Re-renderizar board si existe para aplicar colores de columna correctos
    if (typeof renderBoard === 'function') renderBoard();
    if (typeof renderWeekBoard === 'function') renderWeekBoard();
}

// Modal de configuración
function openSettingsModal() {
    // Crear modal si no existe
    let overlay = document.getElementById('settingsOverlay');
    if (!overlay) {
        overlay = buildSettingsModal();
        document.body.appendChild(overlay);
    }
    // Sincronizar estado actual
    overlay.querySelector(`[data-font="${cfg.fontSize}"]`)?.classList.add('active');
    overlay.querySelector(`[data-color="${cfg.systemColor}"]`)?.classList.add('active');
    overlay.querySelector('#darkModeToggle').checked = cfg.darkMode;
    const note = overlay.querySelector('#colorDisabledNote');
    if (note) note.style.display = cfg.darkMode ? 'inline' : 'none';
    overlay.classList.add('active');
}

function buildSettingsModal() {
    const overlay = document.createElement('div');
    overlay.id = 'settingsOverlay';
    overlay.className = 'modal-overlay';

    overlay.innerHTML = `
        <div class="modal settings-modal">
            <div class="modal-header">
                <h2 class="modal-title"> Configuración</h2>
                <button class="modal-close" id="settingsClose">✕</button>
            </div>
            <div class="modal-body">

                <div class="settings-section">
                    <p class="settings-label">Tamaño de fuente</p>
                    <div class="settings-row">
                        <button class="font-btn" data-font="small">A<small>pequeño</small></button>
                        <button class="font-btn" data-font="medium">A<small>mediano</small></button>
                        <button class="font-btn" data-font="large">A<small>grande</small></button>
                        <button class="font-btn" data-font="xlarge">A<small>extra</small></button>
                    </div>
                </div>

                <div class="settings-section">
                    <p class="settings-label">Apariencia</p>
                    <div class="settings-row">
                        <label class="dark-toggle-label">
                            <span>Modo oscuro</span>
                            <div class="toggle-wrap">
                                <input type="checkbox" id="darkModeToggle">
                                <span class="toggle-slider"></span>
                            </div>
                        </label>
                    </div>
                </div>

                <div class="settings-section color-section-wrapper">
                    <p class="settings-label">Color del sistema <span id="colorDisabledNote" style="display:none;font-size:10px;color:#e53e3e;text-transform:none;font-weight:400">(desactivado en modo oscuro)</span></p>
                    <div class="settings-row color-row">
                        <button class="sys-color-btn" data-color="default"
                            style="background: linear-gradient(135deg,#667eea,#764ba2)">
                            <span>Default</span>
                        </button>
                        <button class="sys-color-btn" data-color="pink"
                            style="background: linear-gradient(135deg,#ff98aa,#ff6b8a)">
                            <span>Rosa</span>
                        </button>
                        <button class="sys-color-btn" data-color="blue"
                            style="background: linear-gradient(135deg,#98b9ff,#5a8aff)">
                            <span>Azul</span>
                        </button>
                        <button class="sys-color-btn" data-color="orange"
                            style="background: linear-gradient(135deg,#ff9a73,#ff6b35)">
                            <span>Naranja</span>
                        </button>
                    </div>
                </div>

            </div>
            <div class="modal-footer">
                <button class="btn-secondary" id="settingsClose2">Cerrar</button>
            </div>
        </div>
    `;

    // Cerrar
    const close = () => overlay.classList.remove('active');
    overlay.querySelector('#settingsClose').addEventListener('click', close);
    overlay.querySelector('#settingsClose2').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    // Font size
    overlay.querySelectorAll('.font-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            overlay.querySelectorAll('.font-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            cfg.fontSize = btn.dataset.font;
            saveSettings();
        });
    });

    // Dark mode
    overlay.querySelector('#darkModeToggle').addEventListener('change', (e) => {
        cfg.darkMode = e.target.checked;
        saveSettings();
        // Mostrar/ocultar nota de color desactivado
        const note = overlay.querySelector('#colorDisabledNote');
        if (note) note.style.display = cfg.darkMode ? 'inline' : 'none';
    });

    // System color
    overlay.querySelectorAll('.sys-color-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            overlay.querySelectorAll('.sys-color-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            cfg.systemColor = btn.dataset.color;
            saveSettings();
        });
    });

    return overlay;
}

document.addEventListener('DOMContentLoaded', loadSettings);
