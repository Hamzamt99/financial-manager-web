import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

const highlight = {
  eyebrow: "Financial Manager",
  title: "Build a resilient financial hub",
  description:
    "Centralize accounts, loans, and spending categories to maintain a crystal-clear overview of your organization’s cash flow.",
  bullets: [
    "Create shared visibility for finance, operations, and leadership teams.",
    "Capture transactions quickly and keep your ledger synchronized with the API.",
    "Automate reminders and stay proactive with real-time insights.",
  ],
  footnote: "Secure & Private",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the beta experience and organize every financial decision from one command center."
      highlight={highlight}
      tip="After registering you can sign in immediately with the credentials you just created."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
