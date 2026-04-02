// 🚨 GOD MODE BYPASS
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
const dns = require('node:dns');
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function runTest() {
  console.log("🚀 Attempting to contact Google Servers directly...");
  try {
const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent("Please say exactly: 'Connection Successful!'");
    console.log("✅ SUCCESS! AI says:", result.response.text());
  } catch (error) {
    console.error("❌ CONNECTION FAILED:", error.message);
  }
}

runTest();