import type { ReactNode } from "react";

function IconBase({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function IconFor(name: string) {
  const key = name.toLowerCase();

  if (key.includes("react")) {
    return (
      <IconBase>
        <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="10" ry="4.1" />
        <ellipse cx="12" cy="12" rx="10" ry="4.1" transform="rotate(60 12 12)" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.1"
          transform="rotate(120 12 12)"
        />
      </IconBase>
    );
  }

  if (key.includes("typescript") || key === "ts") {
    return (
      <IconBase>
        <rect x="3" y="3" width="18" height="18" rx="3.5" />
        <path d="M10 8v6.5a2.5 2.5 0 0 1-2.5 2.5H7" />
        <path d="M17 9.5h-2.2a2 2 0 0 0 0 4H16a2 2 0 0 1 0 4h-2.3" />
      </IconBase>
    );
  }

  if (key.includes("vite")) {
    return (
      <IconBase>
        <path
          d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"
          fill="currentColor"
          stroke="none"
        />
      </IconBase>
    );
  }

  if (key.includes("golang") || key === "go") {
    return (
      <IconBase>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <text
          x="12"
          y="15.6"
          textAnchor="middle"
          fontSize="8"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
          fill="currentColor"
          stroke="none"
        >
          Go
        </text>
      </IconBase>
    );
  }

  if (key.includes("postgres")) {
    return (
      <IconBase>
        <ellipse cx="12" cy="5.6" rx="7" ry="2.8" />
        <path d="M5 5.6v12.8c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V5.6" />
        <path d="M5 11.2c1.7 1.1 4 1.7 7 1.7s5.3-.6 7-1.7" />
        <text
          x="12"
          y="15"
          textAnchor="middle"
          fontSize="4.6"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
          fill="currentColor"
          stroke="none"
        >
          PG
        </text>
      </IconBase>
    );
  }

  if (key.includes("workers")) {
    return (
      <IconBase>
        <path
          d="m8.213.063 8.879 12.136-8.67 11.739h2.476l8.665-11.735-8.89-12.14Zm4.728 0 9.02 11.992-9.018 11.883h2.496L24 12.656v-1.199L15.434.063ZM7.178 2.02.01 11.398l-.01 1.2 7.203 9.644 1.238-1.676-6.396-8.556 6.361-8.313Z"
          fill="#F38020"
          stroke="none"
        />
      </IconBase>
    );
  }

  if (key.includes("d1")) {
    return (
      <IconBase>
        <path
          d="M12 2.8c-3.9 0-7 1.2-7 2.7v13c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7v-13c0-1.5-3.1-2.7-7-2.7Z"
          fill="#F38020"
          stroke="none"
        />
        <ellipse
          cx="12"
          cy="5.5"
          rx="7"
          ry="2.7"
          fill="#FBA94C"
          stroke="none"
        />
        <path
          d="M5 10.9c1.7 1.1 4 1.7 7 1.7s5.3-.6 7-1.7M5 16.1c1.7 1.1 4 1.7 7 1.7s5.3-.6 7-1.7"
          fill="none"
          stroke="#fff"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </IconBase>
    );
  }

  if (key.includes("r2")) {
    return (
      <IconBase>
        <path
          d="M4.6 7.4h14.8l-1.5 11.7a2.3 2.3 0 0 1-2.3 2H8.4a2.3 2.3 0 0 1-2.3-2L4.6 7.4Z"
          fill="#F38020"
          stroke="none"
        />
        <ellipse
          cx="12"
          cy="7.4"
          rx="7.4"
          ry="2.4"
          fill="#FBA94C"
          stroke="none"
        />
        <path
          d="M7.9 12.3h8.2M8.4 16.3h7.2"
          fill="none"
          stroke="#fff"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </IconBase>
    );
  }

  if (key.includes("cloudflare")) {
    return (
      <IconBase>
        <path
          d="M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727"
          fill="#F38020"
          stroke="none"
        />
      </IconBase>
    );
  }

  if (key.includes("codemirror") || key.includes("code")) {
    return (
      <IconBase>
        <path d="m8 7-5 5 5 5" />
        <path d="m16 7 5 5-5 5" />
        <path d="m14 4-4 16" />
      </IconBase>
    );
  }

  return (
    <IconBase>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="m9 9-3 3 3 3" />
      <path d="m15 9 3 3-3 3" />
    </IconBase>
  );
}

export function StackIcon({ name }: { name: string }) {
  return <>{IconFor(name)}</>;
}
