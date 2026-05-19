import React, { useState, useEffect } from 'react';
import { font, body, mono } from "./theme";

const Panel = ({ children, style={}, C }) => (
  <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, ...style }}>{children}</div>
);

function Announcements({ C, role, user }) {
  const [announcements, setAnnouncements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });
  const [file, setFile] = useState(null);
  
  const canPost = role === "admin" || role === "teacher";

  const loadData = () => {
    fetch("http://localhost:8080/api/announcements")
      .then(r => r.json())
      .then(d => setAnnouncements(Array.isArray(d) ? d : []))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePost = async () => {
    if (!form.title || !form.description) {
      alert("Title and description are required.");
      return;
    }
    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("postedBy", user?.name ? `${role.toUpperCase()} - ${user.name}` : role.toUpperCase());
    if (file) formData.append("file", file);

    try {
      const res = await fetch("http://localhost:8080/api/announcements", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        alert("Announcement posted successfully!");
        setShowForm(false);
        setForm({ title: "", description: "" });
        setFile(null);
        loadData();
      } else {
        alert("Failed to post announcement.");
      }
    } catch (err) {
      alert("Error posting announcement.");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    await fetch(`http://localhost:8080/api/announcements/${id}`, { method: "DELETE" });
    loadData();
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {canPost && (
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ fontFamily:font, fontSize:18, fontWeight:600, color:C.text }}>Announcements Hub</div>
          <button onClick={() => setShowForm(!showForm)}
            style={{ padding:"9px 18px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>
            + Create Announcement
          </button>
        </div>
      )}
      
      {!canPost && (
        <div style={{ fontFamily:font, fontSize:18, fontWeight:600, color:C.text }}>Announcements</div>
      )}

      {showForm && canPost && (
        <Panel C={C}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <span style={{ fontFamily:font, fontSize:15, fontWeight:600, color:C.text }}>New Announcement</span>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:14, marginBottom:14 }}>
            <div>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Title</label>
              <input value={form.title} onChange={e=>setForm({...form, title: e.target.value})} placeholder="Announcement Title"
                style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
            </div>
            <div>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Description</label>
              <textarea value={form.description} onChange={e=>setForm({...form, description: e.target.value})} placeholder="Provide details..."
                rows={4} style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none", resize:"vertical" }}/>
            </div>
            <div>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Attachment (PDF/Image - Optional)</label>
              <input type="file" onChange={e=>setFile(e.target.files[0])}
                style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
            </div>
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={handlePost} style={{ padding:"10px 20px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>Post Announcement</button>
            <button onClick={() => setShowForm(false)} style={{ padding:"10px 20px", borderRadius:9, border:`1px solid ${C.border}`, background:"transparent", color:C.textMuted, fontFamily:body, fontSize:13, cursor:"pointer" }}>Cancel</button>
          </div>
        </Panel>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {announcements.length === 0 ? <div style={{color:C.textMuted, fontSize:13, padding:20, textAlign:"center"}}>No announcements posted yet.</div> : null}
        
        {announcements.map((a, i) => (
          <Panel C={C} key={a.id || i}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div style={{ paddingBottom: 8 }}>
                <div style={{ fontFamily:font, fontSize:17, fontWeight:600, color:C.text, marginBottom:4 }}>{a.title}</div>
                <div style={{ fontSize:12, color:C.textMuted }}>Posted by <span style={{color:C.gold}}>{a.postedBy}</span> on {a.postDate}</div>
              </div>
              {canPost && (
                <button onClick={() => handleDelete(a.id)} style={{ padding:"5px 12px", borderRadius:8, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:12, cursor:"pointer" }}>Delete</button>
              )}
            </div>
            
            <div style={{ fontSize:14, color:C.text, margin:"10px 0", lineHeight:1.5, whiteSpace:"pre-wrap" }}>
              {a.description}
            </div>

            {a.documentName && (
              <div style={{ marginTop:14, paddingTop:14, borderTop:`1px solid ${C.border}` }}>
                <a href={`http://localhost:8080/api/announcements/${a.id}/download`} target="_blank" rel="noreferrer"
                  style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"8px 14px", borderRadius:8, background:C.tealDim, color:C.teal, textDecoration:"none", fontSize:13, fontWeight:500 }}>
                  📎 Download Full Circular ({a.documentName})
                </a>
              </div>
            )}
          </Panel>
        ))}
      </div>
    </div>
  );
}

export default Announcements;
