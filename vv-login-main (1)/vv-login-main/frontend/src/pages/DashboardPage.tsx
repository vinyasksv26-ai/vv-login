import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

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
    const stringValue = (key: string) => typeof user[key] === "string" ? user[key] as string : undefined;
    const booleanValue = (key: string) => typeof user[key] === "boolean" ? user[key] as boolean : undefined;
    const stringArrayValue = (key: string) => Array.isArray(user[key]) && user[key].every((item) => typeof item === "string")
      ? user[key] as string[]
      : undefined;
    return {
      id: stringValue("id"),
      registrationId: stringValue("registrationId"),
      name: stringValue("name") ?? "",
      email: parsed.email,
      phoneNumber: stringValue("phoneNumber"),
      collegeName: stringValue("collegeName"),
      usn: stringValue("usn"),
      department: stringValue("department"),
      firstName: stringValue("firstName"),
      middleName: stringValue("middleName"),
      lastName: stringValue("lastName"),
      fatherName: stringValue("fatherName"),
      motherName: stringValue("motherName"),
      dateOfBirth: stringValue("dateOfBirth"),
      gender: stringValue("gender"),
      whatsappNumber: stringValue("whatsappNumber"),
      bloodGroup: stringValue("bloodGroup"),
      degree: stringValue("degree"),
      semester: stringValue("semester"),
      academicYear: stringValue("academicYear"),
      admissionYear: stringValue("admissionYear"),
      graduationYear: stringValue("graduationYear"),
      cgpa: stringValue("cgpa"),
      section: stringValue("section"),
      classRepresentative: booleanValue("classRepresentative"),
      technicalInterests: stringArrayValue("technicalInterests"),
      programmingLanguages: stringValue("programmingLanguages"),
      technicalSkills: stringValue("technicalSkills"),
      previousProjects: stringValue("previousProjects"),
      internshipExperience: stringValue("internshipExperience"),
      certifications: stringValue("certifications"),
      hackathons: stringValue("hackathons"),
      workshops: stringValue("workshops"),
      githubProfile: stringValue("githubProfile"),
      linkedinProfile: stringValue("linkedinProfile"),
      portfolioWebsite: stringValue("portfolioWebsite"),
      careerDomain: stringValue("careerDomain"),
      dreamJobRole: stringValue("dreamJobRole"),
      preferredJobLocation: stringValue("preferredJobLocation"),
      interestedInInternship: booleanValue("interestedInInternship"),
      interestedInPlacementTraining: booleanValue("interestedInPlacementTraining"),
      higherStudiesInterest: booleanValue("higherStudiesInterest"),
      careerPath: stringValue("careerPath"),
      address: stringValue("address"),
      city: stringValue("city"),
      state: stringValue("state"),
      pinCode: stringValue("pinCode"),
      emergencyContact: stringValue("emergencyContact"),
      additionalInfo: stringValue("additionalInfo"),
      profilePhoto: stringValue("profilePhoto"),
      resume: stringValue("resume"),
      studentIdCard: stringValue("studentIdCard"),
      hasResume: booleanValue("hasResume"),
      hasStudentIdCard: booleanValue("hasStudentIdCard"),
    };
  } catch {
    return null;
  }
}

function saveUser(user: ApiUser) {
  localStorage.setItem("vvUser", JSON.stringify({
    ...user,
    resume: undefined,
    studentIdCard: undefined,
  }));
}

