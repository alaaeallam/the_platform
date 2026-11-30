"use client";
// --- findDOMNode polyfill ---
if (typeof window !== "undefined") {
  try {
    const rd = require("react-dom");
    if (!rd.findDOMNode) {
      rd.findDOMNode = (inst) =>
        inst?.current ?? (inst && inst.nodeType === 1 ? inst : null);
    }
  } catch (e) {}
}

import { Box, Tooltip, IconButton } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";
import { berwazColors } from "@/components/storefront/theme";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const RichTextEditor = ({
  value,
  onChange,
  placeholder = "Write...",
  onGenerateAI,
  showAI = false,
  minHeight = 180,
  borderColor,
  styles,
}) => {
  return (
    <Box sx={{ position: "relative" }}>
      {/* ✅ AI BUTTON (optional) */}
      {showAI && (
        <Tooltip title="Generate with AI">
          <IconButton
            onClick={onGenerateAI}
            sx={{
              position: "absolute",
              top: 8,
              insetInlineEnd: 8,
              zIndex: 10,
              color: berwazColors.accent,
              backgroundColor: berwazColors.blush,
              "&:hover": { backgroundColor: berwazColors.borderAlt },
            }}
          >
            <AutoAwesomeIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      {/* ✅ EDITOR */}
      <Box
        sx={{
          ...styles,
          border: `1px solid ${borderColor || berwazColors.borderAlt}`,
          borderRadius: "14px",
          overflow: "hidden",
          fontFamily: "inherit",

          "& .ql-toolbar": {
            borderBottom: `1px solid ${berwazColors.border}`,
            borderTop: "none",
            borderInline: "none",
            background: berwazColors.neutralSectionAlt,
          },

          "& .ql-container": {
            minHeight,
            fontSize: "13.5px",
            border: "none",
            fontFamily: "inherit",
          },

          "& .ql-editor": {
            color: berwazColors.ink,
          },
        }}
      >
        <ReactQuill
          theme="snow"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          modules={{
            toolbar: [
              [{ header: [1, 2, false] }],
              ["bold", "italic", "underline", "strike"],
              [{ list: "ordered" }, { list: "bullet" }],
              ["link", "image"],
              ["clean"],
            ],
          }}
        />
      </Box>
    </Box>
  );
};

export default RichTextEditor;
