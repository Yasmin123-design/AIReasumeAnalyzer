export interface CV {
  id?: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  rawText?: string;
  fileUrl: string;
  parsedAt?: Date;
  status: 'pending' | 'parsed' | 'failed';
}

export interface Experience {
  company: string;
  role: string;
  duration: string;
  description?: string;
}

export interface Education {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationYear: string;
}
