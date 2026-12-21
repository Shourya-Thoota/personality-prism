// Complete personality type data for all 16 MBTI types

export const personalityTypes = {
  INTJ: {
    name: "Architect",
    code: "INTJ",
    group: "analysts",
    color: "#C0573B",
    tagline: "Imaginative and strategic thinkers with a plan for everything",
    description: "Architects are independent, innovative thinkers who are driven by their own original ideas to achieve improvements. They have a natural thirst for knowledge that shows itself early in life. They often know what they want to do with their careers at a young age and pursue their goals with determination and persistence.",
    strengths: [
      "Strategic and long-term thinkers",
      "Highly independent and self-confident",
      "Hard-working and determined",
      "Open-minded to new ideas",
      "Jack-of-all-trades with diverse knowledge"
    ],
    weaknesses: [
      "Can be overly critical and judgmental",
      "May dismiss emotions as irrational",
      "Sometimes arrogant about their intelligence",
      "Can be impatient with inefficiency",
      "May struggle with romantic relationships"
    ],
    careers: [
      "Software Architect",
      "Investment Banker",
      "Scientific Researcher",
      "Management Consultant",
      "Professor",
      "Judge",
      "Systems Engineer"
    ],
    famousPeople: [
      "Elon Musk",
      "Isaac Newton",
      "Friedrich Nietzsche",
      "Michelle Obama",
      "Christopher Nolan"
    ],
    compatibility: {
      best: ["ENFP", "ENTP"],
      good: ["INTJ", "ENTJ", "INFJ", "INFP"],
      challenging: ["ESFP", "ISFP", "ESFJ", "ISFJ"]
    },
    cognitiveFunctions: ["Ni", "Te", "Fi", "Se"]
  },

  INTP: {
    name: "Logician",
    code: "INTP",
    group: "analysts",
    color: "#C0573B",
    tagline: "Innovative inventors with an unquenchable thirst for knowledge",
    description: "Logicians are philosophical innovators, fascinated by logical analysis, systems, and design. They are absorbed in theory and search for the universal law behind everything they see. They want to understand the unifying themes of life, in all their complexity.",
    strengths: [
      "Highly analytical and objective",
      "Imaginative and original",
      "Open-minded and curious",
      "Enthusiastic about interesting topics",
      "Honest and straightforward"
    ],
    weaknesses: [
      "Can be disconnected from reality",
      "May appear condescending",
      "Often insensitive to emotions",
      "Prone to procrastination",
      "Can be overly private and withdrawn"
    ],
    careers: [
      "Software Developer",
      "Mathematician",
      "Philosopher",
      "Technical Writer",
      "Data Analyst",
      "Forensic Scientist",
      "Research Scientist"
    ],
    famousPeople: [
      "Albert Einstein",
      "Bill Gates",
      "Marie Curie",
      "Charles Darwin",
      "Socrates"
    ],
    compatibility: {
      best: ["ENTJ", "ENFJ"],
      good: ["INTP", "ENTP", "INTJ", "INFJ"],
      challenging: ["ESFJ", "ISFJ", "ESTJ", "ISTJ"]
    },
    cognitiveFunctions: ["Ti", "Ne", "Si", "Fe"]
  },

  ENTJ: {
    name: "Commander",
    code: "ENTJ",
    group: "analysts",
    color: "#C0573B",
    tagline: "Bold, imaginative, and strong-willed leaders who always find a way",
    description: "Commanders are natural-born leaders. They embody the gift of charisma and confidence, projecting authority in a way that draws crowds together behind a common goal. They are characterized by an often ruthless level of rationality.",
    strengths: [
      "Efficient and energetic",
      "Self-confident and decisive",
      "Strong-willed and determined",
      "Strategic long-term thinkers",
      "Charismatic and inspiring leaders"
    ],
    weaknesses: [
      "Can be stubborn and dominant",
      "May be intolerant of inefficiency",
      "Sometimes cold and ruthless",
      "Can be arrogant and dismissive",
      "Poor handling of emotions"
    ],
    careers: [
      "CEO / Executive",
      "Entrepreneur",
      "Lawyer",
      "University Professor",
      "Business Consultant",
      "Judge",
      "Politician"
    ],
    famousPeople: [
      "Steve Jobs",
      "Margaret Thatcher",
      "Napoleon Bonaparte",
      "Gordon Ramsay",
      "Franklin D. Roosevelt"
    ],
    compatibility: {
      best: ["INTP", "INFP"],
      good: ["ENTJ", "INTJ", "ENTP", "ENFP"],
      challenging: ["ISFP", "ESFP", "ISFJ", "ESFJ"]
    },
    cognitiveFunctions: ["Te", "Ni", "Se", "Fi"]
  },

  ENTP: {
    name: "Debater",
    code: "ENTP",
    group: "analysts",
    color: "#C0573B",
    tagline: "Smart and curious thinkers who cannot resist an intellectual challenge",
    description: "Debaters are the ultimate devil's advocates, thriving on the process of shredding arguments and beliefs and letting the ribbons drift in the wind for all to see. They don't do this because they're trying to achieve some deeper purpose; they do it because it's fun.",
    strengths: [
      "Knowledgeable and quick thinkers",
      "Original and creative",
      "Excellent brainstormers",
      "Charismatic and energetic",
      "Objective and fair-minded"
    ],
    weaknesses: [
      "Can be argumentative for sport",
      "May be insensitive to feelings",
      "Often intolerant of routine",
      "Can be unfocused and scattered",
      "May struggle to follow through"
    ],
    careers: [
      "Entrepreneur",
      "Lawyer",
      "Creative Director",
      "Software Developer",
      "Consultant",
      "Engineer",
      "Psychologist"
    ],
    famousPeople: [
      "Leonardo da Vinci",
      "Mark Twain",
      "Thomas Edison",
      "Benjamin Franklin",
      "Sacha Baron Cohen"
    ],
    compatibility: {
      best: ["INTJ", "INFJ"],
      good: ["ENTP", "INTP", "ENTJ", "ENFJ"],
      challenging: ["ISFJ", "ISTJ", "ESFJ", "ESTJ"]
    },
    cognitiveFunctions: ["Ne", "Ti", "Fe", "Si"]
  },

  INFJ: {
    name: "Advocate",
    code: "INFJ",
    group: "diplomats",
    color: "#10B981",
    tagline: "Quiet and mystical, yet very inspiring and tireless idealists",
    description: "Advocates are the rarest personality type, and they have a deep sense of idealism and integrity. They don't just dream of a better world—they take action to make it happen. They have a unique ability to see people's hidden potential.",
    strengths: [
      "Creative and insightful",
      "Principled and passionate",
      "Altruistic and compassionate",
      "Determined and purposeful",
      "Deep and meaningful connectors"
    ],
    weaknesses: [
      "Can be overly sensitive to criticism",
      "May be reluctant to open up",
      "Perfectionistic tendencies",
      "Can burn out easily",
      "May be overly private"
    ],
    careers: [
      "Counselor / Therapist",
      "Writer / Author",
      "Human Resources Manager",
      "Non-profit Director",
      "Healthcare Worker",
      "Social Worker",
      "Teacher"
    ],
    famousPeople: [
      "Martin Luther King Jr.",
      "Mother Teresa",
      "Nelson Mandela",
      "Lady Gaga",
      "Morgan Freeman"
    ],
    compatibility: {
      best: ["ENTP", "ENFP"],
      good: ["INFJ", "INTJ", "INFP", "ENFJ"],
      challenging: ["ESTP", "ISTP", "ESTJ", "ISTJ"]
    },
    cognitiveFunctions: ["Ni", "Fe", "Ti", "Se"]
  },

  INFP: {
    name: "Mediator",
    code: "INFP",
    group: "diplomats",
    color: "#10B981",
    tagline: "Poetic, kind, and altruistic people, always eager to help a good cause",
    description: "Mediators are true idealists, always looking for the hint of good in even the worst of people and events. They are guided by their principles rather than logic, excitement, or practicality. They seek harmony and authenticity in all areas of life.",
    strengths: [
      "Idealistic and empathetic",
      "Open-minded and flexible",
      "Creative and imaginative",
      "Passionate about their values",
      "Dedicated and hardworking for causes they believe in"
    ],
    weaknesses: [
      "Can be overly idealistic",
      "May take things too personally",
      "Difficult to get to know",
      "Can neglect practical matters",
      "May be self-critical"
    ],
    careers: [
      "Writer / Poet",
      "Artist / Designer",
      "Counselor",
      "Librarian",
      "Non-profit Worker",
      "Psychologist",
      "Physical Therapist"
    ],
    famousPeople: [
      "William Shakespeare",
      "J.R.R. Tolkien",
      "Princess Diana",
      "Johnny Depp",
      "Audrey Hepburn"
    ],
    compatibility: {
      best: ["ENTJ", "ENFJ"],
      good: ["INFP", "INFJ", "ENFP", "INTP"],
      challenging: ["ESTJ", "ISTJ", "ESTP", "ISTP"]
    },
    cognitiveFunctions: ["Fi", "Ne", "Si", "Te"]
  },

  ENFJ: {
    name: "Protagonist",
    code: "ENFJ",
    group: "diplomats",
    color: "#10B981",
    tagline: "Charismatic and inspiring leaders, able to mesmerize their listeners",
    description: "Protagonists are natural-born leaders, full of passion and charisma. They radiate authenticity, concern, and altruism. They are not afraid to stand up and speak when they feel something needs to be said, making them exceptional leaders.",
    strengths: [
      "Tolerant and reliable",
      "Charismatic and inspiring",
      "Altruistic and caring",
      "Natural leaders",
      "Excellent communicators"
    ],
    weaknesses: [
      "Can be overly idealistic",
      "May be too selfless",
      "Overly sensitive to criticism",
      "Can be manipulative when stressed",
      "May struggle to make tough decisions"
    ],
    careers: [
      "Teacher / Professor",
      "Human Resources Director",
      "Counselor",
      "Sales Manager",
      "Non-profit Leader",
      "Health Care Administrator",
      "Public Relations Manager"
    ],
    famousPeople: [
      "Barack Obama",
      "Oprah Winfrey",
      "Martin Luther King Jr.",
      "Jennifer Lawrence",
      "Ben Affleck"
    ],
    compatibility: {
      best: ["INTP", "INFP"],
      good: ["ENFJ", "INFJ", "ENFP", "ENTJ"],
      challenging: ["ISTP", "ESTP", "ISTJ", "ESTJ"]
    },
    cognitiveFunctions: ["Fe", "Ni", "Se", "Ti"]
  },

  ENFP: {
    name: "Campaigner",
    code: "ENFP",
    group: "diplomats",
    color: "#10B981",
    tagline: "Enthusiastic, creative, and sociable free spirits who can always find a reason to smile",
    description: "Campaigners are true free spirits—the life of the party. They are charming, independent, energetic, and compassionate. They focus on personal growth and often encourage the same in others. They see life as a big, complex puzzle.",
    strengths: [
      "Curious and observant",
      "Energetic and enthusiastic",
      "Excellent communicators",
      "Know how to relax and have fun",
      "Very popular and friendly"
    ],
    weaknesses: [
      "Can be disorganized",
      "May be overly optimistic",
      "Can be easily stressed",
      "Difficulty focusing",
      "May be overly emotional"
    ],
    careers: [
      "Journalist",
      "Actor / Performer",
      "Counselor",
      "Consultant",
      "Marketing Manager",
      "Entrepreneur",
      "Social Worker"
    ],
    famousPeople: [
      "Robin Williams",
      "Robert Downey Jr.",
      "Will Smith",
      "Ellen DeGeneres",
      "Oscar Wilde"
    ],
    compatibility: {
      best: ["INTJ", "INFJ"],
      good: ["ENFP", "ENTP", "INFP", "ENTJ"],
      challenging: ["ISTJ", "ESTJ", "ISFJ", "ESFJ"]
    },
    cognitiveFunctions: ["Ne", "Fi", "Te", "Si"]
  },

  ISTJ: {
    name: "Logistician",
    code: "ISTJ",
    group: "sentinels",
    color: "#3B82F6",
    tagline: "Practical and fact-minded individuals whose reliability cannot be doubted",
    description: "Logisticians are responsible organizers, driven to create and enforce order within systems and institutions. They are neat and orderly inside and out, and tend to have a procedure for everything they do.",
    strengths: [
      "Honest and direct",
      "Strong-willed and dutiful",
      "Very responsible",
      "Calm and practical",
      "Create and enforce order"
    ],
    weaknesses: [
      "Can be stubborn",
      "May be insensitive",
      "Can be judgmental",
      "Often resistant to change",
      "May blame themselves"
    ],
    careers: [
      "Accountant",
      "Military Officer",
      "Police Officer",
      "Judge",
      "Lawyer",
      "Financial Analyst",
      "Business Administrator"
    ],
    famousPeople: [
      "George Washington",
      "Angela Merkel",
      "Queen Elizabeth II",
      "Natalie Portman",
      "Denzel Washington"
    ],
    compatibility: {
      best: ["ESFP", "ESTP"],
      good: ["ISTJ", "ISFJ", "ESTJ", "ISTP"],
      challenging: ["ENFP", "INFP", "ENTP", "INTP"]
    },
    cognitiveFunctions: ["Si", "Te", "Fi", "Ne"]
  },

  ISFJ: {
    name: "Defender",
    code: "ISFJ",
    group: "sentinels",
    color: "#3B82F6",
    tagline: "Very dedicated and warm protectors, always ready to defend their loved ones",
    description: "Defenders are the most altruistic personality type. They are always ready to give back and contribute. They are loyal and dedicated, willing to work hard behind the scenes to maintain stability and care for their families.",
    strengths: [
      "Supportive and reliable",
      "Patient and observant",
      "Enthusiastic about their duties",
      "Loyal and hardworking",
      "Good practical skills"
    ],
    weaknesses: [
      "Can be shy and reserved",
      "May take things personally",
      "Can repress their feelings",
      "Reluctant to change",
      "May be too altruistic"
    ],
    careers: [
      "Nurse",
      "Elementary Teacher",
      "Social Worker",
      "Counselor",
      "Office Manager",
      "Librarian",
      "Healthcare Administrator"
    ],
    famousPeople: [
      "Queen Elizabeth II",
      "Beyoncé",
      "Kate Middleton",
      "Selena Gomez",
      "Dr. Watson (Sherlock Holmes)"
    ],
    compatibility: {
      best: ["ESTP", "ESFP"],
      good: ["ISFJ", "ISTJ", "ESFJ", "ISFP"],
      challenging: ["ENTP", "INTP", "ENFP", "INFP"]
    },
    cognitiveFunctions: ["Si", "Fe", "Ti", "Ne"]
  },

  ESTJ: {
    name: "Executive",
    code: "ESTJ",
    group: "sentinels",
    color: "#3B82F6",
    tagline: "Excellent administrators, unsurpassed at managing things or people",
    description: "Executives are representatives of tradition and order, utilizing their understanding of what is right and wrong to bring families and communities together. They embrace the values of honesty, dedication, and dignity.",
    strengths: [
      "Dedicated and strong-willed",
      "Direct and honest",
      "Loyal and patient",
      "Reliable and organized",
      "Excellent organizers"
    ],
    weaknesses: [
      "Can be inflexible and stubborn",
      "May be uncomfortable with unconventional situations",
      "Can be judgmental",
      "Too focused on social status",
      "Difficulty relaxing"
    ],
    careers: [
      "Business Executive",
      "Judge",
      "Financial Officer",
      "School Administrator",
      "Military Officer",
      "Police Officer",
      "Real Estate Agent"
    ],
    famousPeople: [
      "Frank Sinatra",
      "Judge Judy",
      "Sonia Sotomayor",
      "John D. Rockefeller",
      "Lyndon B. Johnson"
    ],
    compatibility: {
      best: ["ISFP", "ISTP"],
      good: ["ESTJ", "ISTJ", "ESFJ", "ESTP"],
      challenging: ["INFP", "ENFP", "INTP", "ENTP"]
    },
    cognitiveFunctions: ["Te", "Si", "Ne", "Fi"]
  },

  ESFJ: {
    name: "Consul",
    code: "ESFJ",
    group: "sentinels",
    color: "#3B82F6",
    tagline: "Extraordinarily caring, social, and popular people, always eager to help",
    description: "Consuls are the social butterflies of the personality types. They are altruists and take seriously their responsibility to help and do the right thing. They are popular and well-liked for their genuine concern for others.",
    strengths: [
      "Strong practical skills",
      "Strong sense of duty",
      "Very loyal",
      "Sensitive and warm",
      "Good at connecting with others"
    ],
    weaknesses: [
      "Worried about their social status",
      "Can be inflexible",
      "Reluctant to innovate",
      "Vulnerable to criticism",
      "Too selfless"
    ],
    careers: [
      "Healthcare Worker",
      "Elementary Teacher",
      "Social Worker",
      "Event Planner",
      "Human Resources",
      "Counselor",
      "Sales Representative"
    ],
    famousPeople: [
      "Taylor Swift",
      "Bill Clinton",
      "Jennifer Garner",
      "Danny Glover",
      "Ed Sheeran"
    ],
    compatibility: {
      best: ["ISTP", "ISFP"],
      good: ["ESFJ", "ISFJ", "ESTJ", "ESFP"],
      challenging: ["INTP", "ENTP", "INTJ", "ENTJ"]
    },
    cognitiveFunctions: ["Fe", "Si", "Ne", "Ti"]
  },

  ISTP: {
    name: "Virtuoso",
    code: "ISTP",
    group: "explorers",
    color: "#F59E0B",
    tagline: "Bold and practical experimenters, masters of all kinds of tools",
    description: "Virtuosos love to explore with their hands and their eyes, touching and examining the world around them with cool rationalism and spirited curiosity. They are natural makers, moving from project to project, building useful and superfluous things alike.",
    strengths: [
      "Optimistic and energetic",
      "Creative and practical",
      "Spontaneous and rational",
      "Know how to prioritize",
      "Great in a crisis"
    ],
    weaknesses: [
      "Can be stubborn",
      "May be insensitive",
      "Very private and reserved",
      "Easily bored",
      "Can be risky and unpredictable"
    ],
    careers: [
      "Mechanic",
      "Engineer",
      "Forensic Scientist",
      "Pilot",
      "Carpenter",
      "Chef",
      "Software Developer"
    ],
    famousPeople: [
      "Clint Eastwood",
      "Tom Cruise",
      "Michael Jordan",
      "Bear Grylls",
      "Bruce Lee"
    ],
    compatibility: {
      best: ["ESFJ", "ESTJ"],
      good: ["ISTP", "ESTP", "ISFP", "ISTJ"],
      challenging: ["ENFJ", "INFJ", "ENFP", "INFP"]
    },
    cognitiveFunctions: ["Ti", "Se", "Ni", "Fe"]
  },

  ISFP: {
    name: "Adventurer",
    code: "ISFP",
    group: "explorers",
    color: "#F59E0B",
    tagline: "Flexible and charming artists, always ready to explore and experience something new",
    description: "Adventurers are true artists—not necessarily in the typical sense of painting or sculpture, but in the sense that they use aesthetics, design, and their choices and actions to push the limits of social convention.",
    strengths: [
      "Charming and sensitive",
      "Imaginative and artistic",
      "Passionate and curious",
      "Passionate about helping others",
      "Very observant"
    ],
    weaknesses: [
      "Fiercely independent",
      "Unpredictable and unfocused",
      "Easily stressed",
      "Overly competitive",
      "Fluctuating self-esteem"
    ],
    careers: [
      "Artist / Designer",
      "Musician",
      "Chef",
      "Veterinarian",
      "Nurse",
      "Social Worker",
      "Massage Therapist"
    ],
    famousPeople: [
      "Marilyn Monroe",
      "Michael Jackson",
      "Bob Dylan",
      "Lana Del Rey",
      "David Bowie"
    ],
    compatibility: {
      best: ["ESTJ", "ESFJ"],
      good: ["ISFP", "ESFP", "ISTP", "ISFJ"],
      challenging: ["ENTJ", "INTJ", "ENTP", "INTP"]
    },
    cognitiveFunctions: ["Fi", "Se", "Ni", "Te"]
  },

  ESTP: {
    name: "Entrepreneur",
    code: "ESTP",
    group: "explorers",
    color: "#F59E0B",
    tagline: "Smart, energetic, and very perceptive people who truly enjoy living on the edge",
    description: "Entrepreneurs always have an impact on their immediate surroundings. They have a unique skill in noticing small changes. They use this to get ahead while others are still processing what happened. They are action-oriented risk-takers.",
    strengths: [
      "Bold and direct",
      "Rational and practical",
      "Original and perceptive",
      "Great people skills",
      "Good at handling crises"
    ],
    weaknesses: [
      "Can be insensitive",
      "Impatient and unfocused",
      "May be defiant",
      "Risk-prone behavior",
      "May miss the bigger picture"
    ],
    careers: [
      "Entrepreneur",
      "Sales Manager",
      "Firefighter",
      "Paramedic",
      "Detective",
      "Marketing Manager",
      "Professional Athlete"
    ],
    famousPeople: [
      "Donald Trump",
      "Madonna",
      "Ernest Hemingway",
      "Jack Nicholson",
      "Eddie Murphy"
    ],
    compatibility: {
      best: ["ISFJ", "ISTJ"],
      good: ["ESTP", "ISTP", "ESFP", "ESTJ"],
      challenging: ["INFJ", "ENFJ", "INFP", "ENFP"]
    },
    cognitiveFunctions: ["Se", "Ti", "Fe", "Ni"]
  },

  ESFP: {
    name: "Entertainer",
    code: "ESFP",
    group: "explorers",
    color: "#F59E0B",
    tagline: "Spontaneous, energetic, and enthusiastic people who life is never boring around",
    description: "Entertainers are spontaneous, energetic, and fun-loving. They take pleasure in the things around them: food, clothes, nature, animals, and especially people. They are generous with their time, energy, and emotions.",
    strengths: [
      "Bold and original",
      "Great sense of aesthetics",
      "Excellent people skills",
      "Observant and practical",
      "Know how to have fun"
    ],
    weaknesses: [
      "Sensitive to criticism",
      "Conflict-averse",
      "Easily bored",
      "Poor long-term planners",
      "Unfocused and scattered"
    ],
    careers: [
      "Event Planner",
      "Sales Representative",
      "Tour Guide",
      "Actor / Performer",
      "Fashion Designer",
      "Photographer",
      "Interior Designer"
    ],
    famousPeople: [
      "Marilyn Monroe",
      "Jamie Foxx",
      "Adam Levine",
      "Miley Cyrus",
      "Cameron Diaz"
    ],
    compatibility: {
      best: ["ISTJ", "ISFJ"],
      good: ["ESFP", "ESTP", "ISFP", "ESFJ"],
      challenging: ["INTJ", "ENTJ", "INFJ", "ENFJ"]
    },
    cognitiveFunctions: ["Se", "Fi", "Te", "Ni"]
  }
};

export const groupInfo = {
  analysts: {
    name: "Analysts",
    color: "#C0573B",
    gradient: "from-terracotta to-terracotta/80",
    description: "Intuitive and Thinking types, known for rationality, impartiality, and intellectual excellence.",
    types: ["INTJ", "INTP", "ENTJ", "ENTP"]
  },
  diplomats: {
    name: "Diplomats",
    color: "#10B981",
    gradient: "from-emerald-500 to-teal-600",
    description: "Intuitive and Feeling types, focused on empathy, cooperation, and personal growth.",
    types: ["INFJ", "INFP", "ENFJ", "ENFP"]
  },
  sentinels: {
    name: "Sentinels",
    color: "#3B82F6",
    gradient: "from-blue-500 to-blue-600",
    description: "Observant and Judging types, known for practicality, order, and security.",
    types: ["ISTJ", "ISFJ", "ESTJ", "ESFJ"]
  },
  explorers: {
    name: "Explorers",
    color: "#F59E0B",
    gradient: "from-amber-500 to-orange-600",
    description: "Observant and Prospecting types, notable for spontaneity, ingenuity, and flexibility.",
    types: ["ISTP", "ISFP", "ESTP", "ESFP"]
  }
};