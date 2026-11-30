"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";

import { buildTree } from "@/components/dashboard/admin/Categories/Create/treeUtils";
import { Chip } from "./productFormUI";

const CategorySelector = ({ value = [], onChange }) => {
  const [tree, setTree] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const res = await fetch(`${process.env.API}/admin/categories`);
      const result = await res.json();

      if (result.success) {
        setTree(buildTree(result.data));
      }
    };

    fetchCategories();
  }, []);

  // ================= SELECT LOGIC =================

  const getAllChildren = (node) => {
    let ids = [node._id];

    node.children?.forEach((child) => {
      ids = ids.concat(getAllChildren(child));
    });

    return ids;
  };

  const handleToggle = (node) => {
    const ids = getAllChildren(node);

    let updated;

    const isSelected = ids.every((id) => value.includes(id));

    if (isSelected) {
      updated = value.filter((id) => !ids.includes(id));
    } else {
      updated = [...new Set([...value, ...ids])];
    }

    onChange(updated);
  };

  const isChecked = (node) => value.includes(node._id);

  // ================= RENDER =================

  const renderTree = (nodes, level = 0) => {
    return nodes.map((node) => (
      <Box key={node._id} sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <Box sx={{ paddingInlineStart: `${level * 18}px` }}>
          <Chip selected={isChecked(node)} onClick={() => handleToggle(node)}>
            {node.name}
          </Chip>
        </Box>

        {node.children?.length > 0 && renderTree(node.children, level + 1)}
      </Box>
    ));
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", flexWrap: "wrap" }}>
      {renderTree(tree)}
    </Box>
  );
};

export default CategorySelector;
