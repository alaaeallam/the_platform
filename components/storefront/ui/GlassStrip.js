import { Box } from "@mui/material";
import { berwazColors as c } from "../theme";

// Stained-glass divider. `variant="thin"` is the footer cap.
const BANDS = {
  thick: [
    [3, c.orange], [1, c.violet], [2, c.teal], [4, c.yellow], [1, c.magenta],
    [2, c.orange], [3, c.sage], [1, c.violet], [2, c.magenta], [3, c.teal], [2, c.yellow],
  ],
  thin: [
    [2, c.teal], [3, c.orange], [1, c.magenta], [4, c.yellow], [2, c.violet], [3, c.sage],
  ],
};

export default function GlassStrip({ variant = "thick" }) {
  const thick = variant === "thick";
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: "flex",
        gap: "3px",
        background: c.ink,
        height: thick ? 18 : 10,
        borderTop: thick ? `3px solid ${c.ink}` : 0,
        borderBottom: thick ? `3px solid ${c.ink}` : 0,
        boxSizing: "content-box",
      }}
    >
      {BANDS[variant].map(([flex, bg], i) => (
        <Box key={i} sx={{ flex, background: bg }} />
      ))}
    </Box>
  );
}
