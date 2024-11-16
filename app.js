const Tesseract = require('tesseract.js');
const Groq = require('groq-sdk');
const fs = require('fs');
const path = require('path');

// Initialize Groq with your API key
const groq = new Groq({ apiKey: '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' }); // Replace with your API key

// Function to perform OCR using Tesseract.js
const imagePath ='C:\Users\evion\Downloads\OCR\receipt.jpg';

async function performOCR(imagePath) {
    try {
        const { data: { text } } = await Tesseract.recognize(imagePath, 'eng');
        console.log('OCR Text:', text);
        return text;
    } catch (error) {
        console.error('Error during OCR:', error);
        throw error;
    }
}

// Function to generate structured JSON using Groq API
async function generateJSONFromText(text) {
    const prompt = `
There's information from a receipt/bill following this paragraph. Please return to me all of the particulars from
the bill in the following JSON pattern:

{
    "count": "<count of particulars>",
    "particulars": [{
        "name": "<name>",
        "quantity": "<quantity>",
        "amount": "<amount>"
    }],
}

Bill information: ${text}

Please respond only as JSON without escaping characters, without any surrounding plain-text, in GBP. Don't read total. 
`;


    try {
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            model: 'llama3-8b-8192', // Adjust the model if needed
        });

        console.log('Groq API Response:', completion.choices[0].message.content);
        return JSON.parse(completion.choices[0].message.content); // Parse the JSON response
    } catch (error) {
        console.error('Error during Groq API call:', error);
        throw error;
    }
}

// Function to save JSON to a file
function saveJSONToFile(jsonData, outputPath) {
    try {
        fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 4)); // Pretty print JSON
        console.log(`JSON saved to ${outputPath}`);
    } catch (error) {
        console.error('Error saving JSON to file:', error);
        throw error;
    }
}

// Main function
async function main() {
    const imagePath = path.join(__dirname, 'receipt.jpg'); // Replace with your image path
    const outputPath = path.join(__dirname, 'output.json');

    try {
        // Step 1: Perform OCR
        const extractedText = await performOCR(imagePath);

        // Step 2: Generate JSON using Groq API
        const structuredJSON = await generateJSONFromText(extractedText);

        // Step 3: Save the JSON to a file
        saveJSONToFile(structuredJSON, outputPath);
    } catch (error) {
        console.error('An error occurred:', error);
    }
}

main();
