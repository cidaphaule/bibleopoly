import React from 'react';
import { BoardTile } from '../types/game';

interface Props {
  tile: BoardTile;
  className?: string;
}

export const BoardTileIcon: React.FC<Props> = ({ tile, className = 'w-full h-full' }) => {
  const key = tile.cardId || tile.kind;

  switch (key) {
    case 'start':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M16 48V24H42" stroke="#3B2A1A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 16L45 24L35 32" stroke="#C98A1C" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="48" r="4" fill="#C98A1C" />
        </svg>
      );

    case 'church':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 6V16M27 10H37" stroke="#5C3A21" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 28L32 16L42 28" fill="#B54935" stroke="#5C3A21" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="20" y="28" width="24" height="26" rx="1.5" fill="#F4E7CF" stroke="#5C3A21" strokeWidth="2.5" />
          <path d="M10 40L20 32V54H10V40Z" fill="#EAD6B4" stroke="#5C3A21" strokeWidth="2" />
          <path d="M54 40L44 32V54H54V40Z" fill="#EAD6B4" stroke="#5C3A21" strokeWidth="2" />
          <path d="M27 54V43C27 40.2 29.2 38 32 38C34.8 38 37 40.2 37 43V54" fill="#6D452B" />
          <circle cx="32" cy="31" r="3" fill="#E8B931" stroke="#5C3A21" strokeWidth="1.5" />
        </svg>
      );

    case 'valley':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="10" width="52" height="44" rx="4" fill="#D6E4E8" />
          <path d="M6 34L22 22L36 35L6 48V34Z" fill="#8E9B77" />
          <path d="M58 28L40 18L24 38L58 48V28Z" fill="#70805D" />
          <path d="M6 48C20 44 26 39 32 36C38 33 44 38 58 46V54H6V48Z" fill="#B59B76" />
          <path d="M31 35C29 40 35 45 28 54" stroke="#EDE0C5" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'activity':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M16 14C16 11.8 17.8 10 20 10H42C44.2 10 46 11.8 46 14V50C46 52.2 44.2 54 42 54H20C17.8 54 16 52.2 16 50V14Z" fill="#F2E2BA" stroke="#5A4228" strokeWidth="2.5" />
          <path d="M23 22H39M23 30H39M23 38H33" stroke="#7A6042" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M39 39L51 22L55 25L43 42L37 44L39 39Z" fill="#3B8468" stroke="#234739" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'trade':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M14 25C19 16 32 13 43 18L47 21" stroke="#2660A4" strokeWidth="5" strokeLinecap="round" />
          <path d="M40 13L49 22L38 25" fill="#2660A4" />
          <path d="M50 39C45 48 32 51 21 46L17 43" stroke="#C9732B" strokeWidth="5" strokeLinecap="round" />
          <path d="M24 51L15 42L26 39" fill="#C9732B" />
        </svg>
      );

    case 'witness':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="22" cy="30" r="8" fill="#D9B083" stroke="#4D3724" strokeWidth="2.2" />
          <path d="M10 52C10 44.8 15.4 39 22 39C28.6 39 34 44.8 34 52" fill="#8C6E4D" stroke="#4D3724" strokeWidth="2.2" />
          <path d="M34 14H52C54.2 14 56 15.8 56 18V30C56 32.2 54.2 34 52 34H42L35 40V34H34C31.8 34 30 32.2 30 30V18C30 15.8 31.8 14 34 14Z" fill="#FFF9EC" stroke="#4D3724" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="38" cy="24" r="1.8" fill="#C98A1C" />
          <circle cx="43" cy="24" r="1.8" fill="#C98A1C" />
          <circle cx="48" cy="24" r="1.8" fill="#C98A1C" />
        </svg>
      );

    case 'mikha':
    case 'yesaya':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="16" y="13" width="32" height="38" rx="3" fill="#F6E5BA" stroke="#6B4D25" strokeWidth="2.5" />
          <rect x="12" y="11" width="40" height="7" rx="3.5" fill="#D9A748" stroke="#6B4D25" strokeWidth="2.2" />
          <rect x="12" y="46" width="40" height="7" rx="3.5" fill="#D9A748" stroke="#6B4D25" strokeWidth="2.2" />
          <path d="M23 26H41M23 32H41M23 38H34" stroke="#6B4D25" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'abraham':
    case 'ishak':
    case 'yakub':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="26" r="11" fill="#E3B387" stroke="#5B3A21" strokeWidth="2.2" />
          <path d="M21 24C21 16 43 16 43 24" fill="#8C6239" />
          <path d="M24 29C25 36 39 36 40 29C38 39 26 39 24 29Z" fill={key === 'abraham' ? '#EAE6DF' : key === 'ishak' ? '#B99878' : '#634329'} />
          <path d="M16 54C16 43 23 38 32 38C41 38 48 43 48 54" fill={key === 'abraham' ? '#7D5A3B' : key === 'ishak' ? '#B86A32' : '#4E6B52'} stroke="#5B3A21" strokeWidth="2.2" />
          <path d="M27 25H29M35 25H37" stroke="#3D2716" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'palungan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 6L34.5 13L41 15L34.5 17L32 24L29.5 17L23 15L29.5 13L32 6Z" fill="#F2C84B" />
          <path d="M14 34L50 34L44 46H20L14 34Z" fill="#A06B38" stroke="#4F3219" strokeWidth="2.2" />
          <path d="M20 46L14 55M44 46L50 55" stroke="#4F3219" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="32" cy="33" rx="14" ry="5" fill="#E6C361" />
          <circle cx="26" cy="31" r="4.5" fill="#F3C9A2" stroke="#5A3E24" strokeWidth="1.5" />
          <ellipse cx="34" cy="32" rx="7" ry="4" fill="#FFFDF8" stroke="#998A76" strokeWidth="1.5" />
        </svg>
      );

    case 'kain-lampin':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="36" rx="15" ry="20" transform="rotate(-18 32 36)" fill="#F9F4EA" stroke="#6E6254" strokeWidth="2.4" />
          <circle cx="26" cy="23" r="8" fill="#F2C49A" stroke="#6E6254" strokeWidth="2" />
          <path d="M21 38L41 30M23 45L43 37" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M23 22C24 21 25 21 25.5 22M28.5 21C29.5 20 30.5 20 31 21" stroke="#4F3725" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'emas':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="14" y="26" width="36" height="24" rx="3" fill="#7C4D9E" stroke="#3D1F54" strokeWidth="2.4" />
          <rect x="11" y="20" width="42" height="9" rx="2.5" fill="#925CB8" stroke="#3D1F54" strokeWidth="2.4" />
          <rect x="28" y="20" width="8" height="30" fill="#F0C23E" stroke="#6E5210" strokeWidth="1.8" />
          <path d="M32 20C27 12 20 12 22 18C23 20 32 20 32 20Z" fill="#F0C23E" stroke="#6E5210" strokeWidth="1.8" />
          <path d="M32 20C37 12 44 12 42 18C41 20 32 20 32 20Z" fill="#F0C23E" stroke="#6E5210" strokeWidth="1.8" />
        </svg>
      );

    case 'kemenyan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M27 25C25 18 31 16 28 10" stroke="#9C84B5" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 24C34 17 40 15 37 9" stroke="#9C84B5" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M16 32H48L44 44H20L16 32Z" fill="#C9983A" stroke="#5E4313" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="28" y="44" width="8" height="6" fill="#B5862F" stroke="#5E4313" strokeWidth="2" />
          <ellipse cx="32" cy="52" rx="11" ry="3" fill="#C9983A" stroke="#5E4313" strokeWidth="2" />
          <ellipse cx="32" cy="31" rx="14" ry="3.2" fill="#E67A37" />
        </svg>
      );

    case 'mur':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M22 20H42L46 42C46 48.5 39.7 52 32 52C24.3 52 18 48.5 18 42L22 20Z" fill="#B87A4B" stroke="#543218" strokeWidth="2.4" />
          <ellipse cx="32" cy="19" rx="11" ry="4" fill="#9E6236" stroke="#543218" strokeWidth="2" />
          <circle cx="28" cy="17" r="3" fill="#E8B931" />
          <circle cx="34" cy="16" r="2.5" fill="#D99B29" />
          <circle cx="37" cy="18" r="2.2" fill="#E8B931" />
        </svg>
      );

    case 'lima-roti':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="26" cy="24" rx="14" ry="8" transform="rotate(-14 26 24)" fill="#D99A4E" stroke="#5E3A17" strokeWidth="2.2" />
          <ellipse cx="38" cy="35" rx="14" ry="8" transform="rotate(-14 38 35)" fill="#E3AA60" stroke="#5E3A17" strokeWidth="2.2" />
          <ellipse cx="25" cy="44" rx="13" ry="7.5" transform="rotate(-10 25 44)" fill="#CE8B3D" stroke="#5E3A17" strokeWidth="2.2" />
          <path d="M22 22L28 24M34 33L40 35M22 42L28 44" stroke="#8C5420" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'dua-ikan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 24C18 16 32 16 40 24L49 17V31L40 24C32 32 18 32 12 24Z" fill="#5FA3C2" stroke="#224C61" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="20" cy="23" r="1.8" fill="#224C61" />
          <path d="M16 42C22 34 36 34 44 42L53 35V49L44 42C36 50 22 50 16 42Z" fill="#77B8D4" stroke="#224C61" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="24" cy="41" r="1.8" fill="#224C61" />
        </svg>
      );

    case 'sungai-yordan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="10" width="52" height="44" rx="4" fill="#9BC9DF" />
          <path d="M6 34H58V54H6V34Z" fill="#2B86B5" />
          <path d="M14 42C19 40 24 44 29 42M34 47C39 45 44 49 49 47" stroke="#D5EEFA" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 22C26 16 30 16 32 22C34 16 38 16 42 22C37 22 34 25 32 29C30 25 27 22 22 22Z" fill="#FFFFFF" />
        </svg>
      );

    case 'padang-gurun':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="10" width="52" height="44" rx="4" fill="#F2C98A" />
          <circle cx="44" cy="21" r="6" fill="#FFF3B8" />
          <path d="M6 39L20 26L34 40L6 45V39Z" fill="#C97E3C" />
          <path d="M26 42L43 29L58 41V54H6V42Z" fill="#DFAA68" />
        </svg>
      );

    case 'galilea':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="10" width="52" height="44" rx="4" fill="#B5DFEE" />
          <path d="M6 38H58V54H6V38Z" fill="#328BA8" />
          <path d="M18 35H46L41 44H23L18 35Z" fill="#9A6234" stroke="#4D2E14" strokeWidth="2" />
          <path d="M32 35V16" stroke="#4D2E14" strokeWidth="2.4" />
          <path d="M32 17L45 31H32V17Z" fill="#FFFDF5" stroke="#9A8B76" strokeWidth="1.5" />
        </svg>
      );

    case 'roti':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="36" rx="22" ry="13" fill="#D99846" stroke="#5A3614" strokeWidth="2.5" />
          <path d="M22 30L27 38M31 28L36 37M40 30L44 37" stroke="#8C531D" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'anggur':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M21 15H43C43 28 38 34 32 34C26 34 21 28 21 15Z" fill="#E6BC3B" stroke="#6E5111" strokeWidth="2.2" />
          <ellipse cx="32" cy="15" rx="11" ry="3.2" fill="#8A1E3B" />
          <rect x="29.5" y="34" width="5" height="12" fill="#D1A62C" stroke="#6E5111" strokeWidth="1.8" />
          <ellipse cx="32" cy="48" rx="10" ry="3" fill="#E6BC3B" stroke="#6E5111" strokeWidth="2" />
          <circle cx="15" cy="39" r="4" fill="#6F2B82" />
          <circle cx="21" cy="41" r="4" fill="#803796" />
          <circle cx="18" cy="46" r="4" fill="#6F2B82" />
        </svg>
      );

    case 'disalibkan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="10" width="52" height="44" rx="4" fill="#E6B88A" />
          <path d="M6 48C18 39 46 39 58 48V54H6V48Z" fill="#5E4032" />
          <path d="M32 14V44M21 24H43" stroke="#4D2C1D" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M25 24C28 28 36 28 39 24" stroke="#FFFDF5" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'kubur':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M8 50C8 27 20 14 32 14C44 14 56 27 56 50H8Z" fill="#9E9384" stroke="#4F473E" strokeWidth="2.4" />
          <path d="M20 50V36C20 29 25 25 32 25C39 25 44 29 44 36V50H20Z" fill="#FFF3B3" />
          <circle cx="48" cy="43" r="10" fill="#877D70" stroke="#4F473E" strokeWidth="2.2" />
        </svg>
      );

    case 'bangkit':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="34" r="11" fill="#FDE071" />
          <path d="M32 8V18M32 50V56M10 34H18M46 34H54M17 19L23 25M41 43L47 49M47 19L41 25M23 43L17 49" stroke="#E8B931" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="34" r="7" fill="#FFFDF0" />
        </svg>
      );

    case 'matius':
    case 'markus':
    case 'lukas':
    case 'yohanes':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="15" y="10" width="34" height="44" rx="4" fill="#D4AF49" stroke="#5E4612" strokeWidth="2.5" />
          <path d="M22 10V54" stroke="#9C7B24" strokeWidth="2.5" />
          <path d="M35 21V42M28 28H42" stroke="#5E4612" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="15" y="48" width="34" height="6" rx="2" fill="#F9F1DC" stroke="#5E4612" strokeWidth="1.5" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="18" fill="#E8B931" opacity="0.3" />
          <path d="M32 18V46M22 28H42" stroke="#8C6239" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
};
