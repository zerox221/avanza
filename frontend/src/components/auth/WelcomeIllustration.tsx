import React from 'react';

export const WelcomeIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 340 236"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full max-w-[340px] select-none ${className}`}
      aria-hidden="true"
    >
      {/* Sky Wobbly Blob Path (Electric #2547E8) */}
      <path
        d="M 28 62 C 34 32, 68 18, 118 16 C 172 14, 230 18, 276 34 C 316 48, 332 78, 326 122 C 322 158, 318 190, 282 208 C 246 226, 178 226, 112 222 C 54 218, 18 198, 14 154 C 10 112, 20 86, 28 62 Z"
        fill="#2547E8"
      />

      {/* Sun (Lime #C6F04A, r=22, centered at 262, 104) */}
      <g className="sun-animated">
        <circle cx="262" cy="104" r="22" fill="#C6F04A" />
      </g>

      {/* Cloud 1 (Mist #EEF0F2, 8px, round caps) */}
      <path
        d="M 52 72 Q 74 62, 98 72 Q 112 60, 134 72"
        stroke="#EEF0F2"
        strokeWidth="8"
        strokeLinecap="round"
        className="cloud1"
      />

      {/* Cloud 2 (Mist #EEF0F2, 85% opacity) */}
      <path
        d="M 184 56 Q 204 46, 224 56"
        stroke="#EEF0F2"
        strokeWidth="8"
        strokeLinecap="round"
        strokeOpacity="0.85"
        className="cloud2"
      />

      {/* Far Hill (Violet #5F31C4) */}
      <path
        d="M 16 196 C 58 174, 128 170, 196 182 C 256 192, 302 184, 326 194 L 326 230 L 14 230 Z"
        fill="#5F31C4"
      />

      {/* Near Hill / Ground (#1B1E26) */}
      <path
        d="M 14 198 C 64 188, 144 190, 218 198 C 274 204, 306 202, 326 208 L 326 234 L 14 234 Z"
        fill="#1B1E26"
      />

      {/* Sprout 1: x=66, height=18 */}
      <g className="stem s1">
        <path d="M 66 204 Q 65 194, 66 186" stroke="#C6F04A" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="60" cy="195" rx="9" ry="4.2" transform="rotate(-28 60 195)" fill="#C6F04A" />
        <ellipse cx="72" cy="193" rx="9" ry="4.2" transform="rotate(28 72 193)" fill="#C6F04A" />
        <circle cx="66" cy="186" r="4.5" fill="#C6F04A" />
      </g>

      {/* Sprout 2: x=124, height=34 */}
      <g className="stem s2">
        <path d="M 124 202 Q 122 184, 124 168" stroke="#C6F04A" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="117" cy="184" rx="9" ry="4.2" transform="rotate(-28 117 184)" fill="#C6F04A" />
        <ellipse cx="131" cy="182" rx="9" ry="4.2" transform="rotate(28 131 182)" fill="#C6F04A" />
        <circle cx="124" cy="168" r="4.5" fill="#C6F04A" />
      </g>

      {/* Sprout 3: x=182, height=52 */}
      <g className="stem s3">
        <path d="M 182 202 Q 180 174, 182 150" stroke="#C6F04A" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="174" cy="176" rx="9" ry="4.2" transform="rotate(-28 174 176)" fill="#C6F04A" />
        <ellipse cx="190" cy="173" rx="9" ry="4.2" transform="rotate(28 190 173)" fill="#C6F04A" />
        <circle cx="182" cy="150" r="4.5" fill="#C6F04A" />
      </g>

      {/* Sprout 4: x=240, height=72 */}
      <g className="stem s4">
        <path d="M 240 204 Q 237 166, 240 132" stroke="#C6F04A" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="231" cy="168" rx="9" ry="4.2" transform="rotate(-28 231 168)" fill="#C6F04A" />
        <ellipse cx="249" cy="164" rx="9" ry="4.2" transform="rotate(28 249 164)" fill="#C6F04A" />
        <circle cx="240" cy="132" r="4.5" fill="#C6F04A" />
      </g>

      {/* Sprout 5 (Hero Milestone with Flower): x=296, height=96 */}
      <g className="stem s5">
        <path d="M 296 206 Q 292 156, 296 110" stroke="#C6F04A" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="286" cy="158" rx="9" ry="4.2" transform="rotate(-28 286 158)" fill="#C6F04A" />
        <ellipse cx="306" cy="154" rx="9" ry="4.2" transform="rotate(28 306 154)" fill="#C6F04A" />

        {/* Milestone Flower */}
        <g className="flower flower-idle">
          {/* 5 Mist Petals on 9px radius, r=6.5 */}
          <circle cx="296" cy="101" r="6.5" fill="#EEF0F2" />
          <circle cx="304" cy="106" r="6.5" fill="#EEF0F2" />
          <circle cx="301" cy="116" r="6.5" fill="#EEF0F2" />
          <circle cx="291" cy="116" r="6.5" fill="#EEF0F2" />
          <circle cx="288" cy="106" r="6.5" fill="#EEF0F2" />
          {/* Lime Center (r=5.5) */}
          <circle cx="296" cy="110" r="5.5" fill="#C6F04A" />
          {/* Carbon Core Dot (r=2) */}
          <circle cx="296" cy="110" r="2" fill="#101114" />
        </g>
      </g>
    </svg>
  );
};
