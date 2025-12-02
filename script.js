/* script.js - With Real-Time Chat Logic */

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('uniUser'));
    
    // Login Redirect Logic
    if (window.location.pathname.includes('login.html') || window.location.pathname === '/') return;
    if (!user) { window.location.href = 'login.html'; return; }

    // Init View
    switchView('overview');
    
    // START CHAT POLLING (Checks for new messages every 2 seconds)
    setInterval(loadChatMessages, 2000);
});

/* --- CHAT ENGINE (NEW) --- */
let lastChatLength = 0; // To track if we need to scroll down

async function loadChatMessages() {
    // Only fetch if Chat Tab is visible
    const chatTab = document.getElementById('chat');
    if (!chatTab || chatTab.classList.contains('hidden')) return;

    try {
        const res = await fetch('/api/chat');
        const messages = await res.json();
        
        // If no new messages, don't redraw
        if (messages.length === lastChatLength) return;
        lastChatLength = messages.length;

        const feed = document.getElementById('chat-feed');
        const currentUser = JSON.parse(localStorage.getItem('uniUser')).name;
        
        feed.innerHTML = ''; // Clear current list

        messages.forEach(msg => {
            const div = document.createElement('div');
            const isMe = msg.user === currentUser;
            
            div.className = isMe ? 'msg-bubble msg-sent' : 'msg-bubble msg-received';
            div.innerHTML = `
                <div style="font-size:0.7rem; opacity:0.7; margin-bottom:2px;">${isMe ? 'You' : msg.user} • ${msg.timestamp}</div>
                ${msg.text}
            `;
            feed.appendChild(div);
        });

        // Auto Scroll to bottom
        feed.scrollTop = feed.scrollHeight;
    } catch (err) {
        console.error("Chat Error", err);
    }
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const user = JSON.parse(localStorage.getItem('uniUser'));
    
    if(!input.value.trim()) return;

    try {
        await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user: user.name,
                text: input.value
            })
        });
        
        input.value = ''; // Clear input
        loadChatMessages(); // Refresh immediately
    } catch (err) {
        alert("Failed to send message");
    }
}

/* --- EXISTING LOGIC (Login, Video, etc) --- */

async function login(email, password, role) {
    const btn = document.querySelector('button');
    btn.innerText = "Verifying...";
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await response.json();
        if (data.success) {
            localStorage.setItem('uniUser', JSON.stringify(data.user));
            localStorage.setItem('uniRole', data.user.role);
            btn.innerText = "Success!";
            btn.style.background = "#10b981";
            setTimeout(() => {
                if (data.user.role === 'admin') window.location.href = 'admin.html';
                else if (data.user.role === 'teacher') window.location.href = 'teacher.html';
                else window.location.href = 'hub.html';
            }, 500);
        } else {
            alert("Login Failed: " + data.message);
            btn.innerText = "Sign In";
        }
    } catch (err) {
        alert("Server Error. Ensure 'npm start' is running.");
        btn.innerText = "Sign In";
    }
}

if (window.location.pathname.includes('login.html')) {
    window.handleLogin = function(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const role = document.querySelector('.role-option.active').innerText.toLowerCase().trim();
        let backendRole = role;
        if(role.includes('student')) backendRole = 'student';
        else if(role.includes('teacher')) backendRole = 'teacher';
        else if(role.includes('admin')) backendRole = 'admin';
        login(email, password, backendRole);
    };
}

function switchView(viewId) {
    if(viewId === 'video') stopVideo();
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(viewId);
    if(target) {
        target.classList.remove('hidden');
        target.style.opacity = 0;
        setTimeout(() => target.style.opacity = 1, 50);
        target.style.transition = 'opacity 0.3s ease';
    }
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    const activeLink = Array.from(document.querySelectorAll('.nav-link')).find(l => l.getAttribute('onclick').includes(viewId));
    if(activeLink) activeLink.classList.add('active');
    const pageHeader = document.getElementById('page-header');
    if(pageHeader) pageHeader.innerText = viewId.charAt(0).toUpperCase() + viewId.slice(1);
    if (viewId === 'progress') setTimeout(renderChart, 100);
}

function logout() {
    localStorage.removeItem('uniUser');
    localStorage.removeItem('uniRole');
    window.location.href = 'login.html';
}

async function submitDoubt() {
    const input = document.getElementById('doubtInput');
    const user = JSON.parse(localStorage.getItem('uniUser'));
    const btn = document.querySelector('#doubts .btn');
    if(!input.value) return;
    btn.innerText = "Sending...";
    try {
        const response = await fetch('/api/doubts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ studentName: user ? user.name : "Anonymous", question: input.value })
        });
        const data = await response.json();
        const aiBox = document.getElementById('aiResponse');
        const aiText = document.getElementById('aiText');
        if(aiBox) {
            aiBox.style.display = 'block';
            aiText.innerText = data.answer;
            btn.innerText = "Analyze Question";
            input.value = ""; 
        }
    } catch (err) { alert("Error saving doubt."); }
}

let localStream;
async function startVideo() {
    const videoEl = document.getElementById('webcam-feed');
    if (navigator.mediaDevices) {
        try {
            localStream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoEl.srcObject = localStream;
        } catch (err) { alert("Camera Error."); }
    }
}
function stopVideo() {
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        const videoEl = document.getElementById('webcam-feed');
        if(videoEl) videoEl.srcObject = null;
    }
}

function renderChart() {
    const canvas = document.getElementById('gradeChart');
    if(!canvas || canvas.getAttribute('data-drawn')) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const data = [80, 90, 75, 85, 95];
    const labels = ['Math', 'CS', 'Phy', 'Eng', 'Hist'];
    labels.forEach((l, i) => {
        const x = 30 + i * 60;
        const h = (data[i]/100)*150;
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(x, 180 - h, 40, h);
        ctx.fillStyle = '#333';
        ctx.fillText(l, x, 200);
    });
    canvas.setAttribute('data-drawn', 'true');
}

window.switchView = switchView;
window.logout = logout;
window.submitDoubt = submitDoubt;
window.startVideo = startVideo;
window.stopVideo = stopVideo;
window.sendChatMessage = sendChatMessage;
window.toggleJobTab = function(t) {
    document.getElementById('tab-board').classList.add('hidden');
    document.getElementById('tab-ai').classList.add('hidden');
    document.getElementById('tab-'+t).classList.remove('hidden');
};