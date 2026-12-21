import React from 'react';

// SVG illustrated personality character avatars
export function CharacterReading({ color = '#e8845c', size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <ellipse cx="40" cy="68" rx="18" ry="8" fill={color} opacity="0.15"/>
      <rect x="28" y="44" width="24" height="22" rx="8" fill={color}/>
      {/* Head */}
      <circle cx="40" cy="32" r="14" fill="#FDDCB5"/>
      {/* Hair */}
      <ellipse cx="40" cy="20" rx="13" ry="7" fill="#5C3D1E"/>
      <rect x="27" y="20" width="6" height="10" rx="3" fill="#5C3D1E"/>
      {/* Eyes */}
      <circle cx="35" cy="32" r="2" fill="#3D2B1F"/>
      <circle cx="45" cy="32" r="2" fill="#3D2B1F"/>
      {/* Smile */}
      <path d="M36 38 Q40 41 44 38" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      {/* Book */}
      <rect x="22" y="50" width="14" height="10" rx="2" fill="#fff" stroke={color} strokeWidth="1.5"/>
      <line x1="29" y1="50" x2="29" y2="60" stroke={color} strokeWidth="1"/>
    </svg>
  );
}

export function CharacterThinking({ color = '#d4845c', size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="40" cy="68" rx="18" ry="8" fill={color} opacity="0.15"/>
      <rect x="28" y="44" width="24" height="22" rx="8" fill={color}/>
      <circle cx="40" cy="32" r="14" fill="#FDDCB5"/>
      {/* Curly hair */}
      <ellipse cx="40" cy="19" rx="14" ry="8" fill="#8B4513"/>
      <circle cx="27" cy="22" r="5" fill="#8B4513"/>
      <circle cx="53" cy="22" r="5" fill="#8B4513"/>
      <circle cx="33" cy="18" r="4" fill="#8B4513"/>
      <circle cx="47" cy="18" r="4" fill="#8B4513"/>
      {/* Eyes thinking */}
      <circle cx="35" cy="32" r="2" fill="#3D2B1F"/>
      <circle cx="45" cy="32" r="2" fill="#3D2B1F"/>
      {/* Thinking face */}
      <path d="M37 37 Q40 39 43 37" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      {/* Thought bubble */}
      <circle cx="56" cy="20" r="3" fill="#fff" stroke={color} strokeWidth="1"/>
      <circle cx="62" cy="14" r="5" fill="#fff" stroke={color} strokeWidth="1"/>
      <circle cx="56" cy="27" r="1.5" fill={color} opacity="0.5"/>
      <circle cx="58" cy="24" r="1" fill={color} opacity="0.4"/>
    </svg>
  );
}

export function CharacterHappy({ color = '#c96a3a', size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="40" cy="68" rx="18" ry="8" fill={color} opacity="0.15"/>
      <rect x="28" y="44" width="24" height="22" rx="8" fill={color}/>
      <circle cx="40" cy="32" r="14" fill="#F5C5A3"/>
      {/* Straight hair */}
      <rect x="26" y="17" width="28" height="10" rx="5" fill="#2C1810"/>
      <rect x="26" y="20" width="5" height="16" rx="2.5" fill="#2C1810"/>
      <rect x="49" y="20" width="5" height="16" rx="2.5" fill="#2C1810"/>
      {/* Happy eyes */}
      <path d="M33 31 Q35 28 37 31" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M43 31 Q45 28 47 31" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      {/* Big smile */}
      <path d="M34 37 Q40 43 46 37" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      {/* Arms up */}
      <line x1="28" y1="52" x2="18" y2="42" stroke={color} strokeWidth="4" strokeLinecap="round"/>
      <line x1="52" y1="52" x2="62" y2="42" stroke={color} strokeWidth="4" strokeLinecap="round"/>
    </svg>
  );
}

