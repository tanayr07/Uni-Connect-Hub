require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function checkModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        console.log("Testing API Key...");
        // Try to get a standard model
        const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
        const result = await model.generateContent("Hello");
        console.log("Success! Response:", result.response.text());
    } catch (error) {
        console.error("\nERROR DETAILS:");
        console.error(error.message);
        console.log("\n--- Troubleshooting ---");
        console.log("1. If the error is 404, your API Key is valid but cannot 'see' the models.");
        console.log("   -> Go to aistudio.google.com and create a key in a NEW project.");
        console.log("2. If the error is 400/403, your API Key is invalid.");
    }
}
checkModels();