export function Skyline({ air }: { air: boolean }) {
  return (
    <svg className="od-sky" viewBox="0 0 170 112" aria-hidden="true">
      <g fill="currentColor">
        <circle cx="98" cy="50" r="44" opacity=".06" />
        <circle cx="98" cy="50" r="35" opacity=".12" />
        <circle className="od-sun" cx="98" cy="50" r="25" />
        <path d="M37 33h4l1-5 1 5h4l-4 1-1 5-1-5zM143 15h3l1-4 1 4h3l-3 1-1 4-1-4z" />
        <circle cx="61" cy="13" r="1" />
        <circle cx="155" cy="36" r="1" />
      </g>
      {air && (
        <path
          className="od-flight"
          fill="white"
          d="M28 34l13-6-12-9 5-2 17 6 13-5q9-2 4 3L52 30l-5 14-4 1 1-13-14 5-7-5 3-1z"
        />
      )}
      <path
        fill="var(--oggi-grid)"
        d="M0 94L41 71l18 1 44-23 27 9 40-22v76H0z"
      />
      <path
        fill="var(--oggi-art-hillside)"
        d="M0 96l62-16 31-13 30-3 47-13v61H0z"
      />
      <g fill="var(--oggi-art-castle)">
        <path d="M107 64V44h4v3h4v-3h4v8h11v-6h4v3h4v-3h4v18z" />
        <path
          fill="var(--oggi-navy)"
          d="M111 53h3v6h-3zm23 0h3v6h-3zm-13 11v-5a3 3 0 016 0v5z"
        />
      </g>
      {Array.from({ length: 13 }, (_, i) => {
        const x = 14 + i * 12,
          y = 93 - i * 1.65 - ((i * 7) % 10);
        return (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <path
              d="M0 0L7-5 14 0V22H0Z"
              fill={i % 3 ? "var(--oggi-art-sienna)" : "var(--oggi-art-castle)"}
            />
            <path
              fill="var(--oggi-art-roof)"
              d="M-1 0L7-6 15 0Z M9 0h5v20H9z"
            />
            <path
              className="od-light"
              style={{ animationDelay: i * 38 + "ms" }}
              fill="var(--oggi-art-lamp)"
              d="M2 3h2v3H2zM6 3h2v3H6z"
            />
          </g>
        );
      })}
      <path fill="var(--oggi-navy)" d="M0 89l41 5 38-7 32 6 59-16v35H0z" />
    </svg>
  );
}
