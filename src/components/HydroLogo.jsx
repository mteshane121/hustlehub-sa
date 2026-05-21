import { useId } from 'react';
import './HydroLogo.css';

export default function HydroLogo({
  size = 'medium',
  showWordmark = true,
  className = '',
}) {
  const logoId = useId().replace(/:/g, '');
  const fillId = `hydroLogoFill-${logoId}`;
  const boltId = `hydroLogoBolt-${logoId}`;
  const shineId = `hydroLogoShine-${logoId}`;
  const waveId = `hydroLogoWave-${logoId}`;

  return (
    <span className={`hydro-logo hydro-logo--${size} ${className}`.trim()}>
      <svg
        className="hydro-logo__mark"
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={fillId} x1="82" y1="28" x2="152" y2="198" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7CF8FF" />
            <stop offset="0.45" stopColor="#2BE6F3" />
            <stop offset="1" stopColor="#0898CF" />
          </linearGradient>
          <linearGradient id={boltId} x1="102" y1="63" x2="136" y2="159" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F9FFFF" />
            <stop offset="1" stopColor="#68F7FF" />
          </linearGradient>
          <linearGradient id={waveId} x1="80" y1="146" x2="150" y2="179" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E5FDFF" />
            <stop offset="1" stopColor="#8EFAFF" />
          </linearGradient>
          <radialGradient id={shineId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(92 70) rotate(61.19) scale(90.7412 70.3666)">
            <stop stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path
          d="M110 18C92 42 62 78 62 124C62 167 83 198 110 198C137 198 158 167 158 124C158 78 128 42 110 18Z"
          fill={`url(#${fillId})`}
        />
        <path
          d="M110 18C92 42 62 78 62 124C62 167 83 198 110 198C137 198 158 167 158 124C158 78 128 42 110 18Z"
          fill={`url(#${shineId})`}
        />
        <path
          d="M124 62L101 111H118L104 161L141 113H123L140 62H124Z"
          fill={`url(#${boltId})`}
        />
        <path
          d="M77 155C90 145 102 144 112 151C122 158 132 162 145 155V170C135 178 123 182 110 182C98 182 87 179 77 172V155Z"
          fill={`url(#${waveId})`}
        />
        <path
          d="M84 155C93 149 103 149 112 155C121 160 130 162 140 158"
          stroke="#E8FFFF"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.95"
        />
      </svg>

      {showWordmark ? <span className="hydro-logo__wordmark">HYDROALERT</span> : null}
    </span>
  );
}
