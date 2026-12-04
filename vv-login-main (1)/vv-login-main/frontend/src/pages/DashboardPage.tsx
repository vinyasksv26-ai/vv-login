import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import type {
  ApiResponse,
  ApiUser,
  DeleteAccountBody,
  UpdateAccountBody,
} from "../../../shared/types";
import { apiUrl, readApiResponse } from "../api";

function readUser(): ApiUser | null {
  const savedUser = localStorage.getItem("vvUser");
  if (!savedUser) return null;

  try {
    const parsed: unknown = JSON.parse(savedUser);
    if (typeof parsed !== "object" || parsed === null || !("email" in parsed) || typeof parsed.email !== "string") return null;
    const user = parsed as Record<string, unknown>;
    return {
      id: typeof user.id === "string" ? user.id : undefined,
      registrationId: typeof user.registrationId === "string" ? user.registrationId : undefined,
      name: typeof user.name === "string" ? user.name : "",
      email: parsed.email,
      phoneNumber: typeof user.phoneNumber === "string" ? user.phoneNumber : "",
      collegeName: typeof user.collegeName === "string" ? user.collegeName : "",
      usn: typeof user.usn === "string" ? user.usn : "",
      department: typeof user.department === "string" ? user.department : "",
    };
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const editDialog = useRef<HTMLDialogElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const [user, setUser] = useState<ApiUser | null>(() => readUser());
  const [editMessage, setEditMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCollege, setEditCollege] = useState("");
  const [editUsn, setEditUsn] = useState("");
  const [editDepartment, setEditDepartment] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");

  useEffect(() => {
    if (!user) {
      localStorage.removeItem("vvUser");
      navigate("/index.html", { replace: true });
    }
  }, [navigate, user]);

  if (!user) return null;

  function openEditProfile() {
    setEditName(user?.name ?? "");
    setEditEmail(user?.email ?? "");
    setEditPhone(user?.phoneNumber ?? "");
    setEditCollege(user?.collegeName ?? "");
    setEditUsn(user?.usn ?? "");
    setEditDepartment(user?.department ?? "");
    setCurrentPassword("");
    setEditMessage("");
    if (profileMenu.current) profileMenu.current.open = false;
    editDialog.current?.showModal();
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setEditMessage("");
    const body: UpdateAccountBody = {
      currentEmail: user.email,
      password: currentPassword,
      name: editName.trim(),
      email: editEmail.trim(),
      phoneNumber: editPhone.trim(),
      collegeName: editCollege.trim(),
      usn: editUsn.trim(),
      department: editDepartment.trim(),
    };
    try {
      const response = await fetch(apiUrl("/api/account"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await readApiResponse(response);
      if (!response.ok) {
        setEditMessage(result.message || "Could not update the profile. Please try again.");
        return;
      }
      if (!result.user) {
        setEditMessage("The server did not return updated profile details.");
        return;
      }
      setUser(result.user);
      localStorage.setItem("vvUser", JSON.stringify(result.user));
      editDialog.current?.close();
    } catch {
      setEditMessage("The connection failed before the profile update could be confirmed. Refresh the dashboard to check your saved profile.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setDeleting(true);
    setDeleteMessage("");
    const body: DeleteAccountBody = { email: user.email, password: deletePassword };
    try {
      const response = await fetch(apiUrl("/api/account"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: ApiResponse = await readApiResponse(response);
      if (!response.ok) {
        setDeleteMessage(result.message || "Could not delete the account. Please try again.");
        return;
      }
      localStorage.removeItem("vvUser");
      localStorage.removeItem("vvRememberedEmail");
      navigate("/index.html?accountDeleted=1", { replace: true });
    } catch {
      setDeleteMessage("The connection failed before deletion could be confirmed. Check whether the account still exists before retrying.");
    } finally {
      setDeleting(false);
      setDeletePassword("");
    }
  }

  const displayName = user.name || "Profile";

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="brand" to="/dashboard.html" aria-label="Student Portal dashboard"><span className="brand-mark" aria-hidden="true">S</span><span>Student Portal</span></Link>
        <details ref={profileMenu} className="profile-menu">
          <summary className="profile-menu-trigger" aria-label="Open profile menu">
            <span className="profile-avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
            <span>{user.name || "Profile"}</span><span className="profile-chevron" aria-hidden="true"></span>
          </summary>
          <div className="profile-dropdown">
            <div className="profile-dropdown-info"><strong>{displayName}</strong><span>{user.email}</span></div>
            <div className="profile-dropdown-actions">
              <button type="button" onClick={openEditProfile}>Edit profile</button>
              <button type="button" onClick={() => { localStorage.removeItem("vvUser"); navigate("/index.html"); }}>Log out</button>
            </div>
          </div>
        </details>
      </header>

      <main className="dashboard">
        <section className="welcome-panel">
          <p className="eyebrow">Student dashboard</p>
          <h1>Welcome{user.name ? `, ${user.name}` : ""}</h1>
          <p>Your account information is shown below.</p>
        </section>
        <section className="content-card" aria-labelledby="accountHeading">
          <div className="section-heading"><div><p className="eyebrow">Profile</p><h2 id="accountHeading">Account information</h2></div><span className="account-badge">Signed in</span></div>
          <dl className="account-details">
            <div><dt>Full name</dt><dd>{user.name || "Not provided"}</dd></div>
            <div><dt>Registration ID</dt><dd>{user.registrationId || "Not provided"}</dd></div>
            <div><dt>Email address</dt><dd>{user.email || "Not provided"}</dd></div>
            <div><dt>Phone number</dt><dd>{user.phoneNumber || "Not provided"}</dd></div>
            <div><dt>College</dt><dd>{user.collegeName || "Not provided"}</dd></div>
            <div><dt>USN</dt><dd>{user.usn || "Not provided"}</dd></div>
            <div><dt>Department</dt><dd>{user.department || "Not provided"}</dd></div>
          </dl>
        </section>
        <section className="content-card" aria-labelledby="nextStepsHeading">
          <p className="eyebrow">Account access</p><h2 id="nextStepsHeading">You are signed in</h2>
          <p className="body-copy">Sign out when you are finished, especially when using a shared device.</p>
        </section>
        <section className="danger-zone" aria-labelledby="dangerZoneHeading">
          <div><h2 id="dangerZoneHeading">Delete your account</h2><p>Permanently remove your account and its stored profile information. This action cannot be undone.</p></div>
          <button className="button button-danger" type="button" onClick={() => { setDeletePassword(""); setDeleteMessage(""); deleteDialog.current?.showModal(); }}>Delete account</button>
        </section>
        <footer className="dashboard-footer">Student Portal</footer>
      </main>

      <dialog ref={editDialog} className="confirmation-dialog edit-profile-dialog" aria-labelledby="editProfileTitle" aria-describedby="editProfileDescription">
        <form className="dialog-content" onSubmit={saveProfile}>
          <p className="eyebrow">Profile settings</p><h2 id="editProfileTitle">Edit profile</h2>
          <p id="editProfileDescription">Update your saved profile information. Confirm with your current password before changes are saved.</p>
          <div className="field-grid">
            <div className="form-field"><label htmlFor="editName">Full name</label><input id="editName" type="text" autoComplete="name" required value={editName} onChange={(event) => setEditName(event.target.value)} /></div>
            <div className="form-field"><label htmlFor="editEmail">Email address</label><input id="editEmail" type="email" autoComplete="email" required value={editEmail} onChange={(event) => setEditEmail(event.target.value)} /></div>
            <div className="form-field"><label htmlFor="editPhone">Phone number</label><input id="editPhone" type="tel" autoComplete="tel" required value={editPhone} onChange={(event) => setEditPhone(event.target.value)} /></div>
            <div className="form-field"><label htmlFor="editCollege">College name</label><input id="editCollege" type="text" autoComplete="organization" required value={editCollege} onChange={(event) => setEditCollege(event.target.value)} /></div>
            <div className="form-field"><label htmlFor="editUsn">USN</label><input id="editUsn" type="text" required value={editUsn} onChange={(event) => setEditUsn(event.target.value)} /></div>
            <div className="form-field"><label htmlFor="editDepartment">Department</label><input id="editDepartment" type="text" required value={editDepartment} onChange={(event) => setEditDepartment(event.target.value)} /></div>
            <div className="form-field field-full"><label htmlFor="editCurrentPassword">Current password</label><input id="editCurrentPassword" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></div>
          </div>
          <p className="status-message error" role="alert" aria-live="assertive">{editMessage}</p>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={() => editDialog.current?.close()}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
          </div>
        </form>
      </dialog>

      <dialog ref={deleteDialog} className="confirmation-dialog" aria-labelledby="deleteDialogTitle" aria-describedby="deleteDialogDescription">
        <form className="dialog-content" onSubmit={deleteAccount}>
          <p className="eyebrow">Permanent action</p><h2 id="deleteDialogTitle">Delete your account?</h2>
          <p id="deleteDialogDescription">Your account and all stored profile data will be permanently deleted. This cannot be undone. Enter your current password to confirm.</p>
          <div className="form-field"><label htmlFor="dashboardDeletePassword">Current password</label><input id="dashboardDeletePassword" type="password" autoComplete="current-password" required value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} /></div>
          <p className="status-message error" role="alert" aria-live="assertive">{deleteMessage}</p>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={() => deleteDialog.current?.close()}>Cancel</button>
            <button className="button button-danger" type="submit" disabled={deleting}>{deleting ? "Deleting..." : "Delete account"}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
