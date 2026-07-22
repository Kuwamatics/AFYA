import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import {
  Brain,
  Shield,
  Star,
  ArrowRight,
  CheckCircle,
  Video,
  Calendar,
  Sparkles,
  Heart,
  Award,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import { FavoriteButton } from "@/components/FavoriteButton";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Matching",
    desc: "Describe your concerns and our AI recommends the most suitable psychiatrist for your needs.",
    details: "Our advanced AI algorithm analyzes your symptoms, preferences, and medical history to match you with the most qualified psychiatrist. The system considers factors like specialization, experience, availability, and patient reviews to ensure the best fit for your mental health journey.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: Video,
    title: "Telehealth Sessions",
    desc: "Attend secure video consultations from the comfort of your home, anywhere in the world.",
    details: "Access professional healthcare from anywhere using our HIPAA-compliant video platform. High-definition video, crystal-clear audio, and screen sharing capabilities ensure a seamless consultation experience across all medical specialties. Sessions are recorded (with consent) for your records.",
    color: "bg-teal-50 text-teal-600",
  },
  {
    icon: Shield,
    title: "Verified Professionals",
    desc: "All healthcare professionals are licensed, credentialed, and approved by our clinical review team.",
    details: "Every provider undergoes rigorous verification including license validation, background checks, and credential review. We verify medical degrees, board certifications, professional licenses, and specialty qualifications to ensure you're receiving care from qualified, vetted healthcare professionals across all medical specialties.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Calendar,
    title: "Flexible Scheduling",
    desc: "Book appointments that fit your schedule with real-time availability and instant confirmation.",
    details: "Browse real-time availability across multiple providers and book appointments that work for you. Get instant confirmation, automatic reminders, and the ability to reschedule or cancel up to 24 hours before your session with no penalties.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Heart,
    title: "Confidential & Secure",
    desc: "Your privacy is paramount. All sessions and data are protected with end-to-end security.",
    details: "We use military-grade encryption for all data transmission and storage. Your medical records are never shared without consent, and we comply with international privacy regulations including HIPAA and GDPR. Your mental health information is yours alone.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: Award,
    title: "M-Pesa & Card Payments",
    desc: "Pay seamlessly via M-Pesa (Kenya), credit/debit card, or bank transfer.",
    details: "Multiple payment options for your convenience. Pay via M-Pesa, Visa, Mastercard, or bank transfer. Insurance accepted where applicable. Transparent pricing with no hidden fees. Flexible payment plans available for ongoing care.",
    color: "bg-amber-50 text-amber-600",
  },
];

const STEPS = [
  { step: "01", title: "Create Your Account", desc: "Sign up in seconds and complete your profile." },
  { step: "02", title: "Find Your Match", desc: "Browse psychiatrists, therapists, nurses, and more — or use AI matching." },
  { step: "03", title: "Book & Pay", desc: "Select a time slot and pay securely via M-Pesa, card, or bank transfer." },
  { step: "04", title: "Start Your Session", desc: "Join your virtual consultation and begin your care journey." },
];

