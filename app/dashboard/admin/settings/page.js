"use client";

import { useEffect, useState } from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import toast from "react-hot-toast";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import { uploadImageToCloudinary } from "@/utils/cloudinary";
import { readInstapayQr } from "@/utils/instapayQr";

function FieldCard({ label, hint, children }) {
  return (
    <Box
      sx={{
        border: `1px solid ${berwazColors.border}`,
        borderRadius: 0,
        background: "#FFFFFF",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <Typography sx={{ fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: berwazColors.mutedAlt }}>
        {label}
      </Typography>
      {children}
      {hint && (
        <Typography sx={{ fontSize: 11.5, fontWeight: 400, color: berwazColors.muted, lineHeight: 1.5 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

function TextField({ value, onChange, suffix, placeholder }) {
  return (
    <Box
      sx={{
        boxSizing: "border-box",
        height: 44,
        borderRadius: 0,
        background: berwazColors.neutralSectionAlt,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "0 16px",
      }}
    >
      <Box
        component="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        sx={{
          flex: "1 1 auto",
          minWidth: 0,
          border: "none",
          background: "transparent",
          outline: "none",
          fontSize: 13.5,
          color: berwazColors.ink,
          fontFamily: "inherit",
          "&::placeholder": { color: berwazColors.mutedAlt },
        }}
      />
      {suffix && (
        <Typography sx={{ fontSize: 12, color: berwazColors.mutedAlt, whiteSpace: "nowrap" }}>{suffix}</Typography>
      )}
    </Box>
  );
}

function TextArea({ value, onChange }) {
  return (
    <Box
      component="textarea"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={2}
      sx={{
        boxSizing: "border-box",
        width: "100%",
        borderRadius: 0,
        background: berwazColors.neutralSectionAlt,
        border: "none",
        outline: "none",
        resize: "vertical",
        padding: "12px 16px",
        fontSize: 13.5,
        color: berwazColors.ink,
        fontFamily: "inherit",
        lineHeight: 1.5,
      }}
    />
  );
}

function Toggle({ on, onToggle, label }) {
  return (
    <Box
      component="button"
      onClick={onToggle}
      sx={{
        height: 40,
        alignSelf: "flex-start",
        padding: "0 8px 0 6px",
        borderRadius: 0,
        border: `2px solid ${berwazColors.borderAlt}`,
        background: "transparent",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        cursor: "pointer",
        fontFamily: "inherit",
        "&:hover": { borderColor: berwazColors.borderStrong },
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 20,
          borderRadius: 0,
          background: on ? berwazColors.accent : "#DCCFC9",
          display: "flex",
          alignItems: "center",
          padding: "0 3px",
          justifyContent: on ? "flex-end" : "flex-start",
        }}
      >
        <Box sx={{ width: 14, height: 14, borderRadius: 0, background: "#FFFFFF" }} />
      </Box>
      <Typography sx={{ fontSize: 12.5, color: "#3E3731", paddingInlineEnd: "6px" }}>{label}</Typography>
    </Box>
  );
}

const DEFAULTS = {
  store_name: "BERWAZ",
  delivery_fee: 70,
  free_delivery_threshold: 0,
  whatsapp_number: "",
  instapay_handle: "",
  instapay_link: "",
  instapay_qr: "",
  cod_enabled: true,
  exchange_window_days: 7,
  hero_image: "",
  hero_eyebrow_en: "",
  hero_eyebrow_ar: "",
  hero_title_en: "",
  hero_title_ar: "",
  hero_button_en: "",
  hero_button_ar: "",
  delivery_zones: [],
};

export default function AdminSettingsPage() {
  const { t } = useLocale();
  const a = t.admin;
  const [values, setValues] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${process.env.API}/admin/settings`);
        const data = await res.json();
        if (!cancelled && data.success) setValues({ ...DEFAULTS, ...data.settings });
      } catch (err) {
        console.error("Failed to load settings", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const addZone = () =>
    setValues((v) => ({
      ...v,
      delivery_zones: [...(v.delivery_zones || []), { name_en: "", name_ar: "", fee: "" }],
    }));

  const updateZone = (index, key, value) =>
    setValues((v) => ({
      ...v,
      delivery_zones: v.delivery_zones.map((z, i) => (i === index ? { ...z, [key]: value } : z)),
    }));

  const removeZone = (index) =>
    setValues((v) => ({
      ...v,
      delivery_zones: v.delivery_zones.filter((_, i) => i !== index),
    }));

  const [uploadingQr, setUploadingQr] = useState(false);
  // Uploading the InstaPay QR also reads the payment link + address out of it
  const handleQrUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingQr(true);
    try {
      const found = await readInstapayQr(file);
      const url = await uploadImageToCloudinary(file);
      setValues((v) => ({
        ...v,
        instapay_qr: url,
        ...(found && { instapay_link: found.link, ...(found.handle && { instapay_handle: found.handle }) }),
      }));
      if (!found) toast("Couldn't read a link from this QR — paste the InstaPay link by hand.");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploadingQr(false);
    }
  };

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingHero(true);
    try {
      const url = await uploadImageToCloudinary(file);
      set("hero_image", url);
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploadingHero(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${process.env.API}/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          delivery_fee: Number(values.delivery_fee) || 0,
          free_delivery_threshold: Number(values.free_delivery_threshold) || 0,
          exchange_window_days: Number(values.exchange_window_days) || 0,
          delivery_zones: (values.delivery_zones || [])
            .map((z) => ({ name_en: z.name_en.trim(), name_ar: z.name_ar.trim(), fee: Number(z.fee) || 0 }))
            .filter((z) => z.name_en),
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(a.saved);
        setValues({ ...DEFAULTS, ...data.settings });
      } else {
        toast.error("Failed to save settings");
      }
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
        <DashboardHeader title={a.nav.settings} subtitle={a.subs.settings} />
      </Box>
    );
  }

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={a.nav.settings} subtitle={a.subs.settings} />

      <Box
        sx={{
          display: "grid",
          gap: "14px",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0,1fr))", lg: "repeat(3, minmax(0,1fr))" },
        }}
      >
        <FieldCard label={a.settings.store} hint={a.settingsHint.store}>
          <TextField value={values.store_name} onChange={(v) => set("store_name", v)} />
        </FieldCard>

        <FieldCard label={a.settings.delivery} hint={a.settingsHint.delivery}>
          <TextField value={values.delivery_fee} onChange={(v) => set("delivery_fee", v)} suffix="EGP" />
        </FieldCard>

        <FieldCard label={a.settings.free} hint={a.settingsHint.free}>
          <TextField value={values.free_delivery_threshold} onChange={(v) => set("free_delivery_threshold", v)} suffix="EGP" />
        </FieldCard>

        <FieldCard label={a.settings.whatsapp} hint={a.settingsHint.whatsapp}>
          <TextField value={values.whatsapp_number} onChange={(v) => set("whatsapp_number", v)} />
        </FieldCard>

        <FieldCard label={a.settings.instapayHandle} hint={a.settingsHint.instapayHandle}>
          <TextField value={values.instapay_handle} onChange={(v) => set("instapay_handle", v)} />
        </FieldCard>

        <FieldCard label={a.settings.instapayLink} hint={a.settingsHint.instapayLink}>
          <TextField value={values.instapay_link} onChange={(v) => set("instapay_link", v)} />
        </FieldCard>

        <FieldCard label={a.settings.instapayQr} hint={a.settingsHint.instapayQr}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <Box
              sx={{
                width: 96,
                height: 96,
                flex: "0 0 auto",
                background: values.instapay_qr ? `#fff url(${values.instapay_qr}) center/contain no-repeat` : berwazColors.neutralSectionAlt,
                border: `1px solid ${berwazColors.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {uploadingQr && <CircularProgress size={20} sx={{ color: berwazColors.accent }} />}
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-start" }}>
              <Box
                component="label"
                sx={{ height: 38, padding: "0 18px", border: `2px solid ${berwazColors.borderAlt}`, display: "inline-flex", alignItems: "center", fontSize: 12, color: berwazColors.ink, cursor: "pointer", "&:hover": { borderColor: berwazColors.borderStrong } }}
              >
                {values.instapay_qr ? a.hero.changePhoto : a.hero.uploadPhoto}
                <Box component="input" type="file" accept="image/*" hidden onChange={handleQrUpload} />
              </Box>
              {values.instapay_qr && (
                <Box component="button" type="button" onClick={() => set("instapay_qr", "")} sx={{ background: "none", border: 0, p: 0, fontSize: 12, color: berwazColors.muted, textDecoration: "underline", cursor: "pointer", fontFamily: "inherit" }}>
                  ✕
                </Box>
              )}
            </Box>
          </Box>
        </FieldCard>

        <FieldCard label={a.settings.window} hint={a.settingsHint.window}>
          <TextField value={values.exchange_window_days} onChange={(v) => set("exchange_window_days", v)} suffix={a.days} />
        </FieldCard>

        <FieldCard label={a.settings.cod} hint={a.settingsHint.cod}>
          <Toggle
            on={values.cod_enabled}
            onToggle={() => set("cod_enabled", !values.cod_enabled)}
            label={values.cod_enabled ? a.on : a.off}
          />
        </FieldCard>
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: "28px",
          marginBottom: "14px",
        }}
      >
        <Box>
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 22,
              color: berwazColors.ink,
            }}
          >
            {a.zones.title}
          </Typography>
          <Typography sx={{ fontSize: 11.5, fontWeight: 400, color: berwazColors.muted, marginTop: "4px" }}>
            {a.zones.hint}
          </Typography>
        </Box>
        <Box
          component="button"
          onClick={addZone}
          sx={{
            height: 40,
            padding: "0 20px",
            borderRadius: 0,
            border: "none",
            background: berwazColors.accent,
            color: berwazColors.paper,
            fontWeight: 700,
            fontSize: 12.5,
            cursor: "pointer",
            whiteSpace: "nowrap",
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.accentHover },
          }}
        >
          + {a.zones.add}
        </Box>
      </Box>

      {values.delivery_zones.length === 0 && (
        <Typography sx={{ fontSize: 12.5, color: berwazColors.muted, marginBottom: "8px" }}>
          {a.zones.empty}
        </Typography>
      )}

      <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {values.delivery_zones.map((zone, i) => (
          <Box
            key={i}
            sx={{
              border: `1px solid ${berwazColors.border}`,
              borderRadius: 0,
              background: "#FFFFFF",
              padding: "12px 14px",
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <Box sx={{ flex: "1 1 160px", minWidth: 140 }}>
              <TextField
                value={zone.name_en}
                onChange={(v) => updateZone(i, "name_en", v)}
                placeholder={a.zones.nameEn}
              />
            </Box>
            <Box sx={{ flex: "0 1 120px", minWidth: 100 }}>
              <TextField value={zone.fee} onChange={(v) => updateZone(i, "fee", v)} suffix="EGP" placeholder="0" />
            </Box>
            <Box
              component="button"
              onClick={() => removeZone(i)}
              sx={{
                height: 34,
                padding: "0 12px",
                borderRadius: 0,
                border: "none",
                background: "transparent",
                color: berwazColors.mutedAlt,
                fontSize: 12,
                cursor: "pointer",
                fontFamily: "inherit",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
              }}
            >
              ✕
            </Box>
          </Box>
        ))}
      </Box>

      <Typography
        sx={{
          fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
          fontSize: 22,
          color: berwazColors.ink,
          marginTop: "28px",
          marginBottom: "14px",
        }}
      >
        {a.hero.title}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gap: "14px",
          gridTemplateColumns: { xs: "1fr", md: "280px minmax(0,1fr)" },
          alignItems: "start",
        }}
      >
        <FieldCard label={a.hero.image} hint={a.hero.imageHint}>
          <Box
            sx={{
              height: 150,
              borderRadius: 0,
              overflow: "hidden",
              background: values.hero_image
                ? `url(${values.hero_image}) center/cover no-repeat`
                : berwazColors.neutralSectionAlt,
              border: `1px solid ${berwazColors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {uploadingHero && <CircularProgress size={22} sx={{ color: berwazColors.accent }} />}
          </Box>
          <Box
            component="label"
            sx={{
              alignSelf: "flex-start",
              height: 38,
              padding: "0 18px",
              borderRadius: 0,
              border: `2px solid ${berwazColors.borderAlt}`,
              display: "inline-flex",
              alignItems: "center",
              fontSize: 12,
              color: berwazColors.ink,
              cursor: "pointer",
              "&:hover": { borderColor: berwazColors.borderStrong },
            }}
          >
            {values.hero_image ? a.hero.changePhoto : a.hero.uploadPhoto}
            <Box
              component="input"
              type="file"
              accept="image/*"
              hidden
              onChange={handleHeroUpload}
            />
          </Box>
        </FieldCard>

        <Box
          sx={{
            display: "grid",
            gap: "14px",
            gridTemplateColumns: "1fr",
          }}
        >
          <FieldCard label={a.hero.eyebrowEn}>
            <TextField value={values.hero_eyebrow_en} onChange={(v) => set("hero_eyebrow_en", v)} />
          </FieldCard>
          <FieldCard label={a.hero.titleEn} hint={a.hero.titleHint}>
            <TextArea value={values.hero_title_en} onChange={(v) => set("hero_title_en", v)} />
          </FieldCard>
          <FieldCard label={a.hero.buttonEn}>
            <TextField value={values.hero_button_en} onChange={(v) => set("hero_button_en", v)} />
          </FieldCard>
        </Box>
      </Box>

      <Box sx={{ paddingTop: "20px", display: "flex", gap: "10px" }}>
        <Box
          component="button"
          onClick={save}
          disabled={saving}
          sx={{
            height: 44,
            padding: "0 26px",
            borderRadius: 0,
            border: "none",
            background: berwazColors.accent,
            color: berwazColors.paper,
            fontWeight: 700,
            fontSize: 13,
            cursor: saving ? "default" : "pointer",
            opacity: saving ? 0.7 : 1,
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.accentHover },
          }}
        >
          {a.save}
        </Box>
      </Box>
    </Box>
  );
}
