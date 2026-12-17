'use client';

import { Box } from '@chakra-ui/react';

/**
 * Lightweight SVG illustration of a rural Gram Panchayat village scene for the desktop Hero section.
 * Depicts Gram Panchayat Bhawan, village houses, agricultural fields, trees, soft hills, and sunrise.
 */
export function RuralVillageHeroIllustration() {
  return (
    <Box
      display={{ base: 'none', lg: 'flex' }}
      alignItems="flex-end"
      justifyContent="flex-end"
      flexShrink={0}
      w={{ lg: '310px', xl: '370px' }}
      maxW="100%"
      aria-hidden="true"
      userSelect="none"
    >
      <svg
        viewBox="0 0 380 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <defs>
          <linearGradient id="gpdpSunGlow" x1="270" y1="20" x2="270" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD88A" />
            <stop offset="100%" stopColor="#FFE7D6" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="gpdpHillBack" x1="0" y1="115" x2="380" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B8DDFB" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C9C5F8" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="gpdpFields" x1="20" y1="165" x2="360" y2="225" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BCE6CA" />
            <stop offset="100%" stopColor="#8FD1A6" />
          </linearGradient>
        </defs>

        {/* Sunrise */}
        <circle cx="288" cy="64" r="36" fill="url(#gpdpSunGlow)" />
        <circle cx="288" cy="64" r="20" fill="#FDBA4D" opacity="0.85" />
        <path d="M254 64C254 45.2 269.2 30 288 30" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.65" />

        {/* Soft Hills */}
        <path
          d="M12 162C58 120 112 124 166 150C214 172 264 114 334 128C354 132 368 140 374 152V178H12V162Z"
          fill="url(#gpdpHillBack)"
        />
        <path
          d="M8 172C76 146 140 156 208 168C276 180 326 148 376 164V205H8V172Z"
          fill="#D7EBFA"
          opacity="0.75"
        />

        {/* Agricultural Fields */}
        <path
          d="M8 188C84 172 184 178 268 188C316 194 352 188 376 182V218C376 222.4 372.4 226 368 226H16C11.6 226 8 222.4 8 218V188Z"
          fill="url(#gpdpFields)"
        />
        <path d="M24 202C88 192 146 198 206 208" stroke="#19663D" strokeOpacity="0.28" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M18 214C96 202 158 210 232 220" stroke="#19663D" strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M248 208C294 198 332 198 364 202" stroke="#19663D" strokeOpacity="0.25" strokeWidth="1.5" strokeLinecap="round" />

        {/* Subtle village-inspired clouds / line art */}
        <path d="M58 64C64 56 78 56 84 64C92 64 96 72 90 76H52C46 72 50 64 58 64Z" fill="#FFFFFF" fillOpacity="0.82" />
        <path d="M174 44C179 38 190 38 195 44C201 44 204 50 199 53H169C164 50 168 44 174 44Z" fill="#FFFFFF" fillOpacity="0.72" />

        {/* Village Trees (Left & Right) */}
        <rect x="44" y="156" width="5" height="28" rx="2" fill="#8C6239" />
        <circle cx="46.5" cy="144" r="18" fill="#4F9E5F" />
        <circle cx="36" cy="150" r="11" fill="#287744" />
        <circle cx="57" cy="150" r="11" fill="#5CB26E" />

        <rect x="330" y="152" width="5" height="32" rx="2" fill="#8C6239" />
        <circle cx="332.5" cy="139" r="19" fill="#287744" />
        <circle cx="320" cy="145" r="12" fill="#4F9E5F" />
        <circle cx="344" cy="147" r="11" fill="#5CB26E" />

        {/* Left Village House */}
        <rect x="68" y="148" width="44" height="34" rx="2" fill="#FFFFFF" stroke="#075A95" strokeWidth="1.5" />
        <path d="M62 148L90 128L118 148H62Z" fill="#F58819" stroke="#C2410C" strokeWidth="1.2" />
        <rect x="84" y="162" width="12" height="20" rx="1.5" fill="#195FC1" />
        <rect x="73" y="156" width="8" height="8" rx="1" fill="#A9DDFB" />

        {/* Right Village House */}
        <rect x="266" y="152" width="42" height="30" rx="2" fill="#FFFFFF" stroke="#075A95" strokeWidth="1.5" />
        <path d="M260 152L287 134L314 152H260Z" fill="#5288E8" stroke="#075A95" strokeWidth="1.2" />
        <rect x="281" y="164" width="12" height="18" rx="1.5" fill="#1E1E69" />
        <rect x="270" y="159" width="7" height="7" rx="1" fill="#A9DDFB" />
        <rect x="297" y="159" width="7" height="7" rx="1" fill="#A9DDFB" />

        {/* Central Gram Panchayat Bhawan */}
        <rect x="122" y="114" width="134" height="72" rx="4" fill="#FFFFFF" stroke="#075A95" strokeWidth="1.8" />
        <path d="M112 114L189 80L266 114H112Z" fill="#1769C2" stroke="#075A95" strokeWidth="1.6" />
        <rect x="150" y="96" width="78" height="13" rx="2.5" fill="#E4F3FF" />
        <path d="M168 102.5H210" stroke="#075A95" strokeWidth="2" strokeLinecap="round" />

        {/* Pillars & Doorway */}
        <rect x="136" y="124" width="8" height="62" fill="#E4F3FF" stroke="#B6D2EE" strokeWidth="1" />
        <rect x="234" y="124" width="8" height="62" fill="#E4F3FF" stroke="#B6D2EE" strokeWidth="1" />
        <rect x="174" y="144" width="30" height="42" rx="2" fill="#1E1E69" />
        <path d="M174 148C174 139 204 139 204 148" fill="#195FC1" />
        <rect x="150" y="132" width="16" height="16" rx="2" fill="#A9DDFB" stroke="#075A95" strokeWidth="1" />
        <rect x="212" y="132" width="16" height="16" rx="2" fill="#A9DDFB" stroke="#075A95" strokeWidth="1" />

        {/* Flagpole Accent */}
        <line x1="189" y1="58" x2="189" y2="80" stroke="#172B4D" strokeWidth="1.8" />
        <rect x="190" y="59" width="16" height="3.5" fill="#FF914D" />
        <rect x="190" y="62.5" width="16" height="3.5" fill="#FFFFFF" />
        <rect x="190" y="66" width="16" height="3.5" fill="#19663D" />

        {/* Foreground Road Line Artwork */}
        <path d="M162 186L138 226M216 186L242 226" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </Box>
  );
}
