/**
 * Inline SVG so stroke uses currentColor (токен Tailwind text-on-dark-heading и т.д.).
 * Файлы-референсы: public/icons/multi-licensed-icon.svg, partnerships-icon.svg, safe-asset-icon.svg, asset-segregation-icon.svg
 */

export function TrustedIconFounded({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g clipPath="url(#tb-clip-ml)">
        <path
          d="M33.3001 31.4444V8.77778C33.3001 7.77585 32.8997 6.81496 32.1871 6.10649C31.4744 5.39801 30.5079 5 29.5001 5H4.80006M4.80006 5C5.80788 5 6.77443 5.39801 7.48707 6.10649C8.19971 6.81496 8.60006 7.77585 8.60006 8.77778V35.2222C8.60006 36.2242 9.00042 37.185 9.71305 37.8935C10.4257 38.602 11.3922 39 12.4001 39M4.80006 5C3.79224 5 2.82569 5.39801 2.11306 6.10649C1.40042 6.81496 1.00006 7.77585 1.00006 8.77778V12.5556C1.00006 13.0565 1.20024 13.537 1.55656 13.8912C1.91288 14.2454 2.39615 14.4444 2.90006 14.4444H8.60006M12.4001 39H35.2001C36.2079 39 37.1744 38.602 37.8871 37.8935C38.5997 37.185 39.0001 36.2242 39.0001 35.2222V33.3333C39.0001 32.8324 38.7999 32.3519 38.4436 31.9977C38.0872 31.6434 37.604 31.4444 37.1001 31.4444H18.1001C17.5961 31.4444 17.1129 31.6434 16.7566 31.9977C16.4002 32.3519 16.2001 32.8324 16.2001 33.3333V35.2222C16.2001 36.2242 15.7997 37.185 15.0871 37.8935C14.3744 38.602 13.4079 39 12.4001 39Z"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="square"
        />
      </g>
      <defs>
        <clipPath id="tb-clip-ml">
          <rect width="40.0001" height="40" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

export function TrustedIconPartners({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M3.00006 39H37.0001M8.66673 31.4V18.1M16.2223 31.4V18.1M23.7778 31.4V18.1M31.3334 31.4V18.1M20.0001 1L35.1112 10.5H4.88895L20.0001 1Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="square"
      />
    </svg>
  );
}

export function TrustedIconCustody({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M14.3751 19.9977L18.1251 23.797L25.6251 16.1983M35.0001 21.8974C35.0001 31.3958 28.4376 36.145 20.6376 38.8995C20.2291 39.0397 19.7854 39.033 19.3813 38.8805C11.5626 36.145 5.00006 31.3958 5.00006 21.8974V8.59958C5.00006 8.09575 5.19761 7.61256 5.54924 7.2563C5.90087 6.90004 6.37778 6.6999 6.87506 6.6999C10.6251 6.6999 15.3126 4.42028 18.5751 1.53276C18.9723 1.18892 19.4776 1 20.0001 1C20.5225 1 21.0278 1.18892 21.4251 1.53276C24.7063 4.43928 29.3751 6.6999 33.1251 6.6999C33.6223 6.6999 34.0993 6.90004 34.4509 7.2563C34.8025 7.61256 35.0001 8.09575 35.0001 8.59958V21.8974Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="square"
      />
    </svg>
  );
}

export function TrustedIconMifid({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g clipPath="url(#tb-clip-seg)">
        <path
          d="M22.9998 39V11H37L36.9998 39H8.99981V25H36.9998M14.9998 3H0.999817V17L14.9998 17V3Z"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="square"
        />
      </g>
      <defs>
        <clipPath id="tb-clip-seg">
          <rect width="40.0001" height="40" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}
