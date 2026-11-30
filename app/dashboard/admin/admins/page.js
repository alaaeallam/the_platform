"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import toast from "react-hot-toast";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";

function FieldCard({ label, children }) {
  return (
    <Box
      sx={{
        border: `1px solid ${berwazColors.border}`,
        borderRadius: 0,
        background: "#FFFFFF",
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
      }}
    >
      {label && (
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 19,
            color: berwazColors.ink,
          }}
        >
          {label}
        </Typography>
      )}
      {children}
    </Box>
  );
}

function UserRow({ user, onPromote, promoting, a }) {
  const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();
  const isAdmin = user.user_type === "admin";
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        border: `1px solid ${berwazColors.border}`,
        borderRadius: 0,
        padding: "12px 14px",
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 0,
          background: "#F3EDE3",
          color: "#5B524A",
          fontSize: 12.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: "0 0 auto",
        }}
      >
        {initial}
      </Box>
      <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
        <Typography sx={{ fontSize: 13.5, color: berwazColors.ink }}>{user.name || user.email}</Typography>
        <Typography sx={{ fontSize: 11.5, color: berwazColors.mutedAlt }}>{user.email}</Typography>
      </Box>
      {isAdmin ? (
        <Typography sx={{ fontSize: 12, color: berwazColors.muted, whiteSpace: "nowrap" }}>{a.admins.alreadyAdmin}</Typography>
      ) : (
        <Box
          component="button"
          disabled={promoting}
          onClick={() => onPromote(user)}
          sx={{
            height: 36,
            padding: "0 16px",
            borderRadius: 0,
            border: `2px solid ${berwazColors.borderAlt}`,
            background: "transparent",
            color: berwazColors.ink,
            fontSize: 12,
            cursor: promoting ? "default" : "pointer",
            opacity: promoting ? 0.6 : 1,
            fontFamily: "inherit",
            whiteSpace: "nowrap",
            "&:hover": { borderColor: berwazColors.borderStrong },
          }}
        >
          {a.admins.makeAdmin}
        </Box>
      )}
    </Box>
  );
}

export default function AdminsPage() {
  const { t } = useLocale();
  const a = t.admin;

  const [admins, setAdmins] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [promotingId, setPromotingId] = useState(null);

  const loadAdmins = async () => {
    try {
      const res = await fetch(`${process.env.API}/admin/users`);
      const data = await res.json();
      if (data.success) setAdmins(data.users);
    } catch (err) {
      console.error("Failed to load admins", err);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const search = async () => {
    const email = query.trim();
    if (!email) return;
    setSearching(true);
    try {
      const res = await fetch(`${process.env.API}/admin/users?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      setResults(data.success ? data.users : []);
    } catch (err) {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const promote = async (user) => {
    setPromotingId(user._id);
    try {
      const res = await fetch(`${process.env.API}/admin/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user._id }),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      toast.success(`${a.admins.promoted} · ${user.email}`);
      setResults((prev) => prev.map((u) => (u._id === user._id ? { ...u, user_type: "admin" } : u)));
      loadAdmins();
    } catch (err) {
      toast.error("Failed");
    } finally {
      setPromotingId(null);
    }
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={a.admins.title} subtitle={a.subs.admins} />

      <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <FieldCard label={a.admins.current}>
          {admins === null && <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>…</Typography>}
          {admins?.length === 0 && (
            <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>—</Typography>
          )}
          {admins?.map((u) => (
            <UserRow key={u._id} user={u} onPromote={() => {}} promoting={false} a={a} />
          ))}
        </FieldCard>

        <FieldCard label={a.admins.searchLabel}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 400, color: berwazColors.muted }}>{a.admins.searchHint}</Typography>
          <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Box
              sx={{
                flex: "1 1 220px",
                boxSizing: "border-box",
                height: 44,
                borderRadius: 0,
                background: berwazColors.neutralSectionAlt,
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
              }}
            >
              <Box
                component="input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && search()}
                placeholder={a.admins.searchPh}
                sx={{
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  outline: "none",
                  fontSize: 13.5,
                  color: berwazColors.ink,
                  fontFamily: "inherit",
                  "&::placeholder": { color: berwazColors.mutedAlt },
                }}
              />
            </Box>
            <Box
              component="button"
              onClick={search}
              disabled={searching}
              sx={{
                height: 44,
                padding: "0 22px",
                borderRadius: 0,
                border: "none",
                background: berwazColors.accent,
                color: berwazColors.paper,
                fontWeight: 700,
                fontSize: 13,
                cursor: searching ? "default" : "pointer",
                opacity: searching ? 0.7 : 1,
                fontFamily: "inherit",
                whiteSpace: "nowrap",
                "&:hover": { background: berwazColors.accentHover },
              }}
            >
              {a.admins.search}
            </Box>
          </Box>

          {results !== null && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {results.length === 0 ? (
                <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>{a.admins.noResults}</Typography>
              ) : (
                results.map((u) => (
                  <UserRow key={u._id} user={u} onPromote={promote} promoting={promotingId === u._id} a={a} />
                ))
              )}
            </Box>
          )}
        </FieldCard>
      </Box>
    </Box>
  );
}