// Concern explanation data - describes what each concern means and how it affects daily life
const CONCERN_EXPLANATIONS: Record<string, { title: string; description: string; impact: string }> = {
  "I'm feeling anxious and overwhelmed": { title: "Anxiety & Overwhelm", description: "Anxiety is a persistent feeling of worry, nervousness, or unease about situations with uncertain outcomes. It can range from mild unease to debilitating panic.", impact: "Anxiety can make it difficult to concentrate at work, maintain relationships, sleep properly, or enjoy daily activities. Physical symptoms like rapid heartbeat, sweating, and muscle tension can further disrupt your routine." },
  "I'm struggling with depression": { title: "Depression", description: "Depression is more than feeling sad. It's a persistent mood disorder that affects how you think, feel, and handle daily activities like sleeping, eating, or working.", impact: "Depression can drain your energy, make it hard to get out of bed, reduce motivation for work or hobbies, strain relationships, and in severe cases, lead to thoughts of self-harm. Early treatment significantly improves outcomes." },
  "I have panic attacks": { title: "Panic Attacks", description: "Panic attacks are sudden episodes of intense fear that trigger severe physical reactions when there is no real danger. They can feel like a heart attack or losing control.", impact: "Panic attacks can make you avoid places or situations where attacks have occurred, limit your social life, affect your ability to drive or travel, and create constant fear of the next episode." },
  "I need help managing stress": { title: "Chronic Stress", description: "Chronic stress occurs when you face ongoing pressures that exceed your ability to cope. Unlike acute stress, it persists over long periods and can seriously affect your health.", impact: "Prolonged stress weakens your immune system, disrupts sleep, causes headaches and digestive issues, impairs decision-making, and can lead to burnout, anxiety, or depression if left unmanaged." },
  "My blood pressure is high": { title: "High Blood Pressure (Hypertension)", description: "Hypertension is when the force of blood against your artery walls is consistently too high. Often called the 'silent killer' because it typically has no symptoms until damage occurs.", impact: "Uncontrolled high blood pressure increases your risk of heart attack, stroke, kidney damage, and vision loss. It can cause fatigue, headaches, and shortness of breath during daily activities." },
  "I have heart palpitations": { title: "Heart Palpitations", description: "Heart palpitations are feelings of having a fast-beating, fluttering, or pounding heart. They can be triggered by stress, exercise, medication, or an underlying medical condition.", impact: "Palpitations can cause anxiety, disrupt sleep, make exercise uncomfortable, and in some cases indicate an underlying heart rhythm disorder that needs medical attention." },
  "I experience chest pain": { title: "Chest Pain", description: "Chest pain can range from a dull ache to a sharp stab. While not always heart-related, it should always be evaluated by a medical professional to rule out serious conditions.", impact: "Chest pain can limit physical activity, cause significant anxiety about heart health, disrupt work and daily routines, and may indicate conditions requiring immediate medical intervention." },
  "I'm at risk for heart disease": { title: "Heart Disease Risk", description: "Heart disease risk factors include high cholesterol, diabetes, smoking, obesity, family history, and sedentary lifestyle. Early intervention can significantly reduce your risk.", impact: "Being at risk means you may need lifestyle modifications, regular monitoring, and possibly medication to prevent heart attacks, strokes, or other cardiovascular events that could be life-threatening." },
  "I have persistent acne": { title: "Persistent Acne", description: "Acne is a skin condition that occurs when hair follicles become clogged with oil and dead skin cells. Persistent acne goes beyond occasional breakouts and requires professional treatment.", impact: "Chronic acne can cause physical scarring, lower self-esteem, trigger social anxiety, affect professional confidence, and lead to depression if untreated. Professional treatment can prevent permanent scarring." },
  "My skin is itchy and inflamed": { title: "Skin Inflammation (Dermatitis)", description: "Inflammatory skin conditions like eczema cause red, itchy, and swollen skin. They can be triggered by allergens, stress, weather changes, or immune system dysfunction.", impact: "Constant itching disrupts sleep, affects concentration, causes visible skin damage from scratching, limits clothing choices, and can lead to skin infections if not properly managed." },
  "I have unusual skin growths": { title: "Skin Growths", description: "Unusual skin growths include moles, lesions, or bumps that change in size, color, or shape. While many are benign, some may indicate skin cancer and require prompt evaluation.", impact: "Undiagnosed skin growths cause anxiety and worry. Early detection of skin cancer dramatically improves treatment success rates. Regular screening helps catch issues before they become serious." },
  "I'm experiencing hair loss": { title: "Hair Loss (Alopecia)", description: "Hair loss can result from genetics, hormonal changes, medical conditions, medications, or stress. It affects both men and women and can occur gradually or suddenly.", impact: "Hair loss significantly impacts self-image and confidence, can indicate underlying health issues like thyroid problems or nutritional deficiencies, and may cause social withdrawal or depression." },
  "I have chronic back pain": { title: "Chronic Back Pain", description: "Chronic back pain persists for 12 weeks or longer, even after the initial injury or cause has been treated. It's one of the most common reasons people seek medical care.", impact: "Back pain limits mobility, makes sitting or standing for long periods difficult, disrupts sleep, reduces work productivity, and can lead to dependency on pain medication if not properly managed." },
  "My joints are stiff and painful": { title: "Joint Stiffness & Pain", description: "Joint stiffness and pain can result from arthritis, overuse, injury, or autoimmune conditions. It often worsens with age and inactivity.", impact: "Stiff, painful joints make everyday tasks like climbing stairs, opening jars, or typing difficult. They reduce exercise capacity, affect sleep quality, and can lead to muscle weakness from reduced movement." },
  "I have a sports injury": { title: "Sports Injury", description: "Sports injuries include sprains, strains, fractures, and overuse injuries from physical activity. Proper treatment prevents chronic problems and ensures safe return to activity.", impact: "Sports injuries can sideline you from activities you love, cause chronic pain if improperly healed, affect your fitness level, and potentially lead to long-term joint or muscle problems." },
  "I'm recovering from a fracture": { title: "Fracture Recovery", description: "Bone fractures require proper healing time and rehabilitation. Recovery involves immobilization, physical therapy, and gradual return to normal activities.", impact: "Fractures limit independence, require time off work, can cause muscle atrophy during healing, and need proper rehabilitation to restore full strength and range of motion." },
  "I have frequent migraines": { title: "Chronic Migraines", description: "Migraines are intense, throbbing headaches often accompanied by nausea, sensitivity to light and sound, and visual disturbances. Chronic migraines occur 15+ days per month.", impact: "Migraines can be completely debilitating, forcing you to miss work, cancel plans, and spend hours or days in dark rooms. They affect relationships, career progression, and overall quality of life." },
  "I experience numbness or tingling": { title: "Numbness & Tingling (Neuropathy)", description: "Numbness or tingling sensations can indicate nerve damage, compression, or neurological conditions. Common causes include diabetes, vitamin deficiencies, or nerve entrapment.", impact: "Numbness affects grip strength, balance, and coordination. It can make driving unsafe, increase fall risk, cause difficulty with fine motor tasks, and may indicate progressive nerve damage requiring treatment." },
  "I have tremors or involuntary movements": { title: "Tremors", description: "Tremors are involuntary, rhythmic muscle contractions leading to shaking. They can affect hands, arms, head, or voice and may indicate neurological conditions.", impact: "Tremors make writing, eating, drinking, and other fine motor tasks difficult. They can cause embarrassment in social situations, affect professional performance, and may indicate conditions like Parkinson's disease." },
  "I'm concerned about neurological symptoms": { title: "Neurological Symptoms", description: "Neurological symptoms include memory changes, coordination problems, speech difficulties, vision changes, or unusual sensations that may indicate brain or nervous system conditions.", impact: "Neurological symptoms can affect every aspect of daily life — from thinking clearly to moving safely. Early diagnosis is crucial as many neurological conditions respond better to early treatment." },
  "I have chronic heartburn": { title: "Chronic Heartburn (GERD)", description: "Gastroesophageal reflux disease (GERD) causes stomach acid to frequently flow back into the esophagus, causing burning chest pain, regurgitation, and throat irritation.", impact: "GERD disrupts sleep, limits food choices, causes chronic cough or hoarseness, and if untreated can damage the esophageal lining, increasing risk of Barrett's esophagus and esophageal cancer." },
  "I have digestive issues and bloating": { title: "Digestive Issues & Bloating", description: "Chronic bloating and digestive problems can indicate IBS, food intolerances, SIBO, or other gastrointestinal conditions that affect nutrient absorption and comfort.", impact: "Digestive issues cause discomfort after meals, limit social dining, affect nutrient absorption leading to fatigue, and can cause anxiety around food choices and eating in public." },
  "I experience abdominal pain": { title: "Abdominal Pain", description: "Persistent abdominal pain can indicate various conditions from ulcers and gallstones to inflammatory bowel disease. The location and type of pain helps identify the cause.", impact: "Chronic abdominal pain affects appetite, sleep, work productivity, and mood. It can lead to weight loss, nutritional deficiencies, and significant anxiety about underlying causes." },
  "I have irregular bowel movements": { title: "Irregular Bowel Movements", description: "Changes in bowel habits — including constipation, diarrhea, or alternating between both — can indicate IBS, inflammatory bowel disease, or other digestive conditions.", impact: "Irregular bowel movements cause unpredictability in daily life, anxiety about being away from restrooms, abdominal discomfort, and can indicate conditions requiring medical management." },
  "My child has frequent ear infections": { title: "Recurrent Ear Infections", description: "Frequent ear infections in children can indicate structural issues, immune deficiencies, or environmental factors. They're common in children under 5 but should be monitored.", impact: "Repeated ear infections cause pain, sleep disruption, temporary hearing loss that can delay speech development, and may require surgical intervention (ear tubes) if persistent." },
  "I'm concerned about my child's growth": { title: "Growth Concerns", description: "Growth concerns include being significantly shorter or taller than peers, delayed puberty, or failure to gain weight appropriately. Many causes are treatable when caught early.", impact: "Growth issues can affect a child's self-esteem, social interactions, and may indicate underlying hormonal, nutritional, or genetic conditions that benefit from early intervention." },
  "My child has asthma or allergies": { title: "Pediatric Asthma & Allergies", description: "Childhood asthma and allergies involve the immune system overreacting to triggers like pollen, dust, or exercise, causing breathing difficulties, wheezing, and allergic reactions.", impact: "Asthma limits physical activity, causes missed school days, creates anxiety during episodes, and requires ongoing management to prevent serious attacks. Allergies can restrict diet and activities." },
  "I need developmental screening for my child": { title: "Developmental Screening", description: "Developmental screening assesses whether children are meeting milestones in speech, motor skills, social interaction, and cognitive development appropriate for their age.", impact: "Early identification of developmental delays allows for timely intervention (speech therapy, occupational therapy, behavioral support) which significantly improves long-term outcomes." },
  "I need a general health checkup": { title: "General Health Checkup", description: "Regular health checkups include vital signs, blood work, cancer screenings, and assessment of overall wellness. They help catch problems early when they're most treatable.", impact: "Preventive checkups can detect conditions like diabetes, high cholesterol, or cancer in early stages when treatment is most effective, potentially adding years to your life." },
  "I have high blood pressure or cholesterol": { title: "Blood Pressure & Cholesterol Management", description: "High blood pressure and cholesterol are major risk factors for heart disease and stroke. They often have no symptoms but cause silent damage to blood vessels over time.", impact: "Without management, these conditions significantly increase risk of heart attack, stroke, kidney disease, and vision problems. Lifestyle changes and medication can effectively control both." },
  "I need help managing chronic conditions": { title: "Chronic Disease Management", description: "Chronic conditions like diabetes, hypertension, or autoimmune diseases require ongoing medical supervision, medication adjustments, and lifestyle management for optimal health.", impact: "Poorly managed chronic conditions lead to complications, hospitalizations, reduced quality of life, and higher healthcare costs. Regular management keeps conditions controlled and prevents progression." },
  "I want preventive health screening": { title: "Preventive Health Screening", description: "Preventive screening includes age-appropriate tests for cancer, heart disease, diabetes, and other conditions before symptoms appear. Early detection saves lives.", impact: "Regular screening catches diseases at treatable stages, reduces anxiety about unknown health issues, and empowers you to make informed decisions about your health and lifestyle." },
  "I'm recovering from surgery": { title: "Post-Surgery Recovery", description: "Post-surgical rehabilitation helps restore strength, mobility, and function after an operation. Proper recovery protocols prevent complications and speed healing.", impact: "Without proper rehabilitation, surgery outcomes may be suboptimal — leading to reduced mobility, chronic pain, muscle weakness, and longer time away from work and normal activities." },
  "I have limited mobility or flexibility": { title: "Limited Mobility", description: "Reduced mobility or flexibility can result from injury, surgery, aging, or chronic conditions. Physical therapy helps restore movement and prevent further decline.", impact: "Limited mobility affects independence, increases fall risk, reduces exercise capacity, can lead to weight gain and depression, and may progressively worsen without intervention." },
  "I need rehabilitation after an injury": { title: "Injury Rehabilitation", description: "Rehabilitation after injury involves structured exercises, manual therapy, and progressive loading to restore function, strength, and confidence in the affected area.", impact: "Proper rehabilitation prevents re-injury, restores full function faster, reduces chronic pain risk, and helps you safely return to sports, work, and daily activities." },
  "I want to improve my physical strength": { title: "Strength Improvement", description: "Physical therapy for strength improvement addresses muscle weakness, imbalances, and deconditioning through targeted exercise programs designed for your specific needs.", impact: "Improved strength enhances daily function, reduces injury risk, improves posture and balance, boosts metabolism, and supports better mental health through regular physical activity." },
  "I want to lose weight healthily": { title: "Healthy Weight Management", description: "Sustainable weight management combines proper nutrition, behavioral changes, and sometimes medical intervention. Crash diets often fail — lasting results require a comprehensive approach.", impact: "Excess weight increases risk of diabetes, heart disease, joint problems, and sleep apnea. Healthy weight loss improves energy, self-confidence, mobility, and reduces medication needs." },
  "I need help managing my diabetes diet": { title: "Diabetes Nutrition", description: "Diabetes nutrition management involves balancing carbohydrates, proteins, and fats to maintain stable blood sugar levels while ensuring adequate nutrition and enjoyment of food.", impact: "Proper diabetes nutrition reduces HbA1c levels, prevents blood sugar spikes and crashes, reduces medication needs, prevents complications like neuropathy and kidney disease, and improves energy levels." },
  "I have food allergies or intolerances": { title: "Food Allergies & Intolerances", description: "Food allergies involve immune reactions to specific foods, while intolerances cause digestive distress. Both require identification of triggers and dietary modifications.", impact: "Unmanaged food allergies can cause life-threatening reactions (anaphylaxis), while intolerances cause chronic digestive discomfort, nutrient deficiencies, and anxiety around eating." },
  "I want to improve my athletic performance": { title: "Sports Nutrition", description: "Sports nutrition optimizes fuel intake, hydration, and recovery nutrition to enhance athletic performance, reduce injury risk, and support training adaptations.", impact: "Proper sports nutrition improves endurance, strength gains, recovery speed, and competition performance. Poor nutrition limits training capacity and increases injury and illness risk." },
  "I have irregular periods": { title: "Irregular Menstrual Cycles", description: "Irregular periods can indicate hormonal imbalances, PCOS, thyroid issues, stress, or other reproductive health conditions. Cycles shorter than 21 days or longer than 35 days warrant evaluation.", impact: "Irregular periods make family planning difficult, may indicate fertility issues, cause unpredictable bleeding and discomfort, and can signal underlying conditions that need treatment." },
  "I'm trying to get pregnant": { title: "Fertility & Conception", description: "Fertility evaluation assesses reproductive health for both partners, identifies potential barriers to conception, and explores treatment options from lifestyle changes to assisted reproduction.", impact: "Fertility challenges cause significant emotional stress, strain relationships, and may require timely intervention. Early evaluation (after 12 months of trying, or 6 months if over 35) improves outcomes." },
  "I'm experiencing menopause symptoms": { title: "Menopause", description: "Menopause marks the end of menstrual cycles, typically occurring in the late 40s to early 50s. Symptoms include hot flashes, mood changes, sleep disruption, and vaginal dryness.", impact: "Menopause symptoms can severely disrupt sleep, work performance, relationships, and quality of life. They also increase risk of osteoporosis and heart disease. Treatment options are available." },
  "I have pelvic pain or cramping": { title: "Pelvic Pain", description: "Chronic pelvic pain can result from endometriosis, ovarian cysts, fibroids, infections, or musculoskeletal issues. It requires thorough evaluation to identify the cause.", impact: "Pelvic pain affects mobility, sexual health, work attendance, and emotional wellbeing. Conditions like endometriosis can affect fertility if not diagnosed and treated early." },
  "My blood sugar is high": { title: "High Blood Sugar (Hyperglycemia)", description: "Elevated blood sugar levels may indicate prediabetes or diabetes. Chronic high blood sugar damages blood vessels, nerves, and organs throughout the body.", impact: "Uncontrolled blood sugar causes fatigue, frequent urination, blurred vision, slow wound healing, and over time leads to serious complications including neuropathy, kidney disease, and cardiovascular problems." },
  "I have thyroid issues": { title: "Thyroid Disorders", description: "Thyroid disorders include hypothyroidism (underactive) and hyperthyroidism (overactive). The thyroid controls metabolism, energy, temperature regulation, and many body functions.", impact: "Thyroid imbalances cause weight changes, fatigue, mood swings, hair loss, temperature sensitivity, and can affect heart rate and fertility. Proper medication restores normal function." },
  "I'm struggling with hormonal imbalances": { title: "Hormonal Imbalances", description: "Hormonal imbalances occur when you have too much or too little of a hormone. They can affect metabolism, mood, reproduction, growth, and many body systems.", impact: "Hormonal imbalances cause weight gain, fatigue, mood swings, acne, hair changes, irregular periods, and can affect fertility and bone health. Treatment restores balance and relieves symptoms." },
  "I need help managing my diabetes": { title: "Diabetes Management", description: "Diabetes management involves monitoring blood sugar, medication adjustment, lifestyle modifications, and preventing complications. Both Type 1 and Type 2 require ongoing endocrinology care.", impact: "Well-managed diabetes prevents complications like blindness, kidney failure, amputations, and heart disease. Poor management leads to progressive organ damage and reduced life expectancy." },
};

