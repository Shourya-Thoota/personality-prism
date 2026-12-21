// Cognitive Functions Descriptions

export const cognitiveFunctions = {
  // Perceiving Functions - How we take in information
  Ni: {
    name: "Introverted Intuition",
    short: "Ni",
    description: "Focuses on internal insights, patterns, and future implications. Sees the big picture and connects seemingly unrelated information into a unified vision.",
    keywords: ["Vision", "Insight", "Pattern Recognition", "Future-focused"]
  },
  Ne: {
    name: "Extraverted Intuition",
    short: "Ne",
    description: "Explores possibilities, connections, and potential in the external world. Generates ideas and sees multiple angles and interpretations.",
    keywords: ["Possibilities", "Brainstorming", "Innovation", "Exploration"]
  },
  Si: {
    name: "Introverted Sensing",
    short: "Si",
    description: "Stores and recalls detailed past experiences and traditions. Compares present situations to past memories to make decisions.",
    keywords: ["Memory", "Tradition", "Detail-oriented", "Past Experience"]
  },
  Se: {
    name: "Extraverted Sensing",
    short: "Se",
    description: "Engages directly with the present moment and physical reality. Notices sensory details, reacts quickly, and seeks new experiences.",
    keywords: ["Present Moment", "Action", "Sensory Awareness", "Adaptability"]
  },
  
  // Judging Functions - How we make decisions
  Ti: {
    name: "Introverted Thinking",
    short: "Ti",
    description: "Analyzes and organizes information internally using logical frameworks. Seeks to understand how things work and values logical consistency.",
    keywords: ["Logic", "Analysis", "Internal Framework", "Precision"]
  },
  Te: {
    name: "Extraverted Thinking",
    short: "Te",
    description: "Organizes the external world efficiently. Implements systems, sets goals, and makes objective decisions based on facts and results.",
    keywords: ["Efficiency", "Organization", "Results-focused", "Objective"]
  },
  Fi: {
    name: "Introverted Feeling",
    short: "Fi",
    description: "Evaluates based on personal values and authenticity. Seeks alignment between actions and deeply-held beliefs and principles.",
    keywords: ["Values", "Authenticity", "Integrity", "Individuality"]
  },
  Fe: {
    name: "Extraverted Feeling",
    short: "Fe",
    description: "Focuses on group harmony and emotional atmosphere. Reads others' emotions, maintains social connections, and creates unity.",
    keywords: ["Harmony", "Empathy", "Social Awareness", "Connection"]
  }
};

