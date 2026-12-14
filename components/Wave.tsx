export default function Wave() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      className="w-full"
    >
      {Array.from({ length: 36 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${130 - i * 2} C140 ${150 + i * 3} 170 ${-160 + i * 11} 320 100 S510 ${350 - i * 12} 640 ${60 + i * 2}`}
        />
      ))}
    </svg>
  );
}
