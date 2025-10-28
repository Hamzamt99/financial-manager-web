import { cookies } from "next/headers";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, type Language, isLanguage } from "@/lib/language";
import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

const registerContent = {
  en: {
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
    titleText: "Create your account",
    subtitleText: "Join the beta experience and organize every financial decision from one command center.",
    tip: "After registering you can sign in immediately with the credentials you just created.",
  },
  ar: {
    eyebrow: "مدير المالية",
    title: "أنشئ مركزًا ماليًا متينًا",
    description:
      "وحّد الحسابات والقروض وفئات الإنفاق للحفاظ على رؤية واضحة لتدفق الأموال في منظمتك.",
    bullets: [
      "وفّر رؤية مشتركة لفرق المالية والعمليات والقيادة.",
      "سجّل المعاملات بسرعة وحافظ على دفتر الأستاذ متزامنًا مع الواجهة البرمجية.",
      "أتمت التذكيرات وكن استباقيًا عبر الرؤى اللحظية.",
    ],
    footnote: "آمن ويحمي الخصوصية",
    titleText: "أنشئ حسابك",
    subtitleText: "انضم إلى التجربة ونظّم كل قرار مالي من لوحة تحكم واحدة.",
    tip: "بعد التسجيل يمكنك تسجيل الدخول مباشرة باستخدام بيانات الاعتماد التي أنشأتها للتو.",
  },
};

export default async function RegisterPage() {
  const cookieStore = await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language: Language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const isArabic = language === "ar";
  const content = registerContent[language];

  return (
    <AuthLayout
      title={content.titleText}
      subtitle={content.subtitleText}
      highlight={{
        eyebrow: content.eyebrow,
        title: content.title,
        description: content.description,
        bullets: content.bullets,
        footnote: content.footnote,
      }}
      tip={content.tip}
      isArabic={isArabic}
    >
      <RegisterForm />
    </AuthLayout>
  );
}
