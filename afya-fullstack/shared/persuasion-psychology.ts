/**
 * Psychology-Based Persuasion Techniques for Signup
 * Based on Cialdini's 6 Principles of Influence + Authority & FOMO
 */

export interface PersuasionMessage {
  principle: string;
  headline: string;
  subheading: string;
  cta: string;
  icon: string;
  color: string;
}

export interface SocialProof {
  totalUsers: number;
  successRate: number;
  testimonials: Testimonial[];
  activeNow: number;
}

export interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  quote: string;
  rating: number;
}

/**
 * Social Proof Messages
 * Shows user count, success rates, and active users
 */
export const SOCIAL_PROOF_MESSAGES: PersuasionMessage[] = [
  {
    principle: "Social Proof",
    headline: "Join 50,000+ Patients",
    subheading: "Trusted by thousands of people seeking mental health support",
    cta: "See Why People Choose Us",
    icon: "👥",
    color: "blue",
  },
  {
    principle: "Social Proof",
    headline: "95% Patient Satisfaction Rate",
    subheading: "Our providers are highly rated and recommended",
    cta: "View Top Providers",
    icon: "⭐",
    color: "yellow",
  },
  {
    principle: "Social Proof",
    headline: "2,500+ Appointments This Week",
    subheading: "People are getting help right now",
    cta: "Book Your Appointment",
    icon: "📅",
    color: "green",
  },
];

/**
 * Scarcity & Urgency Messages
 * Creates sense of limited availability
 */
export const SCARCITY_MESSAGES: PersuasionMessage[] = [
  {
    principle: "Scarcity",
    headline: "Only 3 Slots Left This Week",
    subheading: "Popular providers fill up quickly",
    cta: "Secure Your Spot Now",
    icon: "⏰",
    color: "red",
  },
  {
    principle: "Urgency",
    headline: "First Consultation Free",
    subheading: "Limited time offer - expires in 24 hours",
    cta: "Claim Your Free Session",
    icon: "🎁",
    color: "purple",
  },
  {
    principle: "Scarcity",
    headline: "Average Wait Time: 2 Days",
    subheading: "Sign up now to get faster access",
    cta: "Join Now",
    icon: "⚡",
    color: "orange",
  },
];

/**
 * Reciprocity Messages
 * Offer value first to encourage signup
 */
export const RECIPROCITY_MESSAGES: PersuasionMessage[] = [
  {
    principle: "Reciprocity",
    headline: "Get a Free Mental Health Assessment",
    subheading: "No credit card required - completely free",
    cta: "Start Your Assessment",
    icon: "🎯",
    color: "green",
  },
  {
    principle: "Reciprocity",
    headline: "Free Personalized Provider Matching",
    subheading: "We'll find the perfect provider for you",
    cta: "Get Matched",
    icon: "🔍",
    color: "blue",
  },
  {
    principle: "Reciprocity",
    headline: "Free Wellness Guide (Worth KES 2,000)",
    subheading: "Expert tips for mental health - yours free when you sign up",
    cta: "Get Your Guide",
    icon: "📚",
    color: "indigo",
  },
];

/**
 * Authority & Credibility Messages
 * Highlight expert providers and credentials
 */
export const AUTHORITY_MESSAGES: PersuasionMessage[] = [
  {
    principle: "Authority",
    headline: "Licensed Mental Health Professionals",
    subheading: "All providers verified and credentialed",
    cta: "Meet Our Providers",
    icon: "🏆",
    color: "gold",
  },
  {
    principle: "Authority",
    headline: "Recommended by Healthcare Professionals",
    subheading: "Trusted by doctors and therapists nationwide",
    cta: "Learn More",
    icon: "👨‍⚕️",
    color: "teal",
  },
  {
    principle: "Authority",
    headline: "Certified & Accredited Platform",
    subheading: "HIPAA compliant and fully secure",
    cta: "View Certifications",
    icon: "✅",
    color: "green",
  },
];

/**
 * Commitment & Consistency Messages
 * Small steps to build commitment
 */
export const COMMITMENT_MESSAGES: PersuasionMessage[] = [
  {
    principle: "Commitment",
    headline: "Just 3 Steps to Get Help",
    subheading: "Quick signup - takes less than 2 minutes",
    cta: "Start Now",
    icon: "🚀",
    color: "blue",
  },
  {
    principle: "Commitment",
    headline: "Answer 5 Questions",
    subheading: "We'll match you with the right provider",
    cta: "Begin",
    icon: "❓",
    color: "purple",
  },
];

/**
 * Liking & Personalization Messages
 * Personalized recommendations
 */
