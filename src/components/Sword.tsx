import { NAMES } from "../lib/forge";
const palettes = [
  "#abb8c7",
  "#dfe9ee",
  "#c3d6db",
  "#303e53",
  "#8492a2",
  "#d0e1eb",
  "#7ebdeb",
  "#354451",
  "#ad985c",
  "#e3e6d8",
  "#eaf2ff",
  "#9ccdf3",
  "#e3e6ef",
  "#eedaa2",
  "#b8afd8",
  "#77d6c0",
  "#c7a4ff",
  "#242432",
  "#e4f0ff",
  "#a5bec7",
  "#fff5dd",
];
export default function Sword({
  level,
  small = false,
}: {
  level: number | null;
  small?: boolean;
}) {
  const l = level ?? 0,
    c = palettes[l];
  const blade = (d: string, fill = c) => (
    <path
      d={d}
      fill={fill}
      stroke="#e3edf8"
      strokeOpacity=".35"
      strokeWidth="1.2"
    />
  );
  let body;
  switch (l) {
    case 0:
      body = (
        <>
          {blade(
            "M140 216 L131 188 141 168 135 144 151 151 162 138 169 180 160 216",
          )}
          <path
            d="m137 195 28-5m-27 13 26-5m-24 13 23-4"
            stroke="#c6b99a"
            strokeWidth="8"
          />
          <path d="m176 109-8-25 14-28 7 38-5 13" fill={c} opacity=".5" />
        </>
      );
      break;
    case 1:
      body = blade("M150 89 Q113 158 143 216 L157 216 Q187 158 150 89");
      break;
    case 2:
      body = (
        <g>
          {blade("M94 69 148 124 184 218 172 224 125 136")}
          {blade("M207 97 185 161 135 222 123 212 167 148", "#c6af7a")}
        </g>
      );
      break;
    case 3:
      body = (
        <>
          {blade("M164 79 Q113 136 139 218 L160 218 169 108", "#263044")}
          {Array.from({ length: 7 }, (_, i) => (
            <circle
              key={i}
              cx={149 + (i % 2) * 5}
              cy={115 + i * 13}
              r="2.8"
              fill={i < 6 ? "#efcf7b" : "#526073"}
            />
          ))}
        </>
      );
      break;
    case 4:
      body = blade("M150 32 112 95 124 219 176 219 188 95");
      break;
    case 5:
      body = blade("M142 216 133 103 Q143 49 205 48 Q162 77 164 122 L160 216");
      break;
    case 6:
      body = (
        <>
          {blade("M150 22 139 75 141 218 159 218 161 75")}
          <path
            d="m151 57-6 39 10 18-10 28 12 22-6 37"
            stroke="#e5cf84"
            strokeWidth="3"
            fill="none"
          />
        </>
      );
      break;
    case 7:
      body = (
        <>
          {blade("M176 36 Q120 57 117 121 L132 216 170 216 165 106 191 63")}
          <path
            d="M139 197q-21-23 6-42t1-39 16-46"
            fill="none"
            stroke="#d89960"
            strokeWidth="3"
          />
        </>
      );
      break;
    case 8:
      body = (
        <>
          {blade("M150 34 128 83 135 217 165 217 172 83")}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`m150 ${78 + i * 22} 8 10-8 10-8-10Z`}
              fill="#30434b"
            />
          ))}
          <circle cx="150" cy="228" r="8" fill="#60c4b6" />
        </>
      );
      break;
    case 9:
      body = (
        <>
          {blade("M150 27 Q119 87 139 217 L161 217 Q181 87 150 27")}
          <circle
            cx="150"
            cy="239"
            r="17"
            fill="none"
            stroke="#78b59d"
            strokeWidth="6"
          />
        </>
      );
      break;
    case 10:
      body = (
        <>
          <path d="m99 200 29-31 48 6 25 38-6 60-95 2Z" fill="#4c5b6d" />
          {blade("M150 25 125 72 137 238 163 238 175 72")}
          <path
            d="m103 215 29 10-11 22m56-52-15 21 21 20"
            stroke="#182537"
            fill="none"
            strokeWidth="3"
          />
        </>
      );
      break;
    case 11:
      body = (
        <>
          {blade("M150 26 134 81 141 215 159 215 166 81")}
          <path
            d="M109 235q11-41 41-20 30-21 41 20-19-8-41-3-22-5-41 3"
            fill="#78a0c3"
          />
        </>
      );
      break;
    case 12:
      body = (
        <>
          {blade("M150 27 130 75 137 217 163 217 170 75")}
          <path d="m112 219 38-12 38 12-7 14-31-8-31 8Z" fill="#c4d0df" />
          <path d="m150 208 9 12-9 13-9-13Z" fill="#b94c65" />
        </>
      );
      break;
    case 13:
      body = (
        <>
          {blade("M150 23 130 66 140 215 160 215 170 66")}
          <path
            d="m105 218 1-26 22 17 22-25 22 25 22-17 1 26-45 16Z"
            fill="#d4b46e"
          />
        </>
      );
      break;
    case 14:
      body = (
        <g transform="rotate(15 150 150)">
          {blade("M164 25 Q108 59 125 119 L150 107 Q137 63 164 25", "#c7b6ec")}
          {blade("M126 126 Q131 164 145 173 L165 157 152 115", "#a4d4dd")}
          {blade("M147 181 138 218 161 223 168 167", "#edd7ad")}
        </g>
      );
      break;
    case 15:
      body = (
        <>
          <path d="M146 100h9v195h-9z" fill="#9eacaa" />
          {blade(
            "M155 26 Q224 58 197 137 Q184 96 153 113 L153 164 Q116 133 133 95 Q163 82 155 26",
            "#82ceba",
          )}
          <path
            d="M150 165q-38-8-24-40t44-25q20 0 15-23l-13-8"
            stroke="#477f78"
            strokeWidth="10"
            fill="none"
          />
          <path d="m174 67 16-10 8 15-17 10" fill="#8ed9bc" />
          <circle cx="187" cy="65" r="2" fill="#f0d79b" />
        </>
      );
      break;
    case 16:
      body = (
        <>
          <rect
            x="141"
            y="28"
            width="18"
            height="182"
            rx="9"
            fill="#9c73dc"
            opacity=".22"
          />
          <rect x="147" y="29" width="6" height="183" rx="3" fill="#f0dfff" />
          <rect x="137" y="211" width="26" height="65" rx="5" fill="#7f8b9c" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M138 ${230 + i * 9}h24`}
              stroke="#243043"
              strokeWidth="5"
            />
          ))}
          <circle cx="150" cy="220" r="3" fill="#d9b5fc" />
        </>
      );
      break;
    case 17:
      body = (
        <>
          {blade("M150 22 122 78 138 215 162 215 178 78", "#161b27")}
          <path
            d="m150 38-9 57 13 25-6 51"
            stroke="#b65d68"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M139 225q-46 2-44-46l22 29 33 3 33-3 22-29q2 48-44 46"
            fill="#333044"
          />
        </>
      );
      break;
    case 18:
      body = (
        <>
          {blade("M150 15 123 73 134 218 166 218 177 73")}
          <path
            d="M150 30v184m-21-116 24 8 19-14m-39 53 22 13 14-11m-32 45 16 7 13-9"
            stroke="#a0cdeb"
            strokeWidth="2"
            fill="none"
          />
          {[80, 106, 158, 199].map((y, i) => (
            <circle key={y} cx={i % 2 ? 154 : 146} cy={y} r="3" fill="white" />
          ))}
        </>
      );
      break;
    case 19:
      body = (
        <>
          {blade("M150 15 137 51 143 114 157 114 163 51")}
          <path
            d="m150 92 22 19-4 16 17 24-10 62-25 19-25-19-10-62 17-24-4-16Z"
            fill="#9caaac"
            stroke="#d3bd86"
            strokeWidth="3"
          />
          <path d="m150 125-27 29 27 54 27-54Z" fill="#536778" />
          {[147, 167, 187].map((y) => (
            <g key={y}>
              <circle cx="128" cy={y} r="5" fill="#172638" stroke="#ceb777" />
              <circle cx="172" cy={y} r="5" fill="#172638" stroke="#ceb777" />
            </g>
          ))}
          <path
            d="m133 116-4-18 11-18 10 9 10-9 11 18-4 18-17-7Z"
            fill="#d7b76a"
          />
          <path d="m143 98 3 3m8 0 3-3" stroke="#213043" strokeWidth="3" />
        </>
      );
      break;
    case 20:
      body = (
        <>
          <circle
            className="halo"
            cx="150"
            cy="131"
            r="89"
            fill="none"
            stroke="#d9caa1"
            strokeWidth="1"
            opacity=".35"
          />
          {blade("M150 11 131 62 139 211 161 211 169 62", "#fff7e3")}
          <path
            d="M101 219q27-22 49-10 22-12 49 10l-20 12h-58Z"
            fill="#b8a474"
          />
          <path d="m134 211-6-22 13 7 9-15 9 15 13-7-6 22" fill="#121928" />
          <path d="M136 219q14-11 28 0v16l-7 11h-14l-7-11Z" fill="#e7e3d5" />
          <path d="m141 224 6 2m6 0 6-2" stroke="#d5ab53" strokeWidth="4" />
          <path d="M144 237h12" stroke="#263044" strokeDasharray="2 2" />
        </>
      );
      break;
  }
  return (
    <svg
      viewBox="0 0 300 330"
      className={small ? "sword small" : "sword"}
      role="img"
      aria-label={level === null ? "파괴된 검의 손잡이" : `+${l} ${NAMES[l]}`}
    >
      <defs>
        <linearGradient id={`steel-${l}`}>
          <stop stopColor="#eaf3ff" />
          <stop offset=".5" stopColor={c} />
          <stop offset="1" stopColor="#627b98" />
        </linearGradient>
      </defs>
      <ellipse cx="150" cy="307" rx="49" ry="4" fill="#000" opacity=".2" />
      {level !== null && (
        <>
          <g className="blade-art">{body}</g>
          <RevealArt level={l} />
        </>
      )}
      {l !== 15 && l !== 16 && (
        <g>
          <path
            d="m145 225-3 52 8 10 8-10-3-52Z"
            fill={l >= 12 ? "#b29a6b" : "#5a687c"}
            stroke="#d2d8df"
            strokeOpacity=".25"
          />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`m143 ${237 + i * 9} 14-3`}
              stroke="#233146"
              strokeWidth="4"
            />
          ))}
          <path
            d="m150 278 10 11-10 9-10-9Z"
            fill={l >= 12 ? "#d7c28b" : "#8193a8"}
          />
          {l !== 11 && l !== 12 && l !== 13 && l !== 17 && l !== 20 && (
            <path
              d="m116 215 34 3 34-3-3 11-31 4-31-4Z"
              fill={l >= 13 ? "#d4bf86" : "#92a4b8"}
            />
          )}
        </g>
      )}
    </svg>
  );
}
function RevealArt({ level: l }: { level: number }) {
  const spark = (
    <path d="m150 80 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#eef9ff" />
  );
  const ring = (
    <ellipse
      cx="150"
      cy="240"
      rx="75"
      ry="15"
      fill="none"
      stroke="#c0cdd6"
      strokeWidth="1.5"
    />
  );
  let fx;
  switch (l) {
    case 0:
      fx = <path d="M110 287h80l-10 10h-60Z" fill="#68758a" />;
      break;
    case 1:
      fx = spark;
      break;
    case 2:
      fx = (
        <path
          d="M95 75 185 225M205 90 120 218"
          stroke="#e7e1c7"
          strokeWidth="2"
        />
      );
      break;
    case 3:
      fx = (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={149 + (i % 2) * 5}
              cy={115 + i * 13}
              r="6"
              fill="#f4d67f"
              opacity=".6"
            />
          ))}
        </>
      );
      break;
    case 4:
      fx = ring;
      break;
    case 5:
      fx = (
        <path
          d="M204 49Q95 44 96 146"
          fill="none"
          stroke="#cddded"
          strokeWidth="3"
        />
      );
      break;
    case 6:
      fx = (
        <path
          d="m148 35-24 67 33-12-29 67 33-13-10 61"
          stroke="#e0d199"
          strokeWidth="3"
          fill="none"
        />
      );
      break;
    case 7:
      fx = <path d="M88 140h124" stroke="#ce9a6c" strokeWidth="3" />;
      break;
    case 8:
      fx = (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`m150 ${78 + i * 22} 8 10-8 10-8-10Z`}
              fill="#9ce1c5"
              style={{ animationDelay: `${i * 0.08}s` }}
            />
          ))}
        </>
      );
      break;
    case 9:
      fx = (
        <>
          <ellipse
            cx="150"
            cy="180"
            rx="80"
            ry="28"
            stroke="#adcfc1"
            fill="none"
            transform="rotate(-25 150 180)"
          />
          {ring}
        </>
      );
      break;
    case 10:
      fx = (
        <path
          d="m99 210-18-8 4 20m98-16 23-12-4 29m-92 25-19 19m86-24 22 20"
          stroke="#9da9b7"
          strokeWidth="5"
          fill="none"
        />
      );
      break;
    case 11:
      fx = (
        <>
          {[35, 55, 75].map((r) => (
            <circle
              key={r}
              cx="150"
              cy="170"
              r={r}
              fill="none"
              stroke="#8cb2d8"
              opacity={1 - r / 100}
            />
          ))}
        </>
      );
      break;
    case 12:
      fx = (
        <path
          d="m101 277 30-68 26 38 30 30 20 8H92Z"
          fill="#594e72"
          stroke="#9183a5"
        />
      );
      break;
    case 13:
      fx = <path d="M118 28h63v13h-63Z" fill="#f4ddb3" />;
      break;
    case 14:
      fx = (
        <>
          <path d="M91 91 119 109 106 133Z" fill="#b3c7e1" />
          <path d="m199 130-22 30 25 14Z" fill="#c8b7db" />
          <path d="m114 185-7 26 26-4Z" fill="#e0cba3" />
        </>
      );
      break;
    case 15:
      fx = (
        <path
          d="M151 283C61 264 72 217 148 182s84-80 3-97S73 43 152 27"
          stroke="#72c8ae"
          strokeWidth="6"
          fill="none"
          strokeDasharray="40 9"
        />
      );
      break;
    case 16:
      fx = <path d="M143 31h14v180h-14Z" fill="#e0c7ff" />;
      break;
    case 17:
      fx = (
        <path
          d="M150 22 122 78 138 215 162 215 178 78Z"
          fill="none"
          stroke="#b35b67"
          strokeWidth="2"
        />
      );
      break;
    case 18:
      fx = (
        <>
          {[70, 105, 145, 190].map((y, i) => (
            <path
              key={y}
              d={`m${i % 2 ? 190 : 102} ${y} 15-12 8 19-15 8Z`}
              fill="#d0e5ed"
            />
          ))}
        </>
      );
      break;
    case 19:
      fx = (
        <>
          <path
            d="M98 201q38 22 54-16t50-25M99 211q42 22 58-16t50-25"
            fill="none"
            stroke="#7eafc4"
            strokeWidth="3"
          />
          {[147, 167, 187].map((y) => (
            <g key={y}>
              <circle cx="128" cy={y} r="7" fill="#e4c17c" />
              <circle cx="172" cy={y} r="7" fill="#e4c17c" />
            </g>
          ))}
        </>
      );
      break;
    case 20:
      fx = (
        <>
          <path
            className="ending-rock"
            d="m90 267 23-30 62-5 34 40-10 31H97Z"
            fill="#485568"
          />
          <circle
            cx="150"
            cy="130"
            r="105"
            stroke="#d6c18e"
            strokeWidth="2"
            fill="none"
            strokeDasharray="1 11"
          />
        </>
      );
      break;
  }
  return (
    <g className={`reveal-art reveal-${l}`} aria-hidden="true">
      {fx}
    </g>
  );
}