// Function stack manifestations for each personality type
export const functionManifestations = {
  INTJ: {
    dominant: "Your dominant Ni gives you powerful insight into future outcomes and underlying patterns. You naturally see where things are heading and understand complex systems intuitively.",
    auxiliary: "Your auxiliary Te helps you organize and execute your visions efficiently. You create strategic plans and implement systems to achieve your goals.",
    tertiary: "Your tertiary Fi adds personal values to your decision-making. As you mature, you learn to balance logic with what truly matters to you personally.",
    inferior: "Your inferior Se can make you overlook present details or physical needs. Developing this function helps you stay grounded and enjoy sensory experiences."
  },
  INTP: {
    dominant: "Your dominant Ti drives you to build logical frameworks and understand how things work. You dissect ideas with precision and value internal consistency above all.",
    auxiliary: "Your auxiliary Ne explores countless possibilities and connections. You love brainstorming new theories and seeing patterns others miss.",
    tertiary: "Your tertiary Si provides you with detailed recall when needed. As you grow, you learn to appreciate past experiences and established methods.",
    inferior: "Your inferior Fe can make emotional expression challenging. Developing this helps you connect with others and consider group harmony."
  },
  ENTJ: {
    dominant: "Your dominant Te makes you a natural organizer and leader. You excel at creating efficient systems and driving toward concrete results.",
    auxiliary: "Your auxiliary Ni gives you strategic vision and long-term planning abilities. You anticipate obstacles and see the path to success clearly.",
    tertiary: "Your tertiary Se helps you stay aware of immediate opportunities. As you mature, you become more adaptable and present-focused.",
    inferior: "Your inferior Fi means personal feelings may be undervalued. Growth comes from honoring your own and others' emotional needs."
  },
  ENTP: {
    dominant: "Your dominant Ne makes you an idea generator and possibility explorer. You see connections everywhere and love intellectual challenges.",
    auxiliary: "Your auxiliary Ti analyzes and refines your ideas with logical precision. You build mental models and enjoy debugging concepts.",
    tertiary: "Your tertiary Fe helps you read social dynamics. As you develop, you become better at maintaining relationships and group harmony.",
    inferior: "Your inferior Si can make routine and detail management challenging. Developing this helps you follow through and learn from experience."
  },
  INFJ: {
    dominant: "Your dominant Ni provides profound insights into people and future possibilities. You naturally understand complex human dynamics and see meaningful patterns.",
    auxiliary: "Your auxiliary Fe helps you create harmony and deeply understand others' emotions. You're skilled at facilitating connections and fostering understanding.",
    tertiary: "Your tertiary Ti adds analytical depth to your insights. As you mature, you become better at logical analysis and questioning assumptions.",
    inferior: "Your inferior Se can make you disconnect from physical reality. Growth involves enjoying sensory experiences and staying present."
  },
  INFP: {
    dominant: "Your dominant Fi gives you a strong internal value system and authentic sense of self. You make decisions based on what feels right and meaningful to you.",
    auxiliary: "Your auxiliary Ne explores possibilities aligned with your values. You're imaginative and see potential for positive change everywhere.",
    tertiary: "Your tertiary Si helps you draw on meaningful past experiences. As you grow, you appreciate traditions that align with your values.",
    inferior: "Your inferior Te can make practical organization challenging. Developing this helps you implement your ideals effectively."
  },
  ENFJ: {
    dominant: "Your dominant Fe makes you attuned to group emotions and social harmony. You naturally facilitate connections and inspire others toward shared goals.",
    auxiliary: "Your auxiliary Ni gives you insight into people's potential and future possibilities. You see what others can become and guide them there.",
    tertiary: "Your tertiary Se helps you stay present and engaging. As you develop, you become more spontaneous and aware of your environment.",
    inferior: "Your inferior Ti can lead to overlooking logical inconsistencies. Growth comes from developing analytical thinking and personal boundaries."
  },
  ENFP: {
    dominant: "Your dominant Ne makes you endlessly curious and enthusiastic about possibilities. You see potential everywhere and love exploring new ideas and connections.",
    auxiliary: "Your auxiliary Fi ensures your explorations align with your values. You seek authenticity and meaning in everything you pursue.",
    tertiary: "Your tertiary Te helps you organize and execute your ideas. As you mature, you become better at following through systematically.",
    inferior: "Your inferior Si can make you overlook practical details and past lessons. Developing this helps you build on experience and maintain routines."
  },
  ISTJ: {
    dominant: "Your dominant Si gives you excellent memory and attention to detail. You draw on past experience to make reliable, proven decisions.",
    auxiliary: "Your auxiliary Te organizes your knowledge efficiently. You create systems and procedures that ensure quality and consistency.",
    tertiary: "Your tertiary Fi adds personal values to your principled approach. As you develop, you become more in touch with your feelings and others'.",
    inferior: "Your inferior Ne can make you resistant to untested ideas. Growth involves becoming more open to possibilities and innovation."
  },
  ISFJ: {
    dominant: "Your dominant Si makes you detail-oriented and tradition-respecting. You remember what works and maintain stability through proven methods.",
    auxiliary: "Your auxiliary Fe helps you care for others and maintain harmony. You're sensitive to people's needs and create supportive environments.",
    tertiary: "Your tertiary Ti provides logical analysis when needed. As you mature, you become better at objective evaluation and setting boundaries.",
    inferior: "Your inferior Ne can make change feel threatening. Developing this helps you embrace new possibilities and adapt more easily."
  },
  ESTJ: {
    dominant: "Your dominant Te makes you an efficient organizer and decision-maker. You implement systems, set clear expectations, and get things done.",
    auxiliary: "Your auxiliary Si grounds you in proven methods and practical experience. You trust what has worked before and maintain traditions.",
    tertiary: "Your tertiary Ne helps you consider alternatives. As you grow, you become more flexible and open to innovative approaches.",
    inferior: "Your inferior Fi can make you overlook personal values and emotions. Growth involves honoring feelings and individual differences."
  },
  ESFJ: {
    dominant: "Your dominant Fe makes you warm, supportive, and harmony-seeking. You naturally create welcoming environments and bring people together.",
    auxiliary: "Your auxiliary Si helps you remember details about people and maintain traditions. You create stability through established practices.",
    tertiary: "Your tertiary Ne opens you to new social possibilities. As you develop, you become more flexible and creative in relationships.",
    inferior: "Your inferior Ti can make objective analysis challenging. Developing this helps you set boundaries and think critically."
  },
  ISTP: {
    dominant: "Your dominant Ti gives you exceptional analytical and problem-solving abilities. You understand how things work and optimize systems logically.",
    auxiliary: "Your auxiliary Se makes you action-oriented and present-focused. You respond quickly to your environment and excel in hands-on situations.",
    tertiary: "Your tertiary Ni provides occasional insights into patterns. As you mature, you develop better long-term planning abilities.",
    inferior: "Your inferior Fe can make emotional expression difficult. Growth involves connecting with others and considering group harmony."
  },
  ISFP: {
    dominant: "Your dominant Fi gives you a strong sense of personal values and aesthetics. You seek authenticity and express yourself through creative action.",
    auxiliary: "Your auxiliary Se makes you present-focused and sensory-aware. You live in the moment and appreciate beauty in your surroundings.",
    tertiary: "Your tertiary Ni occasionally provides creative insights. As you develop, you gain better intuition about future directions.",
    inferior: "Your inferior Te can make organization and planning challenging. Developing this helps you implement your creative visions effectively."
  },
  ESTP: {
    dominant: "Your dominant Se makes you action-oriented and highly aware of your environment. You thrive on excitement and respond quickly to opportunities.",
    auxiliary: "Your auxiliary Ti analyzes situations logically and efficiently. You troubleshoot problems on the spot and find practical solutions.",
    tertiary: "Your tertiary Fe helps you read social dynamics. As you mature, you become more considerate of others' feelings and group harmony.",
    inferior: "Your inferior Ni can make long-term planning feel restrictive. Growth involves developing patience and considering future consequences."
  },
  ESFP: {
    dominant: "Your dominant Se makes you spontaneous, energetic, and fully present. You notice everything around you and create exciting experiences for others.",
    auxiliary: "Your auxiliary Fi ensures you stay true to your values while having fun. You make decisions based on what feels right and meaningful.",
    tertiary: "Your tertiary Te helps you organize when needed. As you develop, you become better at planning and following through on goals.",
    inferior: "Your inferior Ni can make abstract planning feel uncomfortable. Developing this helps you consider long-term implications and deeper meanings."
  }
};

export const functionStackOrder = {
  dominant: {
    title: "Dominant Function",
    description: "Your primary way of engaging with the world. This is your strongest and most natural function—your 'hero'.",
    emoji: "🎯"
  },
  auxiliary: {
    title: "Auxiliary Function",
    description: "Your supporting function that balances your dominant. It helps you make decisions and interact with others.",
    emoji: "🛡️"
  },
  tertiary: {
    title: "Tertiary Function",
    description: "Your developing function that emerges in adulthood. It adds nuance and depth as you mature.",
    emoji: "🌱"
  },
  inferior: {
    title: "Inferior Function",
    description: "Your least developed function and potential growth area. It can emerge under stress or require conscious effort.",
    emoji: "⚡"
  }
};