/** Side view of the mouth, lips rounded. Only the tongue changes; a dot marks its highest point. */
export function MouthDrawing({ tongue }: { tongue: 'front' | 'back' }) {
  const front = tongue === 'front';
  return (
    <svg viewBox="0 0 164 150" className="block w-full max-w-[210px]" aria-hidden>
      <path
        d="M150 6C96-4 46 8 36 40C30 54 22 60 14 70C10 76 20 80 28 80L18 90C14 96 20 100 28 100C22 112 30 118 40 118C48 146 80 148 104 144V150H150Z"
        fill="#f7cba8"
      />
      <path
        d="M36 82C52 58 92 50 126 62C138 78 136 110 130 146H112C112 124 90 116 60 114C46 112 36 100 34 92Z"
        fill="#7a1f33"
      />
      <path
        d={
          front
            ? 'M46 104C44 78 62 66 82 74C104 84 118 104 122 140H112C108 122 80 116 56 112Z'
            : 'M58 110C66 100 78 92 90 76C104 60 126 68 126 98C126 116 124 130 122 142H112C110 124 86 118 62 114Z'
        }
        fill="#ef6f86"
      />
      <path
        d="M26 78c-8-8-18-2-14 6 4 4 10 2 16 2zM26 96c-8-2-16 2-12 9 4 6 12 2 16-3z"
        fill="#d6402f"
      />
      <circle cx={front ? 68 : 108} cy={front ? 72 : 67} r="7" fill="#ffdf00" />
    </svg>
  );
}
