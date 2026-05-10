import { useState, useEffect } from "react";

function App() {
  // Load notes from localStorage
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem("flowai-notes");

    return savedNotes
      ? JSON.parse(savedNotes)
      : [
          {
            id: 1,
            title: "My First Note",
            content: "",
          },
        ];
  });

  const [selectedNote, setSelectedNote] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Save notes automatically
  useEffect(() => {
    localStorage.setItem(
      "flowai-notes",
      JSON.stringify(notes)
    );
  }, [notes]);

  // Filter notes
  const filteredNotes = notes.filter((note) =>
    note.title
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Add note
  const addNote = () => {
    const newNote = {
      id: Date.now(),
      title: "New Note",
      content: "",
    };

    setNotes([newNote, ...notes]);
    setSelectedNote(0);
  };

  // Update note
  const updateNote = (value) => {
    const updatedNotes = [...notes];

    updatedNotes[selectedNote].content = value;

    const firstLine = value.split("\n")[0];

    if (firstLine) {
      updatedNotes[selectedNote].title = firstLine;
    }

    setNotes(updatedNotes);
  };

  // Delete note
  const deleteNote = (id) => {
    const filtered = notes.filter(
      (note) => note.id !== id
    );

    setNotes(filtered);

    if (selectedNote >= filtered.length) {
      setSelectedNote(filtered.length - 1);
    }
  };

  // AI Summarize
  const summarizeNote = async () => {
    const currentNote =
      notes[selectedNote]?.content;

    if (!currentNote) {
      alert("Write something first!");
      return;
    }

    try {
      setLoading(true);

      const apiKey =
        import.meta.env.VITE_GEMINI_API_KEY;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Summarize this note in short:\n\n${currentNote}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      console.log("FULL RESPONSE:", data);

      // Error handling
      if (data.error) {
        alert(data.error.message);
        return;
      }

      let summary = "";

      if (
        data.candidates &&
        data.candidates.length > 0
      ) {
        summary =
          data.candidates[0].content.parts
            .map((part) => part.text)
            .join("");
      }

      if (summary) {
        alert(summary);
      } else {
        alert("No summary generated");
      }
    } catch (error) {
      console.error(error);
      alert("Error generating summary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#0f172a",
        color: "white",
        fontFamily: "Arial",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: "280px",
          background: "#111827",
          padding: "20px",
          borderRight: "1px solid #1e293b",
          overflowY: "auto",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          🚀 FlowAI
        </h2>

        {/* Search */}
        <input
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
            borderRadius: "8px",
            border: "none",
            outline: "none",
            background: "#1e293b",
            color: "white",
          }}
        />

        {/* Add Note */}
        <button
          onClick={addNote}
          style={{
            width: "100%",
            padding: "12px",
            background: "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "20px",
            fontWeight: "bold",
          }}
        >
          + New Note
        </button>

        {/* Notes List */}
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            onClick={() =>
              setSelectedNote(
                notes.findIndex(
                  (n) => n.id === note.id
                )
              )
            }
            style={{
              background:
                notes[selectedNote]?.id === note.id
                  ? "#3b82f6"
                  : "#1e293b",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "10px",
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                width: "150px",
              }}
            >
              {note.title}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteNote(note.id);
              }}
              style={{
                background: "red",
                border: "none",
                color: "white",
                borderRadius: "5px",
                cursor: "pointer",
                padding: "5px 8px",
              }}
            >
              X
            </button>
          </div>
        ))}
      </div>

      {/* Main Editor */}
      <div
        style={{
          flex: 1,
          padding: "20px",
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h1>AI Workspace</h1>

          <button
            onClick={summarizeNote}
            disabled={loading}
            style={{
              background: "#10b981",
              border: "none",
              padding: "12px 20px",
              color: "white",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {loading
              ? "Summarizing..."
              : "✨ Summarize with AI"}
          </button>
        </div>

        {/* Editor */}
        {notes.length > 0 ? (
          <textarea
            value={
              notes[selectedNote]?.content || ""
            }
            onChange={(e) =>
              updateNote(e.target.value)
            }
            placeholder="Start writing your notes..."
            style={{
              width: "100%",
              height: "80vh",
              background: "#1e293b",
              color: "white",
              padding: "20px",
              border: "none",
              outline: "none",
              borderRadius: "10px",
              fontSize: "18px",
              resize: "none",
            }}
          />
        ) : (
          <div
            style={{
              color: "#94a3b8",
              fontSize: "20px",
            }}
          >
            No notes available 🚀
          </div>
        )}
      </div>
    </div>
  );
}

export default App;