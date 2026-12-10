export interface TeamMember {
  name: string;
  role: string;
  image: string;
  bio: string;
  expertise: string[];
}

export const teamData: TeamMember[] = [
  {
    name: "Anil Bhambi",
    role: "Fractional Salesforce Revenue Cloud Architect",
    image: "/images/placeholder-avatar.svg",
    bio: "11+ years of enterprise Salesforce experience leading CPQ, Billing, and end-to-end Quote-to-Cash (QTC) architectures—helping companies simplify pricing, optimize quote performance, and scale globally.",
    expertise: ["Salesforce Revenue Cloud", "Salesforce CPQ & Billing", "Quote-to-Cash (QTC)", "Enterprise Architecture"],
  },
  {
    name: "Sanam Rasam",
    role: "Head of Logistics",
    image: "/images/placeholder-avatar.svg",
    bio: "Leads end-to-end logistics, supply chain coordination, and operational delivery to ensure seamless execution across projects.",
    expertise: ["Logistics Management", "Supply Chain Operations", "Vendor Coordination", "Process Optimization"],
  },
  {
    name: "Princy Kashyap",
    role: "Social Media Manager",
    image: "/images/placeholder-avatar.svg",
    bio: "Manages social media strategy, short-form content, creator partnerships, and brand engagement campaigns that drive growth.",
    expertise: ["Social Media Strategy", "Content Creation", "Community Management", "Brand Growth"],
  },
];
