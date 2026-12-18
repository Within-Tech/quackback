import { matchesCollection } from '@/lib/shared/help-guides/matches-collection'
import labels from '@/lib/shared/help-guides/labels.json'
import index from '@/lib/shared/help-guides/guide-index.json'

// Only these public collections have bundled guides. Resolve metadata on the
// server so the browser receives the selected language, not every catalog.
const copy: Record<keyof typeof labels, Record<string, [string, string]>> = {
  en: {
    'getting-started': ['Getting started', 'Chats, personas and memories'],
    account: ['Account', 'Sign-in and account access'],
    'crystals-and-rewards': ['Crystals & rewards', 'Purchases, daily rewards and subscriptions'],
    'safety-and-privacy': ['Safety & privacy', 'Blocking, reporting and privacy'],
    support: ['Support', 'Chat issues, appeals and contacting support'],
  },
  'zh-cn': {
    'getting-started': ['新手入门', '开始聊天、设置身份与保存记忆'],
    account: ['账号', '登录、验证码与账号问题'],
    'crystals-and-rewards': ['水晶与奖励', '充值、签到与订阅'],
    'safety-and-privacy': ['安全与隐私', '屏蔽、举报与隐私保护'],
    support: ['支持与申诉', '聊天异常、审核申诉与人工客服'],
  },
  'zh-tw': {
    'getting-started': ['新手入門', '開始聊天、設定身分與儲存記憶'],
    account: ['帳號', '登入、驗證碼與帳號問題'],
    'crystals-and-rewards': ['水晶與獎勵', '儲值、簽到與訂閱'],
    'safety-and-privacy': ['安全與隱私', '封鎖、檢舉與隱私保護'],
    support: ['支援與申訴', '聊天異常、審核申訴與聯絡客服'],
  },
  de: {
    'getting-started': ['Erste Schritte', 'Chats, Personas und Erinnerungen'],
    account: ['Konto', 'Anmeldung und Kontozugriff'],
    'crystals-and-rewards': ['Kristalle und Belohnungen', 'Käufe, tägliche Belohnungen und Abos'],
    'safety-and-privacy': ['Sicherheit und Datenschutz', 'Blockieren, Melden und Datenschutz'],
    support: ['Support', 'Chatprobleme, Einsprüche und Kontakt'],
  },
  fr: {
    'getting-started': ['Premiers pas', 'Discussions, profils et souvenirs'],
    account: ['Compte', 'Connexion et accès au compte'],
    'crystals-and-rewards': [
      'Cristaux et récompenses',
      'Achats, récompenses quotidiennes et abonnements',
    ],
    'safety-and-privacy': ['Sécurité et confidentialité', 'Blocage, signalement et vie privée'],
    support: ['Assistance', 'Problèmes de discussion, recours et contact'],
  },
  es: {
    'getting-started': ['Primeros pasos', 'Chats, identidades y recuerdos'],
    account: ['Cuenta', 'Inicio de sesión y acceso a la cuenta'],
    'crystals-and-rewards': [
      'Cristales y recompensas',
      'Compras, recompensas diarias y suscripciones',
    ],
    'safety-and-privacy': ['Seguridad y privacidad', 'Bloqueos, denuncias y privacidad'],
    support: ['Ayuda', 'Problemas de chat, apelaciones y contacto'],
  },
  ar: {
    'getting-started': ['البدء', 'المحادثات والهويات والذكريات'],
    account: ['الحساب', 'تسجيل الدخول والوصول إلى الحساب'],
    'crystals-and-rewards': ['الكريستالات والمكافآت', 'المشتريات والمكافآت اليومية والاشتراكات'],
    'safety-and-privacy': ['الأمان والخصوصية', 'الحظر والإبلاغ وحماية الخصوصية'],
    support: ['الدعم', 'مشاكل المحادثة والاعتراضات والتواصل مع الدعم'],
  },
  ru: {
    'getting-started': ['Начало работы', 'Чаты, профили и воспоминания'],
    account: ['Аккаунт', 'Вход и доступ к аккаунту'],
    'crystals-and-rewards': ['Кристаллы и награды', 'Покупки, ежедневные награды и подписки'],
    'safety-and-privacy': [
      'Безопасность и конфиденциальность',
      'Блокировка, жалобы и защита данных',
    ],
    support: ['Поддержка', 'Проблемы с чатом, апелляции и связь с поддержкой'],
  },
  'pt-br': {
    'getting-started': ['Primeiros passos', 'Conversas, personas e memórias'],
    account: ['Conta', 'Login e acesso à conta'],
    'crystals-and-rewards': [
      'Cristais e recompensas',
      'Compras, recompensas diárias e assinaturas',
    ],
    'safety-and-privacy': ['Segurança e privacidade', 'Bloqueios, denúncias e privacidade'],
    support: ['Suporte', 'Problemas no chat, recursos e contato'],
  },
  nl: {
    'getting-started': ['Aan de slag', 'Chats, persona’s en herinneringen'],
    account: ['Account', 'Aanmelden en toegang tot je account'],
    'crystals-and-rewards': [
      'Kristallen en beloningen',
      'Aankopen, dagelijkse beloningen en abonnementen',
    ],
    'safety-and-privacy': ['Veiligheid en privacy', 'Blokkeren, melden en privacy'],
    support: ['Ondersteuning', 'Chatproblemen, bezwaar en contact'],
  },
  pl: {
    'getting-started': ['Pierwsze kroki', 'Czaty, profile i wspomnienia'],
    account: ['Konto', 'Logowanie i dostęp do konta'],
    'crystals-and-rewards': ['Kryształy i nagrody', 'Zakupy, codzienne nagrody i subskrypcje'],
    'safety-and-privacy': ['Bezpieczeństwo i prywatność', 'Blokowanie, zgłoszenia i prywatność'],
    support: ['Pomoc', 'Problemy z czatem, odwołania i kontakt'],
  },
  th: {
    'getting-started': ['เริ่มต้นใช้งาน', 'แชต ตัวตน และความทรงจำ'],
    account: ['บัญชี', 'การเข้าสู่ระบบและการเข้าถึงบัญชี'],
    'crystals-and-rewards': ['คริสตัลและรางวัล', 'การซื้อ รางวัลรายวัน และการสมัครสมาชิก'],
    'safety-and-privacy': ['ความปลอดภัยและความเป็นส่วนตัว', 'การบล็อก การรายงาน และความเป็นส่วนตัว'],
    support: ['ความช่วยเหลือ', 'ปัญหาแชต การอุทธรณ์ และการติดต่อทีมงาน'],
  },
  uk: {
    'getting-started': ['Перші кроки', 'Чати, профілі й спогади'],
    account: ['Обліковий запис', 'Вхід і доступ до облікового запису'],
    'crystals-and-rewards': ['Кристали й нагороди', 'Покупки, щоденні нагороди й підписки'],
    'safety-and-privacy': ['Безпека й конфіденційність', 'Блокування, скарги та приватність'],
    support: ['Підтримка', 'Проблеми з чатом, оскарження та зв’язок із підтримкою'],
  },
}

export function guideTopic(slug: string, locale: string) {
  if (!Object.hasOwn(labels, locale)) return null
  const language = locale as keyof typeof labels
  const ui = labels[language]
  const topic =
    slug === 'characters-and-creating'
      ? [ui.category, ui.tabs.slice(1).join(' · ')]
      : copy[language][slug]
  if (!topic) return null
  const count = index.reduce((total, guide) => total + Number(matchesCollection(guide, slug)), 0)
  if (!count) return null
  const [name, description] = topic
  return { name, description, count }
}
