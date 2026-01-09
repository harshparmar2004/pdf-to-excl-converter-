
import { GoogleGenAI, Type } from "@google/genai";
import { DocumentResult } from "../types";

const SYSTEM_INSTRUCTION = `You are an advanced document reconstruction AI designed to convert PDF/Image documents into clean, structured spreadsheet data. 

CRITICAL MAPPING RULE:
Every single row MUST have the exact same number of columns as defined in the 'headers' array. 
If a cell appears empty in the document, you MUST return an empty string "" for that position. 
DO NOT skip columns. DO NOT skip the last column (e.g., "YoY", "Variance", "Notes").

SPECIFIC DATA HANDLING:
1. FINANCIAL TABLES: Pay close attention to columns like "YoY", "% Change", or "bp" (basis points). These are often on the far right and must be captured.
2. NUMERIC DATA: Capture all numbers exactly as written (e.g., "21,205", "(3,513)", "18.0%", "-185 bp").
3. MULTI-LINE HEADERS: If headers span multiple lines (e.g., "Q3-2025" over "Actual"), merge them into a single coherent header string.
4. ALIGNMENT: Ensure that if there are 8 headers, every single row array in your JSON output contains exactly 8 elements.

GOAL:
Reconstruct the table structure with 100% fidelity. No summarization. No interpretation. No dropped columns.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    document_title: {
      type: Type.STRING,
      description: "Detected or inferred document title",
    },
    tables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          table_id: { type: Type.STRING },
          table_name: { type: Type.STRING },
          headers: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          rows: {
            type: Type.ARRAY,
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        },
        required: ["table_id", "table_name", "headers", "rows"]
      }
    }
  },
  required: ["document_title", "tables"]
};

export const processDocument = async (base64Data: string, mimeType: string): Promise<DocumentResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType
              }
            },
            {
              text: "Extract all tables from this document. Ensure the 'YoY' column and all quarterly data columns are fully populated and correctly aligned with headers. Every row must have the same length as the headers."
            }
          ]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No data received from Gemini.");
    
    const parsed = JSON.parse(resultText) as DocumentResult;
    
    // Client-side sanitization to ensure row length consistency
    parsed.tables.forEach(table => {
      const headerCount = table.headers.length;
      table.rows = table.rows.map(row => {
        if (row.length < headerCount) {
          const paddedRow = [...row];
          while (paddedRow.length < headerCount) {
            paddedRow.push("");
          }
          return paddedRow;
        }
        return row.slice(0, headerCount);
      });
    });

    return parsed;
  } catch (error) {
    console.error("Gemini processing error:", error);
    throw error;
  }
};