export function CharacterAnalyst({ color = '#bf6030', size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="40" cy="68" rx="18" ry="8" fill={color} opacity="0.15"/>
      <rect x="28" y="44" width="24" height="22" rx="8" fill={color}/>
      <circle cx="40" cy="32" r="14" fill="#FDDCB5"/>
      {/* Short hair */}
      <ellipse cx="40" cy="20" rx="13" ry="6" fill="#4A3728"/>
      {/* Glasses */}
      <rect x="29" y="29" width="9" height="7" rx="3" stroke="#4A3728" strokeWidth="1.5" fill="none"/>
      <rect x="42" y="29" width="9" height="7" rx="3" stroke="#4A3728" strokeWidth="1.5" fill="none"/>
      <line x1="38" y1="32" x2="42" y2="32" stroke="#4A3728" strokeWidth="1.5"/>
      {/* Neutral expression */}
      <line x1="36" y1="39" x2="44" y2="39" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round"/>
      {/* Chart in hand */}
      <rect x="44" y="48" width="12" height="14" rx="2" fill="#fff" stroke={color} strokeWidth="1.5"/>
      <rect x="46" y="56" width="2" height="4" fill={color} opacity="0.6"/>
      <rect x="49" y="53" width="2" height="7" fill={color} opacity="0.8"/>
      <rect x="52" y="50" width="2" height="10" fill={color}/>
    </svg>
  );
}

export function CharacterGroup({ size = 160 }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 160 112" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Ground shadow */}
      <ellipse cx="80" cy="106" rx="65" ry="6" fill="#E8C4A0" opacity="0.4"/>

      {/* Person 1 - left */}
      <rect x="8" y="60" width="22" height="30" rx="7" fill="#E8845C"/>
      <circle cx="19" cy="50" r="11" fill="#FDDCB5"/>
      <ellipse cx="19" cy="41" rx="10" ry="6" fill="#5C3D1E"/>
      <circle cx="15" cy="50" r="1.8" fill="#3D2B1F"/>
      <circle cx="23" cy="50" r="1.8" fill="#3D2B1F"/>
      <path d="M16 55 Q19 58 22 55" stroke="#3D2B1F" strokeWidth="1.2" strokeLinecap="round" fill="none"/>

      {/* Person 2 - center left */}
      <rect x="35" y="55" width="24" height="34" rx="8" fill="#C96A3A"/>
      <circle cx="47" cy="44" r="13" fill="#F5C5A3"/>
      <ellipse cx="47" cy="33" rx="12" ry="7" fill="#2C1810"/>
      <rect x="34" y="35" width="5" height="14" rx="2.5" fill="#2C1810"/>
      <circle cx="43" cy="44" r="2" fill="#3D2B1F"/>
      <circle cx="51" cy="44" r="2" fill="#3D2B1F"/>
      <path d="M44 50 Q47 54 50 50" stroke="#3D2B1F" strokeWidth="1.3" strokeLinecap="round" fill="none"/>

      {/* Person 3 - center (tallest) */}
      <rect x="62" y="50" width="26" height="38" rx="8" fill="#BF6030"/>
      <circle cx="75" cy="38" r="14" fill="#FDDCB5"/>
      <ellipse cx="75" cy="26" rx="13" ry="7" fill="#8B4513"/>
      <circle cx="75" cy="26" rx="13" ry="5" fill="#8B4513"/>
      <circle cx="70" cy="38" r="2.2" fill="#3D2B1F"/>
      <circle cx="80" cy="38" r="2.2" fill="#3D2B1F"/>
      <path d="M71 44 Q75 48 79 44" stroke="#3D2B1F" strokeWidth="1.4" strokeLinecap="round" fill="none"/>

      {/* Person 4 - center right */}
      <rect x="92" y="58" width="22" height="30" rx="7" fill="#D4845C"/>
      <circle cx="103" cy="47" r="11" fill="#F5C5A3"/>
      <rect x="92" y="36" width="22" height="9" rx="5" fill="#4A3728"/>
      <rect x="92" y="39" width="4" height="16" rx="2" fill="#4A3728"/>
      <rect x="110" y="39" width="4" height="16" rx="2" fill="#4A3728"/>
      <circle cx="99" cy="47" r="1.8" fill="#3D2B1F"/>
      <circle cx="107" cy="47" r="1.8" fill="#3D2B1F"/>
      <path d="M100 52 Q103 55 106 52" stroke="#3D2B1F" strokeWidth="1.2" strokeLinecap="round" fill="none"/>

      {/* Person 5 - right */}
      <rect x="118" y="63" width="22" height="27" rx="7" fill="#E8A07A"/>
      <circle cx="129" cy="52" r="11" fill="#FDDCB5"/>
      <ellipse cx="129" cy="43" rx="10" ry="6" fill="#3D2315"/>
      <circle cx="125" cy="52" r="1.8" fill="#3D2B1F"/>
      <circle cx="133" cy="52" r="1.8" fill="#3D2B1F"/>
      <path d="M126 57 Q129 60 132 57" stroke="#3D2B1F" strokeWidth="1.2" strokeLinecap="round" fill="none"/>

      {/* Type badges */}
      <rect x="5" y="86" width="28" height="11" rx="5" fill="#E8845C"/>
      <text x="19" y="95" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">ENFP</text>
      <rect x="33" y="84" width="28" height="11" rx="5" fill="#C96A3A"/>
      <text x="47" y="93" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">INTJ</text>
      <rect x="62" y="84" width="26" height="11" rx="5" fill="#BF6030"/>
      <text x="75" y="93" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">ISFJ</text>
      <rect x="90" y="84" width="28" height="11" rx="5" fill="#D4845C"/>
      <text x="104" y="93" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">ENTP</text>
      <rect x="118" y="86" width="28" height="11" rx="5" fill="#E8A07A"/>
      <text x="132" y="95" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">ISTJ</text>
    </svg>
  );
}

