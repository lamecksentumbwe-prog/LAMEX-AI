const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const memoryFile = path.join(__dirname, "memory.json");

app.use(express.json());
app.use(express.static(__dirname));

function loadMemory() {
    try {
        return JSON.parse(fs.readFileSync(memoryFile, "utf8"));
    } catch {
        return [];
    }
}

function saveMemory(memory) {
    fs.writeFileSync(
        memoryFile,
        JSON.stringify(memory, null, 2),
        "utf8"
    );
}

app.post("/api/chat", async (req, res) => {
    try {
        // Accept either a single "message" or a "messages" array
        let messages = req.body.messages || [];

        if (req.body.message) {
            messages = [
                {
                    role: "user",
                    content: req.body.message
                }
            ];
        }

        let memory = loadMemory();

        const lastMessage = messages[messages.length - 1];

        // Save important personal information
        if (
            lastMessage &&
            lastMessage.role === "user"
        ) {
            const text = lastMessage.content;

            if (
                /my name is/i.test(text) ||
                /remember/i.test(text) ||
                /don't forget/i.test(text) ||
                /save this/i.test(text) ||
                /keep this in mind/i.test(text)
            ) {
                if (!memory.includes(text)) {
                    memory.push(text);
                    saveMemory(memory);
                }
            }
        }

        const memoryText = memory.length
            ? "\n\nSaved user memories:\n" +
              memory.map(item => "- " + item).join("\n")
            : "";

        const response = await fetch(
            "http://localhost:11434/api/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama3.2",
                    messages: [
                        {
                            role: "system",
                            content:
                                "You are LAMEX AI, a helpful, friendly and intelligent personal AI assistant. " +
                                "Use saved memories when they are relevant. " +
                                "Be conversational, clear and helpful." +
                                memoryText
                        },
                        ...messages
                    ],
                    stream: false
                })
            }
        );

        const data = await response.json();

        res.json({
            message: data.message
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Could not connect to Llama 3.2."
        });
    }
});

app.post("/api/clear-memory", (req, res) => {
    try {
        saveMemory([]);
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false });
    }
});

app.listen(PORT, () => {
    console.log(
        `LAMEX AI server running at http://localhost:${PORT}`
    );
});