function formatDetail(value: string | string[] | boolean | undefined): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : "Not provided";
  return value || "Not provided";
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const editDialog = useRef<HTMLDialogElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const profileMenu = useRef<HTMLDetailsElement>(null);
  const [user, setUser] = useState<ApiUser | null>(() => {
    const routeUser = (location.state as { user?: ApiUser } | null)?.user;
    return routeUser ?? readUser();
  });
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
      const updatedUser = { ...user, ...result.user };
      setUser(updatedUser);
      saveUser(updatedUser);
      navigate(location.pathname, {
        replace: true,
        state: { user: updatedUser },
      });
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
  const personalDetails = [
    { label: "First name", value: user.firstName },
    { label: "Middle name", value: user.middleName },
    { label: "Last name", value: user.lastName },
    { label: "Father's name", value: user.fatherName },
    { label: "Mother's name", value: user.motherName },
    { label: "Date of birth", value: user.dateOfBirth },
    { label: "Gender", value: user.gender },
    { label: "Email address", value: user.email },
    { label: "Phone number", value: user.phoneNumber },
    { label: "WhatsApp number", value: user.whatsappNumber },
    { label: "Blood group", value: user.bloodGroup },
  ];
  const academicDetails = [
    { label: "Registration ID", value: user.registrationId },
    { label: "USN", value: user.usn },
    { label: "College", value: user.collegeName },
    { label: "Department", value: user.department },
    { label: "Degree", value: user.degree },
    { label: "Semester", value: user.semester },
    { label: "Academic year", value: user.academicYear },
    { label: "Admission year", value: user.admissionYear },
    { label: "Graduation year", value: user.graduationYear },
    { label: "CGPA / percentage", value: user.cgpa },
    { label: "Section", value: user.section },
    { label: "Class representative", value: user.classRepresentative },
  ];
  const experienceDetails = [
    { label: "Programming languages", value: user.programmingLanguages },
    { label: "Technical skills", value: user.technicalSkills },
    { label: "Previous projects", value: user.previousProjects },
    { label: "Internship experience", value: user.internshipExperience },
    { label: "Certifications", value: user.certifications },
    { label: "Hackathons", value: user.hackathons },
    { label: "Workshops", value: user.workshops },
    { label: "GitHub profile", value: user.githubProfile },
    { label: "LinkedIn profile", value: user.linkedinProfile },
    { label: "Portfolio website", value: user.portfolioWebsite },
  ];
  const careerDetails = [
    { label: "Technical interests", value: user.technicalInterests },
    { label: "Career domain", value: user.careerDomain },
    { label: "Dream job role", value: user.dreamJobRole },
    { label: "Preferred job location", value: user.preferredJobLocation },
    { label: "Interested in internship", value: user.interestedInInternship },
    { label: "Interested in placement training", value: user.interestedInPlacementTraining },
    { label: "Interested in higher studies", value: user.higherStudiesInterest },
    { label: "Career path", value: user.careerPath },
  ];
  const additionalDetails = [
    { label: "Address", value: user.address },
    { label: "City", value: user.city },
    { label: "State", value: user.state },
    { label: "PIN code", value: user.pinCode },
    { label: "Emergency contact", value: user.emergencyContact },
    { label: "Additional information", value: user.additionalInfo },
  ];
  const detailGroups = [
    { title: "Personal information", details: personalDetails },
    { title: "Academic information", details: academicDetails },
    { title: "Skills & experience", details: experienceDetails },
    { title: "Career preferences", details: careerDetails },
    { title: "Additional information", details: additionalDetails },
  ];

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
          <div className="welcome-copy">
            <p className="eyebrow">Student dashboard</p>
            <h1>Welcome{user.name ? `, ${user.name}` : ""}</h1>
            <p>Your complete profile and uploaded documents are shown below.</p>
            {user.registrationId && <span className="welcome-registration-id">{user.registrationId}</span>}
          </div>
          <div className="dashboard-profile-photo">
            {user.profilePhoto ? (
              <img src={user.profilePhoto} alt={`${displayName}'s profile`} />
            ) : (
              <span aria-label="No profile photo uploaded">{displayName.charAt(0).toUpperCase()}</span>
            )}
          </div>
        </section>
        {detailGroups.map((group) => (
          <section className="content-card" key={group.title}>
            <div className="section-heading"><div><p className="eyebrow">Profile</p><h2>{group.title}</h2></div></div>
            <dl className="account-details">
              {group.details.map((detail) => (
                <div key={detail.label}><dt>{detail.label}</dt><dd>{formatDetail(detail.value)}</dd></div>
              ))}
            </dl>
          </section>
        ))}
        <section className="content-card" aria-labelledby="uploadsHeading">
          <div className="section-heading"><div><p className="eyebrow">Files</p><h2 id="uploadsHeading">Uploaded documents</h2></div></div>
          <dl className="account-details">
            <div>
              <dt>Resume</dt>
              <dd>{user.resume ? <a href={user.resume} download="resume.pdf">Download resume</a> : user.hasResume ? "Sign in again to load saved resume" : "Not uploaded"}</dd>
            </div>
            <div>
              <dt>Student ID card</dt>
              <dd>{user.studentIdCard ? <a href={user.studentIdCard} download="student-id-card">View or download ID card</a> : user.hasStudentIdCard ? "Sign in again to load saved ID card" : "Not uploaded"}</dd>
            </div>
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
