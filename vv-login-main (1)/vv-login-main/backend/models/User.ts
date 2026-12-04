import { Schema, model, models, type Model } from "mongoose";

interface UserFields {
  registrationId?: string;
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  collegeName: string;
  usn: string;
  department: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  gender?: string;
  whatsappNumber?: string;
  bloodGroup?: string;
  degree?: string;
  semester?: string;
  academicYear?: string;
  admissionYear?: string;
  graduationYear?: string;
  cgpa?: string;
  section?: string;
  classRepresentative?: boolean;
  technicalInterests?: string[];
  programmingLanguages?: string;
  technicalSkills?: string;
  previousProjects?: string;
  internshipExperience?: string;
  certifications?: string;
  hackathons?: string;
  workshops?: string;
  githubProfile?: string;
  linkedinProfile?: string;
  portfolioWebsite?: string;
  careerDomain?: string;
  dreamJobRole?: string;
  preferredJobLocation?: string;
  interestedInInternship?: boolean;
  interestedInPlacementTraining?: boolean;
  higherStudiesInterest?: boolean;
  careerPath?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  emergencyContact?: string;
  additionalInfo?: string;
  profilePhoto?: string;
  resume?: string;
  studentIdCard?: string;
}

const userSchema = new Schema<UserFields>(
  {
    registrationId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    phoneNumber: { type: String, required: true, trim: true },
    collegeName: { type: String, required: true, trim: true },
    usn: { type: String, required: true, lowercase: true, trim: true },
    department: { type: String, required: true, trim: true },
    firstName: { type: String, trim: true },
    middleName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    fatherName: { type: String, trim: true },
    motherName: { type: String, trim: true },
    dateOfBirth: { type: String, trim: true },
    gender: { type: String, trim: true },
    whatsappNumber: { type: String, trim: true },
    bloodGroup: { type: String, trim: true },
    degree: { type: String, trim: true },
    semester: { type: String, trim: true },
    academicYear: { type: String, trim: true },
    admissionYear: { type: String, trim: true },
    graduationYear: { type: String, trim: true },
    cgpa: { type: String, trim: true },
    section: { type: String, trim: true },
    classRepresentative: { type: Boolean },
    technicalInterests: { type: [String], default: undefined },
    programmingLanguages: { type: String, trim: true },
    technicalSkills: { type: String, trim: true },
    previousProjects: { type: String, trim: true },
    internshipExperience: { type: String, trim: true },
    certifications: { type: String, trim: true },
    hackathons: { type: String, trim: true },
    workshops: { type: String, trim: true },
    githubProfile: { type: String, trim: true },
    linkedinProfile: { type: String, trim: true },
    portfolioWebsite: { type: String, trim: true },
    careerDomain: { type: String, trim: true },
    dreamJobRole: { type: String, trim: true },
    preferredJobLocation: { type: String, trim: true },
    interestedInInternship: { type: Boolean },
    interestedInPlacementTraining: { type: Boolean },
    higherStudiesInterest: { type: Boolean },
    careerPath: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    pinCode: { type: String, trim: true },
    emergencyContact: { type: String, trim: true },
    additionalInfo: { type: String, trim: true },
    profilePhoto: { type: String },
    resume: { type: String },
    studentIdCard: { type: String },
  },
  { timestamps: true }
);

userSchema.index(
  { usn: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

const existingUserModel = models.User as Model<UserFields> | undefined;

const User =
  existingUserModel ?? model<UserFields>("User", userSchema);

export default User;