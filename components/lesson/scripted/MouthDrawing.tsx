interface MouthDrawingProps {
  tongue: 'front' | 'back';
  /** Lips open instead of rounded, and the air also goes out through the nose. */
  nasal?: boolean;
}

/** Side view of the mouth. The tongue changes from sound to sound; a dot marks its highest point. */
export function MouthDrawing({ tongue, nasal = false }: MouthDrawingProps) {
  const front = tongue === 'front';
  return (
    <svg viewBox="0 0 164 150" className="block w-full max-w-[210px]" aria-hidden>
      <path
        d={
          nasal
            ? 'M150 6C96-4 46 8 36 40C30 54 22 60 14 70C10 76 20 80 30 78L32 108C22 112 30 124 40 124C48 148 80 148 104 144V150H150Z'
            : 'M150 6C96-4 46 8 36 40C30 54 22 60 14 70C10 76 20 80 28 80L18 90C14 96 20 100 28 100C22 112 30 118 40 118C48 146 80 148 104 144V150H150Z'
        }
        fill="#f7cba8"
      />
      <path
        d={
          nasal
            ? 'M32 82C52 64 92 58 126 66C138 82 136 112 130 146H112C112 126 90 122 60 122C44 121 34 114 32 106Z'
            : 'M36 82C52 58 92 50 126 62C138 78 136 110 130 146H112C112 124 90 116 60 114C46 112 36 100 34 92Z'
        }
        fill="#7a1f33"
      />
      <path
        d={
          front
            ? 'M46 104C44 78 62 66 82 74C104 84 118 104 122 140H112C108 122 80 116 56 112Z'
            : 'M58 110C66 100 78 92 90 76C104 60 126 68 126 98C126 116 124 130 122 142H112C110 124 86 118 62 114Z'
        }
        transform={nasal ? 'translate(0 12) scale(1 0.92)' : undefined}
        fill="#ef6f86"
      />
      <path
        d={
          nasal
            ? 'M33 79c-9-4-18 1-14 7 4 4 9 2 15 1zM34 106c-9-2-17 3-12 10 4 5 12 1 15-4z'
            : 'M26 78c-8-8-18-2-14 6 4 4 10 2 16 2zM26 96c-8-2-16 2-12 9 4 6 12 2 16-3z'
        }
        fill="#d6402f"
      />
      {nasal && (
        <>
          <path
            d="M130 66C132 40 96 32 66 40C50 44 38 54 28 66C40 64 52 56 70 53C98 49 118 54 122 66Z"
            fill="#7a1f33"
          />
          <path
            d="M127 106V66C126 44 96 40 70 46C54 50 42 58 24 68"
            fill="none"
            stroke="#ffdf00"
            strokeWidth="3.5"
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
          <path d="M4 74L22 58L27 71Z" fill="#ffdf00" />
        </>
      )}
      <circle
        cx={front ? 68 : 108}
        cy={(front ? 72 : 67) + (nasal ? 7 : 0)}
        r="7"
        fill="#ffdf00"
      />
    </svg>
  );
}
