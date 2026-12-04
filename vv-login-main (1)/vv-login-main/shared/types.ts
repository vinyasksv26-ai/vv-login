export interface LoginBody {
  email: string;
  password: string;
}

export type DeleteAccountBody = LoginBody;

export interface UpdateAccountBody {
  currentEmail: string;
  password: string;
  name: string;
  email: string;
  phoneNumber: string;
  collegeName: string;
  usn: string;
  department: string;
}

export interface SignupBody {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  collegeName: string;
  usn: string;
  department: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fatherName: string;
  motherName?: string;
  dateOfBirth: string;
  gender: string;
  whatsappNumber?: string;
  bloodGroup?: string;
  degree: string;
  semester: string;
  academicYear: string;
  admissionYear?: string;
  graduationYear?: string;
  cgpa?: string;
  section?: string;
  classRepresentative?: boolean;
  technicalInterests: string[];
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

export interface ApiUser {
  id?: string;
  registrationId?: string;
  name: string;
  email: string;
  phoneNumber?: string;
  collegeName?: string;
  usn?: string;
  department?: string;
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
  hasResume?: boolean;
  hasStudentIdCard?: boolean;
}

export interface ApiResponse {
  message: string;
  user?: ApiUser;
}