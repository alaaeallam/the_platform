"use client";

import { useEffect, useState } from "react";
import AuthModal from "./AuthModal";
import RegisterModal from "./RegisterModal";
import SignInModal from "./SignInModal";

// Email-first sign in / register flow. Controlled by `open` / `onClose`.
export default function AuthFlow({ open, onClose }) {
  const [step, setStep] = useState(null); // "start" | "register" | "signin" | null
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (open) setStep("start");
  }, [open]);

  const close = () => {
    setStep(null);
    onClose?.();
  };

  return (
    <>
      <AuthModal
        open={step === "start"}
        onClose={close}
        email={email}
        setEmail={setEmail}
        onContinue={() => setStep("register")}
        onOpenSignIn={() => setStep("signin")}
      />
      <RegisterModal
        open={step === "register"}
        email={email}
        setEmail={setEmail}
        onClose={close}
        onBack={() => setStep("start")}
        onDone={close}
      />
      <SignInModal
        open={step === "signin"}
        email={email}
        onClose={close}
        onBack={() => setStep("start")}
      />
    </>
  );
}
