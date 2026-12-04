import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { Link } from "react-router-dom";

import type { ApiResponse, SignupBody } from "../../../shared/types";
import { apiUrl } from "../api";

type Option = { label: string; value: string };
type FieldProps = {
  id: string;
  name?: string;
  label: string;
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  required?: boolean;
  placeholder?: string;
  accept?: string;
  note?: string;
  autoComplete?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  min?: number;
  max?: number;
  options?: Option[];
  textarea?: boolean;
  rows?: number;
  full?: boolean;
};

const departments = [
  "Computer Science and Engineering",
  "Information Science and Engineering",
  "Electronics and Communication Engineering",
  "Electrical and Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Artificial Intelligence and Machine Learning",
  "Artificial Intelligence and Data Science",
].map((label) => ({ label, value: label }));

const technicalInterests = [
  "Full Stack Web Development", "Artificial Intelligence", "Machine Learning",
  "Data Science", "Cybersecurity", "Cloud Computing", "DevOps", "App Development",
  "Java Development", "Python Development", "UI/UX Design", "Blockchain",
  "Internet of Things (IoT)", "Competitive Programming", "Software Testing",
  "Data Structures and Algorithms",
];

const steps = [
  "Personal Details", "Academic Details", "Technical Interests", "Skills & Experience",
  "Career Preferences", "Additional Information", "Review & Submit",
];

function Field({
  id, name, label, type = "text", required, placeholder, accept, note,
  autoComplete, inputMode, min, max, options, textarea, rows = 2, full,
}: FieldProps) {
  return (
    <div className={`form-field${full ? " field-full" : ""}`}>
      <label htmlFor={id}>{label}{required && <> <span>*</span></>}</label>
      {textarea ? (
        <textarea id={id} name={name ?? id} rows={rows} placeholder={placeholder} required={required} />
      ) : options ? (
        <select id={id} name={name ?? id} required={required} defaultValue="">
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : (
        <input
          id={id}
          name={name ?? id}
          type={type}
          required={required}
          placeholder={placeholder}
          accept={accept}
          autoComplete={autoComplete}
          inputMode={inputMode}
          min={min}
          max={max}
        />
      )}
      {note && <p className="field-note">{note}</p>}
    </div>
  );
}

function textOptions(values: string[]): Option[] {
  return values.map((value) => ({ label: value, value }));
}

function booleanOptions(): Option[] {
  return [{ label: "Yes", value: "yes" }, { label: "No", value: "no" }];
}

const uploadRules: Record<string, { types: string[]; maxBytes: number }> = {
  profilePhoto: { types: ["image/jpeg", "image/png", "image/webp"], maxBytes: 1024 * 1024 },
  resume: { types: ["application/pdf"], maxBytes: 2.5 * 1024 * 1024 },
  studentIdCard: {
    types: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    maxBytes: 2 * 1024 * 1024,
  },
};

function readFormText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function booleanValue(value: string): boolean | undefined {
  if (value === "yes") return true;
  if (value === "no") return false;
  return undefined;
}

function readOptionalFile(form: HTMLFormElement, id: string): Promise<string | undefined> {
  const file = (form.elements.namedItem(id) as HTMLInputElement | null)?.files?.[0];
  if (!file) return Promise.resolve(undefined);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected file could not be read."));
    });
    reader.addEventListener("error", () => reject(reader.error ?? new Error("The selected file could not be read.")));
    reader.readAsDataURL(file);
  });
}

