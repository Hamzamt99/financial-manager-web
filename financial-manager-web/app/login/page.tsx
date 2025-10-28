import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

const highlight = {
  eyebrow: "Financial Manager",
  title: "Insights that keep you ahead",
  description:
    "Stay informed with live balances, drill into spending categories, and monitor loans before they become urgent.",
  bullets: [
    "Unified view across accounts, transactions, categories, and loans.",
    "Plan confidently with trend-aware reporting and tailored reminders.",
    "Secure, privacy-first architecture built for modern financial teams.",
  ],
  footnote: "Future Ready Platform",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to orchestrate your financial operations with clarity and control."
      highlight={highlight}
      tip="Tip: Use the same credentials you created for the Financial Manager API."
    >
      <LoginForm />
    </AuthLayout>
  );
}
