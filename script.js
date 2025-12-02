/* =========================================
   DATA CONFIGURATION
   ========================================= */
const rolesConfig = {
    student: {
        name: "Alex Student",
        menu: [
            { id: 'workspace', label: 'Workspace', icon: 'ph-student' },
            { id: 'collab', label: 'Collab', icon: 'ph-users-three' },
            { id: 'jobs', label: 'Job & AI', icon: 'ph-briefcase' },
            { id: 'misc', label: 'Campus Life', icon: 'ph-coffee' }
        ]
    },
    teacher: {
        name: "Prof. Sarah",
        menu: [
            { id: 't-classes', label: 'My Classes', icon: 'ph-chalkboard-teacher' },
            { id: 't-grading', label: 'Assignments', icon: 'ph-check-circle' },
            { id: 'workspace', label: 'Doubts', icon: 'ph-chat-circle-dots' } // reusing workspace view for demo
        ]
    },
    admin: {
        name: "System Admin",
        menu: [
            { id: 'a-users', label: 'Manage Users', icon: 'ph-users-four' },
            { id: 'jobs', label: 'Post Jobs', icon: 'ph-briefcase-metal' }, // reusing view
            { id: 'misc', label: 'Campus Services', icon: 'ph-buildings' } // reusing view
        ]
    }
};

/* =========================================
   LOGIN PAGE LOGIC (index.html)
   ========================================= */
const loginApp = {
    selectedRole: 'student', // default

    init: () => {
        // Ensure we are on the login page by checking for a unique element
        if (!document.querySelector('.login-form')) return;
        console.log("Login App Initialized");
    },

    selectRole: (role) => {
        loginApp.selectedRole = role;
        
        // Update visual tabs
        document.querySelectorAll('.role-tab').forEach(btn => {
            btn.classList.remove('active');
            if(btn.innerText.toLowerCase() === role) btn.classList.add('active');
        });
    },

    handleLogin: (e) => {
        e.preventDefault();
        const inputs = document.querySelectorAll('input');
        const email = inputs[0].value;
        const pass = inputs[1].value;

        if(email && pass) {
            // Save role to LocalStorage
            localStorage.setItem('uniHubRole', loginApp.selectedRole);
            
            // Redirect to Hub
            window.location.href = 'hub.html';
        } else {
            alert("Please fill in credentials");
        }
    }
};

/* =========================================
   HUB PAGE LOGIC (hub.html)
   ========================================= */
