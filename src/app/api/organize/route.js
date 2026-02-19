import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
    try {
        const { note, existingNotes } = await req.json();

        if (!note) {
            return NextResponse.json({ error: "Note content is required" }, { status: 400 });
        }

        // If no existing notes, just return the note as a new independent node
        if (!existingNotes || existingNotes.length === 0) {
            return NextResponse.json({
                connections: []
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
      You are an expert study assistant. Your task is to organize study notes into a knowledge graph.
      
      Here is the new note: "${note}"
      
      Here are the existing notes (ID: Content):
      ${existingNotes.map(n => `${n.id}: ${n.content}`).join('\n')}
      
      Analyze the new note. Does it relate strongly to any existing notes? 
      If yes, identify the ID of the note it relates to and provide a short label for the connection (e.g., "Example of", "Related to", "Contrast with").
      If it is a new topic, return no connections.
      
      Return ONLY a JSON object with the following structure:
      {
        "connections": [
          { "targetId": "ID_OF_EXISTING_NOTE", "reason": "Connection Label" }
        ]
      }
      
      If no connection, return { "connections": [] }.
      Do not include markdown formatting.
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown if present
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const data = JSON.parse(cleanedText);

        return NextResponse.json(data);
    } catch (error) {
        console.error("AI Error:", error);
        return NextResponse.json({ error: "Failed to process note" }, { status: 500 });
    }
}