export function CharacterTeam({ size = 160 }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Table */}
      <rect x="25" y="72" width="110" height="8" rx="4" fill="#E8C4A0"/>
      <rect x="35" y="80" width="8" height="20" rx="3" fill="#D4A47A"/>
      <rect x="117" y="80" width="8" height="20" rx="3" fill="#D4A47A"/>

      {/* Person left */}
      <rect x="20" y="46" width="22" height="28" rx="7" fill="#E8845C"/>
      <circle cx="31" cy="36" r="12" fill="#FDDCB5"/>
      <ellipse cx="31" cy="26" rx="11" ry="6" fill="#5C3D1E"/>
      <circle cx="27" cy="36" r="1.8" fill="#3D2B1F"/>
      <circle cx="35" cy="36" r="1.8" fill="#3D2B1F"/>
      <path d="M28 42 Q31 45 34 42" stroke="#3D2B1F" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      {/* Arm on table */}
      <line x1="20" y1="65" x2="25" y2="72" stroke="#E8845C" strokeWidth="5" strokeLinecap="round"/>

      {/* Person center */}
      <rect x="60" y="38" width="26" height="34" rx="8" fill="#BF6030"/>
      <circle cx="73" cy="26" r="14" fill="#F5C5A3"/>
      <ellipse cx="73" cy="14" rx="13" ry="8" fill="#8B4513"/>
      <circle cx="73" cy="14" r="8" fill="#6B3410"/>
      <circle cx="68" cy="26" r="2.2" fill="#3D2B1F"/>
      <circle cx="78" cy="26" r="2.2" fill="#3D2B1F"/>
      <path d="M69 32 Q73 36 77 32" stroke="#3D2B1F" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      {/* Laptop */}
      <rect x="56" y="64" width="32" height="10" rx="2" fill="#E8C4A0"/>
      <rect x="58" y="66" width="28" height="6" rx="1" fill="#fff" opacity="0.7"/>

      {/* Person right */}
      <rect x="115" y="46" width="22" height="28" rx="7" fill="#C96A3A"/>
      <circle cx="126" cy="36" r="12" fill="#FDDCB5"/>
      <rect x="115" y="25" width="22" height="8" rx="4" fill="#2C1810"/>
      <rect x="115" y="28" width="4" height="14" rx="2" fill="#2C1810"/>
      <rect x="133" y="28" width="4" height="14" rx="2" fill="#2C1810"/>
      <circle cx="122" cy="36" r="1.8" fill="#3D2B1F"/>
      <circle cx="130" cy="36" r="1.8" fill="#3D2B1F"/>
      <path d="M123 41 Q126 44 129 41" stroke="#3D2B1F" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <line x1="136" y1="65" x2="130" y2="72" stroke="#C96A3A" strokeWidth="5" strokeLinecap="round"/>
    </svg>
  );
}