import { Router } from "express";
import { password as bunPassword } from "bun";
import User from "../models/User";
import type {
  ApiResponse,
  ApiUser,
  DeleteAccountBody,
  LoginBody,
  SignupBody,
  UpdateAccountBody,
} from "../../shared/types";

const router = Router();

function toApiUser(user: { id: string } & Omit<ApiUser, "id">): ApiUser {
  return {
    id: user.id,
    registrationId: user.registrationId,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    collegeName: user.collegeName,
    usn: user.usn,
    department: user.department,
    firstName: user.firstName,
    middleName: user.middleName,
    lastName: user.lastName,
    fatherName: user.fatherName,
    motherName: user.motherName,
    dateOfBirth: user.dateOfBirth,
    gender: user.gender,
    whatsappNumber: user.whatsappNumber,
    bloodGroup: user.bloodGroup,
    degree: user.degree,
    semester: user.semester,
    academicYear: user.academicYear,
    admissionYear: user.admissionYear,
    graduationYear: user.graduationYear,
    cgpa: user.cgpa,
    section: user.section,
    classRepresentative: user.classRepresentative,
    technicalInterests: user.technicalInterests,
    programmingLanguages: user.programmingLanguages,
    technicalSkills: user.technicalSkills,
    previousProjects: user.previousProjects,
    internshipExperience: user.internshipExperience,
    certifications: user.certifications,
    hackathons: user.hackathons,
    workshops: user.workshops,
    githubProfile: user.githubProfile,
    linkedinProfile: user.linkedinProfile,
    portfolioWebsite: user.portfolioWebsite,
    careerDomain: user.careerDomain,
    dreamJobRole: user.dreamJobRole,
    preferredJobLocation: user.preferredJobLocation,
    interestedInInternship: user.interestedInInternship,
    interestedInPlacementTraining: user.interestedInPlacementTraining,
    higherStudiesInterest: user.higherStudiesInterest,
    careerPath: user.careerPath,
    address: user.address,
    city: user.city,
    state: user.state,
    pinCode: user.pinCode,
    emergencyContact: user.emergencyContact,
    additionalInfo: user.additionalInfo,
    profilePhoto: user.profilePhoto,
    resume: user.resume,
    studentIdCard: user.studentIdCard,
    hasResume: Boolean(user.resume),
    hasStudentIdCard: Boolean(user.studentIdCard),
  };
}

function optionalText(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed || undefined;
}

function optionalBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function isValidUpload(
  value: unknown,
  mimeTypes: string[],
  maxLength: number
): value is string {
  return (
    typeof value === "string" &&
    value.length <= maxLength &&
    mimeTypes.some((mimeType) => value.startsWith(`data:${mimeType};base64,`))
  );
}

router.put("/account", async (req, res) => {
  try {
    const body = (req.body ?? {}) as Partial<UpdateAccountBody>;
    const currentEmail =
      typeof body.currentEmail === "string"
        ? body.currentEmail.trim().toLowerCase()
        : "";
    const plainPassword =
      typeof body.password === "string" ? body.password : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phoneNumber =
      typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "";
    const collegeName =
      typeof body.collegeName === "string" ? body.collegeName.trim() : "";
    const usn = typeof body.usn === "string" ? body.usn.trim() : "";
    const department =
      typeof body.department === "string" ? body.department.trim() : "";

    if (
      !currentEmail ||
      !plainPassword ||
      !name ||
      !email ||
      !phoneNumber ||
      !collegeName ||
      !usn ||
      !department
    ) {
      const result: ApiResponse = { message: "Please fill in all fields." };
      res.status(400).json(result);
      return;
    }

    const user = await User.findOne({ email: currentEmail });
    if (!user) {
      const result: ApiResponse = { message: "Invalid email or password." };
      res.status(401).json(result);
      return;
    }

    const passwordMatches = await bunPassword.verify(
      plainPassword,
      user.password
    );
    if (!passwordMatches) {
      const result: ApiResponse = { message: "Invalid email or password." };
      res.status(401).json(result);
      return;
    }

    if (email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        const result: ApiResponse = {
          message: "That email address is already registered.",
        };
        res.status(409).json(result);
        return;
      }
    }

    const nameParts = name.split(/\s+/);
    const updatedUser = await User.findOneAndUpdate(
      { _id: user._id },
      {
        $set: {
          name,
          firstName: nameParts.shift(),
          lastName: nameParts.pop() ?? "",
          middleName: nameParts.join(" ") || undefined,
          email,
          phoneNumber,
          collegeName,
          usn: usn.toLowerCase(),
          department,
        },
      },
      { new: true, runValidators: true }
    );
    if (!updatedUser) {
      const result: ApiResponse = {
        message: "The account could not be found while saving the profile.",
      };
      res.status(404).json(result);
      return;
    }

    const apiUser = toApiUser(updatedUser);

    const result: ApiResponse = {
      message: "Profile updated successfully.",
      user: apiUser,
    };
    res.status(200).json(result);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const result: ApiResponse = {
        message: "That email address or USN is already registered.",
      };
      res.status(409).json(result);
      return;
    }

    console.error("Profile update error:", error);
    const result: ApiResponse = {
      message: "Could not update the profile. Please try again.",
    };
    res.status(500).json(result);
  }
});