// Specialty dropdown component
function SpecialtyDropdown({ onSpecialtyChange, onConcernClick }: { onSpecialtyChange?: (specialty: string) => void; onConcernClick?: (concern: string, specialty: string) => void }) {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('Mental Health');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedConcern, setSelectedConcern] = useState<{ concern: string; specialty: string } | null>(null);
  
  const handleChange = (value: string) => {
    setSelectedSpecialty(value);
    onSpecialtyChange?.(value);
  };

  const handleConcernBarClick = (concern: string, specialty: string) => {
    setSelectedConcern({ concern, specialty });
    setModalOpen(true);
  };

  const handleBookAppointment = () => {
    if (selectedConcern) {
      setModalOpen(false);
      onConcernClick?.(selectedConcern.concern, selectedConcern.specialty);
    }
  };

  const explanation = selectedConcern ? CONCERN_EXPLANATIONS[selectedConcern.concern] : null;

  const specialties = [
    { name: 'Mental Health', conditions: ['Anxiety & Stress', 'Depression', 'PTSD & Trauma', 'Bipolar Disorder', 'Schizophrenia', 'OCD', 'Eating Disorders', 'Addiction'], examples: ["I'm feeling anxious and overwhelmed", "I'm struggling with depression", "I have panic attacks", "I need help managing stress"] },
    { name: 'Cardiology', conditions: ['Hypertension', 'Heart Disease', 'Arrhythmia', 'Heart Failure', 'Coronary Artery Disease', 'Valve Disease', 'Pericarditis', 'Myocarditis'], examples: ["My blood pressure is high", "I have heart palpitations", "I experience chest pain", "I'm at risk for heart disease"] },
    { name: 'Dermatology', conditions: ['Acne', 'Eczema', 'Psoriasis', 'Skin Cancer', 'Warts', 'Rosacea', 'Vitiligo', 'Hair Loss'], examples: ["I have persistent acne", "My skin is itchy and inflamed", "I have unusual skin growths", "I'm experiencing hair loss"] },
    { name: 'Orthopedics', conditions: ['Fractures', 'Arthritis', 'Sprains', 'Torn Ligaments', 'Back Pain', 'Osteoporosis', 'Joint Replacement', 'Sports Injuries'], examples: ["I have chronic back pain", "My joints are stiff and painful", "I have a sports injury", "I'm recovering from a fracture"] },
    { name: 'Neurology', conditions: ['Migraines', 'Epilepsy', 'Parkinson\'s', 'Alzheimer\'s', 'MS', 'Neuropathy', 'Stroke', 'Tremors'], examples: ["I have frequent migraines", "I experience numbness or tingling", "I have tremors or involuntary movements", "I'm concerned about neurological symptoms"] },
    { name: 'Gastroenterology', conditions: ['GERD', 'IBS', 'Ulcers', 'Crohn\'s Disease', 'Colitis', 'Hepatitis', 'Pancreatitis', 'Gallstones'], examples: ["I have chronic heartburn", "I have digestive issues and bloating", "I experience abdominal pain", "I have irregular bowel movements"] },
    { name: 'Pediatrics', conditions: ['Vaccinations', 'Growth Issues', 'Asthma', 'Ear Infections', 'Allergies', 'ADHD', 'Developmental Delays', 'Childhood Obesity'], examples: ["My child has frequent ear infections", "I'm concerned about my child's growth", "My child has asthma or allergies", "I need developmental screening for my child"] },
    { name: 'General Practice', conditions: ['Cold & Flu', 'Blood Pressure', 'Diabetes', 'Cholesterol', 'Preventive Care', 'Chronic Disease', 'Medication Management', 'Health Screening'], examples: ["I need a general health checkup", "I have high blood pressure or cholesterol", "I need help managing chronic conditions", "I want preventive health screening"] },
    { name: 'Physical Therapy', conditions: ['Rehabilitation', 'Muscle Weakness', 'Joint Pain', 'Mobility Issues', 'Post-Surgery Recovery', 'Chronic Pain', 'Balance Disorders', 'Sports Recovery'], examples: ["I'm recovering from surgery", "I have limited mobility or flexibility", "I need rehabilitation after an injury", "I want to improve my physical strength"] },
    { name: 'Nutrition', conditions: ['Weight Management', 'Diabetes Diet', 'Heart Health', 'Digestive Issues', 'Food Allergies', 'Athletic Performance', 'Eating Disorders', 'Nutrient Deficiency'], examples: ["I want to lose weight healthily", "I need help managing my diabetes diet", "I have food allergies or intolerances", "I want to improve my athletic performance"] },
    { name: 'OBGYN', conditions: ['Pregnancy Care', 'Menstrual Disorders', 'PCOS', 'Menopause', 'Fertility Issues', 'Cervical Cancer Screening', 'Ovarian Cysts', 'Endometriosis'], examples: ["I have irregular periods", "I'm trying to get pregnant", "I'm experiencing menopause symptoms", "I have pelvic pain or cramping"] },
    { name: 'Endocrinology', conditions: ['Type 1 Diabetes', 'Type 2 Diabetes', 'Thyroid Disorders', 'Obesity', 'Hormonal Imbalances', 'Adrenal Disorders', 'Osteoporosis', 'Metabolic Syndrome'], examples: ["My blood sugar is high", "I have thyroid issues", "I'm struggling with hormonal imbalances", "I need help managing my diabetes"] },
  ];
  
  const selected = specialties.find(s => s.name === selectedSpecialty);
  
  return (
    <div className="space-y-4">
      <Select value={selectedSpecialty} onValueChange={handleChange}>
        <SelectTrigger className="w-full max-w-md">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {specialties.map((specialty) => (
            <SelectItem key={specialty.name} value={specialty.name}>
              {specialty.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {selected && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/50 rounded-xl p-5">
            <h3 className="font-semibold text-foreground mb-4">Conditions we treat:</h3>
            <div className="flex flex-wrap gap-3">
              {selected.conditions.map((condition) => (
                <Badge key={condition} variant="secondary" className="px-4 py-2 text-sm font-medium bg-white border-slate-300 text-slate-700 hover:bg-slate-50">
                  {condition}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground mb-4">Common concerns patients bring:</h3>
            <div className="space-y-2">
              {(selected as any).examples?.map((example: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => handleConcernBarClick(example, selected.name)}
                  className="w-full text-left px-5 py-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl font-semibold text-foreground hover:from-emerald-100 hover:to-teal-100 hover:border-emerald-400 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Concern Explanation Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-emerald-700">
              {explanation?.title || selectedConcern?.concern}
            </DialogTitle>
            <DialogDescription className="sr-only">Learn about this condition</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <h4 className="font-semibold text-sm text-slate-500 uppercase tracking-wide mb-2">What is this?</h4>
              <p className="text-foreground leading-relaxed">
                {explanation?.description || "This is a common health concern that our specialists can help you with."}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-slate-500 uppercase tracking-wide mb-2">How it affects daily life</h4>
              <p className="text-foreground leading-relaxed">
                {explanation?.impact || "This condition can affect your daily activities, work, and relationships. Our specialists provide personalized treatment plans to help you manage and overcome these challenges."}
              </p>
            </div>
            <div className="pt-2 border-t">
              <Button
                onClick={handleBookAppointment}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3"
                size="lg"
              >
                Book an Appointment
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-2">
                You'll be taken to our booking form with your concern pre-filled
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const SPECIALIZATIONS = [
  {
    name: "Anxiety & Stress",
    icon: Brain,
    description: "Manage anxiety, panic attacks, and stress-related disorders with evidence-based treatments.",
    details: "Anxiety disorders affect millions worldwide. Our psychiatrists specialize in cognitive-behavioral therapy (CBT), exposure therapy, and medication management to help you regain control. We treat generalized anxiety disorder, social anxiety, panic disorder, and performance anxiety.",
  },
  {
    name: "Depression",
    icon: Heart,
    description: "Comprehensive treatment for major depression, dysthymia, and mood disorders.",
    details: "Depression is treatable. We offer psychotherapy, medication management, and lifestyle interventions. Our specialists understand the nuances of depression and work with you to develop a personalized treatment plan that addresses your unique needs and circumstances.",
  },
  {
    name: "PTSD & Trauma",
    icon: Shield,
    description: "Specialized trauma-focused therapy for PTSD and traumatic stress disorders.",
    details: "Trauma can have lasting effects on mental health. We provide trauma-focused cognitive behavioral therapy (TF-CBT), EMDR, and other evidence-based treatments. Our trauma specialists create a safe environment for healing and recovery.",
  },
  {
    name: "Bipolar Disorder",
    icon: Brain,
    description: "Expert management of bipolar I, bipolar II, and cyclothymia.",
    details: "Bipolar disorder requires specialized care. Our psychiatrists have extensive experience with mood stabilizers, antipsychotics, and psychotherapy. We help manage manic episodes, depressive episodes, and maintain stability between episodes.",
  },
  {
    name: "ADHD",
    icon: Sparkles,
    description: "Diagnosis and treatment of ADHD in children, adolescents, and adults.",
    details: "ADHD affects focus, attention, and impulse control. We provide comprehensive evaluations, medication management, and behavioral strategies. Our approach is personalized to your age, symptoms, and life circumstances.",
  },
  {
    name: "OCD",
    icon: CheckCircle,
    description: "Specialized treatment for obsessive-compulsive disorder and related conditions.",
    details: "OCD can be debilitating, but it's highly treatable. We specialize in exposure and response prevention (ERP), cognitive therapy, and medication management. Our goal is to help you break the cycle of obsessions and compulsions.",
  },
  {
    name: "Addiction",
    icon: Award,
    description: "Comprehensive addiction treatment and substance abuse counseling.",
    details: "Addiction recovery is possible. We provide medication-assisted treatment, behavioral therapy, and support for alcohol, drug, and behavioral addictions. Our holistic approach addresses underlying causes and builds lasting recovery.",
  },
  {
    name: "Grief & Loss",
    icon: Heart,
    description: "Compassionate support for grief, bereavement, and loss.",
    details: "Grief is a natural process, but sometimes we need support. Our therapists provide compassionate counseling for loss of loved ones, life changes, and major transitions. We help you process grief and find meaning in your journey.",
  },
]

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { data: psychiatrists } = trpc.psychiatrist.list.useQuery(undefined);
  const [expandedFeature, setExpandedFeature] = useState<number | null>(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState(0);
  const [selectedDropdownSpecialty, setSelectedDropdownSpecialty] = useState('Mental Health');
  
  // Only show Mental Health specializations in tabs
  const showMentalHealthTabs = selectedDropdownSpecialty === 'Mental Health';
  
  // Handle concern click - navigate to booking with pre-filled concern
  const handleConcernClick = (concern: string, specialty: string) => {
    // Navigate to booking page with concern and specialty as query params
    const bookingUrl = `/book?concern=${encodeURIComponent(concern)}&specialty=${encodeURIComponent(specialty)}`;
    window.location.href = bookingUrl;
  };

  const featuredPsychiatrists = psychiatrists?.slice(0, 3) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="gradient-hero">
          <div className="container py-8 sm:py-16 md:py-28 px-4 sm:px-6">
            <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-center">
              <div className="text-white space-y-4 md:space-y-6">
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 text-xs sm:text-sm py-1 px-2 sm:px-3">
                    <Sparkles className="w-3 h-3 mr-1" />
                    AI-Powered Care Matching
                  </Badge>
                  <Badge className="bg-emerald-400/30 text-white border-emerald-300/40 hover:bg-emerald-400/40 font-semibold text-xs sm:text-sm py-1 px-2 sm:px-3">
                    🌙 Day or Night — Always Here
                  </Badge>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Get Seen —
                  <span className="block text-emerald-200">Day or Night.</span>
                </h1>
                <p className="text-xs sm:text-sm md:text-lg text-white/85 leading-relaxed max-w-lg">
                  Connect with verified healthcare professionals across all specialties — psychiatrists, therapists, cardiologists, dermatologists, nurses, clinical officers, and more — through secure video consultations.
                  We are here <strong className="text-white">24 hours a day, 7 days a week</strong> — whether it is 2 AM or a public holiday.
                  M-Pesa, insurance, card, and bank transfer accepted.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                  {isAuthenticated ? (
                    <>
                      <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold shadow-lg text-xs md:text-base w-full sm:w-auto" asChild>
                        <Link href="/ai-match">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Find My Match
                        </Link>
                      </Button>
                      <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-xs md:text-base w-full sm:w-auto" asChild>
                        <Link href="/find">Browse Providers</Link>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold shadow-lg text-xs md:text-base w-full sm:w-auto" asChild>
                        <a href="/custom-login">
                          Get Started Free
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </a>
                      </Button>
                      <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-xs md:text-base w-full sm:w-auto" asChild>
                        <Link href="/find">Browse Providers</Link>
                      </Button>
                    </>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-6 pt-4 md:pt-2">
                  {[
                    { value: "500+", label: "Patients Helped" },
                    { value: "50+", label: "Care Providers" },
                    { value: "24/7", label: "Always Available" },
                    { value: "4.9★", label: "Average Rating" },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center">
                      <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">{stat.value}</div>
                      <div className="text-xs sm:text-sm text-white/70">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Illustration */}
              <div className="hidden md:flex justify-center">
                <div className="relative">
                  <div className="w-80 h-80 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                    <div className="text-center space-y-4 p-8">
                      <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center mx-auto">
                        <Brain className="w-10 h-10 text-white" />
                      </div>
                      <p className="text-white font-semibold text-lg">Healthcare Support</p>
                      <p className="text-white/75 text-sm">Professional care, anytime, anywhere</p>
                      <div className="flex justify-center gap-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Floating cards */}
                  <div className="absolute -top-4 -right-4 bg-white rounded-xl p-3 shadow-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-foreground">Verified</p>
                        <p className="text-xs text-muted-foreground">Licensed MD</p>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-3 shadow-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
                        <Video className="w-4 h-4 text-teal-600" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-foreground">Video Session</p>
                        <p className="text-xs text-muted-foreground">Starting now</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="relative h-16 bg-background">
          <svg className="absolute -top-1 w-full" viewBox="0 0 1440 65" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 64L1440 64L1440 0C1200 48 960 64 720 48C480 32 240 0 0 0L0 64Z" fill="oklch(0.98 0.005 180)" />
          </svg>
        </div>
      </section>



      {/* ── Specializations with Tabs ────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-b from-secondary/20 to-background">
        <div className="container">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-3">Our Expertise</Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">
              We Specialize In
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Comprehensive healthcare across multiple specialties for a wide range of health conditions and disorders
            </p>
            <div className="mt-8 max-w-2xl mx-auto">
              <SpecialtyDropdown onSpecialtyChange={setSelectedDropdownSpecialty} onConcernClick={handleConcernClick} />
            </div>
          </div>
          
          {/* Tabs - Only show for Mental Health specialty */}
          {showMentalHealthTabs && (
          <div className="flex flex-wrap justify-center gap-3 mb-12 px-4">
            {SPECIALIZATIONS.map((spec, index) => {
              const Icon = spec.icon;
              const isSelected = selectedSpecialization === index;
              return (
                <button
                  key={spec.name}
                  onClick={() => setSelectedSpecialization(index)}
                  className={`px-5 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
                    isSelected
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-200 scale-105'
                      : 'bg-white/50 text-foreground hover:bg-white/80 border border-emerald-200/30 hover:border-emerald-300/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{spec.name}</span>
                </button>
              );
            })}
          </div>
          )}
          
          {/* Tab Content - Only show for Mental Health specialty */}
          {showMentalHealthTabs && (
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              {(() => {
                const spec = SPECIALIZATIONS[selectedSpecialization];
                const Icon = spec.icon;
                return (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-8 h-8 text-emerald-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-foreground">{spec.name}</h3>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{spec.description}</p>
                    <p className="text-foreground leading-relaxed">{spec.details}</p>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
                      <Link href={`/find?specialization=${encodeURIComponent(spec.name)}`}>
                        Find Specialists <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </div>
                );
              })()}
            </div>
            <div className="hidden md:block">
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-200/50">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-emerald-600 mb-2">100%</div>
                    <p className="text-muted-foreground">Licensed & Verified Specialists</p>
                  </div>
                  <div className="border-t border-emerald-200/50 pt-4">
                    <p className="text-sm text-foreground leading-relaxed">
                      All our psychiatrists and therapists are fully licensed, credentialed, and specialized in treating {SPECIALIZATIONS[selectedSpecialization].name.toLowerCase()}. We ensure you receive expert, evidence-based care.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section className="py-12 md:py-20 bg-background px-4 sm:px-6">
        <div className="container">
          <div className="text-center mb-8 md:mb-14">
            <Badge variant="secondary" className="mb-2 md:mb-3 text-xs md:text-sm">Why AFYA</Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 md:mb-4">
              Everything You Need for Better Healthcare
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-xs sm:text-sm md:text-lg">
              A comprehensive platform designed to make quality healthcare accessible, 
              affordable, and effective for everyone.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {FEATURES.map((feature, index) => (
              <Card 
                key={feature.title} 
                className="card-hover border-border/50 shadow-sm cursor-pointer transition-all hover:shadow-md" 
                onClick={() => setExpandedFeature(expandedFeature === index ? null : index)}
              >
                <CardContent className="p-4 md:p-6 space-y-3 md:space-y-4">
                  <div className="flex items-start justify-between">
                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl ${feature.color} flex items-center justify-center flex-shrink-0`}>
                      <feature.icon className="w-5 h-5 md:w-6 md:h-6" />
                    </div>
                    <ChevronDown className={`w-4 h-4 md:w-5 md:h-5 text-muted-foreground transition-transform duration-300 ${expandedFeature === index ? 'rotate-180' : ''}`} />
                  </div>
                  <h3 className="text-base md:text-lg font-semibold text-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-xs md:text-sm leading-relaxed">{feature.desc}</p>
                  {expandedFeature === index && (
                    <div className="pt-3 md:pt-4 border-t border-border/50 animate-in fade-in duration-300">
                      <p className="text-xs md:text-sm text-foreground leading-relaxed">{feature.details}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex justify-center mt-12">
            <Button size="lg" className="bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-lg" asChild>
              <Link href="/ai-match">
                <Sparkles className="w-4 h-4 mr-2" />
                Book Now
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Simple Process</Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">How AFYA Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
              Start your healthcare journey in four simple steps.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <div key={step.step} className="relative text-center">
                <div className="w-14 h-14 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-4 shadow-md">
                  <span className="text-white font-bold text-base sm:text-lg">{step.step}</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-sm sm:text-base" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-xs sm:text-sm">{step.desc}</p>
                {i < STEPS.length - 1 && (
                  <ChevronRight className="hidden lg:block absolute top-5 -right-3 w-6 h-6 text-muted-foreground/40" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Psychiatrists ────────────────────────────────────────── */}
      {featuredPsychiatrists.length > 0 && (
        <section className="py-20 bg-background">
          <div className="container">
            <div className="flex items-center justify-between mb-10 flex-col sm:flex-row gap-4">
              <div>
                <Badge variant="secondary" className="mb-2">Our Experts</Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Featured Providers</h2>
              </div>
              <Button variant="outline" asChild>
                <Link href="/find">
                  View All <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPsychiatrists.map(({ psychiatrist, user: psUser, specializations }) => (
                <Card key={psychiatrist.id} className="card-hover border-border/50 shadow-sm overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        {psychiatrist.photoUrl ? (
                          <img src={psychiatrist.photoUrl} alt={psUser.name ?? ""} className="w-14 h-14 rounded-2xl object-cover" />
                        ) : (
                          <span className="text-2xl font-bold text-primary">
                            {psUser.name?.charAt(0)?.toUpperCase() ?? "D"}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="font-semibold text-foreground truncate" style={{ fontFamily: "'Inter', sans-serif" }}>
                            {psUser.name}
                          </h3>
                          <FavoriteButton psychiatristId={psychiatrist.id} size="sm" />
                        </div>
                        <p className="text-sm text-muted-foreground">{psychiatrist.location ?? "Online"}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{Number(psychiatrist.rating).toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">({psychiatrist.reviewCount} reviews)</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{psychiatrist.bio}</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-lg font-bold text-primary">
                            KES {Number(psychiatrist.sessionFeeKes).toLocaleString()}
                          </span>
                          <span className="text-xs text-muted-foreground ml-1">/session</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1" asChild>
                          <Link href={`/psychiatrist/${psychiatrist.id}`}>View Profile</Link>
                        </Button>
                        <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-700" asChild>
                          <Link href={`/psychiatrist/${psychiatrist.id}/book`}>Book Now</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="container">
          <div className="gradient-hero rounded-3xl p-10 md:p-16 text-center text-white">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-6">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
              Get Seen for KES 3,500 / Session — 24/7
            </h2>
            <p className="text-white/85 text-sm sm:text-base md:text-lg max-w-xl mx-auto mb-4">
              Psychiatrists, therapists, nurses, clinical officers, and more — available around the clock.
              M-Pesa, insurance, card, and bank transfer accepted.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {["M-Pesa", "NHIF / SHA", "Jubilee", "AAR", "CIC", "Visa / Mastercard", "Bank Transfer"].map(pm => (
                <span key={pm} className="px-2 sm:px-3 py-1 rounded-full bg-white/15 text-white/90 text-xs font-medium border border-white/20">{pm}</span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              {isAuthenticated ? (
                <>
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold shadow-lg text-sm sm:text-base" asChild>
                    <Link href="/intake">
                      Complete Intake Form
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
                    <Link href="/ai-match">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Find My Provider
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold shadow-lg" asChild>
                    <a href="/custom-login">
                      Get Seen Today
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
                    <Link href="/find">Browse Providers</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="bg-foreground text-white py-12">
        <div className="container">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><Link href="/find" className="hover:text-white transition">Find a Provider</Link></li>
                <li><Link href="/ai-match" className="hover:text-white transition">AI Matching</Link></li>
                <li><Link href="/your-clinic" className="hover:text-white transition">Your Clinic</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Facilities</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><Link href="/clinic-registration" className="hover:text-white transition">Register Clinic</Link></li>
                <li><Link href="/pharmacy-registration" className="hover:text-white transition">Register Pharmacy</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <p className="text-sm text-white/70">support@afya.com</p>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-sm text-white/50">
            <p>&copy; 2026 AFYA. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
