const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.generateFamilyReport = async (req, res) => {
  try {
    const { familyData, memberVitals, memberRisks, medications } = req.body;

    if (!familyData || !familyData.members) {
      return res.status(400).json({ message: "Missing family data for analysis." });
    }

    const ecosystemData = JSON.stringify({
      family: familyData.familyName,
      members: familyData.members.map((m, i) => ({
        name: m.name,
        relationship: m.relationship,
        vitals: memberVitals[i] || "No vitals logged",
        activeRisks: memberRisks[i] || "No risks flagged",
        prescriptions: medications.filter(med => med.member === m.name)
      }))
    }, null, 2);

    const prompt = `
    You are the LafiyaHub Preventive Health AI. Analyze this family's household health data. 
    
    STRICT RULES:
    1. YOU MUST NOT DIAGNOSE. Use phrases like "pattern indicates" or "risk of".
    2. Look for cross-infection patterns.
    3. Identify the most vulnerable family member based on the current data.
    
    FAMILY ECOSYSTEM DATA:
    ${ecosystemData}
    
    Return your analysis STRICTLY in the following JSON format. Do not use markdown blocks (\`\`\`). Just return the raw JSON:
    {
      "vulnerableMember": "Name of the person most at risk right now",
      "familyActionPlan": "3 to 4 sentences of plain-English advice for the family to prevent spread or worsening conditions.",
      "clinicalSummary": "A highly professional, jargon-heavy 3-sentence summary designed for a doctor reading a triage report."
    }
    `;

    // Using the stable 1.5 production model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const result = await model.generateContent(prompt);
    let responseText = result.response.text();

    console.log("🧠 Raw AI Response:", responseText); 

    responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const aiAnalysis = JSON.parse(responseText);

    res.status(200).json(aiAnalysis);

  } catch (error) {
    console.error("Lafiya Engine AI Error:", error);
    res.status(500).json({ message: 'Failed to generate AI report.' });
  }
};