router.delete("/account", async (req, res) => {
  try {
    const body = (req.body ?? {}) as Partial<DeleteAccountBody>;
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const plainPassword =
      typeof body.password === "string" ? body.password : "";

    if (!email || !plainPassword) {
      const result: ApiResponse = {
        message: "Please enter your email address and current password.",
      };
      res.status(400).json(result);
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      const result: ApiResponse = { message: "Invalid email or password." };
      res.status(401).json(result);
      return;
    }

    const passwordMatches = await bunPassword.verify(
      plainPassword,
      user.password
    );
    if (!passwordMatches) {
      const result: ApiResponse = { message: "Invalid email or password." };
      res.status(401).json(result);
      return;
    }

    const deletedUser = await User.findOneAndDelete({ _id: user._id });
    if (!deletedUser) {
      const result: ApiResponse = {
        message: "This account no longer exists.",
      };
      res.status(404).json(result);
      return;
    }

    const result: ApiResponse = { message: "Account deleted successfully." };
    res.status(200).json(result);
  } catch (error) {
    console.error("Account deletion error:", error);
    const result: ApiResponse = {
      message: "Could not delete the account. Please try again.",
    };
    res.status(500).json(result);
  }
});

router.post("/signup", async (req, res) => {
  try {
    const body = (req.body ?? {}) as Partial<SignupBody>;

    const firstName = optionalText(body.firstName) ?? "";
    const middleName = optionalText(body.middleName);
    const lastName = optionalText(body.lastName) ?? "";
    const name = [firstName, middleName, lastName].filter(Boolean).join(" ");
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const plainPassword =
      typeof body.password === "string" ? body.password : "";
    const phoneNumber =
      typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "";
    const fatherName = optionalText(body.fatherName) ?? "";
    const dateOfBirth = optionalText(body.dateOfBirth) ?? "";
    const gender = optionalText(body.gender) ?? "";
    const collegeName =
      typeof body.collegeName === "string" ? body.collegeName.trim() : "";
    const usn = typeof body.usn === "string" ? body.usn.trim() : "";
    const department =
      typeof body.department === "string" ? body.department.trim() : "";
    const degree = optionalText(body.degree) ?? "";
    const semester = optionalText(body.semester) ?? "";
    const academicYear = optionalText(body.academicYear) ?? "";

    if (
      !firstName ||
      !lastName ||
      !fatherName ||
      !dateOfBirth ||
      !gender ||
      !email ||
      !plainPassword ||
      !phoneNumber ||
      !collegeName ||
      !usn ||
      !department ||
      !degree ||
      !semester ||
      !academicYear
    ) {
      const result: ApiResponse = { message: "Please fill in all fields." };
      res.status(400).json(result);
      return;
    }

    if (plainPassword.length < 8) {
      const result: ApiResponse = {
        message: "Password must be at least 8 characters.",
      };
      res.status(400).json(result);
      return;
    }

    const profilePhoto = body.profilePhoto;
    const resume = body.resume;
    const studentIdCard = body.studentIdCard;
    if (
      (profilePhoto !== undefined &&
        !isValidUpload(
          profilePhoto,
          ["image/jpeg", "image/png", "image/webp"],
          1_500_000
        )) ||
      (resume !== undefined &&
        !isValidUpload(resume, ["application/pdf"], 3_500_000)) ||
      (studentIdCard !== undefined &&
        !isValidUpload(
          studentIdCard,
          ["image/jpeg", "image/png", "image/webp", "application/pdf"],
          3_000_000
        ))
    ) {
      const result: ApiResponse = {
        message:
          "One or more uploads are too large or use an unsupported file type.",
      };
      res.status(400).json(result);
      return;
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      const result: ApiResponse = {
        message: "This email is already registered. Please sign in.",
      };
      res.status(400).json(result);
      return;
    }

    const existingUsn = await User.findOne({ usn }).collation({
      locale: "en",
      strength: 2,
    });
    if (existingUsn) {
      const result: ApiResponse = {
        message: "A student is already registered with that USN.",
      };
      res.status(409).json(result);
      return;
    }

    const hashedPassword = await bunPassword.hash(plainPassword);

    const user = await User.create({
      registrationId: `SC-${new Date().getFullYear()}-${crypto
        .randomUUID()
        .slice(0, 8)
        .toUpperCase()}`,
      name,
      email,
      password: hashedPassword,
      phoneNumber,
      collegeName,
      usn,
      department,
      firstName,
      middleName,
      lastName,
      fatherName,
      motherName: optionalText(body.motherName),
      dateOfBirth,
      gender,
      whatsappNumber: optionalText(body.whatsappNumber),
      bloodGroup: optionalText(body.bloodGroup),
      degree,
      semester,
      academicYear,
      admissionYear: optionalText(body.admissionYear),
      graduationYear: optionalText(body.graduationYear),
      cgpa: optionalText(body.cgpa),
      section: optionalText(body.section),
      classRepresentative: optionalBoolean(body.classRepresentative),
      technicalInterests: Array.isArray(body.technicalInterests)
        ? body.technicalInterests.filter(
            (interest): interest is string => typeof interest === "string"
          )
        : [],
      programmingLanguages: optionalText(body.programmingLanguages),
      technicalSkills: optionalText(body.technicalSkills),
      previousProjects: optionalText(body.previousProjects),
      internshipExperience: optionalText(body.internshipExperience),
      certifications: optionalText(body.certifications),
      hackathons: optionalText(body.hackathons),
      workshops: optionalText(body.workshops),
      githubProfile: optionalText(body.githubProfile),
      linkedinProfile: optionalText(body.linkedinProfile),
      portfolioWebsite: optionalText(body.portfolioWebsite),
      careerDomain: optionalText(body.careerDomain),
      dreamJobRole: optionalText(body.dreamJobRole),
      preferredJobLocation: optionalText(body.preferredJobLocation),
      interestedInInternship: optionalBoolean(body.interestedInInternship),
      interestedInPlacementTraining: optionalBoolean(
        body.interestedInPlacementTraining
      ),
      higherStudiesInterest: optionalBoolean(body.higherStudiesInterest),
      careerPath: optionalText(body.careerPath),
      address: optionalText(body.address),
      city: optionalText(body.city),
      state: optionalText(body.state),
      pinCode: optionalText(body.pinCode),
      emergencyContact: optionalText(body.emergencyContact),
      additionalInfo: optionalText(body.additionalInfo),
      profilePhoto,
      resume,
      studentIdCard,
    });

    const apiUser = toApiUser(user);

    const result: ApiResponse = {
      message: `Registration complete. Your StudentConnect ID is ${user.registrationId}.`,
      user: apiUser,
    };

    res.status(201).json(result);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const result: ApiResponse = {
        message: "An account with this email or USN is already registered.",
      };
      res.status(409).json(result);
      return;
    }

    console.error("Signup error:", error);
    const result: ApiResponse = {
      message: "Could not create the account. Please try again.",
    };
    res.status(500).json(result);
  }
});

router.post("/login", async (req, res) => {
  try {
    const body = (req.body ?? {}) as Partial<LoginBody>;

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const plainPassword =
      typeof body.password === "string" ? body.password : "";

    if (!email || !plainPassword) {
      const result: ApiResponse = {
        message: "Please enter your email address and password.",
      };
      res.status(400).json(result);
      return;
    }

    const user = await User.findOne({ email });

    if (!user) {
      const result: ApiResponse = {
        message: "Invalid email or password.",
      };
      res.status(401).json(result);
      return;
    }

    const passwordMatches = await bunPassword.verify(
      plainPassword,
      user.password
    );

    if (!passwordMatches) {
      const result: ApiResponse = {
        message: "Invalid email or password.",
      };
      res.status(401).json(result);
      return;
    }

    const apiUser = toApiUser(user);

    const result: ApiResponse = {
      message: `Welcome back, ${user.name}!`,
      user: apiUser,
    };

    res.status(200).json(result);
  } catch (error) {
    console.error("Login error:", error);
    const result: ApiResponse = {
      message: "Could not sign in. Please try again.",
    };
    res.status(500).json(result);
  }
});

export default router;