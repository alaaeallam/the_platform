import { Box } from "@mui/material";
import { ui } from "../theme";

export default function SectionHead({ eyebrow, title, action, eyebrowColor }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap" }}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {eyebrow && (
          <Box component="p" sx={{ ...ui.eyebrow, ...(eyebrowColor ? { color: eyebrowColor } : null) }}>
            {eyebrow}
          </Box>
        )}
        <Box component="h2" sx={ui.h2}>{title}</Box>
      </Box>
      {action}
    </Box>
  );
}
