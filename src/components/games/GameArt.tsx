/* Custom storybook vector illustrations for DoodleRaft games.
 * Replaces generic system emojis with cohesive, shaded, high-contrast vector art. */

interface GameArtProps {
  id: string;
  size?: number;
  className?: string;
}

const INK = '#073D32';

export function GameArt({ id, size = 48, className = '' }: GameArtProps) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    className: `inline-block shrink-0 ${className}`,
    'aria-hidden': true as const,
  };

  switch (id) {
    /* ─── Market / Kitchen Food Items ─── */
    case 'apple':
      return (
        <svg {...props}>
          <path d="M32 18c-8-4-19 2-19 16 0 13 9 22 16 22 2 0 3-1 3-1s1 1 3 1c7 0 16-9 16-22 0-14-11-20-19-16Z" fill="#E85A4F" stroke={INK} strokeWidth="2.5" />
          <path d="M22 26c-3 4-3 10-1 14" stroke="#FF9B93" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M32 17c0-5 2-8 5-10" stroke="#6B4423" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M33 13c5-5 12-4 13 1-5 3-10 2-13-1Z" fill="#5CB88A" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'banana':
      return (
        <svg {...props}>
          <path d="M14 44c12 8 32 2 38-18 1-4 0-8-2-10-3 12-16 24-34 22-3 0-4 4-2 6Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M48 16l3-3" stroke="#6B4423" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 44c8 1 18-5 23-15" stroke="#FFF1B8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bread':
      return (
        <svg {...props}>
          <path d="M12 30c0-10 9-16 20-16s20 6 20 16v18a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V30Z" fill="#E39D52" stroke={INK} strokeWidth="2.5" />
          <path d="M16 31c0-7 7-12 16-12s16 5 16 12v16H16V31Z" fill="#F9DFB1" />
          <path d="M23 24l4 6M32 22l4 6M41 24l3 5" stroke="#C77B30" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'milk':
      return (
        <svg {...props}>
          <path d="M20 22h24v30a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V22Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <path d="M20 22l5-10h14l5 10Z" fill="#DDF2FC" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="25" y="8" width="14" height="4" rx="2" fill="#4BA3D3" stroke={INK} strokeWidth="2" />
          <rect x="20" y="33" width="24" height="12" fill="#89CFEF" />
          <circle cx="32" cy="39" r="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'carrot':
      return (
        <svg {...props}>
          <path d="M32 18c-3-7-10-9-11-4 3 3 7 4 11 4Zm0 0c0-8 5-12 8-8-1 4-4 7-8 8Zm0 0c4-5 11-5 11 0-4 2-8 2-11 0Z" fill="#5CB88A" stroke={INK} strokeWidth="2" />
          <path d="M22 22c0-4 20-4 20 0l-8 32c-1 3-3 3-4 0L22 22Z" fill="#F48037" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 30h7M29 38h6" stroke="#C95816" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'cheese':
      return (
        <svg {...props}>
          <path d="M10 44L46 18c5 3 8 9 8 16v14H10V44Z" fill="#FFD34E" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="10" y="36" width="44" height="14" rx="3" fill="#FFC438" stroke={INK} strokeWidth="2.5" />
          <circle cx="24" cy="43" r="3.5" fill="#E69D12" />
          <circle cx="38" cy="41" r="2.5" fill="#E69D12" />
          <circle cx="44" cy="29" r="3" fill="#E69D12" />
        </svg>
      );
    case 'berries':
      return (
        <svg {...props}>
          <path d="M22 22c-6 0-11 6-9 15 2 9 11 19 19 19s17-10 19-19c2-9-3-15-9-15H22Z" fill="#E84C5C" stroke={INK} strokeWidth="2.5" />
          <path d="M22 22c4-5 16-5 20 0l-5 4-5-3-5 3-5-4Z" fill="#5CB88A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="26" cy="34" r="1.5" fill="#FFE6A3" />
          <circle cx="34" cy="32" r="1.5" fill="#FFE6A3" />
          <circle cx="30" cy="42" r="1.5" fill="#FFE6A3" />
          <circle cx="38" cy="40" r="1.5" fill="#FFE6A3" />
        </svg>
      );
    case 'juice':
      return (
        <svg {...props}>
          <rect x="20" y="20" width="24" height="34" rx="4" fill="#FFA94D" stroke={INK} strokeWidth="2.5" />
          <path d="M36 20V11l7-3" stroke="#E85A4F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="32" cy="37" r="7" fill="#FFF3C4" stroke={INK} strokeWidth="2" />
          <path d="M32 30v14M25 37h14" stroke="#FFA94D" strokeWidth="1.8" />
        </svg>
      );
    case 'yogurt':
      return (
        <svg {...props}>
          <path d="M18 22h28l-4 30H22l-4-30Z" fill="#FFF9EE" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="15" y="16" width="34" height="7" rx="3.5" fill="#91C9B5" stroke={INK} strokeWidth="2.5" />
          <path d="M21 34h22v7H21z" fill="#ECA99B" opacity="0.7" />
          <circle cx="32" cy="37.5" r="3" fill="#E84C5C" />
        </svg>
      );

    /* ─── Clothing Items (Dress-Up) ─── */
    case 'tshirt':
      return (
        <svg {...props}>
          <path d="M20 14l-12 8 6 10 6-4v24h24V28l6 4 6-10-12-8c-3 4-9 4-12 4s-9 0-12-4Z" fill="#5BC0BE" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 16c2 4 10 4 12 0" stroke={INK} strokeWidth="2" fill="none" />
        </svg>
      );
    case 'raincoat':
      return (
        <svg {...props}>
          <path d="M22 14l-12 9 5 11 6-3v23h22V31l6 3 5-11-12-9H22Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="32" y1="16" x2="32" y2="54" stroke={INK} strokeWidth="2.2" />
          <circle cx="28" cy="28" r="2" fill={INK} />
          <circle cx="28" cy="38" r="2" fill={INK} />
          <circle cx="28" cy="47" r="2" fill={INK} />
        </svg>
      );
    case 'coat':
      return (
        <svg {...props}>
          <path d="M22 14l-12 9 5 11 6-3v23h22V31l6 3 5-11-12-9H22Z" fill="#E86A5D" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 14c3 5 17 5 20 0" fill="#FFF9EE" stroke={INK} strokeWidth="2" />
          <line x1="32" y1="20" x2="32" y2="54" stroke={INK} strokeWidth="2.2" />
        </svg>
      );
    case 'sunhat':
      return (
        <svg {...props}>
          <ellipse cx="32" cy="42" rx="26" ry="9" fill="#F6CE75" stroke={INK} strokeWidth="2.5" />
          <path d="M18 40c0-13 6-20 14-20s14 7 14 20Z" fill="#F6CE75" stroke={INK} strokeWidth="2.5" />
          <path d="M19 36h26" stroke="#E85A4F" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'rainhat':
      return (
        <svg {...props}>
          <path d="M10 42c12-6 32-6 44 0-12 6-32 6-44 0Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" />
          <path d="M18 39c0-12 6-19 14-19s14 7 14 19Z" fill="#FFD86B" stroke={INK} strokeWidth="2.5" />
        </svg>
      );
    case 'beanie':
      return (
        <svg {...props}>
          <circle cx="32" cy="14" r="5" fill="#FFF9EE" stroke={INK} strokeWidth="2.2" />
          <path d="M15 40c0-12 7-21 17-21s17 9 17 21H15Z" fill="#5CB88A" stroke={INK} strokeWidth="2.5" />
          <rect x="13" y="38" width="38" height="10" rx="5" fill="#91C9B5" stroke={INK} strokeWidth="2.5" />
        </svg>
      );
    case 'boots':
      return (
        <svg {...props}>
          <path d="M16 16h13v24l8 2c4 1 6 4 6 8H16V16Z" fill="#3AA0FF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="16" y="47" width="27" height="5" rx="2" fill={INK} />
          <rect x="16" y="16" width="13" height="5" fill="#FFC438" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg {...props}>
          <rect x="10" y="24" width="19" height="14" rx="6" fill="#073D32" stroke={INK} strokeWidth="2.5" />
          <rect x="35" y="24" width="19" height="14" rx="6" fill="#073D32" stroke={INK} strokeWidth="2.5" />
          <path d="M29 29h6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M14 28l6 6M39 28l6 6" stroke="#91C9B5" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'backpack':
      return (
        <svg {...props}>
          <path d="M24 16c0-5 16-5 16 0" stroke={INK} strokeWidth="3" fill="none" />
          <rect x="16" y="16" width="32" height="38" rx="10" fill="#006B60" stroke={INK} strokeWidth="2.5" />
          <rect x="21" y="32" width="22" height="16" rx="5" fill="#91C9B5" stroke={INK} strokeWidth="2" />
          <circle cx="32" cy="24" r="3" fill="#FFC438" />
        </svg>
      );

    /* ─── River Rescue / Nature & Theme Items ─── */
    case 'star':
      return (
        <svg {...props}>
          <path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2 7-15Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="28" cy="28" r="2" fill={INK} />
          <circle cx="36" cy="28" r="2" fill={INK} />
          <path d="M29 34c2 2 4 2 6 0" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...props}>
          <path d="M14 48C14 24 30 12 52 12c0 22-12 38-38 36Z" fill="#6BCB77" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M12 50L44 20" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'rock':
      return (
        <svg {...props}>
          <path d="M12 46l6-18 14-8 16 7 6 19H12Z" fill="#B8C4C2" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 30l8-5 8 4" stroke="#E6ECEA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'fish':
      return (
        <svg {...props}>
          <path d="M14 32l-8-8v16l8-8Z" fill="#FF9F43" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="35" cy="32" rx="19" ry="12" fill="#54A0FF" stroke={INK} strokeWidth="2.5" />
          <circle cx="44" cy="29" r="2.5" fill={INK} />
          <path d="M28 24c3 5 3 11 0 16" stroke="#DDF2FC" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg {...props}>
          <circle cx="32" cy="18" r="8" fill="#ECA99B" stroke={INK} strokeWidth="2" />
          <circle cx="45" cy="28" r="8" fill="#ECA99B" stroke={INK} strokeWidth="2" />
          <circle cx="40" cy="43" r="8" fill="#ECA99B" stroke={INK} strokeWidth="2" />
          <circle cx="24" cy="43" r="8" fill="#ECA99B" stroke={INK} strokeWidth="2" />
          <circle cx="19" cy="28" r="8" fill="#ECA99B" stroke={INK} strokeWidth="2" />
          <circle cx="32" cy="32" r="8" fill="#FFC438" stroke={INK} strokeWidth="2.2" />
        </svg>
      );
    case 'drop':
      return (
        <svg {...props}>
          <path d="M32 10c10 14 16 22 16 31a16 16 0 1 1-32 0c0-9 6-17 16-31Z" fill="#6EC6FF" stroke={INK} strokeWidth="2.5" />
          <path d="M24 38c0 5 3 9 7 10" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'mushroom':
      return (
        <svg {...props}>
          <rect x="26" y="34" width="12" height="18" rx="4" fill="#FFF1D6" stroke={INK} strokeWidth="2.5" />
          <path d="M12 36c0-14 9-22 20-22s20 8 20 22H12Z" fill="#E85A4F" stroke={INK} strokeWidth="2.5" />
          <circle cx="24" cy="24" r="3.5" fill="#FFF9EE" />
          <circle cx="38" cy="27" r="3" fill="#FFF9EE" />
        </svg>
      );
    case 'dino':
      return (
        <svg {...props}>
          <path d="M20 48V32c0-10 6-16 14-16 7 0 11 5 11 11 0 5-4 8-8 8h-3v13H20Z" fill="#7BC96F" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="37" cy="23" r="2.2" fill={INK} />
          <path d="M16 48h24" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shell':
      return (
        <svg {...props}>
          <path d="M12 38c0-14 9-24 20-24s20 10 20 24c0 6-8 10-20 10s-20-4-20-10Z" fill="#F9C5D1" stroke={INK} strokeWidth="2.5" />
          <path d="M32 14v34M22 18l6 30M42 18l-6 30" stroke={INK} strokeWidth="1.8" />
        </svg>
      );
    case 'rocket':
      return (
        <svg {...props}>
          <path d="M32 8c10 10 12 24 10 34H22c-2-10 0-24 10-34Z" fill="#FFF9EE" stroke={INK} strokeWidth="2.5" />
          <path d="M22 34l-8 10h8M42 34l8 10h-8" fill="#E85A4F" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="26" r="5" fill="#6EC6FF" stroke={INK} strokeWidth="2" />
          <path d="M27 44l5 10 5-10" fill="#FFC438" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'ladybug':
      return (
        <svg {...props}>
          <circle cx="32" cy="36" r="16" fill="#E85A4F" stroke={INK} strokeWidth="2.5" />
          <path d="M20 24c3-6 21-6 24 0" fill={INK} />
          <line x1="32" y1="22" x2="32" y2="52" stroke={INK} strokeWidth="2.5" />
          <circle cx="24" cy="34" r="2.8" fill={INK} />
          <circle cx="40" cy="34" r="2.8" fill={INK} />
          <circle cx="25" cy="43" r="2.4" fill={INK} />
          <circle cx="39" cy="43" r="2.4" fill={INK} />
        </svg>
      );

    /* ─── Routine / Daily Living Items ─── */
    case 'toothbrush':
      return (
        <svg {...props}>
          <rect x="10" y="34" width="44" height="8" rx="4" fill="#54A0FF" stroke={INK} strokeWidth="2.5" />
          <rect x="38" y="22" width="14" height="12" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          <path d="M41 22v12M45 22v12M49 22v12" stroke="#91C9B5" strokeWidth="2" />
        </svg>
      );
    case 'soap':
      return (
        <svg {...props}>
          <rect x="14" y="24" width="36" height="22" rx="11" fill="#91C9B5" stroke={INK} strokeWidth="2.5" />
          <circle cx="20" cy="18" r="5" fill="#DDF2FC" stroke={INK} strokeWidth="2" />
          <circle cx="34" cy="14" r="4" fill="#DDF2FC" stroke={INK} strokeWidth="2" />
          <circle cx="45" cy="20" r="3" fill="#DDF2FC" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'bowl':
      return (
        <svg {...props}>
          <path d="M12 28h40c0 14-8 22-20 22S12 42 12 28Z" fill="#FFC438" stroke={INK} strokeWidth="2.5" />
          <path d="M10 28h44" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'sock':
      return (
        <svg {...props}>
          <path d="M22 14h14v20l10 6c4 2 4 9-1 11-4 2-9 1-14-3l-9-8V14Z" fill="#ECA99B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="14" width="14" height="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        </svg>
      );
    case 'sunrise':
      return (
        <svg {...props}>
          <circle cx="32" cy="36" r="12" fill="#FFC438" stroke={INK} strokeWidth="2.5" />
          <path d="M32 14v6M16 22l4 4M48 22l-4 4M12 36h6M46 36h6" stroke="#FFC438" strokeWidth="3" strokeLinecap="round" />
          <path d="M10 46h44" stroke="#91C9B5" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="32" cy="32" r="20" fill="#91C9B5" stroke={INK} strokeWidth="2.5" />
          <path d="M24 32l6 6 11-12" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
  }
}
