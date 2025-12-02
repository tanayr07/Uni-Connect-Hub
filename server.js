/* server.js - Stable Backend (Groq AI + Chat) */

require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// --- DATABASE HELPERS ---
const DB_PATH = path.join(__dirname, 'db');
if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH);

const readData = (file) => {
    const filePath = path.join(DB_PATH, `${file}.json`);
    if (!fs.existsSync(filePath)) return [];
    const data = fs.readFileSync(filePath);
    return JSON.parse(data);
};

const writeData = (file, data) => {
    fs.writeFileSync(path.join(DB_PATH, `${file}.json`), JSON.stringify(data, null, 2));
};

// --- AUTH ROUTE ---
app.post('/api/login', (req, res) => {
    const { email, password, role } = req.body;
    const users = readData('users');
    const user = users.find(u => u.email === email && u.password === password && u.role === role);
    if (user) {
        const { password, ...safeUser } = user;
        res.json({ success: true, user: safeUser });
    } else {
        res.json({ success: false, message: "Invalid credentials" });
    }
});

// --- CHAT ROUTES ---
app.get('/api/chat', (req, res) => {
    const chats = readData('chat');
    res.json(chats);
});

app.post('/api/chat', (req, res) => {
    const { user, text } = req.body;
    const chats = readData('chat');
    const newMsg = {
        id: Date.now(),
        user: user,
        text: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    chats.push(newMsg);
    if(chats.length > 50) chats.shift();
    writeData('chat', chats);
    res.json({ success: true });
});

// --- DOUBTS ROUTE (Groq AI - Llama 3.3) ---
app.post('/api/doubts', async (req, res) => {
    const { studentName, question } = req.body;
    const doubts = readData('doubts');
    
    let aiAnswer = "Could not connect to AI.";

    try {
        console.log("Asking Llama 3.3...");
        const response = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                model: "llama-3.3-70b-versatile",
                messages: [
                    { role: "system", content: "You are a helpful university professor. Answer clearly and concisely." },
                    { role: "user", content: question }
                ]
            },
            {
                headers: { 
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        if (response.data && response.data.choices) {
            aiAnswer = response.data.choices[0].message.content;
        }
    } catch (error) {
        console.error("AI Error:", error.message);
        aiAnswer = "AI Service Unavailable. Check API Key.";
    }

    const newDoubt = {
        id: Date.now(),
        studentName,
        question,
        answer: aiAnswer,
        date: new Date().toISOString()
    };

    doubts.push(newDoubt);
    writeData('doubts', doubts);
    res.json({ success: true, answer: newDoubt.answer });
});

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    // Initialize Default Data
    if(readData('users').length === 0) {
        writeData('users', [
            { id: 1, email: "student@uni.edu", password: "123", name: "Alex Student", role: "student" },
            { id: 2, email: "teacher@uni.edu", password: "teach", name: "Prof. Sarah", role: "teacher" },
            { id: 3, email: "admin@uni.edu", password: "admin", name: "System Admin", role: "admin" }
        ]);
    }
    if(readData('chat').length === 0) writeData('chat', []);
    if(readData('doubts').length === 0) writeData('doubts', []);
});