const hubApp = {
    currentUser: null,
    currentRole: null,

    init: () => {
        // Check if on Dashboard
        if (!document.getElementById('dashboard-view')) return;

        // Get Role from LocalStorage
        const storedRole = localStorage.getItem('uniHubRole');
        
        // If not logged in, go back to login page
        if (!storedRole) {
            window.location.href = 'index.html';
            return;
        }

        hubApp.currentRole = storedRole;
        hubApp.currentUser = rolesConfig[storedRole];
        
        hubApp.setupSidebar();
        
        // Load default first page
        hubApp.loadPage(hubApp.currentUser.menu[0].id);
    },

    logout: () => {
        localStorage.removeItem('uniHubRole');
        window.location.href = 'index.html';
    },

    setupSidebar: () => {
        const navContainer = document.getElementById('sidebar-nav');
        const userImg = document.getElementById('user-avatar');
        const userName = document.getElementById('user-name');
        const userRoleLabel = document.getElementById('user-role-label');

        // Update Profile Area
        userName.innerText = hubApp.currentUser.name;
        userRoleLabel.innerText = hubApp.currentRole;
        userImg.src = `https://ui-avatars.com/api/?name=${hubApp.currentUser.name}&background=2563eb&color=fff`;

        // Generate Nav Items
        navContainer.innerHTML = hubApp.currentUser.menu.map((item, index) => `
            <div class="nav-item ${index === 0 ? 'active' : ''}" onclick="hubApp.loadPage('${item.id}', this)">
                <i class="ph ${item.icon}"></i>
                <span>${item.label}</span>
            </div>
        `).join('');
    },

    loadPage: (pageId, element = null) => {
        // Handle Active Class
        if(element) {
            document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
            element.classList.add('active');
        }

        const contentArea = document.getElementById('content-area');
        const pageTitle = document.getElementById('page-title');
        
        // Content Transition
        contentArea.style.opacity = 0;
        
        setTimeout(() => {
            const menuItem = hubApp.currentUser.menu.find(i => i.id === pageId);
            pageTitle.innerText = menuItem ? menuItem.label : 'Dashboard';
            
            contentArea.innerHTML = hubApp.renderContent(pageId);
            contentArea.style.opacity = 1;
            contentArea.classList.add('fade-in');
            
            // Post-render scripts
            if(pageId === 'workspace') hubApp.initCharts();
        }, 200);
    },

    // --- CONTENT RENDERER ---
    renderContent: (pageId) => {
        switch(pageId) {
            case 'workspace':
                return `
                    <div class="bento-grid">
                        <div class="card" style="grid-row: span 2">
                            <div class="card-header"><span class="card-title">Pending Tasks</span></div>
                            <div style="display:flex; flex-direction:column; gap:1rem;">
                                ${hubApp.mockAssignments()}
                            </div>
                        </div>
                        <div class="card">
                            <div class="card-header"><span class="card-title">Performance</span></div>
                            <div class="chart-container" id="chart-mock"></div>
                        </div>
                        <div class="card" style="grid-column: span 2">
                             <div class="card-header"><span class="card-title">Doubts & AI Help</span></div>
                             <div class="chat-container">
                                <div class="chat-messages" id="chat-box">
                                    <div class="message msg-ai">Hello! I'm your AI Tutor. Ask me anything about your syllabus.</div>
                                </div>
                                <div class="chat-input-area">
                                    <input type="text" id="chat-input" placeholder="Type here..." onkeypress="hubApp.handleChat(event)">
                                </div>
                             </div>
                        </div>
                        <div class="card" style="grid-column: span 2">
                            <div class="card-header"><span class="card-title">Zoom Class</span> <span class="badge" style="background:red; color:white">LIVE</span></div>
                            <div class="video-grid">
                                <div class="video-box"><i class="ph ph-user"></i></div>
                                <div class="video-box"><i class="ph ph-user"></i></div>
                                <div class="video-controls">
                                    <button class="control-btn" style="background:#ef4444; color:white"><i class="ph ph-phone-disconnect"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;

            case 'collab':
                return `
                    <div class="bento-grid">
                        <div class="card">
                            <div class="card-header"><span class="card-title">Chat Rooms</span></div>
                            <div class="nav-item"><i class="ph ph-hash"></i> General</div>
                            <div class="nav-item"><i class="ph ph-code"></i> Coding Club</div>
                        </div>
                        <div class="card" style="grid-column: span 2">
                            <div class="card-header"><span class="card-title">Collab Requests</span></div>
                            <div style="background:#f1f5f9; padding:1rem; border-radius:12px; margin-bottom:1rem">
                                <b>Hackathon Team</b><br><small>Looking for a UI Designer.</small>
                            </div>
                             <div style="background:#f1f5f9; padding:1rem; border-radius:12px;">
                                <b>Study Group</b><br><small>Finals prep in Library.</small>
                            </div>
                        </div>
                    </div>
                `;

            case 'jobs':
                return `
                    <div class="bento-grid">
                        <div class="card" style="grid-column: span 2">
                            <div class="card-header"><span class="card-title">AI Skill Gap Analyzer</span></div>
                            <div style="text-align:center; padding: 2rem; border: 2px dashed #cbd5e1; border-radius: 12px;" onclick="alert('Analyzing Resume...')">
                                <i class="ph ph-file-arrow-up" style="font-size:3rem; color:var(--text-muted)"></i>
                                <p>Click to Upload Resume</p>
                            </div>
                        </div>
                        <div class="card">
                             <div class="card-header"><span class="card-title">Job Board</span></div>
                             <div class="nav-item"><b>Frontend Intern</b><br><small>Google • Remote</small></div>
                        </div>
                    </div>
                `;

            case 'misc': 
                return `<div class="card"><h3>Library & Lost/Found</h3><p>Content goes here...</p></div>`;

            case 't-classes':
                return `<div class="card"><h3>My Active Classes</h3><p>CS101, CS202...</p></div>`;
            
            case 't-grading':
                return `<div class="card"><h3>Grading Portal</h3><p>5 Assignments pending review.</p></div>`;

            case 'a-users':
                return `<div class="card"><h3>User Management</h3><p>Active Students: 1,204</p></div>`;

            default:
                return `<div class="card"><h3>Page Not Found</h3></div>`;
        }
    },

    // --- MOCK HELPERS ---
    mockAssignments: () => {
        return [
            { title: "Calculus Homework", status: "Pending" },
            { title: "Physics Lab Report", status: "Done" }
        ].map(a => `
            <div style="display:flex; justify-content:space-between; padding:0.5rem; border-bottom:1px solid #f1f5f9">
                <span>${a.title}</span>
                <span class="badge ${a.status === 'Done' ? 'done' : ''}">${a.status}</span>
            </div>
        `).join('');
    },

    initCharts: () => {
        setTimeout(() => {
            const container = document.getElementById('chart-mock');
            if(container) {
                container.innerHTML = [40, 70, 55, 90, 85].map(h => 
                    `<div class="chart-bar" style="height:${h}%" data-label="Day"></div>`
                ).join('');
                setTimeout(() => document.querySelectorAll('.chart-bar').forEach(b => b.classList.add('fill')), 100);
            }
        }, 100);
    },

    handleChat: (event) => {
        if(event.key === 'Enter') {
            const input = document.getElementById('chat-input');
            const box = document.getElementById('chat-box');
            if(input.value) {
                const div = document.createElement('div');
                div.className = 'message msg-user';
                div.innerText = input.value;
                box.appendChild(div);
                input.value = '';
                setTimeout(() => {
                    const ai = document.createElement('div');
                    ai.className = 'message msg-ai';
                    ai.innerText = "I can help with that! Please check Chapter 3.";
                    box.appendChild(ai);
                    box.scrollTop = box.scrollHeight;
                }, 800);
            }
        }
    }
};

/* script.js */

document.addEventListener('DOMContentLoaded', () => {
    // Check Auth
    const role = localStorage.getItem('uniRole');
    if (!role) {
        window.location.href = 'login.html';
        return;
    }
    
    // Default View
    switchView('overview');
});

function switchView(viewId) {
    // 1. Hide all sections
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    
    // 2. Show selected
    const target = document.getElementById(viewId);
    if(target) {
        target.classList.remove('hidden');
        // Simple fade in
        target.style.opacity = 0;
        setTimeout(() => target.style.opacity = 1, 50);
        target.style.transition = 'opacity 0.3s ease';
    }

    // 3. Update Sidebar Active State
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    // Find link containing the viewId in onclick
    const activeLink = Array.from(document.querySelectorAll('.nav-link')).find(l => l.getAttribute('onclick').includes(viewId));
    if(activeLink) activeLink.classList.add('active');

    // 4. Update Header Title
    const titles = {
        'overview': 'Dashboard',
        'assignments': 'My Assignments',
        'progress': 'Academic Progress',
        'attendance': 'Attendance Record',
        'doubts': 'Help Center'
    };
    document.getElementById('page-header').innerText = titles[viewId] || 'Dashboard';

    // 5. Trigger Chart if Progress view
    if(viewId === 'progress') {
        setTimeout(renderChart, 100); // Slight delay to ensure DOM is visible
    }
}

function logout() {
    localStorage.removeItem('uniRole');
    window.location.href = 'login.html';
}

// --- Chart Logic ---
function renderChart() {
    const canvas = document.getElementById('gradeChart');
    if(!canvas) return;
    
    // Prevent re-drawing if already drawn
    if(canvas.getAttribute('data-drawn')) return;

    const ctx = canvas.getContext('2d');
    
    // HiDPI Scaling
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Mock Data
    const labels = ['Math', 'CS', 'Phy', 'Eng', 'Hist'];
    const data = [85, 92, 78, 88, 70];
    const barWidth = 40;
    const gap = 30;
    const maxHeight = 150;
    const startX = 20;
    const startY = 180;

    ctx.clearRect(0,0, canvas.width, canvas.height);

    labels.forEach((label, i) => {
        const x = startX + i * (barWidth + gap);
        const barHeight = (data[i] / 100) * maxHeight;
        
        // Draw Bar
        ctx.fillStyle = '#6366f1';
        // Rounded top bars manually
        ctx.fillRect(x, startY - barHeight, barWidth, barHeight);
        
        // Draw Text
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Inter, sans-serif';
        ctx.fillText(label, x + 5, startY + 20);
    });
    
    canvas.setAttribute('data-drawn', 'true');
}

// --- AI Stub ---
async function submitDoubt() {
    const input = document.getElementById('doubtInput');
    const box = document.getElementById('aiResponse');
    const txt = document.getElementById('aiText');
    const btn = document.querySelector('#doubts .btn');

    if(!input.value) return;

    const originalText = btn.innerText;
    btn.innerText = "Thinking...";
    
    setTimeout(() => {
        box.style.display = 'block';
        txt.innerText = "Based on the context, this appears to be a linear algebra problem. To solve it, you should first identify the matrix coefficients...";
        btn.innerText = originalText;
    }, 1500);
}

/* script.js */

document.addEventListener('DOMContentLoaded', () => {
    const role = localStorage.getItem('uniRole');
    if (!role) {
        window.location.href = 'login.html';
        return;
    }
    // Default View
    switchView('overview');
});

function switchView(viewId) {
    // Stop video if leaving video tab
    if (viewId !== 'video') stopVideo();

    // Hide all sections
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    
    // Show target
    const target = document.getElementById(viewId);
    if(target) {
        target.classList.remove('hidden');
        target.style.opacity = 0;
        setTimeout(() => target.style.opacity = 1, 50);
        target.style.transition = 'opacity 0.3s ease';
    }

    // Update Sidebar
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    const activeLink = Array.from(document.querySelectorAll('.nav-link')).find(l => l.getAttribute('onclick').includes(viewId));
    if(activeLink) activeLink.classList.add('active');

    // Update Titles
    const titles = {
        'overview': 'Dashboard',
        'assignments': 'Assignments',
        'progress': 'Progress Tracker',
        'attendance': 'Attendance',
        'doubts': 'Doubts & Help',
        'connect': 'Collab & Connect',
        'chat': 'Chatrooms',
        'jobs': 'Jobs & AI Career',
        'library': 'Digital Library',
        'video': 'Video Conferencing'
    };
    document.getElementById('page-header').innerText = titles[viewId] || 'Uni Connect';

    // Logic hooks
    if(viewId === 'progress') setTimeout(renderChart, 100);
}

function logout() {
    localStorage.removeItem('uniRole');
    window.location.href = 'login.html';
}

/* --- Job Section Logic --- */
function toggleJobTab(tabName) {
    document.getElementById('tab-board').classList.add('hidden');
    document.getElementById('tab-ai').classList.add('hidden');
    document.getElementById('tab-' + tabName).classList.remove('hidden');
}

function analyzeResume(input) {
    if(input.files && input.files[0]) {
        const resultDiv = document.getElementById('analysis-result');
        const uploadZone = document.querySelector('.resume-upload-zone p');
        
        uploadZone.innerText = "Analyzing with AI...";
        
        // Simulate Processing Delay
        setTimeout(() => {
            uploadZone.innerText = "Analysis Complete ✅";
            resultDiv.classList.remove('hidden');
            resultDiv.scrollIntoView({ behavior: 'smooth' });
        }, 2000);
    }
}

/* --- Chat Logic --- */
function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const feed = document.getElementById('chat-feed');
    const txt = input.value.trim();

    if(txt) {
        // Add User Message
        const msg = document.createElement('div');
        msg.className = 'msg-bubble msg-sent';
        msg.innerText = txt;
        feed.appendChild(msg);
        input.value = '';
        
        // Auto Scroll
        feed.scrollTop = feed.scrollHeight;

        // Mock Reply
        setTimeout(() => {
            const reply = document.createElement('div');
            reply.className = 'msg-bubble msg-received';
            reply.innerText = "That's an interesting point!";
            feed.appendChild(reply);
            feed.scrollTop = feed.scrollHeight;
        }, 1000);
    }
}

/* --- Video Logic --- */
let localStream;

async function startVideo() {
    const videoEl = document.getElementById('webcam-feed');
    if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
            localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            videoEl.srcObject = localStream;
        } catch (err) {
            alert("Could not access camera. Ensure you are on HTTPS or localhost.");
        }
    }
}

function stopVideo() {
    if(localStream) {
        localStream.getTracks().forEach(track => track.stop());
        document.getElementById('webcam-feed').srcObject = null;
    }
}

/* --- Chart Logic (Existing) --- */
function renderChart() {
    const canvas = document.getElementById('gradeChart');
    if(!canvas || canvas.getAttribute('data-drawn')) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const labels = ['Math', 'CS', 'Phy', 'Eng', 'Hist'];
    const data = [85, 92, 78, 88, 70];
    const barWidth = 40;
    const startX = 20;
    const startY = 180;
    
    // Simple bar render
    labels.forEach((label, i) => {
        const x = startX + i * 70;
        const h = (data[i]/100) * 150;
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(x, startY - h, barWidth, h);
        ctx.fillStyle = '#333';
        ctx.fillText(label, x + 5, startY + 20);
    });
    canvas.setAttribute('data-drawn', 'true');
}


/* --- NOTION CLONE LOGIC --- */

const editor = document.getElementById('editor');
const slashMenu = document.getElementById('slash-menu');
let currentBlock = null;

// 1. Initialize & Load Data
function initNotion() {
    // Load from local storage
    const savedData = localStorage.getItem('uniNotionContent');
    if (savedData) {
        editor.innerHTML = savedData;
    }
    attachEditorListeners();
}

// Ensure init runs when view is switched
const originalSwitchView = window.switchView; // Hook into existing function
window.switchView = function(viewId) {
    originalSwitchView(viewId);
    if(viewId === 'notion') initNotion();
};

// 2. Editor Event Listeners
function attachEditorListeners() {
    editor.addEventListener('keyup', handleKeyUp);
    editor.addEventListener('keydown', handleKeyDown);
    editor.addEventListener('input', saveNotionState);
}

function saveNotionState() {
    localStorage.setItem('uniNotionContent', editor.innerHTML);
}

// 3. Handle Key Events
function handleKeyUp(e) {
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    
    const node = sel.anchorNode;
    // Get the actual block element (div, h1, etc)
    currentBlock = node.nodeType === 3 ? node.parentNode : node;
    
    // Check for Slash Command
    if (e.key === '/') {
        const rect = currentBlock.getBoundingClientRect();
        showSlashMenu(rect.left, rect.bottom);
    } else {
        hideSlashMenu();
    }
}

function handleKeyDown(e) {
    if (e.key === 'Enter') {
        // Prevent default div creation inside div and make a new clean block
        e.preventDefault();
        
        const newBlock = document.createElement('div');
        newBlock.className = 'block-p';
        newBlock.contentEditable = true;
        newBlock.setAttribute('placeholder', "Type '/' for commands");
        
        // Insert after current
        if (currentBlock && currentBlock.nextSibling) {
            editor.insertBefore(newBlock, currentBlock.nextSibling);
        } else {
            editor.appendChild(newBlock);
        }
        
        newBlock.focus();
        saveNotionState();
    }
}

// 4. Slash Menu Logic
function showSlashMenu(x, y) {
    slashMenu.style.left = x + 'px';
    slashMenu.style.top = (y + window.scrollY) + 'px'; // Adjust for scroll
    slashMenu.classList.remove('hidden');
}

function hideSlashMenu() {
    slashMenu.classList.add('hidden');
}

// 5. Formatting Logic (Called by Menu Click)
window.formatBlock = function(type) {
    if (!currentBlock) return;

    // Remove the "/" triggered text
    const text = currentBlock.innerText;
    if(text.endsWith('/')) {
        currentBlock.innerText = text.slice(0, -1);
    }

    // Create the new Element type
    let newEl;
    if (type === 'h1') {
        newEl = document.createElement('h1');
        newEl.className = 'block-h1';
        newEl.innerText = currentBlock.innerText;
    } else if (type === 'h2') {
        newEl = document.createElement('h2');
        newEl.className = 'block-h2';
        newEl.innerText = currentBlock.innerText;
    } else if (type === 'ul') {
        newEl = document.createElement('li');
        newEl.className = 'block-ul';
        newEl.innerText = currentBlock.innerText;
    } else if (type === 'todo') {
        newEl = document.createElement('div');
        newEl.className = 'block-todo';
        newEl.innerHTML = `<input type="checkbox" class="todo-check"> <span contenteditable="true">${currentBlock.innerText}</span>`;
        // Todo requires special handling to prevent editing the checkbox
        newEl.contentEditable = false; 
    }

    if (type !== 'todo') newEl.contentEditable = true;
    
    // Replace logic
    editor.replaceChild(newEl, currentBlock);
    
    // Focus logic
    if (type === 'todo') {
        newEl.querySelector('span').focus();
    } else {
        newEl.focus();
    }

    hideSlashMenu();
    saveNotionState();
};