export const LIKING_MESSAGES: PersuasionMessage[] = [
  {
    principle: "Liking",
    headline: "Personalized Provider Recommendations",
    subheading: "Based on your needs and preferences",
    cta: "Get Recommendations",
    icon: "💡",
    color: "pink",
  },
  {
    principle: "Liking",
    headline: "Find Your Perfect Match",
    subheading: "Providers who specialize in your concerns",
    cta: "Explore Providers",
    icon: "❤️",
    color: "red",
  },
];

/**
 * FOMO (Fear of Missing Out) Messages
 */
export const FOMO_MESSAGES: PersuasionMessage[] = [
  {
    principle: "FOMO",
    headline: "Don't Wait - Get Help Today",
    subheading: "Every day counts when it comes to your mental health",
    cta: "Take the First Step",
    icon: "🌟",
    color: "orange",
  },
  {
    principle: "FOMO",
    headline: "Your Journey to Better Mental Health Starts Here",
    subheading: "Thousands have already taken the step",
    cta: "Join Them",
    icon: "🌈",
    color: "purple",
  },
];

/**
 * Get a random persuasion message based on principle
 */
export function getRandomMessage(
  principle: "social_proof" | "scarcity" | "reciprocity" | "authority" | "commitment" | "liking" | "fomo" = "social_proof"
): PersuasionMessage {
  const messages: Record<string, PersuasionMessage[]> = {
    social_proof: SOCIAL_PROOF_MESSAGES,
    scarcity: SCARCITY_MESSAGES,
    reciprocity: RECIPROCITY_MESSAGES,
    authority: AUTHORITY_MESSAGES,
    commitment: COMMITMENT_MESSAGES,
    liking: LIKING_MESSAGES,
    fomo: FOMO_MESSAGES,
  };

  const array = messages[principle] || SOCIAL_PROOF_MESSAGES;
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Get all messages
 */
export function getAllMessages(): PersuasionMessage[] {
  return [
    ...SOCIAL_PROOF_MESSAGES,
    ...SCARCITY_MESSAGES,
    ...RECIPROCITY_MESSAGES,
    ...AUTHORITY_MESSAGES,
    ...COMMITMENT_MESSAGES,
    ...LIKING_MESSAGES,
    ...FOMO_MESSAGES,
  ];
}

/**
 * Trust badges and security indicators
 */
export const TRUST_BADGES = [
  { icon: "🔒", text: "HIPAA Compliant", tooltip: "Your data is protected" },
  { icon: "🛡️", text: "Secure & Encrypted", tooltip: "256-bit SSL encryption" },
  { icon: "✅", text: "Verified Providers", tooltip: "All providers are licensed" },
  { icon: "⭐", text: "Highly Rated", tooltip: "4.9/5 average rating" },
  { icon: "🏥", text: "Healthcare Certified", tooltip: "Accredited platform" },
];

/**
 * Testimonials for social proof
 */
export const SAMPLE_TESTIMONIALS: Testimonial[] = [
  {
    name: "Sarah M.",
    role: "Patient",
    avatar: "👩",
    quote: "The therapist was so understanding and helpful. I felt heard for the first time.",
    rating: 5,
  },
  {
    name: "James K.",
    role: "Patient",
    avatar: "👨",
    quote: "Convenient, affordable, and the quality of care was excellent.",
    rating: 5,
  },
  {
    name: "Grace O.",
    role: "Patient",
    avatar: "👩‍🦱",
    quote: "I was nervous about online therapy, but it actually works better for me.",
    rating: 5,
  },
  {
    name: "David L.",
    role: "Patient",
    avatar: "👨‍💼",
    quote: "Finally found a provider who understands my specific needs.",
    rating: 5,
  },
];

/**
 * Persuasion copy for different stages
 */
export const PERSUASION_COPY = {
  login: {
    headline: "Welcome Back",
    subheading: "Continue your mental health journey",
  },
  signup_intro: {
    headline: "Take Control of Your Mental Health",
    subheading: "Connect with licensed therapists in minutes",
  },
  signup_step1: {
    headline: "Tell Us About You",
    subheading: "Help us understand your needs",
  },
  signup_step2: {
    headline: "What's Your Main Concern?",
    subheading: "We'll match you with the right provider",
  },
  signup_step3: {
    headline: "Almost There!",
    subheading: "Just a few more details",
  },
  signup_complete: {
    headline: "You're All Set! 🎉",
    subheading: "Your first appointment can be scheduled today",
  },
  exit_intent: {
    headline: "Wait! Get 20% Off Your First Session",
    subheading: "Use code FIRST20 at checkout",
  },
};

/**
 * Micro-interactions and engagement triggers
 */
export const ENGAGEMENT_TRIGGERS = {
  hover_cta: "✨ Click to get started",
  progress_indicator: "Step {current} of {total}",
  success_message: "🎉 Great choice!",
  encouragement: "You're doing great! Keep going.",
  urgency_timer: "Offer expires in {minutes} minutes",
};
