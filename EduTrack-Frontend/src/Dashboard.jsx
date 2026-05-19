import { useState, useEffect } from "react";
import { font, body, mono, FONTS_IMPORT } from "./theme";
import { useTheme } from "./ThemeContext";
import ThemeToggle from "./ThemeToggle.jsx";
import Announcements from "./Announcements.jsx";

/* ═══════════════════════════════════════════════════════
   SDD Section 3.2 – System Modules
   Student Module:  login, view courses, attendance, assignments, marks
   Teacher Module:  login, manage courses, create assignments, mark attendance, enter marks
═══════════════════════════════════════════════════════ */

// ── Nav configs per role ──
const STUDENT_NAV = [
  { icon:"⊞", label:"Dashboard",   section:"Overview" },
  { icon:"📖", label:"My Courses",  section:"Overview" },
  { icon:"📅", label:"Attendance",  section:"Academic" },
  { icon:"📝", label:"Assignments", section:"Academic", badge:3 },
  { icon:"📋", label:"My Marks",    section:"Academic" },
  { icon:"📢", label:"Announcements", section:"Important" },
  { icon:"⚙️", label:"Settings",    section:"Account"  },
];

const TEACHER_NAV = [
  { icon:"⊞", label:"Dashboard",       section:"Overview" },
  { icon:"📖", label:"Manage Courses",  section:"Manage"   },
  { icon:"📅", label:"Mark Attendance", section:"Manage"   },
  { icon:"📝", label:"Assignments",     section:"Manage",  badge:2 },
  { icon:"📋", label:"Enter Marks",     section:"Manage"   },
  { icon:"📢", label:"Announcements",   section:"Manage"   },
  { icon:"⚙️", label:"Settings",        section:"Account"  },
];

const ADMIN_NAV = [
  { icon:"⊞", label:"Dashboard",        section:"Overview" },
  { icon:"🎓", label:"Students",         section:"Manage"   },
  { icon:"📚", label:"Teachers",         section:"Manage"   },
  { icon:"📖", label:"Courses",          section:"Manage"   },
  { icon:"📢", label:"Announcements",    section:"Manage"   },
  { icon:"⚙️", label:"Settings",         section:"Account"  },
];

/* ── Static data (no C references here) ── */
const COURSES_DATA = [];

const ATTENDANCE = [];

const WEEK_ATT = [];

const MARKS_DATA = [];

const ASSIGNMENTS = [];

const STUDENTS = [];

/* ── Helper functions that accept C ── */
const tagStyle = (t, C) =>
  t==="Overdue"  ? { background:C.roseDim, color:C.rose } :
  t==="Due Soon" ? { background:C.goldDim, color:C.gold } :
                   { background:C.tealDim, color:C.teal };

const statusDot = (s, C) =>
  s==="late"    ? { background:C.rose, boxShadow:`0 0 6px ${C.rose}` } :
  s==="pending" ? { background:C.gold, boxShadow:`0 0 6px ${C.gold}` } :
                  { background:C.teal };

/* ── Reusable Panel — accepts C as prop ── */
const Panel = ({ children, style={}, C }) => (
  <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, ...style }}>{children}</div>
);

const PH = ({ title, link, C }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
    <span style={{ fontFamily:font, fontSize:15, fontWeight:600, color:C.text }}>{title}</span>
    {link && <span style={{ fontSize:12, color:C.gold, cursor:"pointer" }}>{link} →</span>}
  </div>
);

/* ══════════════════════════════════════════════
   STUDENT PAGES — all accept C as prop
══════════════════════════════════════════════ */

function StudentDashboard({ C, user }) {
  const [stats, setStats] = useState({ courses:0, attendancePct:0, pending:0 });
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.studentId) return;
    const sId = user.studentId;
    Promise.all([
      fetch(`http://localhost:8080/api/marks`).then(r=>r.json()).catch(()=>[]),
      fetch(`http://localhost:8080/api/attendance/student/${sId}`).then(r=>r.json()).catch(()=>[])
    ]).then(([marksData, attData]) => {
      const myMarks = Array.isArray(marksData) ? marksData.filter(m => m.student?.studentId === sId) : [];
      const att = Array.isArray(attData) ? attData : [];
      const present = att.filter(a => a.status?.toLowerCase() === 'present').length;
      const pct = att.length > 0 ? Math.round((present / att.length) * 100) : 0;
      const courseSet = new Set(att.map(a => a.course?.courseId).filter(Boolean));
      setMarks(myMarks.slice(0, 4));
      setStats({ courses: courseSet.size, attendancePct: pct, present, total: att.length });
      setLoading(false);
    });
  }, [user]);

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {[
          { label:"Attendance",  value: loading ? "…" : stats.attendancePct + "%", sub:`${stats.present||0}/${stats.total||0} classes`, color:C.teal   },
          { label:"Courses",     value: loading ? "…" : stats.courses,  sub:"enrolled",       color:C.gold   },
          { label:"Marks",       value: loading ? "…" : marks.length,   sub:"recorded",       color:C.purple },
          { label:"Assignments", value:"–",                              sub:"check tab",     color:C.rose   },
        ].map((s,i) => (
          <div key={i} className="stat-card" style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, position:"relative", overflow:"hidden", animationDelay:`${i*0.08}s` }}>
            <div style={{ position:"absolute", top:0, right:0, width:80, height:80, background:`radial-gradient(circle at 80% 20%,${s.color}22 0%,transparent 70%)`, pointerEvents:"none" }}/>
            <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:10 }}>{s.label}</div>
            <div style={{ fontFamily:font, fontSize:32, fontWeight:700, lineHeight:1, marginBottom:8, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:C.textMuted }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <Panel C={C}>
        <PH title="Recent Marks" C={C}/>
        {marks.length === 0 ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>No marks recorded yet.</div> : null}
        {marks.map((m,i) => {
          const score = m.marks || 0;
          const gc = score>=90?C.gold:score>=80?C.teal:score>=60?C.purple:C.rose;
          return (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:9, background:C.surface2, border:`1px solid ${C.border}`, marginBottom:8 }}>
              <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:500, color:C.text }}>{m.course?.courseName || "Course"}</div></div>
              <div style={{ width:80, height:4, background:C.border, borderRadius:2, overflow:"hidden" }}>
                <div style={{ width:`${score}%`, height:"100%", background:gc }}/>
              </div>
              <div style={{ fontFamily:mono, fontSize:13, color:gc, minWidth:32, textAlign:"right" }}>{score}</div>
              <div style={{ width:30, height:30, borderRadius:8, background:`${gc}15`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:font, fontSize:12, fontWeight:700, color:gc }}>{m.grade || "–"}</div>
            </div>
          );
        })}
      </Panel>
    </div>
  );
}

function StudentCourses({ C, user }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("http://localhost:8080/api/courses")
      .then(r=>r.json()).then(d=>{ setCourses(Array.isArray(d)?d:[]); setLoading(false); })
      .catch(()=>setLoading(false));
  }, []);
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
      {loading ? <div style={{ color:C.textMuted, fontSize:13 }}>Loading…</div> : null}
      {!loading && courses.length === 0 ? <div style={{ color:C.textMuted, fontSize:13, padding:20 }}>No courses available yet.</div> : null}
      {courses.map((c,i) => {
        const colors = [C.gold, C.teal, C.purple, C.rose];
        const col = colors[i % colors.length];
        return (
          <div key={c.courseId || i} className="list-row" style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, position:"relative", overflow:"hidden", cursor:"default" }}>
            <div style={{ position:"absolute", top:0, right:0, width:100, height:100, background:`radial-gradient(circle at 80% 20%,${col}15 0%,transparent 70%)`, pointerEvents:"none" }}/>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:14 }}>
              <div style={{ width:44, height:44, borderRadius:11, background:`${col}18`, color:col, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📖</div>
              <span style={{ fontSize:11, padding:"3px 9px", borderRadius:20, background:`${col}15`, color:col }}>{c.credits} Cr</span>
            </div>
            <div style={{ fontFamily:font, fontSize:15, fontWeight:600, marginBottom:4, color:C.text }}>{c.courseName}</div>
            <div style={{ fontSize:12, color:C.textMuted }}>{c.teacher?.name || ""}</div>
          </div>
        );
      })}
    </div>
  );
}

