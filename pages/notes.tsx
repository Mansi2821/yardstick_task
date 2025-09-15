"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";

interface Note {
  id: string;
  title: string;
  content: string;
}

interface Tenant {
  slug: string;
  plan: string;
}

export default function NotesPage() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // redirect if not logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.replace("/");
  }, [router]);

  // fetch notes
  useEffect(() => {
    async function fetchNotes() {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/notes", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setNotes(Array.isArray(data.notes) ? data.notes : []);
        setTenant(data.tenant || null);
      } catch (err) {
        console.error(err);
      }
    }
    fetchNotes();
  }, []);

  const handleAddNote = async () => {
    if (!title || !content) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });
      const newNote = await res.json();
      setNotes([...notes, newNote]);
      setTitle("");
      setContent("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`/api/notes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotes(notes.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpgrade = async () => {
    if (!tenant) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`/api/tenants/${tenant.slug}/upgrade`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      setTenant({ ...tenant, plan: "PRO" });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>
        {tenant?.slug} Notes ({tenant?.plan} plan)
      </h1>

      {/* Upgrade button */}
      {tenant?.plan === "FREE" && notes.length >= 3 && (
        <button onClick={handleUpgrade}>Upgrade to Pro</button>
      )}

      {/* Add note */}
      <div style={{ marginTop: "1rem" }}>
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button onClick={handleAddNote}>Add Note</button>
      </div>

      {/* Notes list */}
      <ul style={{ marginTop: "1rem" }}>
        {Array.isArray(notes) && notes.length > 0 ? (
          notes.map((note) => (
            <li key={note.id}>
              <strong>{note.title}</strong>: {note.content}{" "}
              <button onClick={() => handleDeleteNote(note.id)}>Delete</button>
            </li>
          ))
        ) : (
          <li>No notes yet.</li>
        )}
      </ul>
    </div>
  );
}