export default function RegisterPage() {
  const formRef = useRef<HTMLFormElement>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [highestStep, setHighestStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    document.body.classList.add("registration-page");
    return () => document.body.classList.remove("registration-page");
  }, []);

  function showMessage(text: string, success = false) {
    setMessage(text);
    setIsSuccess(success);
  }

  function validateStep(index: number): boolean {
    const form = formRef.current;
    const step = form?.querySelectorAll<HTMLFieldSetElement>(".registration-step")[index];
    if (!form || !step) return false;

    for (const input of step.querySelectorAll<HTMLInputElement>('input[type="file"]')) {
      const file = input.files?.[0];
      const rule = uploadRules[input.id];
      if (!file || !rule) {
        input.setCustomValidity("");
      } else if (!rule.types.includes(file.type)) {
        input.setCustomValidity("Choose a supported file type.");
      } else if (file.size > rule.maxBytes) {
        input.setCustomValidity("This file is larger than the allowed size.");
      } else {
        input.setCustomValidity("");
      }
    }

    const password = form.elements.namedItem("password") as HTMLInputElement | null;
    const confirmPassword = form.elements.namedItem("confirmPassword") as HTMLInputElement | null;
    if (password && confirmPassword) {
      confirmPassword.setCustomValidity(
        confirmPassword.value === password.value ? "" : "Passwords do not match."
      );
    }

    const invalid = Array.from(step.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea"))
      .find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      showMessage("Please check the highlighted fields before continuing.");
      return false;
    }
    showMessage("");
    return true;
  }

  function changeStep(index: number) {
    setCurrentStep(index);
    if (index === steps.length - 1) setHighestStep(steps.length - 1);
  }

  function makeReview() {
    const form = formRef.current;
    const fieldsets = form?.querySelectorAll<HTMLFieldSetElement>(".registration-step");
    if (!fieldsets) return null;

    return Array.from(fieldsets).slice(0, -1).map((fieldset, index) => {
      const details: Array<[string, string]> = [];
      for (const field of fieldset.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")) {
        if (field.type === "password" || field.type === "checkbox" || field.id === "confirmPassword") continue;
        const selected = field instanceof HTMLInputElement && field.type === "file"
          ? field.files?.[0]?.name ?? ""
          : field instanceof HTMLSelectElement && field.value
            ? field.selectedOptions[0]?.textContent?.trim() ?? ""
            : field.value.trim();
        if (!selected) continue;
        const label = fieldset.querySelector<HTMLLabelElement>(`label[for="${field.id}"]`);
        details.push([label?.textContent?.replace("*", "").trim() ?? field.name, selected]);
      }
      if (index === 2) {
        const selectedInterests = Array.from(fieldset.querySelectorAll<HTMLInputElement>('input[name="technicalInterests"]:checked'), (input) => input.value);
        if (selectedInterests.length) details.push(["Selected interests", selectedInterests.join(", ")]);
      }
      return details.length ? (
        <section className="review-section" key={index}>
          <h3>{fieldset.querySelector("legend")?.textContent}</h3>
          <dl className="review-details">
            {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
      ) : null;
    });
  }

  async function buildSignupBody(form: HTMLFormElement): Promise<SignupBody> {
    const data = new FormData(form);
    const firstName = readFormText(data, "firstName");
    const middleName = readFormText(data, "middleName");
    const lastName = readFormText(data, "lastName");
    return {
      name: [firstName, middleName, lastName].filter(Boolean).join(" "),
      firstName,
      middleName,
      lastName,
      fatherName: readFormText(data, "fatherName"),
      motherName: readFormText(data, "motherName"),
      dateOfBirth: readFormText(data, "dateOfBirth"),
      gender: readFormText(data, "gender"),
      email: readFormText(data, "email"),
      phoneNumber: readFormText(data, "phoneNumber"),
      whatsappNumber: readFormText(data, "whatsappNumber"),
      bloodGroup: readFormText(data, "bloodGroup"),
      password: readFormText(data, "password"),
      usn: readFormText(data, "usn"),
      collegeName: readFormText(data, "collegeName"),
      department: readFormText(data, "department"),
      degree: readFormText(data, "degree"),
      semester: readFormText(data, "semester"),
      academicYear: readFormText(data, "academicYear"),
      admissionYear: readFormText(data, "admissionYear"),
      graduationYear: readFormText(data, "graduationYear"),
      cgpa: readFormText(data, "cgpa"),
      section: readFormText(data, "section"),
      classRepresentative: booleanValue(readFormText(data, "classRepresentative")),
      technicalInterests: data.getAll("technicalInterests").filter((value): value is string => typeof value === "string"),
      programmingLanguages: readFormText(data, "programmingLanguages"),
      technicalSkills: readFormText(data, "technicalSkills"),
      previousProjects: readFormText(data, "previousProjects"),
      internshipExperience: readFormText(data, "internshipExperience"),
      certifications: readFormText(data, "certifications"),
      hackathons: readFormText(data, "hackathons"),
      workshops: readFormText(data, "workshops"),
      githubProfile: readFormText(data, "githubProfile"),
      linkedinProfile: readFormText(data, "linkedinProfile"),
      portfolioWebsite: readFormText(data, "portfolioWebsite"),
      careerDomain: readFormText(data, "careerDomain"),
      dreamJobRole: readFormText(data, "dreamJobRole"),
      preferredJobLocation: readFormText(data, "preferredJobLocation"),
      interestedInInternship: booleanValue(readFormText(data, "interestedInInternship")),
      interestedInPlacementTraining: booleanValue(readFormText(data, "interestedInPlacementTraining")),
      higherStudiesInterest: booleanValue(readFormText(data, "higherStudiesInterest")),
      careerPath: readFormText(data, "careerPath"),
      address: readFormText(data, "address"),
      city: readFormText(data, "city"),
      state: readFormText(data, "state"),
      pinCode: readFormText(data, "pinCode"),
      emergencyContact: readFormText(data, "emergencyContact"),
      additionalInfo: readFormText(data, "additionalInfo"),
      profilePhoto: await readOptionalFile(form, "profilePhoto"),
      resume: await readOptionalFile(form, "resume"),
      studentIdCard: await readOptionalFile(form, "studentIdCard"),
    };
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    for (let index = 0; index < steps.length; index += 1) {
      const fieldsets = formRef.current?.querySelectorAll<HTMLFieldSetElement>(".registration-step");
      if (fieldsets) {
        fieldsets.forEach((fieldset, stepIndex) => {
          fieldset.hidden = stepIndex !== index;
        });
      }
      if (!validateStep(index)) {
        changeStep(index);
        return;
      }
    }
    const fieldsets = formRef.current?.querySelectorAll<HTMLFieldSetElement>(".registration-step");
    fieldsets?.forEach((fieldset, index) => {
      fieldset.hidden = index !== currentStep;
    });
    const form = formRef.current;
    if (!form) return;

    setSubmitting(true);
    showMessage("");
    try {
      const body = await buildSignupBody(form);
      const response = await fetch(apiUrl("/api/signup"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 413) {
        showMessage("The server rejected this request as too large. Remove an upload or choose smaller files, then try again.");
        return;
      }
      const parsed: unknown = await response.json();
      if (typeof parsed !== "object" || parsed === null || !("message" in parsed) || typeof parsed.message !== "string") {
        showMessage(`The server returned an unexpected response (HTTP ${response.status}).`);
        return;
      }
      const result = parsed as ApiResponse;
      showMessage(result.message, response.ok);
      if (response.ok) {
        setComplete(true);
        (form.elements.namedItem("password") as HTMLInputElement).value = "";
        (form.elements.namedItem("confirmPassword") as HTMLInputElement).value = "";
      }
    } catch {
      showMessage("Could not connect to the registration server or read an upload. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function goNext() {
    if (validateStep(currentStep)) {
      setHighestStep((step) => Math.max(step, currentStep + 1));
      changeStep(currentStep + 1);
    }
  }

  return (
    <>
      <header className="registration-header">
        <Link className="registration-brand" to="/" aria-label="StudentConnect sign in">
          <svg viewBox="0 0 48 48" aria-hidden="true"><path d="m3 17 21-11 21 11-21 11L3 17Zm8 5v10c7 6 19 6 26 0V22l-13 7-13-7Zm32-1v13h3V19l-3 2Z" /></svg>
          <span>Student<span>Connect</span></span>
        </Link>
        <p>Already have an account? <Link to="/">Sign in</Link></p>
      </header>

      <main className="registration-layout">
        <aside className="registration-hero">
          <p className="registration-kicker"><span aria-hidden="true">✦</span> REGISTER <span>•</span> LEARN <span>•</span> GROW</p>
          <h1>Student<span>Connect</span></h1>
          <h2>Your journey. <span>Our support.</span></h2>
          <p className="registration-hero-copy">Create your student profile and bring your learning, interests, and career goals together in one place.</p>
          <ul className="registration-benefits">
            <li><span aria-hidden="true">✓</span> A profile built around your goals</li>
            <li><span aria-hidden="true">✓</span> Keep your academic details organized</li>
            <li><span aria-hidden="true">✓</span> Explore skills and career interests</li>
          </ul>
          <div className="registration-hero-art" aria-hidden="true"><div className="hero-orbit hero-orbit-one"></div><div className="hero-orbit hero-orbit-two"></div><div className="hero-student-icon"><svg viewBox="0 0 120 120"><path d="M60 12 7 38l53 27 53-27L60 12Z" /><path d="M25 50v27c20 17 50 17 70 0V50L60 68 25 50Z" /><path d="M102 43v32" /></svg><span>YOUR NEXT CHAPTER</span></div></div>
          <div className="hero-caption"><span>01</span><p>Build a better future,<br />one step at a time.</p></div>
        </aside>

        <section className="registration-panel" aria-labelledby="registrationTitle">
          <header className="wizard-heading">
            <div className="wizard-heading-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="11" cy="10" r="5" /><circle cx="23" cy="12" r="4" /><path d="M2 27v-2a9 9 0 0 1 18 0v2H2Zm18-9a7 7 0 0 1 10 6v3h-7" /></svg></div>
            <div><h2 id="registrationTitle">Student Registration</h2><p>Fill in your details to get started</p></div>
          </header>
          <nav className="registration-step-nav" aria-label="Registration steps">
            <ol>
              {steps.map((step, index) => <li key={step} className={index === currentStep ? "is-current" : index < currentStep ? "is-complete" : ""} data-step-indicator={index}>
                <button type="button" data-step-link={index} aria-current={index === currentStep ? "step" : undefined} disabled={index > highestStep} onClick={() => {
                  if (index > currentStep && !validateStep(currentStep)) return;
                  changeStep(index);
                  showMessage("");
                }}><span>{index + 1}</span><small>{step.split(" ")[0]}<br />{step.split(" ").slice(1).join(" ")}</small></button>
              </li>)}
            </ol>
          </nav>
          <div className="wizard-progress" role="progressbar" aria-label="Registration progress" aria-valuemin={1} aria-valuemax={7} aria-valuenow={currentStep + 1}>
            <span style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}></span>
          </div>

          <form ref={formRef} className="registration-form" noValidate onSubmit={submitRegistration}>
            <fieldset className="registration-step" hidden={currentStep !== 0}>
              <legend>Personal information</legend><p className="step-description">Tell us a little about yourself.</p>
              <div className="wizard-grid">
                <Field id="firstName" label="First name" autoComplete="given-name" placeholder="Your first name" required />
                <Field id="middleName" label="Middle name" autoComplete="additional-name" placeholder="Middle name" />
                <Field id="lastName" label="Last name" autoComplete="family-name" placeholder="Your last name" required />
                <Field id="fatherName" label="Father's name" placeholder="Father's full name" required />
                <Field id="motherName" label="Mother's name" placeholder="Mother's full name" />
                <Field id="dateOfBirth" label="Date of birth" type="date" autoComplete="bday" required />
                <Field id="gender" label="Gender" options={textOptions(["Female", "Male", "Non-binary", "Prefer not to say", "Self-describe"])} required />
                <Field id="signupEmail" name="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" required />
                <Field id="signupPhone" name="phoneNumber" label="Mobile number" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required />
                <Field id="whatsappNumber" label="WhatsApp number" type="tel" placeholder="Optional" />
                <Field id="bloodGroup" label="Blood group" options={textOptions(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])} />
                <Field id="profilePhoto" label="Profile photo" type="file" accept="image/jpeg,image/png,image/webp" note="JPG, PNG or WebP, up to 1 MB." />
                <Field id="signupPassword" name="password" label="Create password" type="password" autoComplete="new-password" placeholder="At least 8 characters" required note="Used to sign in to your StudentConnect account." />
                <Field id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" placeholder="Enter your password again" required />
              </div>
            </fieldset>

            <fieldset className="registration-step" hidden={currentStep !== 1}>
              <legend>Academic information</legend><p className="step-description">Add your current college and course details.</p>
              <div className="wizard-grid">
                <Field id="signupUsn" name="usn" label="USN / registration number" placeholder="Your university registration number" required />
                <Field id="signupCollege" name="collegeName" label="College name" autoComplete="organization" placeholder="Your college or university" required />
                <Field id="signupDepartment" name="department" label="Department" options={departments} required full />
                <Field id="degree" label="Degree" options={textOptions(["B.E.", "B.Tech", "M.E.", "M.Tech", "B.Sc.", "M.Sc.", "Other"])} required />
                <Field id="semester" label="Current semester" options={textOptions(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"])} required />
                <Field id="academicYear" label="Academic year" placeholder="e.g. 2025-2026" required />
                <Field id="admissionYear" label="Admission year" type="number" min={1990} max={2100} placeholder="e.g. 2023" />
                <Field id="graduationYear" label="Graduation year" type="number" min={1990} max={2100} placeholder="e.g. 2027" />
                <Field id="cgpa" label="CGPA / percentage" placeholder="e.g. 8.5 CGPA or 85%" />
                <Field id="section" label="Section" placeholder="e.g. A" />
                <Field id="classRepresentative" label="Class representative" options={booleanOptions()} />
              </div>
            </fieldset>

            <fieldset className="registration-step" hidden={currentStep !== 2}>
              <legend>Technical interests</legend><p className="step-description">Choose all the areas you would like to explore.</p>
              <div className="interest-grid">{technicalInterests.map((interest) => <label key={interest}><input type="checkbox" name="technicalInterests" value={interest} /><span>{interest}</span></label>)}</div>
            </fieldset>

            <fieldset className="registration-step" hidden={currentStep !== 3}>
              <legend>Skills &amp; experience</legend><p className="step-description">Share the skills and work you are proud of.</p>
              <div className="wizard-grid">
                <Field id="programmingLanguages" label="Programming languages" placeholder="e.g. Java, Python, TypeScript" />
                <Field id="technicalSkills" label="Technical skills" placeholder="e.g. React, SQL, Figma" />
                <Field id="previousProjects" label="Previous projects" textarea rows={3} placeholder="Tell us about projects you have worked on" full />
                <Field id="internshipExperience" label="Internship experience" textarea placeholder="Role, organization, and what you learned" full />
                <Field id="certifications" label="Certifications" textarea placeholder="Courses or certifications" />
                <Field id="hackathons" label="Hackathon participation" textarea placeholder="Events, teams, or awards" />
                <Field id="workshops" label="Workshop participation" textarea placeholder="Workshops attended" />
                <Field id="githubProfile" label="GitHub profile" type="url" placeholder="https://github.com/username" />
                <Field id="linkedinProfile" label="LinkedIn profile" type="url" placeholder="https://linkedin.com/in/username" />
                <Field id="portfolioWebsite" label="Portfolio website" type="url" placeholder="https://your-site.com" />
              </div>
            </fieldset>

            <fieldset className="registration-step" hidden={currentStep !== 4}>
              <legend>Career preferences</legend><p className="step-description">Help us understand where you want to go next.</p>
              <div className="wizard-grid">
                <Field id="careerDomain" label="Interested career domain" options={textOptions(["Software Engineering", "Artificial Intelligence", "Data and Analytics", "Cybersecurity", "Cloud and DevOps", "Product and Design", "Research and Academia", "Other"])} />
                <Field id="dreamJobRole" label="Dream job role" placeholder="e.g. Software Engineer" />
                <Field id="preferredJobLocation" label="Preferred job location" placeholder="City, state, or remote" />
                <Field id="interestedInInternship" label="Interested in internships?" options={booleanOptions()} />
                <Field id="interestedInPlacementTraining" label="Placement training?" options={booleanOptions()} />
                <Field id="higherStudiesInterest" label="Interested in higher studies?" options={booleanOptions()} />
                <Field id="careerPath" label="Expected career path" textarea rows={3} placeholder="What are your goals for the next few years?" full />
              </div>
            </fieldset>

            <fieldset className="registration-step" hidden={currentStep !== 5}>
              <legend>Additional information</legend><p className="step-description">Add your location and any optional documents.</p>
              <div className="wizard-grid">
                <Field id="address" label="Complete address" textarea autoComplete="street-address" placeholder="Street address" full />
                <Field id="city" label="City" autoComplete="address-level2" placeholder="City" />
                <Field id="state" label="State" autoComplete="address-level1" placeholder="State" />
                <Field id="pinCode" label="PIN code" inputMode="numeric" autoComplete="postal-code" placeholder="PIN code" />
                <Field id="emergencyContact" label="Emergency contact number" type="tel" placeholder="Contact number" />
                <Field id="additionalInfo" label="Additional information" textarea rows={3} placeholder="Anything else you would like us to know" full />
                <Field id="resume" label="Upload resume (PDF)" type="file" accept="application/pdf,.pdf" note="PDF only, up to 2.5 MB." />
                <Field id="studentIdCard" label="Upload student ID card" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.pdf" note="JPG, PNG, WebP or PDF, up to 2 MB." />
              </div>
            </fieldset>

            <fieldset className="registration-step" hidden={currentStep !== 6}>
              <legend>Review &amp; submit</legend><p className="step-description">Check your details before creating your account.</p>
              <div className="review-summary">{makeReview()}</div>
              <div className="declaration-list">
                <label className="declaration-option"><input id="declarationAccurate" name="declarationAccurate" type="checkbox" required /><span>I confirm that the information provided is accurate.</span></label>
                <label className="declaration-option"><input id="declarationPrivacy" name="declarationPrivacy" type="checkbox" required /><span>I agree to the college's data privacy policy.</span></label>
              </div>
            </fieldset>

            <p className={`registration-message${message ? (isSuccess ? " success" : " error") : ""}`} role="status" aria-live="polite">{message}</p>
            <div className="wizard-actions">
              <button className="wizard-back" type="button" disabled={currentStep === 0} onClick={() => { changeStep(currentStep - 1); showMessage(""); }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6" /></svg>Back
              </button>
              <span className="step-count">Step {currentStep + 1} of {steps.length}</span>
              {currentStep < steps.length - 1 ? (
                <button className="wizard-next" type="button" onClick={goNext}>Next step<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button>
              ) : (
                <button className="wizard-next" type="submit" disabled={submitting || complete}>{submitting ? "Submitting..." : complete ? "Submitted" : "Submit registration"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button>
              )}
            </div>
          </form>
          <p className="registration-footnote">Your details are used to create and manage your student profile.</p>
        </section>
      </main>
    </>
  );
}
