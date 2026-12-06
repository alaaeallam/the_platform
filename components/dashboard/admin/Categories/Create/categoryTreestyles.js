// const styles = {
//   wrapper: {
//     border: "1px solid #D9D1C4",
//     borderRadius: 0,
//     overflow: "hidden",
//   },

//   row: {
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "space-between",
//     padding: "10px 12px",
//     borderBottom: "1px solid #D9D1C4",
//     backgroundColor: "#fff",

//     "&:hover": {
//       backgroundColor: "#FBF8F2",
//     },
//   },

//   left: {
//     display: "flex",
//     alignItems: "center",
//     gap: "10px",
//   },

//   dragIcon: {
//     width: "28px",
//     height: "28px",
//     border: "1px solid #D9D1C4",
//     borderRadius: 0,
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     color: "#5B524A",
//     backgroundColor: "#fff",
//   },

//   folderIcon: {
//     fontSize: "18px",
//     color: "#5B524A",
//   },

//   name: {
//     fontSize: "14px",
//     color: "#374151",
//   },

//   dot: {
//     width: "8px",
//     height: "8px",
//     borderRadius: "50%",
//     backgroundColor: "#22c55e",
//     marginLeft: "6px",
//   },

//   child: {
//     paddingLeft: "28px",
//     borderLeft: "1px dashed #D9D1C4",
//   },

// dropIndicator: {
//   height: "2px",
//   backgroundColor: "#1C93A0",
//   margin: "0 12px",
//   borderRadius: "2px",
// },


// smooth: {
//   transition: "all 0.2s ease",
//   },

//   dropLine: {
//   height: "2px",
//   backgroundColor: "#1C93A0",
//   position: "absolute",
//   left: "12px",
//   right: "12px",
//   borderRadius: "2px",
// },

// dragOverlay: {
//   padding: "10px 12px",
//   background: "#fff",
//   border: "1px solid #D9D1C4",
//   borderRadius: 0,
//   boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
// },

// dragging: {
//   opacity: 0.5,
// },

// smooth: {
//   transition: "all 0.2s ease",
// },

// };

// export default styles;

















const styles = {
  wrapper: {
    width: "100%",
    maxWidth: "100%",
    border: "1px solid #e0e0e0",
    borderRadius: 2,
    overflow: "hidden",
    bgcolor: "#ffffff",
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    py: { xs: 1, sm: 1.5 },
    borderBottom: "1px solid #f0f0f0",
    transition: "all 0.2s",
    "&:hover": {
      bgcolor: "#f8f9fa",
    },
  },
  child: {
    borderLeft: "2px solid #e0e0e0",
  },
  dragging: {
    opacity: 0.3,
    bgcolor: "#e3f2fd",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: { xs: 0.5, sm: 1 },
    flex: 1,
    minWidth: 0,
  },
  dragIcon: {
    display: "flex",
    flexShrink: 0,
    cursor: "grab",
    color: "#999",
    // let a finger drag the handle instead of scrolling the page
    touchAction: "none",
    "&:active": {
      cursor: "grabbing",
    },
  },
  folderIcon: {
    color: "#ffa000",
    fontSize: 20,
    flexShrink: 0,
  },
  name: {
    fontSize: "0.95rem",
    fontWeight: 500,
    color: "#333",
    flex: 1,
    minWidth: 0,
    overflowWrap: "anywhere",
    lineHeight: 1.3,
  },
  subcategoryBadge: {
    fontSize: "0.7rem",
    color: "#666",
    bgcolor: "#f0f0f0",
    px: 1,
    py: 0.5,
    borderRadius: 1,
    ml: 1,
    flexShrink: 0,
    // indentation already shows nesting on narrow screens
    display: { xs: "none", sm: "block" },
  },
  actions: {
    display: "flex",
    flexShrink: 0,
    gap: { xs: 0, sm: 0.5 },
    mr: { xs: 0.5, sm: 2 },
  },
  actionIcon: {
    "&:hover": {
      bgcolor: "#e0e0e0",
    },
  },
  dropLine: {
    height: 2,
    bgcolor: "#17130F",
    my: 0.5,
  },
  dragOverlay: {
    p: 1.5,
    bgcolor: "#fff",
    border: "1px solid #17130F",
    borderRadius: 1,
    boxShadow: 3,
    fontSize: "0.9rem",
    fontWeight: 500,
    color: "#17130F",
  },
};

export default styles;