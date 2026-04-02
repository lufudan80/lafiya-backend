// 🚨 GOD MODE BYPASS (So we can reach Google)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

require('dotenv').config();
const axios = require('axios');
const https = require('https');

async function checkGoogleModels() {
  console.log("🔍 Asking Google for your exact allowed model list...");
  
  try {
    const agent = new https.Agent({ rejectUnauthorized: false });
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;
    
    const response = await axios.get(url, { httpsAgent: agent });
    
    console.log("\n✅ SUCCESS! Your API Key can use these exact models:");
    console.log("--------------------------------------------------");
    
    // Loop through and only show models that we can actually use to generate text
    response.data.models.forEach(model => {
       if(model.supportedGenerationMethods && model.supportedGenerationMethods.includes("generateContent")) {
           // We split the name to remove the "models/" part so it's perfectly formatted for your code
           const cleanName = model.name.replace('models/', '');
           console.log("👉", cleanName);
       }
    });
    console.log("--------------------------------------------------\n");
    
  } catch (error) {
    console.error("❌ Failed to ask Google:", error.response ? error.response.data : error.message);
  }
}

checkGoogleModels();