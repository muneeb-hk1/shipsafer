import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#18181b",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 32 32" fill="none">
          <path
            d="M16 6.4 24.6 10v6.3c0 5.1-3.7 9.2-8.6 10.5C11.1 25.5 7.4 21.4 7.4 16.3V10L16 6.4Z"
            fill="#ff4017"
          />
          <path
            d="M12.1 16.3 14.8 19l5.3-5.6"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size,
  );
}
