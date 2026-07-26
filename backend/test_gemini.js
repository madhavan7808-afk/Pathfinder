require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

(async () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    // try using a smaller variant
    const model = genAI.getGenerativeModel({ model: 'gpt-4o' });
    const prompt = `Based on Pre-test Score: 80%, Average Time per Module: 30 minutes, Retention Rate: 70%, generate a study path for topic "Test Topic". Include modules to study and a quiz with 5 questions. Structure as JSON: { \"modules\": [\"Module 1\", \"Module 2\"], \"quiz\": [\"Q1?\", \"Q2?\"] }`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log('Text:', text);
    let content = JSON.parse(text);
    console.log('Parsed:', content);
  } catch (e) {
    console.error('Error during test:', e);
  }
})();