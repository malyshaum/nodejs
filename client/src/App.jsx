import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import "./App.css";

const apiBase = import.meta.env.VITE_API_BASE || "http://localhost:3000";
const TOKEN_KEY = "sms_token";
const USER_KEY = "sms_user";

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${apiBase}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : null;
  return { ok: res.ok, status: res.status, data };
}

function Section({ title, children, subtitle }) {
  return (
    <section className="card">
      <div className="card-header">
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

function AuthGate({ token, children }) {
  if (!token) {
    return (
      <div className="gate">
        <h2>Login required</h2>
        <p>Please login to access this page.</p>
        <NavLink className="button" to="/login">Go to Login</NavLink>
      </div>
    );
  }
  return children;
}

export default function App() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [output, setOutput] = useState("Ready");

  const authHeaderHint = useMemo(() => {
    return token ? `Bearer ${token}` : "(empty)";
  }, [token]);

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedToken) setToken(savedToken);
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  const [registerForm, setRegisterForm] = useState({
    name: "",
    surname: "",
    email: "",
    password: "",
    role: "student",
  });

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [studentForm, setStudentForm] = useState({
    name: "",
    age: "",
    group: "",
    userId: "",
  });

  const [studentId, setStudentId] = useState("");
  const [studentPatch, setStudentPatch] = useState({ name: "", age: "", group: "", userId: "" });
  const [groupId, setGroupId] = useState("");
  const [replacePayload, setReplacePayload] = useState("[]");

  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    const res = await request("/api/auth/register", { method: "POST", body: registerForm });
    const outputData = { register: res };

    if (res.ok && res.data?.id) {
      setStudentForm(prev => ({ ...prev, userId: res.data.id }));
      const loginRes = await request("/api/auth/login", {
        method: "POST",
        body: { email: registerForm.email, password: registerForm.password },
      });
      outputData.login = loginRes;

      if (loginRes.ok) {
        setToken(loginRes.data.token);
        setUser(loginRes.data.user);
        setStudentForm(prev => ({ ...prev, userId: loginRes.data.user.id }));
        setOutput(JSON.stringify(outputData, null, 2));
        navigate("/students");
        return;
      }

      navigate("/login");
    }

    setOutput(JSON.stringify(outputData, null, 2));
  }

  async function handleLogin(e) {
    e.preventDefault();
    const res = await request("/api/auth/login", { method: "POST", body: loginForm });
    setOutput(JSON.stringify(res, null, 2));
    if (res.ok) {
      setToken(res.data.token);
      setUser(res.data.user);
      setStudentForm(prev => ({ ...prev, userId: res.data.user.id }));
      navigate("/students");
    }
  }

  function handleLogout() {
    setToken("");
    setUser(null);
    setOutput("Logged out");
    navigate("/login");
  }

  async function getStudents() {
    const res = await request("/api/students", { token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function createStudent(e) {
    e.preventDefault();
    const payload = {
      name: studentForm.name,
      age: Number(studentForm.age),
      group: Number(studentForm.group),
      userId: studentForm.userId,
    };
    const res = await request("/api/students", { method: "POST", body: payload, token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function replaceStudents(e) {
    e.preventDefault();
    let parsed = [];
    try {
      parsed = JSON.parse(replacePayload);
    } catch (err) {
      setOutput("Replace payload must be valid JSON array");
      return;
    }
    const res = await request("/api/students", { method: "PUT", body: parsed, token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function getStudentById() {
    const res = await request(`/api/students/${studentId}`, { token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function patchStudent(e) {
    e.preventDefault();
    const payload = {};
    if (studentPatch.name) payload.name = studentPatch.name;
    if (studentPatch.age) payload.age = Number(studentPatch.age);
    if (studentPatch.group) payload.group = Number(studentPatch.group);
    if (studentPatch.userId) payload.userId = studentPatch.userId;

    const res = await request(`/api/students/${studentId}`, {
      method: "PATCH",
      body: payload,
      token,
    });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function deleteStudent() {
    const res = await request(`/api/students/${studentId}`, { method: "DELETE", token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function getByGroup() {
    const res = await request(`/api/students/group/${groupId}`, { token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function getAverageAge() {
    const res = await request("/api/students/average-age", { token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function backupStart() {
    const res = await request("/api/backup/start", { method: "POST", token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function backupStop() {
    const res = await request("/api/backup/stop", { method: "POST", token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function backupStatus() {
    const res = await request("/api/backup/status", { token });
    setOutput(JSON.stringify(res, null, 2));
  }

  async function loadStatus() {
    const res = await request("/status", { token });
    setOutput(JSON.stringify(res, null, 2));
  }

  return (
    <div className="layout">
      <header className="hero">
        <div>
          <p className="kicker">Students Platform</p>
          <h1>Unified Control Room</h1>
          <p className="subtitle">Manage auth, students, backups, and monitoring from one place.</p>
        </div>
        <div className="token-box">
          <div className="label">Session</div>
          <code>{authHeaderHint}</code>
          <div className="user-line">
            {user ? `${user.name} ${user.surname} (${user.role})` : "No user"}
          </div>
          {token ? (
            <button className="ghost" onClick={handleLogout}>Logout</button>
          ) : null}
        </div>
      </header>

      <nav className="nav">
        <NavLink className="nav-link" to="/login">Login</NavLink>
        <NavLink className="nav-link" to="/register">Register</NavLink>
        <NavLink className="nav-link" to="/students">Students</NavLink>
        <NavLink className="nav-link" to="/backup">Backup</NavLink>
        <NavLink className="nav-link" to="/monitoring">Monitoring</NavLink>
      </nav>

      <main className="main">
        <Routes>
          <Route
            path="/login"
            element={
              <Section title="Login" subtitle="Access your account">
                <form className="stack" onSubmit={handleLogin}>
                  <input
                    placeholder="Email"
                    value={loginForm.email}
                    onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                  />
                  <input
                    placeholder="Password"
                    type="password"
                    value={loginForm.password}
                    onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                  />
                  <button type="submit">Login</button>
                </form>
              </Section>
            }
          />

          <Route
            path="/register"
            element={
              <Section title="Register" subtitle="Create a new account">
                <form className="stack" onSubmit={handleRegister}>
                  <div className="row">
                    <input
                      placeholder="Name"
                      value={registerForm.name}
                      onChange={e => setRegisterForm({ ...registerForm, name: e.target.value })}
                    />
                    <input
                      placeholder="Surname"
                      value={registerForm.surname}
                      onChange={e => setRegisterForm({ ...registerForm, surname: e.target.value })}
                    />
                  </div>
                  <input
                    placeholder="Email"
                    value={registerForm.email}
                    onChange={e => setRegisterForm({ ...registerForm, email: e.target.value })}
                  />
                  <input
                    placeholder="Password"
                    type="password"
                    value={registerForm.password}
                    onChange={e => setRegisterForm({ ...registerForm, password: e.target.value })}
                  />
                  <select
                    value={registerForm.role}
                    onChange={e => setRegisterForm({ ...registerForm, role: e.target.value })}
                  >
                    <option value="student">student</option>
                    <option value="teacher">teacher</option>
                    <option value="admin">admin</option>
                  </select>
                  <button type="submit">Register</button>
                </form>
              </Section>
            }
          />

          <Route
            path="/students"
            element={
              <AuthGate token={token}>
                <Section title="Students" subtitle="CRUD operations and analytics.">
                  <div className="stack">
                    <button onClick={getStudents}>Get All</button>
                    <div className="row">
                      <input
                        placeholder="Student ID"
                        value={studentId}
                        onChange={e => setStudentId(e.target.value)}
                      />
                      <button onClick={getStudentById}>Get By ID</button>
                      <button onClick={deleteStudent}>Delete</button>
                    </div>
                  </div>

                  <form className="stack" onSubmit={createStudent}>
                    <div className="row">
                      <input
                        placeholder="Name"
                        value={studentForm.name}
                        onChange={e => setStudentForm({ ...studentForm, name: e.target.value })}
                      />
                      <input
                        placeholder="Age"
                        value={studentForm.age}
                        onChange={e => setStudentForm({ ...studentForm, age: e.target.value })}
                      />
                      <input
                        placeholder="Group"
                        value={studentForm.group}
                        onChange={e => setStudentForm({ ...studentForm, group: e.target.value })}
                      />
                    </div>
                    <input
                      placeholder="User ID (UUID)"
                      value={studentForm.userId}
                      onChange={e => setStudentForm({ ...studentForm, userId: e.target.value })}
                    />
                    <button type="submit">Create Student</button>
                  </form>

                  <form className="stack" onSubmit={patchStudent}>
                    <div className="row">
                      <input
                        placeholder="Patch name"
                        value={studentPatch.name}
                        onChange={e => setStudentPatch({ ...studentPatch, name: e.target.value })}
                      />
                      <input
                        placeholder="Patch age"
                        value={studentPatch.age}
                        onChange={e => setStudentPatch({ ...studentPatch, age: e.target.value })}
                      />
                      <input
                        placeholder="Patch group"
                        value={studentPatch.group}
                        onChange={e => setStudentPatch({ ...studentPatch, group: e.target.value })}
                      />
                    </div>
                    <input
                      placeholder="Patch userId"
                      value={studentPatch.userId}
                      onChange={e => setStudentPatch({ ...studentPatch, userId: e.target.value })}
                    />
                    <button type="submit">Patch Student</button>
                  </form>

                  <div className="row">
                    <input
                      placeholder="Group ID"
                      value={groupId}
                      onChange={e => setGroupId(e.target.value)}
                    />
                    <button onClick={getByGroup}>Get By Group</button>
                    <button onClick={getAverageAge}>Average Age</button>
                  </div>

                  <form className="stack" onSubmit={replaceStudents}>
                    <textarea
                      rows="4"
                      placeholder='Replace JSON array, e.g. [{"id":"1","name":"Alex","age":20,"group":1,"userId":"..."}]'
                      value={replacePayload}
                      onChange={e => setReplacePayload(e.target.value)}
                    />
                    <button type="submit">Replace Students</button>
                  </form>
                </Section>
              </AuthGate>
            }
          />

          <Route
            path="/backup"
            element={
              <AuthGate token={token}>
                <Section title="Backup" subtitle="Admin only. Control background backup.">
                  <div className="row">
                    <button onClick={backupStart}>Start</button>
                    <button onClick={backupStop}>Stop</button>
                    <button onClick={backupStatus}>Status</button>
                  </div>
                </Section>
              </AuthGate>
            }
          />

          <Route
            path="/monitoring"
            element={
              <AuthGate token={token}>
                <Section title="Monitoring & Docs" subtitle="Admin/teacher only.">
                  <div className="stack">
                    <button onClick={loadStatus}>Load /status</button>
                    <a href={`${apiBase}/api/docs`} target="_blank" rel="noreferrer">Open Swagger UI</a>
                  </div>
                </Section>
              </AuthGate>
            }
          />

          <Route
            path="*"
            element={
              <Section title="Welcome" subtitle="Choose an action from the menu">
                <div className="stack">
                  <p>This client works with all server endpoints.</p>
                  <NavLink className="button" to="/login">Login</NavLink>
                </div>
              </Section>
            }
          />
        </Routes>

        <Section title="Response">
          <pre className="output">{output}</pre>
        </Section>
      </main>
    </div>
  );
}