function StudentAttendance({ C, user }) {
  const [attRecords, setAttRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.studentId) return;
    fetch(`http://localhost:8080/api/attendance/student/${user.studentId}`)
      .then(r=>r.json())
      .then(d=>{ setAttRecords(Array.isArray(d)?d:[]); setLoading(false); })
      .catch(()=>setLoading(false));
  }, [user]);

  // Group by course
  const byCourse = attRecords.reduce((acc, a) => {
    const cId = a.course?.courseId;
    const cName = a.course?.courseName || "Unknown";
    if (!acc[cId]) acc[cId] = { name: cName, records: [] };
    acc[cId].records.push(a);
    return acc;
  }, {});

  const courseList = Object.values(byCourse).map(c => {
    const present = c.records.filter(r => r.status?.toLowerCase() === 'present').length;
    const total = c.records.length;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { name: c.name, present, total, pct };
  });

  const totalPresent = attRecords.filter(a => a.status?.toLowerCase() === 'present').length;
  const totalClasses = attRecords.length;
  const overallPct = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[[totalPresent, "Present", C.teal],[totalClasses - totalPresent, "Absent", C.rose],[overallPct + "%", "Overall", C.gold]].map(([v,l,c]) => (
          <Panel key={l} C={C}>
            <div style={{ fontFamily:font, fontSize:36, fontWeight:700, color:c }}>{loading ? "…" : v}</div>
            <div style={{ fontSize:13, color:C.textMuted, marginTop:6 }}>{l}</div>
          </Panel>
        ))}
      </div>
      <Panel C={C}>
        <PH title="Attendance by Course" C={C}/>
        {loading ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>Loading…</div> : null}
        {!loading && courseList.length === 0 ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>No attendance records found.</div> : null}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {courseList.map((a,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", borderRadius:10, background:C.surface2, border:`1px solid ${a.pct<75?"rgba(248,113,113,0.25)":C.border}` }}>
              <div style={{ flex:1, fontSize:13.5, fontWeight:500, color:C.text }}>{a.name}</div>
              <span style={{ fontSize:12, color:C.textMuted, fontFamily:mono }}>{a.present}/{a.total} classes</span>
              <div style={{ width:120, height:5, background:C.border, borderRadius:3, overflow:"hidden" }}>
                <div style={{ width:`${a.pct}%`, height:"100%", background:a.pct<75?C.rose:a.pct>=90?C.teal:C.gold, borderRadius:3 }}/>
              </div>
              <span style={{ fontFamily:mono, fontSize:13, color:a.pct<75?C.rose:a.pct>=90?C.teal:C.gold, width:40, textAlign:"right" }}>{a.pct}%</span>
              {a.pct < 75 && <span style={{ fontSize:10, padding:"2px 8px", borderRadius:20, background:C.roseDim, color:C.rose }}>⚠ Low</span>}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function StudentAssignments({ C }) {
  const [filter, setFilter] = useState("All");
  const [assignments, setAssignments] = useState([]);
  
  useEffect(() => {
    fetch("http://localhost:8080/api/assignments")
      .then(r=>r.json()).then(d => setAssignments(Array.isArray(d) ? d : []));
  }, []);

  const dToday = new Date();
  
  const mappedAssignments = assignments.map(a => {
    const dDue = new Date(a.dueDate);
    let status = "pending";
    let tag = "Due Soon";
    if (dDue < dToday) {
      status = "late";
      tag = "Overdue";
    }
    return { ...a, status, tag };
  });

  const filtered = filter==="All" ? mappedAssignments
    : filter==="Pending"   ? mappedAssignments.filter(a=>a.status==="pending")
    : filter==="Submitted" ? mappedAssignments.filter(a=>a.status==="submitted") // No submissions yet
    :                        mappedAssignments.filter(a=>a.status==="late");

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[["0","Pending",C.gold],["0","Overdue",C.rose],["0","Submitted",C.teal],[assignments.length,"Total",C.purple]].map(([v,l,c]) => (
          <Panel key={l} C={C}>
            <div style={{ fontFamily:font, fontSize:32, fontWeight:700, color:c }}>{v}</div>
            <div style={{ fontSize:13, color:C.textMuted, marginTop:4 }}>{l}</div>
          </Panel>
        ))}
      </div>
      <Panel C={C}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
          <span style={{ fontFamily:font, fontSize:15, fontWeight:600, color:C.text }}>All Assignments</span>
          <div style={{ display:"flex", gap:6 }}>
            {["All","Pending","Submitted","Overdue"].map(f => (
              <button key={f} onClick={()=>setFilter(f)}
                style={{ padding:"5px 12px", borderRadius:8, border:`1px solid ${filter===f?C.goldMid:C.border}`, background:filter===f?C.goldDim:"transparent", color:filter===f?C.gold:C.textMuted, fontSize:12, fontWeight:filter===f?600:400, cursor:"pointer", fontFamily:body }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {filtered.length === 0 ? <div style={{color:C.textMuted, fontSize:13, padding:20, textAlign:"center"}}>No assignments found.</div> : null}
          {filtered.map((a,i) => (
            <div key={a.assignmentId || i} className="list-row" style={{ display:"flex", alignItems:"flex-start", gap:14, padding:"14px 16px", borderRadius:10, background:C.surface2, border:`1px solid ${C.border}`, cursor:"default" }}>
              <div style={{ width:9, height:9, borderRadius:"50%", flexShrink:0, marginTop:5, ...statusDot(a.status,C) }}/>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{a.title}</div>
                <div style={{ fontSize:12, color:C.textMuted, marginTop:3 }}>{a.course?.courseName || "Unknown Course"} &nbsp;·&nbsp; Due: {a.dueDate}</div>
                {a.documentName && (
                  <a href={`http://localhost:8080/api/assignments/${a.assignmentId}/download`} target="_blank" rel="noreferrer"
                    style={{ display:"inline-flex", alignItems:"center", gap:5, marginTop:8, fontSize:12, color:C.teal, textDecoration:"none", fontWeight:500 }}>
                    📂 {a.documentName}
                  </a>
                )}
              </div>
              <div style={{ fontSize:11, fontWeight:500, padding:"3px 10px", borderRadius:20, flexShrink:0, ...tagStyle(a.tag,C) }}>{a.tag}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function StudentMarks({ C, user }) {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.studentId) return;
    fetch(`http://localhost:8080/api/marks`)
      .then(r=>r.json())
      .then(d=>{
        const all = Array.isArray(d) ? d : [];
        setMarks(all.filter(m => m.student?.studentId === user.studentId));
        setLoading(false);
      }).catch(()=>setLoading(false));
  }, [user]);

  const total = marks.reduce((s,m)=>s+m.marks,0);
  const avg = marks.length > 0 ? Math.round(total/marks.length) : 0;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[[marks.length, "Subjects", C.gold],[avg+"%", "Average", C.teal],[marks.length > 0 ? (marks[0].grade || "–") : "–", "Latest Grade", C.purple]].map(([v,l,c]) => (
          <Panel key={l} C={C}>
            <div style={{ fontFamily:font, fontSize:36, fontWeight:700, color:c }}>{loading ? "…" : v}</div>
            <div style={{ fontSize:13, color:C.textMuted, marginTop:6 }}>{l}</div>
          </Panel>
        ))}
      </div>
      <Panel C={C}>
        <PH title="Marks per Course" C={C}/>
        {loading ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>Loading…</div> : null}
        {!loading && marks.length === 0 ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>No marks recorded yet.</div> : null}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {marks.map((m,i) => {
            const score = m.marks || 0;
            const gc = score>=90?C.gold:score>=80?C.teal:score>=60?C.purple:C.rose;
            return (
              <div key={i} className="list-row" style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 16px", borderRadius:10, background:C.surface2, border:`1px solid ${C.border}`, cursor:"default" }}>
                <div style={{ flex:1 }}><div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{m.course?.courseName || "Course"}</div></div>
                <div style={{ width:100, height:5, background:C.border, borderRadius:3, overflow:"hidden" }}>
                  <div style={{ width:`${score}%`, height:"100%", background:gc }}/>
                </div>
                <div style={{ fontFamily:mono, fontSize:14, color:gc, minWidth:38, textAlign:"right" }}>{score}/100</div>
                <div style={{ width:36, height:36, borderRadius:9, background:`${gc}15`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:font, fontSize:14, fontWeight:700, color:gc }}>{m.grade || "–"}</div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

/* ══════════════════════════════════════════════
   TEACHER PAGES
══════════════════════════════════════════════ */

function TeacherDashboard({ C, user }) {
  const [stats, setStats] = useState({ courses:0, students:0, assignments:0 });
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const tId = user.teacherId || user.id;
    Promise.all([
      fetch(`http://localhost:8080/api/courses/teacher/${tId}`).then(r=>r.json()).catch(()=>[]),
      fetch(`http://localhost:8080/api/students`).then(r=>r.json()).catch(()=>[]),
      fetch(`http://localhost:8080/api/assignments`).then(r=>r.json()).catch(()=>[])
    ]).then(([c, s, a]) => {
      const coursesArr = Array.isArray(c) ? c : [];
      const courseIds = new Set(coursesArr.map(cc => cc.courseId));
      const myAssignments = Array.isArray(a) ? a.filter(aa => courseIds.has(aa.course?.courseId)) : [];
      setCourses(coursesArr);
      setAssignments(myAssignments.slice(0, 4));
      setStats({ courses: coursesArr.length, students: Array.isArray(s) ? s.length : 0, assignments: myAssignments.length });
      setLoading(false);
    });
  }, [user]);

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {[
          { label:"My Courses",      value: loading ? "…" : stats.courses,     sub:"this semester",  color:C.gold   },
          { label:"Total Students",  value: loading ? "…" : stats.students,    sub:"in database",    color:C.teal   },
          { label:"Assignments",     value: loading ? "…" : stats.assignments, sub:"for my courses", color:C.purple },
          { label:"Subjects",        value: loading ? "…" : stats.courses,     sub:"subjects active",color:C.rose   },
        ].map((s,i) => (
          <div key={i} className="stat-card" style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, position:"relative", overflow:"hidden", animationDelay:`${i*0.08}s` }}>
            <div style={{ position:"absolute", top:0, right:0, width:80, height:80, background:`radial-gradient(circle at 80% 20%,${s.color}22 0%,transparent 70%)`, pointerEvents:"none" }}/>
            <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:10 }}>{s.label}</div>
            <div style={{ fontFamily:font, fontSize:32, fontWeight:700, lineHeight:1, marginBottom:8, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:C.textMuted }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:24 }}>
        <Panel C={C}>
          <PH title="My Courses" C={C}/>
          {courses.length === 0 ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>No courses yet. Go to Manage Courses to add one.</div> : null}
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {courses.slice(0,4).map((c,i) => {
              const colors = [C.gold, C.teal, C.purple, C.rose];
              const col = colors[i % colors.length];
              return (
                <div key={c.courseId||i} className="list-row" style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:9, background:C.surface2, border:`1px solid ${C.border}`, cursor:"default" }}>
                  <div style={{ width:32, height:32, borderRadius:8, background:`${col}18`, color:col, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0 }}>📖</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:500, color:C.text }}>{c.courseName}</div>
                    <div style={{ fontSize:11, color:C.textMuted }}>{c.credits} credits</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel C={C}>
          <PH title="Low Attendance Alert" C={C}/>
          <div style={{ padding:"14px 16px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, textAlign:"center" }}>
            <div style={{ fontSize:13, color:C.textMuted }}>Attendance alerts will appear here once attendance data is recorded for your courses.</div>
          </div>
        </Panel>
      </div>

      <Panel C={C}>
        <PH title="Recent Assignments" C={C}/>
        {assignments.length === 0 ? <div style={{ color:C.textMuted, fontSize:13, padding:20, textAlign:"center" }}>No assignments yet for your courses.</div> : null}
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {assignments.map((a,i) => {
            const dDue = new Date(a.dueDate);
            const overdue = dDue < new Date();
            return (
              <div key={a.assignmentId||i} className="list-row" style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", borderRadius:10, background:C.surface2, border:`1px solid ${C.border}`, cursor:"default" }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{a.title}</div>
                  <div style={{ fontSize:12, color:C.textMuted, marginTop:2 }}>{a.course?.courseName || ""} &nbsp;·&nbsp; Due: {a.dueDate}</div>
                </div>
                <div style={{ fontSize:11, fontWeight:500, padding:"3px 10px", borderRadius:20, background:overdue?C.roseDim:C.goldDim, color:overdue?C.rose:C.gold }}>{overdue ? "Overdue" : "Due Soon"}</div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

function TeacherCourses({ C, user }) {
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newCourse, setNewCourse] = useState({ name:"", credits:"" });

  const loadData = () => {
    if (!user || (!user.teacherId && !user.id)) return;
    const tId = user.teacherId || user.id;
    fetch(`http://localhost:8080/api/courses/teacher/${tId}`)
      .then(r=>r.json())
      .then(d=>setCourses(Array.isArray(d)?d:[]))
      .catch(e=>console.error("Failed to load courses", e));
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSave = async () => {
    if(!newCourse.name || !newCourse.credits) return alert("Fill all fields");
    if(!user || (!user.teacherId && !user.id)) return alert("User reference missing!");
    const tId = user.teacherId || user.id;

    try {
      const res = await fetch("http://localhost:8080/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseName: newCourse.name,
          credits: parseInt(newCourse.credits),
          teacher: { teacherId: tId }
        })
      });
      if(res.ok) {
        alert("Course added successfully!");
        setShowForm(false);
        setNewCourse({name:"", credits:""});
        loadData();
      } else {
        alert("Failed to add course");
      }
    } catch(err) {
      alert("Error adding course");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete course completely?")) return;
    await fetch(`http://localhost:8080/api/courses/${id}`, { method: "DELETE" });
    loadData();
  };

  const tagColors = [C.teal, C.gold, C.purple, C.rose, C.blue, C.green];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ fontFamily:font, fontSize:18, fontWeight:600, color:C.text }}>Course Management</div>
        <button onClick={()=>setShowForm(!showForm)}
          style={{ padding:"9px 18px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>
          + Add Course
        </button>
      </div>
      {showForm && (
        <Panel C={C}>
          <PH title="New Course" C={C}/>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
            {[["Course Name","name","e.g. Data Structures"],["Credits","credits","e.g. 4"]].map(([l,k,p]) => (
              <div key={k}>
                <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>{l}</label>
                <input value={newCourse[k]} onChange={e=>setNewCourse(n=>({...n,[k]:e.target.value}))} placeholder={p}
                  style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={handleSave} style={{ padding:"10px 20px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>Save Course</button>
            <button onClick={()=>setShowForm(false)} style={{ padding:"10px 20px", borderRadius:9, border:`1px solid ${C.border}`, background:"transparent", color:C.textMuted, fontFamily:body, fontSize:13, cursor:"pointer" }}>Cancel</button>
          </div>
        </Panel>
      )}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
        {courses.length === 0 ? <div style={{color:C.textMuted, fontSize:13, gridColumn:"1/-1"}}>No active courses properly linked to your account yet.</div> : null}
        {courses.map((c,i) => {
          const color = tagColors[i % tagColors.length];
          return (
          <div key={c.courseId || i} className="list-row" style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:0, right:0, width:100, height:100, background:`radial-gradient(circle at 80% 20%,${color}15 0%,transparent 70%)`, pointerEvents:"none" }}/>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:14 }}>
              <div style={{ width:44, height:44, borderRadius:11, background:`${color}18`, color:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📖</div>
              <span style={{ fontSize:11, padding:"3px 9px", borderRadius:20, background:`${color}15`, color:color }}>{c.credits} Cr</span>
            </div>
            <div style={{ fontFamily:font, fontSize:15, fontWeight:600, marginBottom:4, color:C.text }}>{c.courseName}</div>
            <div style={{ fontSize:12, color:C.textMuted, marginBottom:4 }}>Course ID: {c.courseId}</div>
            <div style={{ display:"flex", gap:8, marginTop:14 }}>
              <button onClick={() => handleDelete(c.courseId)} style={{ flex:1, padding:"7px", borderRadius:8, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:12, cursor:"pointer" }}>Remove</button>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}

function TeacherAttendance({ C, user }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [students, setStudents] = useState([]);
  const [attMap, setAttMap] = useState({});
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadCourses = () => {
    if (!user || (!user.teacherId && !user.id)) return;
    const tId = user.teacherId || user.id;
    fetch(`http://localhost:8080/api/courses/teacher/${tId}`)
      .then(r => r.json())
      .then(d => {
        const arr = Array.isArray(d) ? d : [];
        setCourses(arr);
        if (arr.length > 0 && !selectedCourseId) setSelectedCourseId(arr[0].courseId);
      }).catch(e => console.error(e));
  };

  const loadStudents = () => {
    fetch("http://localhost:8080/api/students")
      .then(r => r.json())
      .then(d => setStudents(Array.isArray(d) ? d : []))
      .catch(e => console.error(e));
  };

  // Load today's attendance for this course to pre-populate the attMap
  const loadTodayAttendance = (courseId) => {
    const dateStr = new Date().toISOString().split("T")[0];
    fetch(`http://localhost:8080/api/attendance/course/${courseId}`)
      .then(r => r.json())
      .then(records => {
        if (!Array.isArray(records)) return;
        const todayRecords = records.filter(r => r.attendanceDate === dateStr);
        const map = {};
        todayRecords.forEach(r => {
          if (r.student?.studentId) map[r.student.studentId] = r.status?.toLowerCase() || "present";
        });
        if (Object.keys(map).length > 0) setAttMap(map);
      }).catch(() => {});
  };

  useEffect(() => {
    loadCourses();
    loadStudents();
  }, [user]);

  // When course selection changes, load today's existing attendance
  useEffect(() => {
    if (selectedCourseId) loadTodayAttendance(selectedCourseId);
  }, [selectedCourseId]);

  const toggle = (id) => { 
    setAttMap(m => ({ ...m, [id]: m[id] === "absent" ? "present" : "absent" })); 
    setSaved(false); 
  };

  const handleSaveAttendance = async () => {
    if (!selectedCourseId) return alert("Select a course first.");
    setSaved(false);
    const dateStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    try {
      const promises = students.map(s => {
        const st = attMap[s.studentId] || "present";
        return fetch("http://localhost:8080/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student: { studentId: s.studentId },
            course: { courseId: selectedCourseId },
            attendanceDate: dateStr,
            status: st
          })
        });
      });
      await Promise.all(promises);
      setSaved(true);
      alert("Attendance saved successfully to database!");
    } catch (e) {
      alert("Failed to save attendance");
      console.error(e);
    }
  };

  const parseCSV = async (file) => {
    setUploading(true);
    const text = await file.text();
    const lines = text.split("\n").map(l => l.trim()).filter(l => l);
    if (lines.length < 2) { setUploading(false); return alert("CSV file is empty or has no data rows."); }
    // Read header row and detect column indices
    const headerRow = lines[0].toLowerCase().replace(/[^a-z0-9,]/g, "");
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/[^a-z0-9 ]/g, ""));
    const colIdx = {};
    headers.forEach((h, i) => {
      if (h.includes("usn") || h.includes("university") || h.includes("enrollment") || h.includes("roll")) colIdx.usn = i;
      else if ((h.includes("name") && !h.includes("file")) || h === "student") colIdx.name = i;
      else if (h.includes("email") || h.includes("mail")) colIdx.email = i;
      else if (h.includes("year") || h.includes("sem") || h.includes("semester")) colIdx.year = i;
      else if (h.includes("dept") || h.includes("department") || h.includes("branch")) colIdx.dept = i;
      else if (h.includes("phone") || h.includes("mobile")) colIdx.phone = i;
    });
    // Fallback: if all headers are missing, treat col0=SI, col1=USN, col2=Name
    if (colIdx.name === undefined && colIdx.usn === undefined) { colIdx.usn = 1; colIdx.name = 2; }
    else if (colIdx.name === undefined) { colIdx.name = 2; }
    const dataLines = lines.slice(1);
    let successCount = 0;
    let skipCount = 0;
    const yearSuffix = (y) => {
      const n = parseInt(y);
      if (!isNaN(n) && String(n) === String(y).trim()) {
        const s = ["th","st","nd","rd"];
        return n + (s[(n % 100 - 20) % 10] || s[n % 100] || s[0]) + " Year";
      }
      return y; // already has suffix like "3rd Year"
    };
    for (let line of dataLines) {
      const parts = line.split(",").map(p => p.trim());
      const usn  = colIdx.usn  !== undefined ? (parts[colIdx.usn]  || "") : "";
      const name = colIdx.name !== undefined ? (parts[colIdx.name] || "") : "";
      const rawEmail = colIdx.email !== undefined ? (parts[colIdx.email] || "") : "";
      // Generate email from USN (so it's never shown in UI, just used internally)
      const email = rawEmail || (usn ? usn.toLowerCase() + "@edutrack.local" : name.toLowerCase().replace(/\s+/g,".") + "@edutrack.local");
      const dept  = colIdx.dept !== undefined ? (parts[colIdx.dept] || "Computer Science") : "Computer Science";
      const rawYear = colIdx.year !== undefined ? (parts[colIdx.year] || "1") : "1";
      const year = yearSuffix(rawYear);
      if (!name || name.length < 2) { skipCount++; continue; }
      if (!usn) { skipCount++; continue; } // Skip rows without USN
      try {
        const res = await fetch("http://localhost:8080/api/auth/register/student", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ usn, name, email, password: "password123", department: dept, year })
        });
        const data = await res.json();
        if (data.success) successCount++;
        else skipCount++;
      } catch(e) { skipCount++; }
    }
    setUploading(false);
    alert(`CSV Import Complete!\n✓ ${successCount} students added\n⊘ ${skipCount} skipped (duplicates or errors)`);
    loadStudents();
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <Panel C={C}>
        <PH title="Select Subject" C={C}/>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          {courses.length === 0 ? <div style={{ fontSize:13, color:C.textMuted }}>No courses found. Create a course first in "Manage Courses".</div> : null}
          {courses.map(c => (
            <button key={c.courseId} onClick={()=>setSelectedCourseId(c.courseId)}
              style={{ padding:"12px 20px", borderRadius:12, border:`2px solid ${selectedCourseId===c.courseId?C.gold:C.border}`, background:selectedCourseId===c.courseId?C.goldDim:C.surface2, color:selectedCourseId===c.courseId?C.gold:C.text, fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:body, transition:"all 0.2s" }}>
              📖 {c.courseName}
            </button>
          ))}
        </div>
      </Panel>

      {selectedCourseId && (
        <Panel C={C}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
            <div>
              <PH title="Attendance Roster" C={C}/>
              <div style={{ fontSize:13, color:C.textMuted, marginTop:-10 }}>Today: {new Date().toDateString()}</div>
            </div>
            <div style={{ display:"flex", flexDirecton:"column", alignItems:"flex-end", gap:6 }}>
              <label style={{ cursor:"pointer", padding:"8px 16px", border:`1px dashed ${C.goldMid}`, borderRadius:8, fontSize:12, fontWeight:600, color:C.gold, background:C.goldDim, transition:"all 0.2s" }}>
                {uploading ? "Importing CSV..." : "📁 Upload Students (CSV)"}
                <input type="file" accept=".csv" style={{ display:"none" }} onChange={(e) => { if(e.target.files[0]) { parseCSV(e.target.files[0]); e.target.value = null; } }}/>
              </label>
              <div style={{ fontSize:10, color:C.textDim }}>(Auto-detects: USN, Name, Year, Dept, Email)</div>
            </div>
          </div>
          
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14, paddingBottom:14, borderBottom:`1px solid ${C.border}` }}>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <span style={{ fontSize:13, color:C.text, fontWeight:600 }}>{students.length} Students Enrolled</span>
              <button onClick={async ()=>{
                if(!window.confirm(`Delete all ${students.length} students? Their attendance & marks will also be removed.`)) return;
                try {
                  await fetch("http://localhost:8080/api/students", { method:"DELETE" });
                  setStudents([]); setAttMap({}); setSaved(false);
                  alert("All students cleared! Upload a fresh CSV now.");
                } catch(e) { alert("Failed to clear students. Please restart the backend server."); }
              }}
                style={{ padding:"5px 12px", borderRadius:6, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:11, fontWeight:600, cursor:"pointer" }}>🗑️ Clear All</button>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>{ const m={}; students.forEach(s=>m[s.studentId]="present"); setAttMap(m); setSaved(false); }}
                style={{ padding:"8px 16px", borderRadius:8, border:`1px solid ${C.tealDim}`, background:C.tealDim, color:C.teal, fontFamily:body, fontSize:12, fontWeight:600, cursor:"pointer" }}>Mark All Present</button>
              <button onClick={handleSaveAttendance}
                style={{ padding:"8px 20px", borderRadius:8, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:12, fontWeight:700, cursor:"pointer", boxShadow:`0 4px 12px ${C.btnPrimary}40` }}>
                {saved ? "✓ Database Saved" : "Save Attendance"}
              </button>
            </div>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {students.length === 0 ? (
              <div style={{ fontSize:14, color:C.textMuted, padding:"40px 20px", textAlign:"center", border:`2px dashed ${C.border}`, borderRadius:12, background:C.surface2 }}>
                No students found in the database. <br/><br/>
                Please use the <b>Upload Students (CSV)</b> button above to populate the roster.
              </div>
            ) : null}
            {students.map((s,i) => {
              const status = attMap[s.studentId] || "present";
              return (
                <div key={s.studentId || i} style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 18px", borderRadius:12, background:C.surface2, border:`1px solid ${status==="absent"?"rgba(248,113,113,0.3)":C.border}`, transition:"all 0.2s" }}>
                  <div style={{ width:40, height:40, borderRadius:"50%", background:status==="absent"?C.roseDim:C.tealDim, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:700, color:status==="absent"?C.rose:C.teal }}>{s.name && s.name.length > 0 ? s.name[0].toUpperCase() : "S"}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:600, color:C.text }}>{s.name}</div>
                    <div style={{ fontSize:12, color:C.textMuted, marginTop:2 }}>
                      {s.usn && <span style={{ fontFamily:mono, fontWeight:600, color:C.gold }}>{s.usn}</span>}
                      {s.usn && " · "}
                      {s.year || ""}
                      {s.department ? " · " + s.department : ""}
                    </div>
                  </div>
                  <button onClick={()=>toggle(s.studentId)}
                    style={{ padding:"8px 20px", borderRadius:20, border:"none", background:status==="absent"?C.roseDim:C.tealDim, color:status==="absent"?C.rose:C.teal, fontFamily:body, fontSize:13, fontWeight:700, cursor:"pointer", minWidth:100, transition:"all 0.2s" }}>
                    {status==="absent" ? "Absent" : "Present"}
                  </button>
                </div>
              );
            })}
          </div>
        </Panel>
      )}
    </div>
  );
}

function TeacherAssignments({ C, user }) {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:"", courseId:"", dueDate:"", description:"" });
  const [file, setFile] = useState(null);
  const s = (k,v) => setForm(p=>({...p,[k]:v}));

  const loadData = () => {
    if (!user || (!user.teacherId && !user.id)) return;
    const tId = user.teacherId || user.id;
    fetch(`http://localhost:8080/api/courses/teacher/${tId}`)
      .then(r=>r.json())
      .then(crs => {
        const cArray = Array.isArray(crs) ? crs : [];
        setCourses(cArray);
        const cIds = cArray.map(c=>c.courseId);
        fetch("http://localhost:8080/api/assignments")
          .then(r=>r.json())
          .then(ast => {
             setAssignments(Array.isArray(ast) ? ast.filter(a => a.course && cIds.includes(a.course.courseId)) : []);
          });
      });
  };
  useEffect(() => { loadData(); }, [user]);

  const handlePublish = async () => {
    if(!form.title || !form.courseId || !form.dueDate) {
      alert("Please fill out Title, Due Date, and Course.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("dueDate", form.dueDate);
      formData.append("courseId", form.courseId);
      if (file) formData.append("file", file);

      const res = await fetch("http://localhost:8080/api/assignments", {
        method: "POST",
        body: formData
      });
      if(res.ok) {
        alert("Assignment Published Successfully!");
        setShowForm(false);
        setForm({ title:"", courseId:"", dueDate:"", description:"" });
        setFile(null);
        loadData();
      } else {
        alert("Failed to publish assignment.");
      }
    } catch(err) {
      alert("Error publishing assignment.");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this assignment?")) return;
    await fetch(`http://localhost:8080/api/assignments/${id}`, { method: "DELETE" });
    loadData();
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ fontFamily:font, fontSize:18, fontWeight:600, color:C.text }}>Assignment Management</div>
        <button onClick={()=>setShowForm(!showForm)}
          style={{ padding:"9px 18px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>
          + Create Assignment
        </button>
      </div>
      {showForm && (
        <Panel C={C}>
          <PH title="New Assignment" C={C}/>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
            {[["Title","title","e.g. Lab Assignment 4"],["Due Date","dueDate",""]].map(([l,k,p]) => (
              <div key={k}>
                <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>{l}</label>
                <input value={form[k]} onChange={e=>s(k,e.target.value)} placeholder={p} type={k==="dueDate"?"date":"text"}
                  style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
              </div>
            ))}
            <div style={{ gridColumn:"1/-1" }}>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Course</label>
              <select value={form.courseId} onChange={e=>s("courseId", parseInt(e.target.value))}
                style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:form.courseId?C.text:C.textMuted, fontFamily:body, outline:"none", cursor:"pointer" }}>
                <option value="">Select course</option>
                {courses.map(c=><option key={c.courseId} value={c.courseId} style={{ background:C.surface2 }}>{c.courseName}</option>)}
              </select>
            </div>
            <div style={{ gridColumn:"1/-1" }}>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Attachment (PDF / Image)</label>
              <input type="file" onChange={e=>setFile(e.target.files[0])}
                style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
            </div>
            <div style={{ gridColumn:"1/-1" }}>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Description</label>
              <textarea value={form.description} onChange={e=>s("description",e.target.value)} placeholder="Assignment instructions..."
                rows={3} style={{ width:"100%", padding:"10px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none", resize:"vertical" }}/>
            </div>
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={handlePublish} style={{ padding:"10px 20px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>Publish Assignment</button>
            <button onClick={()=>setShowForm(false)} style={{ padding:"10px 20px", borderRadius:9, border:`1px solid ${C.border}`, background:"transparent", color:C.textMuted, fontFamily:body, fontSize:13, cursor:"pointer" }}>Cancel</button>
          </div>
        </Panel>
      )}
      <Panel C={C}>
        <PH title="All Assignments" C={C}/>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {assignments.length === 0 ? <div style={{color:C.textMuted, fontSize:13, padding:20, textAlign:"center"}}>No assignments found.</div> : null}
          {assignments.map((a,i) => (
            <div key={a.assignmentId || i} className="list-row" style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 16px", borderRadius:10, background:C.surface2, border:`1px solid ${C.border}`, cursor:"default" }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{a.title}</div>
                <div style={{ fontSize:12, color:C.textMuted, marginTop:3 }}>{a.course?.courseName || "Unknown Course"} &nbsp;·&nbsp; Due: {a.dueDate}</div>
                {a.documentName && (
                  <a href={`http://localhost:8080/api/assignments/${a.assignmentId}/download`} target="_blank" rel="noreferrer"
                    style={{ display:"inline-flex", alignItems:"center", gap:5, marginTop:6, fontSize:12, color:C.teal, textDecoration:"none", fontWeight:500 }}>
                    📂 {a.documentName}
                  </a>
                )}
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={()=>handleDelete(a.assignmentId)} style={{ padding:"5px 12px", borderRadius:8, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:12, cursor:"pointer" }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function TeacherMarks({ C, user }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [students, setStudents] = useState([]);
  const [marksMap, setMarksMap] = useState({});
  const [saved, setSaved] = useState(false);

  const loadCourses = () => {
    if (!user || (!user.teacherId && !user.id)) return;
    const tId = user.teacherId || user.id;
    fetch(`http://localhost:8080/api/courses/teacher/${tId}`)
      .then(r => r.json())
      .then(d => {
        const arr = Array.isArray(d) ? d : [];
        setCourses(arr);
        if (arr.length > 0 && !selectedCourseId) setSelectedCourseId(arr[0].courseId);
      }).catch(e => console.error(e));
  };

  const loadStudents = () => {
    fetch("http://localhost:8080/api/students")
      .then(r => r.json())
      .then(d => setStudents(Array.isArray(d) ? d : []))
      .catch(e => console.error(e));
  };

  useEffect(() => {
    loadCourses();
    loadStudents();
  }, [user]);

  const setMark = (id, val) => { setMarksMap(m=>({...m,[id]:val})); setSaved(false); };

  const handleSaveMarks = async () => {
    if (!selectedCourseId) return alert("Select a course first.");
    setSaved(false);
    try {
      // Find students who have a mark entered
      const promises = students.filter(s => marksMap[s.studentId] !== undefined && marksMap[s.studentId] !== "").map(s => {
        return fetch("http://localhost:8080/api/marks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student: { studentId: s.studentId },
            course: { courseId: selectedCourseId },
            marks: parseInt(marksMap[s.studentId])
          })
        });
      });
      await Promise.all(promises);
      setSaved(true);
      alert("Marks saved successfully to database!");
    } catch (e) {
      alert("Failed to save marks");
      console.error(e);
    }
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <Panel C={C}>
        <PH title="Enter Student Marks" C={C}/>
        <div style={{ marginBottom:18 }}>
          <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:8 }}>Select Course</label>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {courses.length === 0 ? <div style={{ fontSize:13, color:C.textMuted }}>No courses found. Add a course first.</div> : null}
            {courses.map(c => (
              <button key={c.courseId} onClick={()=>setSelectedCourseId(c.courseId)}
                style={{ padding:"7px 14px", borderRadius:9, border:`1px solid ${selectedCourseId===c.courseId?C.goldMid:C.border}`, background:selectedCourseId===c.courseId?C.goldDim:"transparent", color:selectedCourseId===c.courseId?C.gold:C.textMuted, fontSize:13, cursor:"pointer", fontFamily:body, transition:"all 0.2s" }}>
                📖 {c.courseName}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:14 }}>
          <button onClick={handleSaveMarks}
            style={{ padding:"8px 18px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:13, fontWeight:600, cursor:"pointer" }}>
            {saved ? "✓ Marks Saved to DB" : "Save All Marks"}
          </button>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>
                {["USN","Name","Marks (out of 100)","Grade"].map(h => (
                  <th key={h} style={{ textAlign:"left", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, padding:"0 20px 14px 0", borderBottom:`1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && <tr><td colSpan={4} style={{ padding:20, textAlign:"center", color:C.textMuted, fontSize:13 }}>No students found. Import students via the Attendance section.</td></tr>}
              {students.map((s,i) => {
                const m = parseInt(marksMap[s.studentId]) || 0;
                const grade = m>=90?"O":m>=80?"A+":m>=70?"A":m>=60?"B+":"B";
                const gc = m>=90?C.gold:m>=80?C.teal:m>=70?C.purple:C.textMuted;
                return (
                  <tr key={s.studentId || i}>
                    <td style={{ padding:"12px 20px 12px 0", borderBottom:`1px solid ${C.border}`, fontSize:12, fontFamily:mono, color:C.gold, fontWeight:600 }}>{s.usn || "–"}</td>
                    <td style={{ padding:"12px 20px 12px 0", borderBottom:`1px solid ${C.border}`, fontSize:13, fontWeight:500, color:C.text }}>{s.name}</td>
                    <td style={{ padding:"12px 20px 12px 0", borderBottom:`1px solid ${C.border}` }}>
                      <input type="number" min="0" max="100" value={marksMap[s.studentId]||""} onChange={e=>setMark(s.studentId,e.target.value)} placeholder="0–100"
                        style={{ width:90, padding:"7px 10px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:8, fontSize:13, color:C.text, fontFamily:mono, outline:"none" }}/>
                    </td>
                    <td style={{ padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
                      {m > 0 && <span style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:20, background:`${gc}18`, color:gc }}>{grade}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/* ══════════════════════════════════════════════
   ADMIN PAGES
══════════════════════════════════════════════ */

function AdminDashboard({ C }) {
  const [stats, setStats] = useState({ students:0, teachers:0, courses:0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("http://localhost:8080/api/students").then(r=>r.json()).catch(()=>[]),
      fetch("http://localhost:8080/api/teachers").then(r=>r.json()).catch(()=>[]),
      fetch("http://localhost:8080/api/courses").then(r=>r.json()).catch(()=>[]),
    ]).then(([students, teachers, courses]) => {
      setStats({
        students: Array.isArray(students) ? students.length : 0,
        teachers: Array.isArray(teachers) ? teachers.length : 0,
        courses:  Array.isArray(courses)  ? courses.length  : 0,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const cards = [
    { label:"Total Students", value: loading ? "…" : stats.students, sub:"registered",    color:C.teal,   icon:"🎓" },
    { label:"Total Teachers",  value: loading ? "…" : stats.teachers, sub:"registered",    color:C.gold,   icon:"📚" },
    { label:"Total Courses",   value: loading ? "…" : stats.courses,  sub:"this semester", color:C.purple, icon:"📖" },
    { label:"Platform",        value:"v1.0",                           sub:"EduTrack",      color:C.rose,   icon:"🎓" },
  ];

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {cards.map((s,i) => (
          <div key={i} className="stat-card" style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:20, position:"relative", overflow:"hidden", animationDelay:`${i*0.08}s` }}>
            <div style={{ position:"absolute", top:0, right:0, width:80, height:80, background:`radial-gradient(circle at 80% 20%,${s.color}22 0%,transparent 70%)`, pointerEvents:"none" }}/>
            <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:10 }}>{s.label}</div>
            <div style={{ fontFamily:font, fontSize:32, fontWeight:700, lineHeight:1, marginBottom:8, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:C.textMuted }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <Panel C={C}>
          <PH title="Quick Actions" C={C}/>
          {[
            { icon:"🎓", label:"View All Students",  color:C.teal   },
            { icon:"📚", label:"View All Teachers",  color:C.gold   },
            { icon:"📖", label:"View All Courses",   color:C.purple },
          ].map((a,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:10, marginBottom:8, cursor:"default" }}>
              <div style={{ width:34, height:34, borderRadius:9, background:`${a.color}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>{a.icon}</div>
              <span style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{a.label}</span>
            </div>
          ))}
        </Panel>

        <Panel C={C}>
          <PH title="System Info" C={C}/>
          {[
            ["Academic Year", "2025–26"],
            ["Active Semester", "Even Sem"],
            ["Platform", "EduTrack v1.0"],
            ["Status", "✅ All systems operational"],
          ].map(([k,v]) => (
            <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:`1px solid ${C.border}`, fontSize:13 }}>
              <span style={{ color:C.textMuted }}>{k}</span>
              <span style={{ color:C.text, fontWeight:500 }}>{v}</span>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}

function AdminStudents({ C }) {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    setLoading(true);
    fetch("http://localhost:8080/api/students")
      .then(r=>r.json()).then(d=>{ setStudents(Array.isArray(d)?d:[]); setLoading(false); })
      .catch(()=>setLoading(false));
  };
  useEffect(()=>{ load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    setDeleting(id);
    await fetch(`http://localhost:8080/api/students/${id}`, { method:"DELETE" });
    setDeleting(null);
    load();
  };

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.usn?.toLowerCase().includes(search.toLowerCase()) ||
    s.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Panel C={C}>
      <PH title={`Students (${students.length})`} C={C}/>
      <div style={{ display:"flex", alignItems:"center", gap:8, background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, padding:"9px 14px", marginBottom:16 }}>
        <span style={{ color:C.textDim }}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, email or department…"
          style={{ flex:1, background:"transparent", border:"none", outline:"none", fontSize:13, color:C.text, fontFamily:body }}/>
      </div>
      {loading ? (
        <div style={{ textAlign:"center", padding:32, color:C.textMuted }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:"center", padding:32, color:C.textMuted }}>No students found.</div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {filtered.map((s,i) => (
            <div key={s.studentId||i} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:10 }}>
              <div style={{ width:36, height:36, borderRadius:"50%", background: `${C.btnPrimary}`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:13, color: C.btnText, flexShrink:0 }}>
                {s.name?.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase()}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{s.name}</div>
                <div style={{ fontSize:12, color:C.textMuted }}>{s.usn ? <span style={{ fontFamily:mono, fontWeight:600, color:C.gold }}>{s.usn}</span> : null}{s.usn && " · "}{s.email}</div>
              </div>
              <div style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:C.tealDim, color:C.teal }}>{s.department}</div>
              <div style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:C.goldDim, color:C.gold }}>{s.year}</div>
              <button onClick={()=>handleDelete(s.studentId)} disabled={deleting===s.studentId}
                style={{ padding:"6px 12px", borderRadius:8, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:12, cursor:"pointer" }}>
                {deleting===s.studentId ? "…" : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function AdminTeachers({ C }) {
  const [teachers, setTeachers] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    setLoading(true);
    fetch("http://localhost:8080/api/teachers")
      .then(r=>r.json()).then(d=>{ setTeachers(Array.isArray(d)?d:[]); setLoading(false); })
      .catch(()=>setLoading(false));
  };
  useState(()=>{ load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this teacher?")) return;
    setDeleting(id);
    await fetch(`http://localhost:8080/api/teachers/${id}`, { method:"DELETE" });
    setDeleting(null);
    load();
  };

  const filtered = teachers.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase()) ||
    t.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Panel C={C}>
      <PH title={`Teachers (${teachers.length})`} C={C}/>
      <div style={{ display:"flex", alignItems:"center", gap:8, background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, padding:"9px 14px", marginBottom:16 }}>
        <span style={{ color:C.textDim }}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, email or department…"
          style={{ flex:1, background:"transparent", border:"none", outline:"none", fontSize:13, color:C.text, fontFamily:body }}/>
      </div>
      {loading ? (
        <div style={{ textAlign:"center", padding:32, color:C.textMuted }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:"center", padding:32, color:C.textMuted }}>No teachers found.</div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {filtered.map((t,i) => (
            <div key={t.teacherId||i} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:10 }}>
              <div style={{ width:36, height:36, borderRadius:"50%", background: `${C.btnPrimary}`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:13, color: C.btnText, flexShrink:0 }}>
                {t.name?.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase()}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{t.name}</div>
                <div style={{ fontSize:12, color:C.textMuted }}>{t.email}</div>
              </div>
              <div style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:C.goldDim, color:C.gold }}>{t.department}</div>
              <button onClick={()=>handleDelete(t.teacherId)} disabled={deleting===t.teacherId}
                style={{ padding:"6px 12px", borderRadius:8, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:12, cursor:"pointer" }}>
                {deleting===t.teacherId ? "…" : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function AdminCourses({ C }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [deleting,setDeleting]= useState(null);

  const load = () => {
    setLoading(true);
    fetch("http://localhost:8080/api/courses")
      .then(r=>r.json()).then(d=>{ setCourses(Array.isArray(d)?d:[]); setLoading(false); })
      .catch(()=>setLoading(false));
  };
  useState(()=>{ load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    setDeleting(id);
    await fetch(`http://localhost:8080/api/courses/${id}`, { method:"DELETE" });
    setDeleting(null);
    load();
  };

  const filtered = courses.filter(c =>
    c.courseName?.toLowerCase().includes(search.toLowerCase()) ||
    c.teacher?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Panel C={C}>
      <PH title={`Courses (${courses.length})`} C={C}/>
      <div style={{ display:"flex", alignItems:"center", gap:8, background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, padding:"9px 14px", marginBottom:16 }}>
        <span style={{ color:C.textDim }}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by course name or teacher…"
          style={{ flex:1, background:"transparent", border:"none", outline:"none", fontSize:13, color:C.text, fontFamily:body }}/>
      </div>
      {loading ? (
        <div style={{ textAlign:"center", padding:32, color:C.textMuted }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:"center", padding:32, color:C.textMuted }}>No courses found.</div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {filtered.map((c,i) => (
            <div key={c.courseId||i} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:10 }}>
              <div style={{ width:36, height:36, borderRadius:9, background:C.purpleDim, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>📖</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{c.courseName}</div>
                <div style={{ fontSize:12, color:C.textMuted }}>Teacher: {c.teacher?.name || "—"}</div>
              </div>
              <div style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:C.purpleDim, color:C.purple }}>{c.credits} credits</div>
              <button onClick={()=>handleDelete(c.courseId)} disabled={deleting===c.courseId}
                style={{ padding:"6px 12px", borderRadius:8, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:12, cursor:"pointer" }}>
                {deleting===c.courseId ? "…" : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function ChangePasswordModal({ role, user, C, onClose }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword,     setNewPassword]     = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent,     setShowCurrent]     = useState(false);
  const [showNew,         setShowNew]         = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState("");
  const [success,         setSuccess]         = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all fields."); return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match."); return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters."); return;
    }
    setError(""); setLoading(true);
    try {
      const id  = role === "student" ? user?.studentId : user?.teacherId;
      const res = await fetch(`http://localhost:8080/api/${role}s/${id}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Password changed successfully!");
        setTimeout(() => onClose(), 1800);
      } else {
        setError(data.message || "Failed to change password.");
      }
    } catch {
      setError("Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width:"100%", padding:"11px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" };
  const rowStyle   = { display:"flex", alignItems:"center", gap:8, background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, padding:"11px 14px" };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000 }}
         onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:16, padding:28, width:420, maxWidth:"90vw", boxShadow:"0 20px 60px rgba(0,0,0,0.4)" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
          <div style={{ fontFamily:font, fontSize:17, fontWeight:600, color:C.text }}>Change Password</div>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.textDim, lineHeight:1 }}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {[
            ["Current Password", currentPassword, setCurrentPassword, showCurrent, setShowCurrent],
            ["New Password",     newPassword,     setNewPassword,     showNew,     setShowNew],
            ["Confirm New Password", confirmPassword, setConfirmPassword, showNew, setShowNew],
          ].map(([label, val, setter, show, setShow], i) => (
            <div key={label} style={{ marginBottom:14 }}>
              <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>{label}</label>
              <div style={rowStyle}>
                <input value={val} onChange={e=>setter(e.target.value)} type={show?"text":"password"} placeholder={`Enter ${label.toLowerCase()}`}
                  style={{ flex:1, background:"transparent", border:"none", outline:"none", fontSize:14, color:C.text, fontFamily:body }}/>
                {i < 2 && (
                  <button type="button" onClick={()=>setShow(!show)}
                    style={{ background:"none", border:"none", cursor:"pointer", fontSize:12, color:C.textDim, fontFamily:body }}>{show?"Hide":"Show"}</button>
                )}
              </div>
            </div>
          ))}

          {error   && <div style={{ fontSize:13, color:C.rose,  marginBottom:14, padding:"9px 12px", background:C.roseDim,  borderRadius:8 }}>⚠ {error}</div>}
          {success && <div style={{ fontSize:13, color:C.teal,  marginBottom:14, padding:"9px 12px", background:C.tealDim,  borderRadius:8 }}>✓ {success}</div>}

          <div style={{ display:"flex", gap:10, marginTop:4 }}>
            <button type="button" onClick={onClose}
              style={{ flex:1, padding:"11px", borderRadius:9, border:`1px solid ${C.border}`, background:"transparent", color:C.textMuted, fontFamily:body, fontSize:14, cursor:"pointer" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading}
              style={{ flex:1, padding:"11px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:14, fontWeight:600, cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1 }}>
              {loading ? "Updating…" : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Settings({ role, user, onLogout, C }) {
  const [notif, setNotif] = useState({ marks:true, attendance:true, assignments:true });
  const [showChangePwd, setShowChangePwd] = useState(false);
  const isStudent = role==="student";
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20, maxWidth:660 }}>
      {showChangePwd && <ChangePasswordModal role={role} user={user} C={C} onClose={()=>setShowChangePwd(false)}/>}
      <Panel C={C}>
        <PH title="Profile" C={C}/>
        <div style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 16px", background:C.surface2, borderRadius:11, border:`1px solid ${C.border}`, marginBottom:18 }}>
          <div style={{ width:52, height:52, borderRadius:"50%", background: `${C.btnPrimary}`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:18, color: C.btnText }}>
            {user?.name ? user.name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase() : (isStudent?"AK":"RS")}
          </div>
          <div>
            <div style={{ fontSize:15, fontWeight:600, color:C.text }}>{user?.name || (isStudent?"Student":"Teacher")}</div>
            <div style={{ fontSize:13, color:C.textMuted }}>{user?.email || ""}</div>
            <div style={{ fontSize:11, background:isStudent?C.tealDim:C.goldDim, color:isStudent?C.teal:C.gold, padding:"2px 9px", borderRadius:20, display:"inline-block", marginTop:5 }}>
              {isStudent ? `Student · ${user?.department||"CSE"} · ${user?.year||""}` : `Teacher · ${user?.department||"Computer Science"}`}
            </div>
          </div>
        </div>
        {[["Full Name","text",user?.name||""],["Email","email",user?.email||""],["Department","text",user?.department||""]].map(([l,t,v]) => (
          <div key={l} style={{ marginBottom:14 }}>
            <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>{l}</label>
            <input defaultValue={v} type={t} style={{ width:"100%", padding:"11px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
          </div>
        ))}
        {isStudent && (
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.textDim, marginBottom:7 }}>Year</label>
            <input defaultValue={user?.year||""} style={{ width:"100%", padding:"11px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, fontFamily:body, outline:"none" }}/>
          </div>
        )}
        <button style={{ padding:"11px 22px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:14, fontWeight:600, cursor:"pointer" }}>Save Changes</button>
      </Panel>

      <Panel C={C}>
        <PH title="Notifications" C={C}/>
        {[["marks","Marks & Grades"],["attendance","Attendance Alerts"],["assignments","Assignment Reminders"]].map(([k,l]) => (
          <div key={k} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
            <div style={{ fontSize:13.5, fontWeight:500, color:C.text }}>{l}</div>
            <div onClick={()=>setNotif(n=>({...n,[k]:!n[k]}))} style={{ width:44, height:24, borderRadius:12, background:notif[k]?C.gold:C.surface2, border:`1px solid ${notif[k]?C.goldMid:C.border}`, position:"relative", cursor:"pointer", transition:"all 0.3s" }}>
              <div style={{ width:18, height:18, borderRadius:"50%", background:"white", position:"absolute", top:3, left:notif[k]?23:3, transition:"left 0.3s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }}/>
            </div>
          </div>
        ))}
      </Panel>

      <Panel C={C}>
        <PH title="Account" C={C}/>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={()=>setShowChangePwd(true)} style={{ padding:"10px 20px", borderRadius:9, border:`1px solid ${C.border}`, background:"transparent", color:C.textMuted, fontFamily:body, fontSize:13, cursor:"pointer" }}>Change Password</button>
          <button onClick={onLogout} style={{ padding:"10px 20px", borderRadius:9, border:`1px solid rgba(248,113,113,0.3)`, background:C.roseDim, color:C.rose, fontFamily:body, fontSize:13, cursor:"pointer" }}>Sign Out</button>
        </div>
      </Panel>
    </div>
  );
}

/* ── Semester Selector ── */
const SEM_MAP = {
  "1st Year": ["Sem 1", "Sem 2"],
  "2nd Year": ["Sem 3", "Sem 4"],
  "3rd Year": ["Sem 5", "Sem 6"],
  "4th Year": ["Sem 7", "Sem 8"],
};

function SemSelector({ user, onSelect, C }) {
  const year = user?.year || "1st Year";
  const sems = SEM_MAP[year] || ["Sem 1", "Sem 2"];
  const [selectedSem, setSelectedSem] = useState(sems[0]);

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:9999, fontFamily:body }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:18, padding:36, width:420, position:"relative" }}>
        <div style={{ position:"absolute", top:-60, left:-60, width:200, height:200, background:"radial-gradient(circle,rgba(232,185,106,0.1) 0%,transparent 70%)", pointerEvents:"none" }}/>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28 }}>
          <div style={{ width:32, height:32, borderRadius:8, background: C.btnPrimary, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:font, fontWeight:700, fontSize:14, color: C.btnText }}>E</div>
          <span style={{ fontFamily:font, fontSize:17, fontWeight:600, color:C.text }}>Edu<span style={{ color:C.gold }}>Track</span></span>
        </div>
        <h2 style={{ fontFamily:font, fontSize:22, fontWeight:600, color:C.text, marginBottom:6 }}>Welcome, {user?.name?.split(" ")[0]}! 👋</h2>
        <p style={{ fontSize:13.5, color:C.textMuted, marginBottom:28 }}>
          You are in <strong style={{ color:C.gold }}>{year}</strong>. Please select your current semester.
        </p>
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.1em", textTransform:"uppercase", color:C.textDim, marginBottom:10 }}>Your Year</div>
          <div style={{ padding:"11px 16px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, fontSize:14, color:C.text, display:"flex", alignItems:"center", gap:10 }}>
            <span>📅</span> {year}
          </div>
        </div>
        <div style={{ marginBottom:28 }}>
          <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.1em", textTransform:"uppercase", color:C.textDim, marginBottom:10 }}>Select Current Semester</div>
          <div style={{ display:"flex", gap:10 }}>
            {sems.map(sem => (
              <button key={sem} onClick={() => setSelectedSem(sem)}
                style={{ flex:1, padding:"14px", borderRadius:11, border:`1px solid ${selectedSem===sem?C.goldMid:C.border}`, background:selectedSem===sem?C.goldDim:C.surface2, color:selectedSem===sem?C.gold:C.textMuted, fontFamily:body, fontSize:15, fontWeight:selectedSem===sem?600:400, cursor:"pointer", transition:"all 0.2s" }}>
                {sem}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => onSelect(selectedSem)}
          style={{ width:"100%", padding:"13px", borderRadius:9, border:"none", background: C.btnPrimary, color: C.btnText, fontFamily:body, fontSize:15, fontWeight:600, cursor:"pointer", boxShadow: C.boxShadow }}>
          Continue to Dashboard →
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MAIN DASHBOARD SHELL
══════════════════════════════════════════════ */
export default function Dashboard({ role="student", user=null, onLogout }) {
 const { theme: C } = useTheme();

  const isStudent = role==="student";
  const isAdmin   = role==="admin";
  const navItems  = isStudent ? STUDENT_NAV : isAdmin ? ADMIN_NAV : TEACHER_NAV;

  const [active,          setActive]          = useState("Dashboard");
  const [search,          setSearch]          = useState("");
  const [semester,        setSemester]        = useState(null);
  const [showSemSelector, setShowSemSelector] = useState(isStudent);

  const getPage = () => {
    if (isAdmin) {
      switch(active) {
        case "Dashboard": return <AdminDashboard C={C}/>;
        case "Students":  return <AdminStudents C={C}/>;
        case "Teachers":  return <AdminTeachers C={C}/>;
        case "Courses":   return <AdminCourses C={C}/>;
        case "Announcements": return <Announcements C={C} role={role} user={user}/>;
        case "Settings":  return <Settings role={role} user={user} onLogout={onLogout} C={C}/>;
        default:          return <AdminDashboard C={C}/>;
      }
    }
    if (isStudent) {
      switch(active) {
        case "Dashboard":   return <StudentDashboard C={C} user={user}/>;
        case "My Courses":  return <StudentCourses C={C} user={user}/>;
        case "Attendance":  return <StudentAttendance C={C} user={user}/>;
        case "Assignments": return <StudentAssignments C={C}/>;
        case "My Marks":    return <StudentMarks C={C} user={user}/>;
        case "Announcements": return <Announcements C={C} role={role} user={user}/>;
        case "Settings":    return <Settings role={role} user={user} onLogout={onLogout} C={C}/>;
        default:            return <StudentDashboard C={C} user={user}/>;
      }
    }
    switch(active) {
      case "Dashboard":       return <TeacherDashboard C={C} user={user}/>;
      case "Manage Courses":  return <TeacherCourses C={C} user={user}/>;
      case "Mark Attendance": return <TeacherAttendance C={C} user={user}/>;
      case "Assignments":     return <TeacherAssignments C={C} user={user}/>;
      case "Enter Marks":     return <TeacherMarks C={C} user={user}/>;
      case "Announcements":   return <Announcements C={C} role={role} user={user}/>;
      case "Settings":        return <Settings role={role} user={user} onLogout={onLogout} C={C}/>;
      default:                return <TeacherDashboard C={C} user={user}/>;
    }
  };

  const userInitials = user?.name ? user.name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase() : (isStudent?"AK": isAdmin?"AD":"RS");
  const userName     = user?.name || (isStudent ? "Student" : isAdmin ? "Admin" : "Teacher");
  const userSub      = isStudent
    ? (user?.department && user?.year ? `${user.department} · ${user.year}` : "CSE · 3rd Year")
    : isAdmin ? "System Administrator"
    : (user?.department || "Computer Science");
  const avatarBg = isStudent
    ? "linear-gradient(135deg,#4ecdc4,#2d9e97)"
    : isAdmin ? "linear-gradient(135deg,#a78bfa,#7c3aed)"
    : "linear-gradient(135deg,#e8b96a,#c4973a)";

  const portalColor  = isStudent ? C.teal   : isAdmin ? C.purple : C.gold;
  const portalDim    = isStudent ? C.tealDim: isAdmin ? C.purpleDim : C.goldDim;
  const portalBorder = isStudent ? C.tealDim: isAdmin ? C.purpleDim : C.goldMid;
  const portalIcon   = isStudent ? "🎓"     : isAdmin ? "🛡️" : "📚";
  const portalLabel  = isStudent ? "Student Portal" : isAdmin ? "Admin Portal" : "Teacher Portal";
  const badgeLabel   = isStudent ? (semester || user?.year || "Sem") : isAdmin ? "Admin" : "AY 25–26";

  return (
    <>
      {showSemSelector && isStudent && (
        <SemSelector user={user} C={C} onSelect={(sem) => { setSemester(sem); setShowSemSelector(false); }}/>
      )}

      <style>{`
        ${FONTS_IMPORT}
        *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
        body { background:${C.bg}; color:${C.text}; transition: background 0.3s, color 0.3s; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-thumb { background:${C.surface2}; border-radius:3px; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .stat-card { animation: fadeUp 0.5s ease both; }
        .nav-item:hover { background:${C.surface2} !important; color:${C.text} !important; }
        .list-row:hover { border-color:${C.goldMid} !important; transition:border 0.2s; }
      `}</style>

      <div style={{ display:"flex", height:"100vh", fontFamily:body, background:C.bg, color:C.text, overflow:"hidden", transition:"background 0.3s" }}>

        {/* ── Sidebar ── */}
        <aside style={{ width:234, background:C.surface, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", flexShrink:0, position:"relative", overflow:"hidden", transition:"background 0.3s" }}>
          <div style={{ position:"absolute", top:-80, left:-80, width:250, height:250, background:"radial-gradient(circle,rgba(232,185,106,0.08) 0%,transparent 70%)", pointerEvents:"none" }}/>

          <div style={{ padding:"24px 22px 18px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:8, background: C.btnPrimary, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:font, fontWeight:700, fontSize:16, color: C.btnText, boxShadow: C.boxShadow, flexShrink:0 }}>E</div>
            <span style={{ fontFamily:font, fontSize:18, fontWeight:600, color:C.text }}>Edu<span style={{ color:C.gold }}>Track</span></span>
          </div>

          <div style={{ margin:"14px 14px 4px", padding:"8px 12px", background:portalDim, borderRadius:9, border:`1px solid ${portalBorder}`, display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:16 }}>{portalIcon}</span>
            <span style={{ fontSize:12, fontWeight:500, color:portalColor }}>{portalLabel}</span>
          </div>

          <div style={{ padding:"10px 12px", flex:1, overflowY:"auto" }}>
            {Array.from(new Set(navItems.map(n=>n.section))).map(section => {
              const items = navItems.filter(n=>n.section===section);
              if (!items.length) return null;
              return (
                <div key={section}>
                  <div style={{ fontSize:10, fontWeight:500, letterSpacing:"0.12em", textTransform:"uppercase", color:C.textDim, padding:"0 10px", marginBottom:6, marginTop:14 }}>{section}</div>
                  {items.map(n => (
                    <div key={n.label} className="nav-item" onClick={()=>setActive(n.label)}
                      style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 12px", borderRadius:9, cursor:"pointer", marginBottom:2, fontSize:"13.5px", fontWeight:active===n.label?500:400, color:active===n.label?C.gold:C.textMuted, background:active===n.label?C.goldDim:"transparent", position:"relative", transition:"all 0.2s" }}>
                      {active===n.label && <div style={{ position:"absolute", left:0, top:"25%", height:"50%", width:3, background:C.gold, borderRadius:"0 3px 3px 0" }}/>}
                      <span style={{ width:16, textAlign:"center", fontSize:14, flexShrink:0 }}>{n.icon}</span>
                      {n.label}
                      {n.badge && <span style={{ marginLeft:"auto", background:C.rose, color:"white", fontSize:10, fontWeight:600, padding:"1px 6px", borderRadius:20 }}>{n.badge}</span>}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <div style={{ margin:12, padding:"12px 14px", background:C.surface2, borderRadius:12, border:`1px solid ${C.border}`, display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:avatarBg, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:600, fontSize:12, color: C.btnText, flexShrink:0 }}>{userInitials}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, fontWeight:500, color:C.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{userName}</div>
              <div style={{ fontSize:11, color:C.textMuted }}>{userSub}</div>
            </div>
            <button onClick={onLogout} title="Sign out" style={{ background:"none", border:"none", cursor:"pointer", fontSize:16, color:C.textDim, flexShrink:0 }}>↩</button>
          </div>
        </aside>

        {/* ── Main ── */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <div style={{ padding:"16px 28px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", background:C.surface, flexShrink:0, transition:"background 0.3s" }}>
            <div>
              <h1 style={{ fontFamily:font, fontSize:21, fontWeight:600, color:C.text }}>{active}</h1>
              <p style={{ fontSize:12.5, color:C.textMuted, marginTop:2 }}>
                {isStudent
                  ? `${semester || ""} · ${user?.year || ""} · ${user?.department || "CSE"}`
                  : isAdmin
                  ? `System Administrator · EduTrack`
                  : `Academic Year 2025–26 · ${user?.department || "Computer Science"}`}
              </p>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, background:C.surface2, border:`1px solid ${C.border}`, borderRadius:9, padding:"7px 14px", fontSize:13, color:C.textMuted }}>
                🔍 &nbsp;
                <input placeholder="Search pages…" value={search} onChange={e=>setSearch(e.target.value)}
                  onKeyDown={e => { if (e.key==="Enter") { const match=navItems.find(n=>n.label.toLowerCase().includes(search.toLowerCase())); if(match){setActive(match.label);setSearch("");} }}}
                  style={{ background:"transparent", border:"none", outline:"none", fontSize:13, color:C.text, fontFamily:body, width:140 }}/>
              </div>
              {/* Theme Toggle */}
              <ThemeToggle/>
              <div style={{ padding:"6px 14px", borderRadius:9, background:portalDim, border:`1px solid ${portalBorder}`, fontSize:12, fontWeight:500, color:portalColor, fontFamily:mono }}>
                {badgeLabel}
              </div>
            </div>
          </div>

          <div style={{ flex:1, overflowY:"auto", padding:"24px 28px", background:C.bg, transition:"background 0.3s" }}>
            {getPage()}
          </div>
        </div>
      </div>
    </>
  );
}
