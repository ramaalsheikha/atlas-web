export type PolicyBlock =
  | { kind: "p"; text: string }
  | { kind: "sub"; text: string }
  | { kind: "ul"; items: string[] };

export interface PolicySection {
  id: string;
  heading: string;
  blocks: PolicyBlock[];
}

export const CONSENT_KEYS = ["policyReviewed", "dataProcessing", "providerSharing", "fundingDisclaimer"] as const;

export type ConsentKey = (typeof CONSENT_KEYS)[number];

export type ConsentState = Record<ConsentKey, boolean>;

export const initialConsent: ConsentState = {
  policyReviewed: false,
  dataProcessing: false,
  providerSharing: false,
  fundingDisclaimer: false,
};

export interface PolicyDoc {
  title: string;
  subtitle: string;
  meta: string[];
  effectiveDate: string;
  intro: string;
  openLabel: string;
  closeLabel: string;
  contactHeading: string;
  contactCountry: string;
  contactEmail: string;
  acknowledgement: string;
  consentHeading: string;
  consentIntro: string;
  consentLabels: Record<ConsentKey, string>;
  consentErrors: Record<ConsentKey, string>;
  sections: PolicySection[];
}

const en: PolicyDoc = {
  title: "ATLAS Privacy Policy & Personal Data Protection Notice",
  subtitle: "ATLAS SME Financial Intelligence & Funding Marketplace",
  meta: ["Effective Date: July 2026", "Last Updated: July 2026", "Jurisdiction: Hashemite Kingdom of Jordan"],
  effectiveDate: "July 2026",
  intro:
    "ATLAS collects, processes and protects personal and business information in accordance with the Jordanian Personal Data Protection Law No. (24) of 2023. Read the full policy before creating your account.",
  openLabel: "Read the full Privacy Policy",
  closeLabel: "Hide the full Privacy Policy",
  contactHeading: "ATLAS Privacy Team",
  contactCountry: "Hashemite Kingdom of Jordan",
  contactEmail: "alsheikharama@gmail.com",
  acknowledgement:
    "By using ATLAS, you acknowledge that you have read and accepted this Privacy Policy and consent to the processing of your information as described herein.",
  consentHeading: "User consent and registration agreement",
  consentIntro: "By registering on ATLAS, you confirm the following. All four confirmations are required.",
  consentLabels: {
    policyReviewed: "I have reviewed and understood the ATLAS Privacy Policy.",
    dataProcessing:
      "I consent to the collection and processing of my personal and business information for providing ATLAS services.",
    providerSharing:
      "I authorize ATLAS to share relevant information with selected funding providers when I apply for funding opportunities.",
    fundingDisclaimer:
      "I understand that ATLAS does not guarantee funding approval and that funding decisions are made independently by funding providers.",
  },
  consentErrors: {
    policyReviewed: "Confirm that you have reviewed and understood the ATLAS Privacy Policy.",
    dataProcessing: "Consent to the collection and processing of your information is required to create an account.",
    providerSharing: "Authorize sharing relevant information with selected funding providers to continue.",
    fundingDisclaimer: "Confirm that you understand ATLAS does not guarantee funding approval.",
  },
  sections: [
    {
      id: "1",
      heading: "1. Introduction",
      blocks: [
        {
          kind: "p",
          text: "ATLAS (“ATLAS”, “we”, “our”, or “the Platform”) is a digital financial intelligence and funding marketplace designed to connect Small and Medium Enterprises (SMEs) with eligible funding providers, including banks, funding institutions, government funding programs, development organizations, and financial institutions.",
        },
        { kind: "p", text: "ATLAS provides technology-enabled services that support:" },
        {
          kind: "ul",
          items: [
            "SME financial profiling",
            "Funding opportunity matching",
            "ESG assessment and insights",
            "Digital Deal Room management",
            "Secure communication and document exchange",
          ],
        },
        {
          kind: "p",
          text: "This Privacy Policy explains how ATLAS collects, processes, uses, stores, protects, and shares personal and business information when users access or use the Platform.",
        },
        {
          kind: "p",
          text: "ATLAS is committed to maintaining transparency, protecting user privacy, and processing personal data responsibly in accordance with applicable laws and regulations in the Hashemite Kingdom of Jordan, including the Personal Data Protection Law No. (24) of 2023.",
        },
        {
          kind: "p",
          text: "By creating an account, accessing, or using ATLAS services, you acknowledge that you have read, understood, and agreed to the practices described in this Privacy Policy.",
        },
      ],
    },
    {
      id: "2",
      heading: "2. Data Controller and Responsibility",
      blocks: [
        {
          kind: "p",
          text: "ATLAS acts as the platform operator responsible for managing and protecting information collected through the Platform.",
        },
        { kind: "p", text: "ATLAS processes personal and business data to provide:" },
        {
          kind: "ul",
          items: [
            "Digital SME financial intelligence services",
            "Funding opportunity discovery and matching",
            "Financial and ESG assessment services",
            "Deal Room transaction management",
            "Secure document exchange",
            "Communication between SMEs and funding providers",
            "Platform security and performance improvement",
          ],
        },
        {
          kind: "p",
          text: "ATLAS applies appropriate technical and organizational measures to ensure responsible data processing and protection.",
        },
      ],
    },
    {
      id: "3",
      heading: "3. Information We Collect",
      blocks: [
        {
          kind: "p",
          text: "To provide our services effectively, ATLAS may collect different categories of information depending on the user’s role and interaction with the Platform.",
        },
        { kind: "sub", text: "3.1 User Account Information" },
        { kind: "p", text: "When creating an account, ATLAS may collect:" },
        {
          kind: "ul",
          items: [
            "Full legal name",
            "Email address",
            "Phone number",
            "User role",
            "Account credentials",
            "Communication preferences",
            "User verification information",
          ],
        },
        { kind: "sub", text: "3.2 Identity Verification Information" },
        { kind: "p", text: "Where required for verification and compliance purposes, ATLAS may collect:" },
        {
          kind: "ul",
          items: [
            "National identification information",
            "Identification documents",
            "Ownership verification documents",
            "Authorized representative information",
          ],
        },
        { kind: "sub", text: "3.3 SME Business Information" },
        { kind: "p", text: "For SME users, ATLAS may collect company profile data:" },
        {
          kind: "ul",
          items: [
            "Company legal name",
            "Commercial registration information",
            "Business sector and industry",
            "Company size",
            "Number of employees",
            "Ownership structure",
            "Years of operation",
            "Business activities",
          ],
        },
        { kind: "p", text: "And business documentation, including:" },
        {
          kind: "ul",
          items: [
            "Commercial registration documents",
            "Financial statements",
            "Tax documents",
            "Business certificates",
            "Supporting operational documents",
          ],
        },
        { kind: "sub", text: "3.4 Financial Information" },
        {
          kind: "p",
          text: "To provide financial intelligence and funding readiness assessments, ATLAS may process:",
        },
        {
          kind: "ul",
          items: [
            "Revenue information",
            "Expenses",
            "Assets",
            "Liabilities",
            "Cash flow information",
            "Financial statements",
            "Banking-related information provided voluntarily by the user",
          ],
        },
        { kind: "sub", text: "3.5 ESG and Sustainability Information" },
        {
          kind: "p",
          text: "ATLAS may process Environmental, Social, and Governance (ESG) information to generate sustainability insights.",
        },
        {
          kind: "ul",
          items: [
            "Environmental data: electricity consumption, fuel usage, water consumption, waste generation, operational environmental data",
            "Social data: employee information, workforce data, social security compliance, workplace policies",
            "Governance data: internal policies, certifications, compliance documentation, corporate governance information",
          ],
        },
      ],
    },
    {
      id: "4",
      heading: "4. How We Use Your Information",
      blocks: [
        {
          kind: "p",
          text: "ATLAS uses collected information only for legitimate business purposes related to providing and improving Platform services.",
        },
        { kind: "sub", text: "4.1 Platform Operation" },
        {
          kind: "ul",
          items: [
            "Create and manage user accounts",
            "Verify users and companies",
            "Provide access to Platform features",
            "Maintain user profiles",
          ],
        },
        { kind: "sub", text: "4.2 Funding Opportunity Matching" },
        {
          kind: "ul",
          items: [
            "Analyze SME profiles",
            "Generate Financial Scores",
            "Generate ESG Scores",
            "Assess funding readiness",
            "Recommend suitable funding opportunities",
          ],
        },
        { kind: "sub", text: "4.3 Deal Room Management" },
        {
          kind: "ul",
          items: [
            "Funding application workflows",
            "Document exchange",
            "Agreement management",
            "Transaction communication",
            "Deal progress tracking",
          ],
        },
        { kind: "sub", text: "4.4 Platform Security and Improvement" },
        {
          kind: "ul",
          items: [
            "Improve platform functionality",
            "Enhance AI and analytical models",
            "Detect security issues",
            "Improve user experience",
            "Analyze platform performance",
          ],
        },
      ],
    },
    {
      id: "5",
      heading: "5. Data Sharing and Disclosure",
      blocks: [
        { kind: "p", text: "ATLAS does not sell personal information." },
        {
          kind: "p",
          text: "Information may only be shared when necessary to provide Platform services or comply with legal requirements.",
        },
        { kind: "sub", text: "5.1 Funding Providers" },
        {
          kind: "p",
          text: "When an SME chooses to apply for a funding opportunity, relevant information may be shared with banks, funding institutions, grant providers, financial institutions, and government funding programs, for the purpose of evaluating funding applications.",
        },
        { kind: "sub", text: "5.2 Technology and Service Providers" },
        {
          kind: "p",
          text: "ATLAS may work with trusted service providers supporting cloud infrastructure, data security, platform hosting, analytics services, and technical operations. Such providers are required to maintain confidentiality and appropriate security standards.",
        },
        { kind: "sub", text: "5.3 Legal and Regulatory Disclosure" },
        {
          kind: "p",
          text: "ATLAS may disclose information when required by applicable laws, by governmental authorities, or to protect legal rights or platform security.",
        },
      ],
    },
    {
      id: "6",
      heading: "6. ATLAS Business Model and Role Disclaimer",
      blocks: [
        {
          kind: "p",
          text: "ATLAS operates solely as a technology marketplace and digital infrastructure provider. ATLAS:",
        },
        {
          kind: "ul",
          items: [
            "Does not provide loans.",
            "Does not invest directly in companies.",
            "Does not guarantee funding approval.",
            "Does not make lending or investment decisions.",
            "Does not receive, hold, or transfer funding amounts.",
          ],
        },
        {
          kind: "p",
          text: "Funding decisions are made independently by the relevant funding providers. Any financial relationship remains directly between the SME and the bank, funding institution, or grant provider.",
        },
      ],
    },
    {
      id: "7",
      heading: "7. Data Security and Protection",
      blocks: [
        {
          kind: "p",
          text: "ATLAS implements reasonable technical and organizational safeguards designed to protect user information, including:",
        },
        {
          kind: "ul",
          items: [
            "Secure authentication mechanisms",
            "Role-based access control",
            "Data encryption",
            "Secure document storage",
            "Activity monitoring",
            "Audit logs",
            "Permission management",
          ],
        },
        {
          kind: "p",
          text: "While ATLAS applies strong security practices, no digital system can guarantee absolute security.",
        },
      ],
    },
    {
      id: "8",
      heading: "8. Data Retention",
      blocks: [
        { kind: "p", text: "ATLAS retains information only for the period necessary to:" },
        {
          kind: "ul",
          items: [
            "Provide requested services",
            "Maintain transaction records",
            "Support legal obligations",
            "Improve platform functionality",
            "Maintain security records",
          ],
        },
        {
          kind: "p",
          text: "When information is no longer required, ATLAS may securely delete, anonymize, or archive it according to applicable requirements.",
        },
      ],
    },
    {
      id: "9",
      heading: "9. User Data Rights",
      blocks: [
        { kind: "p", text: "Subject to applicable laws, users may have the right to:" },
        {
          kind: "ul",
          items: [
            "Request access to personal information",
            "Request correction of inaccurate information",
            "Request deletion where legally applicable",
            "Object to certain processing activities",
            "Withdraw consent where processing depends on consent",
          ],
        },
        { kind: "p", text: "Requests may be submitted through official ATLAS communication channels." },
      ],
    },
    {
      id: "11",
      heading: "10. Third-Party Funding Providers",
      blocks: [
        {
          kind: "p",
          text: "When an SME applies for a funding opportunity, selected information may be provided to the relevant funding provider. Each funding provider remains responsible for its own data processing activities and privacy obligations.",
        },
        {
          kind: "p",
          text: "Users are encouraged to review the privacy policies of third-party providers where applicable.",
        },
      ],
    },
    {
      id: "12",
      heading: "11. Cookies and Platform Technologies",
      blocks: [
        {
          kind: "p",
          text: "ATLAS may use technical technologies such as cookies and analytics tools to maintain Platform functionality, improve user experience, monitor security, and analyze Platform usage.",
        },
        {
          kind: "p",
          text: "Users will be provided with appropriate information regarding such technologies where required.",
        },
      ],
    },
    {
      id: "13",
      heading: "12. Changes to This Privacy Policy",
      blocks: [
        {
          kind: "p",
          text: "ATLAS may update this Privacy Policy periodically to reflect legal and regulatory updates, platform improvements, new services, and operational changes.",
        },
        { kind: "p", text: "Users will be notified of material changes through appropriate communication channels." },
      ],
    },
  ],
};

