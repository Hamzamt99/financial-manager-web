import { cookies } from "next/headers";
import { LANGUAGE_COOKIE_NAME, DEFAULT_LANGUAGE, type Language, isLanguage } from "@/lib/language";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

const loginContent = {
  en: {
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
    titleText: "Welcome back",
    subtitleText: "Sign in to orchestrate your financial operations with clarity and control.",
    tip: "Tip: Use the same credentials you created for the Financial Manager API.",
  },
  ar: {
    eyebrow: "مدير المالية",
    title: "رؤى تبقيك في الصدارة",
    description:
      "ابقَ مطلعًا على الأرصدة المحدثة، وتعمّق في فئات الإنفاق، وراقب القروض قبل أن تصبح عاجلة.",
    bullets: [
      "رؤية موحّدة عبر الحسابات والمعاملات والفئات والقروض.",
      "خطط بثقة باستخدام تقارير مدركة للاتجاهات وتنبيهات مخصّصة.",
      "بنية آمنة تعطي الأولوية للخصوصية ومصممة لفرق المالية الحديثة.",
    ],
    footnote: "منصة جاهزة للمستقبل",
    titleText: "مرحبًا بعودتك",
    subtitleText: "سجّل الدخول لتنظيم عملياتك المالية بوضوح وتحكم.",
    tip: "نصيحة: استخدم بيانات الاعتماد نفسها التي أنشأتها لواجهة مدير المالية البرمجية.",
  },
};

export default async function LoginPage() {
  const cookieStore = await cookies();
  const storedLanguage = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  const language: Language = isLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  const isArabic = language === "ar";
  const content = loginContent[language];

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
      <LoginForm />
    </AuthLayout>
  );
}