const ar: PolicyDoc = {
  title: "سياسة الخصوصية وإشعار حماية البيانات الشخصية – أطلس",
  subtitle: "منصة أطلس للذكاء المالي وسوق التمويل للشركات الصغيرة والمتوسطة",
  meta: ["تاريخ النفاذ: تموز 2026", "آخر تحديث: تموز 2026", "الاختصاص القضائي: المملكة الأردنية الهاشمية"],
  effectiveDate: "تموز 2026",
  intro:
    "تقوم أطلس بجمع ومعالجة وحماية المعلومات الشخصية ومعلومات الأعمال وفقاً لقانون حماية البيانات الشخصية الأردني رقم (24) لسنة 2023. يرجى قراءة السياسة كاملة قبل إنشاء الحساب.",
  openLabel: "قراءة سياسة الخصوصية كاملة",
  closeLabel: "إخفاء سياسة الخصوصية",
  contactHeading: "فريق الخصوصية في أطلس",
  contactCountry: "المملكة الأردنية الهاشمية",
  contactEmail: "alsheikharama@gmail.com",
  acknowledgement:
    "باستخدامك أطلس، فإنك تقر بأنك قرأت وقبلت سياسة الخصوصية هذه وتوافق على معالجة معلوماتك على النحو الموضح فيها.",
  consentHeading: "موافقة المستخدم واتفاقية التسجيل",
  consentIntro: "بتسجيلك في أطلس، فإنك تؤكد ما يلي. جميع الإقرارات الأربعة مطلوبة.",
  consentLabels: {
    policyReviewed: "لقد اطلعت على سياسة الخصوصية الخاصة بأطلس وفهمتها.",
    dataProcessing: "أوافق على جمع ومعالجة معلوماتي الشخصية ومعلومات أعمالي لتقديم خدمات أطلس.",
    providerSharing:
      "أفوّض أطلس بمشاركة المعلومات ذات الصلة مع جهات التمويل المختارة عند تقدمي بطلب للحصول على فرص تمويل.",
    fundingDisclaimer:
      "أدرك أن أطلس لا تضمن الموافقة على التمويل وأن قرارات التمويل تُتخذ بشكل مستقل من قبل جهات التمويل.",
  },
  consentErrors: {
    policyReviewed: "يرجى تأكيد اطلاعك على سياسة الخصوصية الخاصة بأطلس وفهمها.",
    dataProcessing: "الموافقة على جمع ومعالجة معلوماتك مطلوبة لإنشاء الحساب.",
    providerSharing: "يجب تفويض أطلس بمشاركة المعلومات ذات الصلة مع جهات التمويل المختارة للمتابعة.",
    fundingDisclaimer: "يرجى تأكيد إدراكك أن أطلس لا تضمن الموافقة على التمويل.",
  },
  sections: [
    {
      id: "1",
      heading: "1. المقدمة",
      blocks: [
        {
          kind: "p",
          text: "أطلس (“أطلس”، “نحن”، “المنصة”) هي منصة رقمية للذكاء المالي وسوق للتمويل صُممت لربط الشركات الصغيرة والمتوسطة بجهات التمويل المؤهلة، بما في ذلك البنوك ومؤسسات التمويل وبرامج التمويل الحكومية والمنظمات التنموية والمؤسسات المالية.",
        },
        { kind: "p", text: "تقدّم أطلس خدمات مدعومة بالتكنولوجيا تشمل:" },
        {
          kind: "ul",
          items: [
            "إعداد الملف المالي للشركات الصغيرة والمتوسطة",
            "مطابقة فرص التمويل",
            "تقييم ورؤى الاستدامة (ESG)",
            "إدارة غرفة الصفقات الرقمية",
            "التواصل الآمن وتبادل المستندات",
          ],
        },
        {
          kind: "p",
          text: "توضح سياسة الخصوصية هذه كيفية قيام أطلس بجمع ومعالجة واستخدام وتخزين وحماية ومشاركة المعلومات الشخصية ومعلومات الأعمال عند الوصول إلى المنصة أو استخدامها.",
        },
        {
          kind: "p",
          text: "تلتزم أطلس بالشفافية وحماية خصوصية المستخدمين ومعالجة البيانات الشخصية بمسؤولية وفقاً للقوانين والأنظمة السارية في المملكة الأردنية الهاشمية، بما في ذلك قانون حماية البيانات الشخصية رقم (24) لسنة 2023.",
        },
        {
          kind: "p",
          text: "بإنشاء حساب أو الوصول إلى خدمات أطلس أو استخدامها، فإنك تقر بأنك قرأت وفهمت ووافقت على الممارسات الموضحة في سياسة الخصوصية هذه.",
        },
      ],
    },
    {
      id: "2",
      heading: "2. المسؤول عن البيانات والمسؤولية",
      blocks: [
        {
          kind: "p",
          text: "تعمل أطلس بصفتها مشغّل المنصة المسؤول عن إدارة وحماية المعلومات التي يتم جمعها من خلال المنصة.",
        },
        { kind: "p", text: "تعالج أطلس البيانات الشخصية وبيانات الأعمال لتقديم:" },
        {
          kind: "ul",
          items: [
            "خدمات الذكاء المالي الرقمي للشركات الصغيرة والمتوسطة",
            "اكتشاف فرص التمويل ومطابقتها",
            "خدمات التقييم المالي وتقييم الاستدامة",
            "إدارة معاملات غرفة الصفقات",
            "تبادل المستندات بشكل آمن",
            "التواصل بين الشركات وجهات التمويل",
            "تحسين أمان المنصة وأدائها",
          ],
        },
        {
          kind: "p",
          text: "تطبّق أطلس التدابير التقنية والتنظيمية المناسبة لضمان معالجة البيانات وحمايتها بمسؤولية.",
        },
      ],
    },
    {
      id: "3",
      heading: "3. المعلومات التي نجمعها",
      blocks: [
        {
          kind: "p",
          text: "لتقديم خدماتنا بفعالية، قد تجمع أطلس فئات مختلفة من المعلومات بحسب دور المستخدم وتفاعله مع المنصة.",
        },
        { kind: "sub", text: "3.1 معلومات حساب المستخدم" },
        { kind: "p", text: "عند إنشاء الحساب، قد تجمع أطلس:" },
        {
          kind: "ul",
          items: [
            "الاسم القانوني الكامل",
            "البريد الإلكتروني",
            "رقم الهاتف",
            "دور المستخدم",
            "بيانات اعتماد الحساب",
            "تفضيلات التواصل",
            "معلومات التحقق من المستخدم",
          ],
        },
        { kind: "sub", text: "3.2 معلومات التحقق من الهوية" },
        { kind: "p", text: "عند الحاجة لأغراض التحقق والامتثال، قد تجمع أطلس:" },
        {
          kind: "ul",
          items: [
            "معلومات الهوية الوطنية",
            "وثائق إثبات الهوية",
            "وثائق إثبات الملكية",
            "معلومات الممثل المفوّض",
          ],
        },
        { kind: "sub", text: "3.3 معلومات أعمال الشركات الصغيرة والمتوسطة" },
        { kind: "p", text: "بالنسبة لمستخدمي الشركات، قد تجمع أطلس بيانات الملف التعريفي للشركة:" },
        {
          kind: "ul",
          items: [
            "الاسم القانوني للشركة",
            "معلومات السجل التجاري",
            "قطاع الأعمال والصناعة",
            "حجم الشركة",
            "عدد الموظفين",
            "هيكل الملكية",
            "سنوات التشغيل",
            "الأنشطة التجارية",
          ],
        },
        { kind: "p", text: "بالإضافة إلى وثائق الأعمال، ومنها:" },
        {
          kind: "ul",
          items: [
            "وثائق السجل التجاري",
            "القوائم المالية",
            "المستندات الضريبية",
            "شهادات الأعمال",
            "المستندات التشغيلية الداعمة",
          ],
        },
        { kind: "sub", text: "3.4 المعلومات المالية" },
        { kind: "p", text: "لتقديم خدمات الذكاء المالي وتقييم الجاهزية للتمويل، قد تعالج أطلس:" },
        {
          kind: "ul",
          items: [
            "معلومات الإيرادات",
            "المصروفات",
            "الأصول",
            "الالتزامات",
            "معلومات التدفق النقدي",
            "القوائم المالية",
            "المعلومات المصرفية المقدمة طوعاً من المستخدم",
          ],
        },
        { kind: "sub", text: "3.5 معلومات الاستدامة والحوكمة (ESG)" },
        {
          kind: "p",
          text: "قد تعالج أطلس المعلومات البيئية والاجتماعية والحوكمية لإنتاج رؤى الاستدامة.",
        },
        {
          kind: "ul",
          items: [
            "البيانات البيئية: استهلاك الكهرباء، استهلاك الوقود، استهلاك المياه، النفايات المتولدة، البيانات البيئية التشغيلية",
            "البيانات الاجتماعية: معلومات الموظفين، بيانات القوى العاملة، الامتثال للضمان الاجتماعي، سياسات مكان العمل",
            "بيانات الحوكمة: السياسات الداخلية، الشهادات، وثائق الامتثال، معلومات حوكمة الشركات",
          ],
        },
      ],
    },
    {
      id: "4",
      heading: "4. كيفية استخدام معلوماتك",
      blocks: [
        {
          kind: "p",
          text: "تستخدم أطلس المعلومات المجمّعة لأغراض عمل مشروعة فقط تتعلق بتقديم خدمات المنصة وتحسينها.",
        },
        { kind: "sub", text: "4.1 تشغيل المنصة" },
        {
          kind: "ul",
          items: [
            "إنشاء حسابات المستخدمين وإدارتها",
            "التحقق من المستخدمين والشركات",
            "توفير الوصول إلى مزايا المنصة",
            "الحفاظ على ملفات المستخدمين",
          ],
        },
        { kind: "sub", text: "4.2 مطابقة فرص التمويل" },
        {
          kind: "ul",
          items: [
            "تحليل ملفات الشركات",
            "احتساب الدرجات المالية",
            "احتساب درجات الاستدامة",
            "تقييم الجاهزية للتمويل",
            "التوصية بفرص التمويل المناسبة",
          ],
        },
        { kind: "sub", text: "4.3 إدارة غرفة الصفقات" },
        {
          kind: "ul",
          items: [
            "مسارات طلبات التمويل",
            "تبادل المستندات",
            "إدارة الاتفاقيات",
            "التواصل بشأن المعاملات",
            "تتبّع تقدم الصفقة",
          ],
        },
        { kind: "sub", text: "4.4 أمان المنصة وتحسينها" },
        {
          kind: "ul",
          items: [
            "تحسين وظائف المنصة",
            "تطوير النماذج الذكية والتحليلية",
            "كشف المشكلات الأمنية",
            "تحسين تجربة المستخدم",
            "تحليل أداء المنصة",
          ],
        },
      ],
    },
    {
      id: "5",
      heading: "5. مشاركة البيانات والإفصاح عنها",
      blocks: [
        { kind: "p", text: "لا تبيع أطلس المعلومات الشخصية." },
        {
          kind: "p",
          text: "لا تتم مشاركة المعلومات إلا عند الضرورة لتقديم خدمات المنصة أو الامتثال للمتطلبات القانونية.",
        },
        { kind: "sub", text: "5.1 جهات التمويل" },
        {
          kind: "p",
          text: "عندما تختار الشركة التقدم بطلب للحصول على فرصة تمويل، قد تتم مشاركة المعلومات ذات الصلة مع البنوك ومؤسسات التمويل وجهات المنح والمؤسسات المالية وبرامج التمويل الحكومية، وذلك بغرض تقييم طلبات التمويل.",
        },
        { kind: "sub", text: "5.2 مزودو التكنولوجيا والخدمات" },
        {
          kind: "p",
          text: "قد تتعامل أطلس مع مزودي خدمات موثوقين يدعمون البنية السحابية وأمن البيانات واستضافة المنصة وخدمات التحليلات والعمليات التقنية. ويُلزم هؤلاء المزودون بالحفاظ على السرية ومعايير الأمان المناسبة.",
        },
        { kind: "sub", text: "5.3 الإفصاح القانوني والتنظيمي" },
        {
          kind: "p",
          text: "قد تفصح أطلس عن المعلومات عند الاقتضاء بموجب القوانين السارية أو بطلب من الجهات الحكومية أو لحماية الحقوق القانونية أو أمن المنصة.",
        },
      ],
    },
    {
      id: "6",
      heading: "6. نموذج عمل أطلس وإخلاء المسؤولية",
      blocks: [
        { kind: "p", text: "تعمل أطلس حصراً كسوق تكنولوجي ومزود بنية تحتية رقمية. إن أطلس:" },
        {
          kind: "ul",
          items: [
            "لا تقدّم قروضاً.",
            "لا تستثمر مباشرة في الشركات.",
            "لا تضمن الموافقة على التمويل.",
            "لا تتخذ قرارات الإقراض أو الاستثمار.",
            "لا تستلم أو تحتفظ أو تحوّل مبالغ التمويل.",
          ],
        },
        {
          kind: "p",
          text: "تُتخذ قرارات التمويل بشكل مستقل من قبل جهات التمويل المعنية، وتبقى أي علاقة مالية مباشرة بين الشركة والبنك أو مؤسسة التمويل أو جهة المنح.",
        },
      ],
    },
    {
      id: "7",
      heading: "7. أمن البيانات وحمايتها",
      blocks: [
        {
          kind: "p",
          text: "تطبّق أطلس ضمانات تقنية وتنظيمية معقولة لحماية معلومات المستخدمين، ومنها:",
        },
        {
          kind: "ul",
          items: [
            "آليات مصادقة آمنة",
            "التحكم بالوصول حسب الدور",
            "تشفير البيانات",
            "تخزين آمن للمستندات",
            "مراقبة النشاط",
            "سجلات التدقيق",
            "إدارة الصلاحيات",
          ],
        },
        {
          kind: "p",
          text: "ورغم تطبيق أطلس لممارسات أمنية قوية، لا يمكن لأي نظام رقمي ضمان الأمان المطلق.",
        },
      ],
    },
    {
      id: "8",
      heading: "8. الاحتفاظ بالبيانات",
      blocks: [
        { kind: "p", text: "تحتفظ أطلس بالمعلومات للمدة اللازمة فقط من أجل:" },
        {
          kind: "ul",
          items: [
            "تقديم الخدمات المطلوبة",
            "الاحتفاظ بسجلات المعاملات",
            "دعم الالتزامات القانونية",
            "تحسين وظائف المنصة",
            "الاحتفاظ بالسجلات الأمنية",
          ],
        },
        {
          kind: "p",
          text: "عندما لا تعود المعلومات لازمة، قد تقوم أطلس بحذفها أو إخفاء هويتها أو أرشفتها بشكل آمن وفقاً للمتطلبات السارية.",
        },
      ],
    },
    {
      id: "9",
      heading: "9. حقوق المستخدم في البيانات",
      blocks: [
        { kind: "p", text: "وفقاً للقوانين السارية، قد يحق للمستخدمين:" },
        {
          kind: "ul",
          items: [
            "طلب الوصول إلى المعلومات الشخصية",
            "طلب تصحيح المعلومات غير الدقيقة",
            "طلب الحذف حيثما ينطبق قانوناً",
            "الاعتراض على أنشطة معالجة معينة",
            "سحب الموافقة عندما تعتمد المعالجة على الموافقة",
          ],
        },
        { kind: "p", text: "تُقدَّم الطلبات عبر قنوات التواصل الرسمية لأطلس." },
      ],
    },
    {
      id: "11",
      heading: "10. جهات التمويل من الأطراف الثالثة",
      blocks: [
        {
          kind: "p",
          text: "عند تقدّم الشركة بطلب للحصول على فرصة تمويل، قد يتم تزويد جهة التمويل المعنية بمعلومات مختارة. وتبقى كل جهة تمويل مسؤولة عن أنشطة معالجة البيانات والتزامات الخصوصية الخاصة بها.",
        },
        { kind: "p", text: "يُنصح المستخدمون بمراجعة سياسات الخصوصية لدى الأطراف الثالثة حيثما ينطبق ذلك." },
      ],
    },
    {
      id: "12",
      heading: "11. ملفات تعريف الارتباط وتقنيات المنصة",
      blocks: [
        {
          kind: "p",
          text: "قد تستخدم أطلس تقنيات مثل ملفات تعريف الارتباط وأدوات التحليلات للحفاظ على وظائف المنصة وتحسين تجربة المستخدم ومراقبة الأمان وتحليل استخدام المنصة.",
        },
        { kind: "p", text: "سيتم تزويد المستخدمين بالمعلومات المناسبة حول هذه التقنيات عند الاقتضاء." },
      ],
    },
    {
      id: "13",
      heading: "12. التعديلات على سياسة الخصوصية",
      blocks: [
        {
          kind: "p",
          text: "قد تقوم أطلس بتحديث سياسة الخصوصية هذه دورياً لتعكس التحديثات القانونية والتنظيمية وتحسينات المنصة والخدمات الجديدة والتغييرات التشغيلية.",
        },
        { kind: "p", text: "سيتم إشعار المستخدمين بالتغييرات الجوهرية عبر قنوات التواصل المناسبة." },
      ],
    },
  ],
};

export const PRIVACY_POLICY: Record<"en" | "ar", PolicyDoc> = { en, ar };

export const allConsentsGiven = (consent: ConsentState) => CONSENT_KEYS.every(key => consent[key]);

export function firstMissingConsent(consent: ConsentState): ConsentKey | null {
  return CONSENT_KEYS.find(key => !consent[key]) ?? null;
}

export function consentError(consent: ConsentState, lang: "en" | "ar"): string {
  const missing = firstMissingConsent(consent);
  return missing ? PRIVACY_POLICY[lang].consentErrors[missing] : "";
}
