// Arabic copy for the whole site, keyed by the English text as it appears on the page.
// One entry per English string = one Arabic term everywhere it is used (navigation, headings,
// cards, buttons, forms, footer, alt text, ARIA labels). Used by tools/build-ar.js.
// Arabic pages use Arabic names throughout: إكسبرت آب (ExpertApps), بون تك (BonTech) and the other
// product / client names below; only e-mail, phone and input format hints stay in Latin script.
// Writing rules: Modern Standard Arabic in a plain professional tone; no full stop on headings,
// labels or buttons; Arabic comma (،).

// Only functional values stay in Latin script on Arabic pages: e-mail, phone, input format hints
const KEEP = new Set(['Ahmed@gmail.com', '05XXXXXXXX', 'info@expertapps.com.sa', '+966 11 230 7873']);

const AR = {
  /* ---------- Names (Arabic site): brand, products, clients ---------- */
  'ExpertApps': 'إكسبرت آب',
  'BonTech': 'بون تك',
  'Histo App': 'هيستو آب',
  'HistoApp': 'هيستو آب',
  'Ebssar': 'إبصار',
  'OncoMeet': 'أونكو ميت',
  'AuctionEx': 'أوكشن إكس',
  'Voxera': 'فوكسيرا',
  'Tabseer': 'تبصير',
  'Ahmed Almehliki': 'أحمد المهلكي',
  'IAF': 'المنتدى الدولي للاعتماد',
  'UNIDO': 'منظمة الأمم المتحدة للتنمية الصناعية',
  'EIACL': 'إي آي إيه سي إل',
  'Global ACI': 'جلوبال إيه سي آي',

  /* ---------- Glossary: navigation, shared actions, footer ---------- */
  'Skip to content': 'انتقل إلى المحتوى',
  'ExpertApps home': 'الصفحة الرئيسية لـ إكسبرت آب',
  'Primary': 'القائمة الرئيسية',
  'Home': 'الرئيسية',
  'About': 'من نحن',
  'About Us': 'من نحن',
  'Our Product': 'منتجاتنا',
  'Our Products': 'منتجاتنا',
  'Products': 'المنتجات',
  'Services': 'الخدمات',
  'Our Services': 'خدماتنا',
  'Project': 'المشاريع',
  'Projects': 'المشاريع',
  'Contact': 'التواصل',
  'Contact Us': 'تواصل معنا',
  'Open menu': 'فتح القائمة',
  'Our Work': 'أعمالنا',
  'Explore Our Work': 'استكشف أعمالنا',
  'View All Project': 'عرض كل المشاريع',
  'Learn More': 'معرفة المزيد',
  'Industries': 'القطاعات',
  'Company': 'الشركة',
  'Headquarters': 'المقر الرئيسي',
  'King Fahd Road, Olaya District, Riyadh, Kingdom of Saudi Arabia': 'طريق الملك فهد، حي العليا، الرياض، المملكة العربية السعودية',
  '© 2026 ExpertApps. All rights reserved.': 'جميع الحقوق محفوظة © 2026 إكسبرت آب',
  'Engineering advanced technology ecosystems, Artificial Intelligence infrastructures, and reliable custom software platforms for the Kingdom of Saudi Arabia.':
    'نبني منظومات تقنية متقدمة، وبنى تحتية للذكاء الاصطناعي، ومنصات برمجية مخصصة وموثوقة للمملكة العربية السعودية.',
  'ExpertApps on LinkedIn (opens in a new tab)': 'إكسبرت آب على لينكدإن (يفتح في علامة تبويب جديدة)',
  'ExpertApps on X (opens in a new tab)': 'إكسبرت آب على منصة إكس (يفتح في علامة تبويب جديدة)',
  'ExpertApps on Facebook (opens in a new tab)': 'إكسبرت آب على فيسبوك (يفتح في علامة تبويب جديدة)',
  'ExpertApps on Instagram (opens in a new tab)': 'إكسبرت آب على إنستغرام (يفتح في علامة تبويب جديدة)',
  '(opens in a new tab)': '(يفتح في علامة تبويب جديدة)',
  'Privacy Policy': 'سياسة الخصوصية',
  'Terms of Service': 'شروط الخدمة',
  'Let’s Build Your Next Digital Solution': 'لنصنع حلك الرقمي القادم',
  'From software engineering and AI to enterprise solutions, ExpertApps helps turn your business needs into reliable, scalable technology.':
    'من هندسة البرمجيات والذكاء الاصطناعي إلى حلول المؤسسات، تساعدك إكسبرت آب على تحويل احتياجات أعمالك إلى تقنية موثوقة وقابلة للتوسع.',
  'Trusted by Industry Leaders Worldwide': 'موثوقون لدى رواد القطاعات حول العالم',
  'Trusted Partner': 'شركاء يثقون بنا',
  'Saudi Technology Partner Since 2008': 'شريك تقني سعودي منذ 2008',

  /* ---------- Services (titles shared by Home, Services, product info cards) ---------- */
  'Digital Transformation Consulting': 'استشارات التحول الرقمي',
  'Custom Software Engineering': 'هندسة البرمجيات المخصصة',
  'Artificial Intelligence Solutions': 'حلول الذكاء الاصطناعي',
  'Managed Services & Support': 'الخدمات المدارة والدعم',
  'OEM Software Development': 'تطوير برمجيات المصنّع الأصلي',
  'Enterprise Systems Integration': 'تكامل الأنظمة المؤسسية',
  'Healthcare Technology Solutions': 'حلول تقنيات الرعاية الصحية',
  'Professional Technical Services': 'الخدمات التقنية الاحترافية',

  /* ---------- Industries (Home ring + Services footer) ---------- */
  'Healthcare': 'الرعاية الصحية',
  'Government': 'الحكومة',
  'Telecom': 'الاتصالات',
  'Banking': 'البنوك',
  'Education': 'التعليم',
  'Retail': 'التجزئة',
  'Hospitality': 'الضيافة',
  'Energy': 'الطاقة',
  'Previous industry': 'القطاع السابق',
  'Next industry': 'القطاع التالي',
  'Technology solutions designed to support modern healthcare operations, connected workflows, integration, and intelligent decision-making.':
    'حلول تقنية تدعم عمليات الرعاية الصحية الحديثة، وتربط مسارات العمل والأنظمة، وتساعد على اتخاذ قرارات أذكى.',
  'Digital Pathology': 'علم الأمراض الرقمي',
  'Healthcare AI': 'الذكاء الاصطناعي في الرعاية الصحية',
  'Clinical Integration': 'التكامل السريري',
  'Oncology Platforms': 'منصات الأورام',

  /* ---------- Client logos ---------- */
  'Amjad Watan': 'أمجاد وطن',
  'SDAIA': 'سدايا',
  'Ministry of Health': 'وزارة الصحة',
  'Alharamain': 'الحرمين',
  'GCC Accreditation Center': 'مركز التعاون الخليجي للاعتماد',
  'Client logo': 'شعار أحد العملاء',

  /* ---------- Home ---------- */
  'ExpertApps — Engineering Digital Solutions That Move Businesses Forward': 'إكسبرت آب | حلول رقمية تدفع أعمالك إلى الأمام',
  'ExpertApps delivers software engineering, artificial intelligence, and digital solutions designed for government and enterprise organizations across Saudi Arabia.':
    'تقدم إكسبرت آب خدمات هندسة البرمجيات والذكاء الاصطناعي والحلول الرقمية المصممة للجهات الحكومية والمؤسسات في جميع أنحاء المملكة العربية السعودية.',
  'Engineering Digital Solutions That Move Businesses Forward': 'نصنع حلولًا رقمية تدفع أعمالك إلى الأمام',
  'Who We Are': 'من نحن',
  'A Saudi Technology Partner Built for Complex Digital Challenges': 'شريك تقني سعودي للتحديات الرقمية المعقدة',
  'ExpertApps is a Saudi technology company delivering software engineering, artificial intelligence, digital transformation, and enterprise technology solutions for government and private-sector organizations.':
    'إكسبرت آب شركة تقنية سعودية تقدم خدمات هندسة البرمجيات والذكاء الاصطناعي والتحول الرقمي وحلول التقنية المؤسسية للجهات الحكومية ومؤسسات القطاع الخاص.',
  'Established': 'سنة التأسيس',
  'Professionals': 'متخصص',
  'Years of Experience': 'سنة من الخبرة',
  'Projects Delivered': 'مشروع منجز',
  'Technology Services Built Around Your Business Needs': 'خدمات تقنية تنطلق من احتياجات أعمالك',
  'From strategy and software engineering to AI, integration, and managed services, ExpertApps delivers end-to-end technology capabilities for complex enterprise needs.':
    'من الاستراتيجية وهندسة البرمجيات إلى الذكاء الاصطناعي والتكامل والخدمات المدارة، تقدم إكسبرت آب قدرات تقنية متكاملة تلبي احتياجات المؤسسات المعقدة.',
  'Previous services': 'الخدمات السابقة',
  'Next services': 'الخدمات التالية',
  'A clear roadmap for digital transformation.': 'خارطة طريق واضحة للتحول الرقمي.',
  'Software built around your needs.': 'برمجيات تلائم احتياجاتك.',
  'Smarter solutions powered by AI.': 'حلول أذكى مدعومة بالذكاء الاصطناعي.',
  'Reliable ongoing operations.': 'تشغيل مستمر وموثوق.',
  'White-label software solutions.': 'حلول برمجية تحمل علامتك التجارية.',
  'Connect systems and platforms.': 'ربط الأنظمة والمنصات.',
  'Technology built for healthcare.': 'تقنيات متخصصة للرعاية الصحية.',
  'Expert technical support.': 'دعم تقني متخصص.',
  'Technology Built for Real Business Needs': 'تقنية تلبي احتياجات أعمال حقيقية',
  'Explore selected products and client projects developed by ExpertApps across different industries and business needs.':
    'استكشف مجموعة مختارة من المنتجات ومشاريع العملاء التي طورتها إكسبرت آب في قطاعات واحتياجات أعمال متنوعة.',
  'HistoApp digital pathology platform on a tablet': 'منصة هيستو آب لعلم الأمراض الرقمي على جهاز لوحي',
  'A digital pathology platform designed to support connected pathology workflows and collaboration.':
    'منصة لعلم الأمراض الرقمي تدعم مسارات عمل مترابطة وتعاونًا أفضل بين الفرق.',
  'Ebssar executive dashboard on a laptop': 'لوحة المعلومات التنفيذية في إبصار على حاسوب محمول',
  'A customizable e-learning platform for education and professional training.':
    'منصة تعليم إلكتروني قابلة للتخصيص لتلبية احتياجات التعليم والتدريب المهني.',
  'BonTech restaurant management system on a point-of-sale terminal': 'نظام بون تك لإدارة المطاعم على جهاز نقاط البيع',
  'A restaurant management platform that simplifies orders, payments, and daily operations.':
    'منصة لإدارة المطاعم تُسهّل إدارة الطلبات والمدفوعات والعمليات اليومية.',
  'Technology Built for Every Industry': 'تقنية لكل قطاع',
  'ExpertApps delivers technology solutions tailored to the unique needs, challenges, and operations of different industries.':
    'تقدم إكسبرت آب حلولًا تقنية تناسب احتياجات كل قطاع وتحدياته وطبيعة عملياته.',

  /* ---------- About ---------- */
  'About ExpertApps — Technology Built Around Real Business Challenges': 'من نحن | إكسبرت آب',
  'ExpertApps is a technology company that designs and delivers digital products, platforms, and enterprise solutions.':
    'إكسبرت آب شركة تقنية تصمم وتقدم منتجات ومنصات رقمية وحلولًا للمؤسسات.',
  'We build technology around real business challenges': 'نبني التقنية حول تحديات أعمال حقيقية',
  'We combine strategy, UX, software engineering, AI, integration, and quality to help organizations transform complex processes into simple, scalable digital experiences.':
    'نجمع بين الاستراتيجية وتجربة المستخدم وهندسة البرمجيات والذكاء الاصطناعي والتكامل والجودة لنساعد المؤسسات على تحويل الإجراءات المعقدة إلى تجارب رقمية بسيطة وقابلة للتوسع.',
  'The ExpertApps office': 'مكتب إكسبرت آب',
  'Our mission, vision and values': 'رسالتنا ورؤيتنا وقيمنا',
  'Our Mission': 'رسالتنا',
  'Our Vision': 'رؤيتنا',
  'Our Values': 'قيمنا',
  'We are a technology company focused on creating digital solutions that help organizations work smarter, grow, and create meaningful impact.':
    'نحن شركة تقنية تركز على ابتكار حلول رقمية تساعد المؤسسات على العمل بذكاء أكبر والنمو وصناعة أثر حقيقي.',
  'To lead the development of innovative technology solutions that enable smarter and more professional management.':
    'أن نقود تطوير حلول تقنية مبتكرة تمكّن من إدارة أذكى وأكثر احترافية.',
  'We are guided by innovation, integrity, excellence, customer success, collaboration, quality, agility, trust, accountability, continuous learning, and sustainability.':
    'نسترشد بالابتكار والنزاهة والتميز ونجاح العملاء والتعاون والجودة والمرونة والثقة والمسؤولية والتعلم المستمر والاستدامة.',
  'Chairman | ExpertApps': 'رئيس مجلس الإدارة في إكسبرت آب',
  'Chairman': 'رئيس مجلس الإدارة',
  'We are committed to empowering organizations through software engineering and artificial intelligence, creating sustainable growth and a smarter, more connected future.':
    'نلتزم بتمكين المؤسسات من خلال هندسة البرمجيات والذكاء الاصطناعي، لنصنع نموًا مستدامًا ومستقبلًا أذكى وأكثر ترابطًا.',
  'Signature of Ahmed Almehliki': 'توقيع أحمد المهلكي',
  'Why ExpertApps': 'لماذا إكسبرت آب',
  'Here are top 5 reasons why you should choose ExpertApps to make us a special partner to your business':
    'إليك أهم 5 أسباب لاختيار إكسبرت آب شريكًا مميزًا لأعمالك',
  'Competence, Innovation, Trust, and Excellence': 'الكفاءة والابتكار والثقة والتميز',
  'We combine deep expertise with innovation to deliver lasting value.': 'نجمع بين الخبرة العميقة والابتكار لنقدم قيمة تدوم.',
  'Our Clients Come First': 'عملاؤنا أولًا',
  'Your goals and satisfaction are our highest priority.': 'أهدافك ورضاك على رأس أولوياتنا.',
  'Proven Experience': 'خبرة مثبتة',
  'We have extensive experience managing all types of projects across various sectors.': 'لدينا خبرة واسعة في إدارة مختلف أنواع المشاريع في قطاعات متعددة.',
  'Multi-Skilled Experts': 'خبراء متعددو المهارات',
  'Our experts are multi-skilled and have attention to every detail.': 'يتمتع خبراؤنا بمهارات متعددة ويهتمون بأدق التفاصيل.',
  'A Proactive Mindset': 'عقلية استباقية',
  'Our experts take initiative and do their job with passion.': 'يبادر خبراؤنا ويؤدون عملهم بشغف.',

  /* ---------- Services page ---------- */
  'Services — ExpertApps Technology Services Built Around Your Business': 'الخدمات | إكسبرت آب',
  'From strategy and software engineering to AI, integration, and long-term support, ExpertApps delivers end-to-end technology capabilities for complex enterprise needs.':
    'من الاستراتيجية وهندسة البرمجيات إلى الذكاء الاصطناعي والتكامل والدعم طويل المدى، تقدم إكسبرت آب قدرات تقنية متكاملة تلبي احتياجات المؤسسات المعقدة.',
  'Technology Services Built Around Your Business': 'خدمات تقنية تتمحور حول أعمالك',
  'Layered technology platform illustration': 'رسم توضيحي لطبقات منصة تقنية',
  'Build & Transform': 'البناء والتحول',
  'Turn business needs into scalable digital capabilities': 'حوّل احتياجات أعمالك إلى قدرات رقمية قابلة للتوسع',
  'Start with the right strategy, engineer the right platform, and embed intelligent capabilities where they create real operational value.':
    'ابدأ بالاستراتيجية الصحيحة، وطوّر المنصة المناسبة، وأضف القدرات الذكية حيث تصنع قيمة تشغيلية حقيقية.',
  'We help organizations assess their current environment, define priorities, and build practical transformation plans that align technology with measurable business outcomes.':
    'نساعد المؤسسات على تقييم وضعها الحالي وتحديد أولوياتها وبناء خطط تحول عملية تربط التقنية بنتائج أعمال قابلة للقياس.',
  'Digital Strategy · Digital Maturity Assessment · Transformation Roadmap · Process Improvement':
    'الاستراتيجية الرقمية · تقييم النضج الرقمي · خارطة طريق التحول · تحسين الإجراءات',
  'From complex platforms to focused business applications, we design and build secure, scalable software that fits your workflows and integrates with your existing environment.':
    'من المنصات المعقدة إلى تطبيقات الأعمال المتخصصة، نصمم ونبني برمجيات آمنة وقابلة للتوسع تناسب مسارات عملك وتتكامل مع بيئتك الحالية.',
  'Enterprise Platforms · APIs · SaaS · Web Applications · Mobile Applications · Cloud-Native':
    'المنصات المؤسسية · واجهات برمجة التطبيقات · البرمجيات كخدمة · تطبيقات الويب · تطبيقات الجوال · الحلول السحابية الأصلية',
  'We design and integrate AI capabilities that automate repetitive work, unlock insights, and support smarter customer and operational experiences.':
    'نصمم قدرات الذكاء الاصطناعي وندمجها لأتمتة الأعمال المتكررة، واستخلاص الرؤى، ودعم تجارب أذكى للعملاء والعمليات.',
  'Generative AI · AI Agents · Computer Vision · NLP · Predictive Analytics · MLOps':
    'الذكاء الاصطناعي التوليدي · وكلاء الذكاء الاصطناعي · الرؤية الحاسوبية · معالجة اللغة الطبيعية · التحليلات التنبؤية · عمليات تعلم الآلة',
  'Connect & Scale': 'التكامل والتوسع',
  'Build products and connect complex enterprise ecosystems': 'طوّر منتجاتك واربط المنظومات المؤسسية المعقدة',
  'For organizations that need more than a standalone application, ExpertApps supports product manufacturing, white-label delivery, and enterprise-wide integration.':
    'للمؤسسات التي تحتاج إلى أكثر من تطبيق مستقل، تدعم إكسبرت آب تصنيع المنتجات البرمجية وتقديمها بعلامة العميل التجارية وتكاملها على مستوى المؤسسة.',
  'We design, build, customize, white-label, and evolve software products for organizations that need a reliable long-term technology manufacturing partner.':
    'نصمم المنتجات البرمجية ونبنيها ونخصصها ونقدمها بعلامة العميل التجارية ونطورها، للمؤسسات التي تحتاج إلى شريك تصنيع تقني موثوق على المدى الطويل.',
  'White-Label Development · Product Engineering · Lifecycle Management · Multi-Tenant Platforms · Localization':
    'التطوير بعلامة العميل · هندسة المنتجات · إدارة دورة الحياة · المنصات متعددة المستأجرين · التوطين',
  'We integrate enterprise applications, APIs, cloud environments, government platforms, and industry-specific technologies into a connected operational ecosystem.':
    'ندمج التطبيقات المؤسسية وواجهات برمجة التطبيقات والبيئات السحابية والمنصات الحكومية والتقنيات المتخصصة في منظومة تشغيلية مترابطة.',
  'API Integration · ERP & CRM · Cloud Integration · Identity · Healthcare Standards · Turnkey Solutions':
    'تكامل واجهات برمجة التطبيقات · أنظمة تخطيط الموارد وإدارة علاقات العملاء · التكامل السحابي · إدارة الهوية · معايير الرعاية الصحية · حلول متكاملة جاهزة',
  'Specialized & Operate': 'التخصص والتشغيل',
  'Specialized delivery, expert teams, and continuous support': 'تنفيذ متخصص وفرق خبيرة ودعم مستمر',
  'Extend your internal capability with domain expertise, professional technical services, and managed operations designed for long-term reliability.':
    'عزّز قدرات فريقك بخبرات متخصصة وخدمات تقنية احترافية وعمليات مدارة تضمن الموثوقية على المدى الطويل.',
  'We support healthcare organizations with specialized software, integration, digital workflow, medical imaging, and clinical technology capabilities.':
    'ندعم مؤسسات الرعاية الصحية ببرمجيات متخصصة وحلول تكامل ومسارات عمل رقمية وقدرات في التصوير الطبي والتقنيات السريرية.',
  'Digital Pathology · Telemedicine · Oncology Platforms · Medical Imaging · HL7 / FHIR / DICOM':
    'علم الأمراض الرقمي · الطب الاتصالي · منصات الأورام · التصوير الطبي · معايير تبادل البيانات الصحية والصور الطبية',
  'ExpertApps provides experienced technical professionals across planning, architecture, development, quality, DevOps, documentation, training, and project delivery.':
    'توفر إكسبرت آب كفاءات تقنية متمرسة في التخطيط وتصميم البنية والتطوير والجودة وعمليات التطوير والتشغيل والتوثيق والتدريب وتنفيذ المشاريع.',
  'Project Management · Solution Architecture · Business Analysis · QA & Testing · Training':
    'إدارة المشاريع · تصميم بنية الحلول · تحليل الأعمال · ضمان الجودة والاختبار · التدريب',
  'We provide ongoing support, maintenance, monitoring, and operational management to help organizations protect performance and continuously improve their technology investments.':
    'نقدم الدعم والصيانة والمراقبة وإدارة التشغيل بشكل مستمر، لنساعد المؤسسات على الحفاظ على الأداء وتحسين استثماراتها التقنية باستمرار.',
  '24/7 Support · SLA Management · Cloud Operations · Preventive Maintenance · Performance Monitoring':
    'دعم على مدار الساعة · إدارة اتفاقيات مستوى الخدمة · العمليات السحابية · الصيانة الوقائية · مراقبة الأداء',

  /* ---------- Projects ---------- */
  'Projects — Projects Built for Real-World Challenges | ExpertApps': 'المشاريع | إكسبرت آب',
  'Explore selected projects that show how ExpertApps turns complex business needs into practical digital solutions across different sectors.':
    'استكشف مشاريع مختارة توضح كيف تحوّل إكسبرت آب احتياجات الأعمال المعقدة إلى حلول رقمية عملية في قطاعات مختلفة.',
  'Projects Built for Real-World Challenges': 'مشاريع تعالج تحديات واقعية',
  'Project type': 'نوع المشروع',
  'Client Projects': 'مشاريع العملاء',
  'Connecting every stage of the digital pathology workflow in one platform': 'تربط كل مراحل سير عمل علم الأمراض الرقمي في منصة واحدة',
  'Bringing oncology teams together around connected patient cases and clinical collaboration': 'تجمع فرق الأورام حول حالات المرضى في بيئة تعاون سريري مترابطة',
  'Transforming pathology education through an interactive digital learning experience': 'تطوّر تعليم علم الأمراض بتجربة تعلم رقمية تفاعلية',
  'Digitizing auctions and asset exchange through a connected enterprise platform': 'ترقمن المزادات وتداول الأصول عبر منصة مؤسسية مترابطة',
  'Unifying customer conversations in one connected platform': 'توحّد محادثات العملاء في منصة واحدة مترابطة',
  'Running restaurant operations from orders and kitchen workflows to inventory and loyalty': 'تدير عمليات المطاعم من الطلبات وسير عمل المطبخ إلى المخزون وبرامج الولاء',
  'Project Management System': 'نظام إدارة المشاريع',
  'Connecting accreditation and project management in one integrated platform for seamless tracking and collaboration':
    'يربط الاعتماد وإدارة المشاريع في منصة متكاملة تسهّل المتابعة والتعاون',
  'Watheeq Company': 'شركة وثيق',
  'Turning complex conformity assessment processes into structured digital workflows': 'يحوّل إجراءات تقويم المطابقة المعقدة إلى مسارات عمل رقمية منظمة',
  'SDAIA — OSA Platform': 'سدايا: منصة أوسا',
  'Building a connected digital platform for managing OSA operations and workflows': 'منصة رقمية مترابطة لإدارة عمليات منصة أوسا ومسارات عملها',
  'Guidance LED Screens': 'الشاشات الإرشادية الرقمية',
  'Delivering digital guidance displays for clear and effective visitor communication': 'شاشات إرشاد رقمية تتواصل مع الزوار بوضوح وفاعلية',
  'Security & IT Infrastructure': 'البنية التحتية الأمنية والتقنية',
  'Building a connected technology environment across security, network and surveillance systems': 'بيئة تقنية مترابطة تشمل أنظمة الأمن والشبكات والمراقبة',
  'App & Interactive Website': 'تطبيق وموقع تفاعلي',
  'Connecting accreditation bodies with qualified assessors through web and mobile experiences': 'يربط جهات الاعتماد بالمقيّمين المؤهلين عبر الويب والجوال',
  'Accreditation Process System': 'نظام إجراءات الاعتماد',
  'Automating accreditation workflows from applications and review to management and follow-up': 'يؤتمت مسارات الاعتماد من تقديم الطلبات ومراجعتها إلى إدارتها ومتابعتها',
  'Unified Call Center': 'مركز اتصال موحد',
  'Centralizing customer communications through one unified call center solution': 'يجمع تواصل العملاء في حل موحد لمركز الاتصال',
  'Arab Accreditation Cooperation': 'التعاون العربي للاعتماد',
  'Streamlining accreditation workflows through a centralized digital platform that simplifies coordination, tracking, and daily operations':
    'ينظم مسارات الاعتماد عبر منصة رقمية مركزية تسهّل التنسيق والمتابعة والعمليات اليومية',
  'Global Accreditation': 'الاعتماد العالمي',
  'Connecting accreditation bodies worldwide through digital collaboration, streamlined processes, and efficient information sharing':
    'يربط جهات الاعتماد حول العالم بالتعاون الرقمي وإجراءات منظمة وتبادل فعّال للمعلومات',
  'Elegancia Qatar — Call Center': 'مركز اتصال إليغانسيا قطر',
  'Connecting business communications with integrated call center and IP telephony': 'يربط اتصالات الأعمال بمركز اتصال متكامل وهاتف عبر الإنترنت',
  'Meeting Room Technology': 'تقنيات قاعات الاجتماعات',
  'Creating connected meeting spaces with integrated collaboration technology': 'قاعات اجتماعات مترابطة مزودة بتقنيات تعاون متكاملة',
  'Ra’ed Digital Launch': 'الإطلاق الرقمي لرائد',
  'Creating an interactive digital experience for the launch of Ra’ed': 'تجربة رقمية تفاعلية لإطلاق رائد',

  /* ---------- Contact ---------- */
  'Contact — Get in Touch | ExpertApps': 'تواصل معنا | إكسبرت آب',
  'Contact ExpertApps with questions, feedback or support requests. We respond within 24 hours.':
    'تواصل مع إكسبرت آب لأي استفسار أو ملاحظة أو طلب دعم، وسنرد عليك خلال 24 ساعة.',
  'Our Contact': 'تواصل معنا',
  'Get in Touch': 'نسعد بتواصلك',
  'Please feel free to contact us if you have questions, concerns and/or feedback or if you need any support.':
    'تواصل معنا إذا كان لديك استفسار أو ملاحظة أو كنت بحاجة إلى أي دعم.',
  'We will respond within 24 hours.': 'سنرد عليك خلال 24 ساعة.',
  'Name': 'الاسم',
  '(required)': '(مطلوب)',
  'Ahmed': 'أحمد',
  'Please complete this required field.': 'يرجى تعبئة هذا الحقل.',
  'Email': 'البريد الإلكتروني',
  'Email must be formatted correctly.': 'يرجى إدخال بريد إلكتروني صحيح.',
  'Reason for Inquiry': 'سبب الاستفسار',
  'Reason for Inquiry (required)': 'سبب الاستفسار (مطلوب)',
  'Select reason': 'اختر السبب',
  'General Inquiry': 'استفسار عام',
  'Feedback / Suggestions': 'ملاحظات واقتراحات',
  'Technical Support': 'الدعم الفني',
  'Sales & Pricing': 'المبيعات والأسعار',
  'Business Partnership': 'شراكة أعمال',
  'Phone number': 'رقم الجوال',
  'Message': 'الرسالة',
  'Write your message here...': 'اكتب رسالتك هنا',
  'Send': 'إرسال',
  'Contact & Location': 'معلومات التواصل والموقع',
  'Phone': 'الهاتف',
  'E-mail': 'البريد الإلكتروني',
  'Address': 'العنوان',
  'Office No. (26), First Floor, Delmar Center Building': 'مكتب رقم 26، الدور الأول، مبنى دلمار سنتر',
  '(opens Google Maps in a new tab)': '(يفتح خرائط قوقل في علامة تبويب جديدة)',
  'Open Hours': 'ساعات العمل',
  'Sunday – Thursday 8:00 AM – 6:00 PM': 'من الأحد إلى الخميس، من 8 صباحًا حتى 6 مساءً',
  'Map showing the ExpertApps office at Delmar Center Building': 'خريطة توضح موقع مكتب إكسبرت آب في مبنى دلمار سنتر',

  /* ---------- 404 ---------- */
  'Page not found | ExpertApps': 'الصفحة غير موجودة | إكسبرت آب',
  'The page you’re looking for isn’t available.': 'الصفحة التي تبحث عنها غير متاحة.',
  'Error': 'خطأ',
  'The page you’re looking for isn’t available, but we can reconnect you to the right place.': 'الصفحة التي تبحث عنها غير متاحة، لكن يمكننا إرشادك إلى المكان الصحيح.',
  'Back Home': 'العودة إلى الرئيسية',

  /* ---------- Product pages: shared template ---------- */
  'Project Overview': 'نظرة عامة على المشروع',
  'Project quick info': 'معلومات سريعة عن المشروع',
  'Owner': 'المالك',
  'Platforms': 'المنصات',
  'Sector': 'القطاع',
  'Deliverables': 'المخرجات',
  'The Challenge': 'التحدي',
  'What We Delivered': 'ما قدمناه',
  'Project Highlights': 'لمحات من المشروع',
  'Previous image': 'الصورة السابقة',
  'Next image': 'الصورة التالية',
  'carousel': 'عرض متتابع',
  'More Projects': 'مشاريع أخرى',
  'More from ExpertApps': 'المزيد من إكسبرت آب',
  'Owned Product': 'من منتجاتنا',
  'Oncology Collaboration Platform': 'منصة التعاون في علاج الأورام',
  'Digital Pathology Platform': 'منصة علم الأمراض الرقمي',
  'Accreditation': 'الاعتماد',
  'Web Platform': 'منصة ويب',
  'Web Platform · Mobile App': 'منصة ويب · تطبيق جوال',

  /* ---------- BonTech ---------- */
  'BonTech — Restaurant operations, connected | ExpertApps': 'بون تك: عمليات مطاعم مترابطة | إكسبرت آب',
  'BonTech is a connected restaurant management platform that brings ordering, kitchen workflows, inventory, loyalty, and integrations into one system.':
    'بون تك منصة مترابطة لإدارة المطاعم تجمع الطلبات وسير عمل المطبخ والمخزون وبرامج الولاء والتكاملات في نظام واحد.',
  'Restaurant operations, connected': 'عمليات مطاعم مترابطة',
  'Visit BonTech': 'زيارة بون تك',
  'A unified platform for restaurant operations': 'منصة موحدة لعمليات المطاعم',
  'BonTech is a cloud restaurant management platform built in Saudi Arabia for restaurant operators, managers, and teams. It brings POS, kitchen display, inventory, loyalty, and reporting into one connected system that is ready for ZATCA e-invoicing. Restaurants can run one location or many, with a Saudi support team behind them.':
    'بون تك منصة سحابية سعودية لإدارة المطاعم، موجهة لمشغلي المطاعم ومديريها وفرقها. تجمع نقاط البيع وشاشات المطبخ والمخزون وبرامج الولاء والتقارير في نظام واحد مترابط وجاهز للفوترة الإلكترونية المعتمدة من هيئة الزكاة والضريبة والجمارك. وتمكّن المطاعم من إدارة فرع واحد أو عدة فروع بدعم من فريق سعودي.',
  'Restaurants & Hospitality': 'المطاعم والضيافة',
  'Custom Software Engineering · Artificial Intelligence Solutions · Enterprise Systems Integration':
    'هندسة البرمجيات المخصصة · حلول الذكاء الاصطناعي · تكامل الأنظمة المؤسسية',
  'Restaurant POS, kitchen display, QR ordering, guest app, management dashboard':
    'نقاط بيع للمطاعم، وشاشات المطبخ، والطلب عبر رمز الاستجابة السريعة، وتطبيق للضيوف، ولوحة معلومات للإدارة',
  'Restaurants face high costs and operational chaos due to poorly integrated POS systems':
    'تواجه المطاعم تكاليف مرتفعة وفوضى تشغيلية بسبب ضعف تكامل أنظمة نقاط البيع',
  'Ordering, kitchen workflows, inventory, loyalty, and delivery apps usually run on separate tools that don’t talk to each other. Teams re-enter the same data by hand, service slows down, and managers lack a clear view across shifts and branches.':
    'تعمل الطلبات وسير عمل المطبخ والمخزون وبرامج الولاء وتطبيقات التوصيل عادةً على أدوات منفصلة لا تتواصل فيما بينها. فيعيد الموظفون إدخال البيانات نفسها يدويًا، وتتباطأ الخدمة، ويفتقد المديرون رؤية واضحة لجميع الورديات والفروع.',
  'One platform for the whole restaurant': 'منصة واحدة للمطعم بأكمله',
  'Connected ordering and POS': 'طلبات ونقاط بيع مترابطة',
  'Take orders from the POS or QR codes, split bills, and accept cash, card, and online payments, even when the connection drops.':
    'استقبل الطلبات من نقاط البيع أو رموز الاستجابة السريعة، وقسّم الفواتير، واقبل الدفع النقدي وبالبطاقة والدفع الإلكتروني حتى عند انقطاع الاتصال.',
  'Kitchen operations and KDS': 'عمليات المطبخ وشاشات العرض',
  'Send orders to kitchen screens and follow each one from checkout to ready.': 'أرسل الطلبات إلى شاشات المطبخ وتابع كل طلب من الدفع حتى التجهيز.',
  'Inventory, loyalty, and reports': 'المخزون والولاء والتقارير',
  'Track stock and waste, run loyalty offers, and follow sales, cashier, and attendance reports across branches.':
    'تابع المخزون والهدر، وشغّل عروض الولاء، واطّلع على تقارير المبيعات والكاشير والحضور في جميع الفروع.',
  'Integrations': 'التكاملات',
  'Connect delivery platforms, payment processors, and accounting tools through an open API.': 'اربط منصات التوصيل ومزودي الدفع وأدوات المحاسبة عبر واجهة برمجة تطبيقات مفتوحة.',
  'BonTech AI': 'الذكاء الاصطناعي في بون تك',
  'Support ordering, surface insights, and suggest upsells.': 'يدعم الطلبات، ويستخلص الرؤى، ويقترح فرص البيع الإضافي.',
  'A POS system that streamlines operations and delivers real-time insights for multi-location growth':
    'نظام نقاط بيع يبسّط العمليات ويقدم رؤى فورية تدعم التوسع في عدة فروع',

  /* ---------- HistoApp ---------- */
  'HistoApp — Digital pathology workflows, connected | ExpertApps': 'هيستو آب: سير عمل مترابط لعلم الأمراض الرقمي | إكسبرت آب',
  'HistoApp is a digital pathology platform that connects slide digitization, case management, collaboration, reporting, AI-assisted analysis, and system integrations in one workflow.':
    'هيستو آب منصة لعلم الأمراض الرقمي تربط رقمنة الشرائح وإدارة الحالات والتعاون وإعداد التقارير والتحليل بمساعدة الذكاء الاصطناعي وتكامل الأنظمة في مسار عمل واحد.',
  'Digital pathology workflows, connected': 'سير عمل مترابط لعلم الأمراض الرقمي',
  'Visit Histo App': 'زيارة هيستو آب',
  'A connected platform for modern pathology workflows': 'منصة مترابطة لسير عمل علم الأمراض الحديث',
  'HistoApp brings the pathology workflow into one digital environment — from case registration and slide tracking to digitization, review, collaboration, reporting, AI applications, and digital archiving.':
    'تجمع هيستو آب سير عمل علم الأمراض في بيئة رقمية واحدة، من تسجيل الحالات وتتبع الشرائح إلى الرقمنة والمراجعة والتعاون وإعداد التقارير وتطبيقات الذكاء الاصطناعي والأرشفة الرقمية.',
  'Healthcare · Digital Pathology': 'الرعاية الصحية · علم الأمراض الرقمي',
  'Healthcare Technology Solutions · Custom Software Engineering · Artificial Intelligence Solutions · Enterprise Systems Integration':
    'حلول تقنيات الرعاية الصحية · هندسة البرمجيات المخصصة · حلول الذكاء الاصطناعي · تكامل الأنظمة المؤسسية',
  'Digital Pathology Platform, Slide Workflow Management, Digital Viewer, Structured Reporting, AI Integration, Digital Archive':
    'منصة علم الأمراض الرقمي، وإدارة سير عمل الشرائح، وعارض رقمي، وتقارير منظمة، وتكامل الذكاء الاصطناعي، وأرشيف رقمي',
  'Pathology workflows are often spread across multiple systems and tools': 'يتوزع سير عمل علم الأمراض غالبًا على أنظمة وأدوات متعددة',
  'Case registration, specimen tracking, slide preparation, scanning, review, reporting, and archiving can happen across separate systems. HistoApp connects these stages into one continuous digital workflow.':
    'قد يجري تسجيل الحالات وتتبع العينات وتحضير الشرائح ومسحها ومراجعتها وإعداد التقارير والأرشفة في أنظمة منفصلة. وتربط هيستو آب هذه المراحل في مسار عمل رقمي واحد متصل.',
  'One platform across the pathology workflow': 'منصة واحدة لكامل سير عمل علم الأمراض',
  'Register & Identify': 'التسجيل والتعريف',
  'Register cases and specimens and connect them with QR and barcode identification.': 'سجّل الحالات والعينات واربطها برموز الاستجابة السريعة والباركود.',
  'Track & Digitize': 'التتبع والرقمنة',
  'Track specimens and slides through preparation and connect digitized slides with their cases.': 'تتبّع العينات والشرائح خلال التحضير، واربط الشرائح الرقمية بحالاتها.',
  'Review & Collaborate': 'المراجعة والتعاون',
  'Review whole-slide images digitally, annotate findings, and collaborate through telepathology and second opinions.':
    'راجع صور الشرائح الكاملة رقميًا، ودوّن الملاحظات على النتائج، وتعاون عبر علم الأمراض عن بعد والرأي الثاني.',
  'Report & Integrate': 'التقارير والتكامل',
  'Create structured reports and connect the workflow with LIS, HIS, scanners, printers, and other laboratory systems.':
    'أنشئ تقارير منظمة واربط سير العمل بأنظمة معلومات المختبر والمستشفى والماسحات الضوئية والطابعات وأنظمة المختبر الأخرى.',
  'AI & Archive': 'الذكاء الاصطناعي والأرشفة',
  'Support AI applications within the pathology workflow and securely archive digital cases and slides for future retrieval.':
    'ادعم تطبيقات الذكاء الاصطناعي ضمن سير عمل علم الأمراض، وأرشف الحالات والشرائح الرقمية بأمان للرجوع إليها لاحقًا.',
  'HistoApp automates the full pathology lifecycle from sample reception to final reporting on one unified telepathology platform':
    'تؤتمت هيستو آب دورة علم الأمراض كاملة من استلام العينة حتى التقرير النهائي في منصة موحدة لعلم الأمراض عن بعد',

  /* ---------- Ebssar ---------- */
  'Ebssar — Pathology education, made interactive | ExpertApps': 'إبصار: تعليم تفاعلي لعلم الأمراض | إكسبرت آب',
  'An educational platform designed to bring real pathology cases, digital slides, and interactive learning into one connected experience.':
    'منصة تعليمية تجمع حالات حقيقية في علم الأمراض والشرائح الرقمية والتعلم التفاعلي في تجربة واحدة مترابطة.',
  'Pathology education, made interactive': 'تعليم تفاعلي لعلم الأمراض',
  'Visit Ebssar': 'زيارة إبصار',
  'A digital learning environment built for pathology education': 'بيئة تعلم رقمية مصممة لتعليم علم الأمراض',
  'Ebssar helps educators and institutions deliver pathology training through interactive courses, real digital slides, assessments, and practical learning experiences.':
    'تساعد إبصار المعلمين والمؤسسات على تقديم التدريب في علم الأمراض عبر دورات تفاعلية وشرائح رقمية حقيقية واختبارات وتجارب تعلم عملية.',
  'Healthcare · Education': 'الرعاية الصحية · التعليم',
  'Healthcare Technology Solutions · Custom Software Engineering': 'حلول تقنيات الرعاية الصحية · هندسة البرمجيات المخصصة',
  'Pathology Education Platform, Virtual Microscopy, Course & Assessment Management, Digital Slide Learning':
    'منصة لتعليم علم الأمراض، والمجهر الافتراضي، وإدارة الدورات والاختبارات، والتعلم بالشرائح الرقمية',
  'Pathology education needs access to more real cases': 'يحتاج تعليم علم الأمراض إلى مزيد من الحالات الحقيقية',
  'Traditional pathology training often depends on a limited number of physical slides and real patient cases, reducing students’ exposure to different pathological conditions.':
    'يعتمد التدريب التقليدي في علم الأمراض غالبًا على عدد محدود من الشرائح الفعلية وحالات المرضى الحقيقية، مما يقلل اطلاع الطلاب على الحالات المرضية المختلفة.',
  'A more practical way to learn pathology': 'طريقة أكثر عملية لتعلم علم الأمراض',
  'Digital Pathology Learning': 'التعلم الرقمي لعلم الأمراض',
  'Access and explore real pathology slides in an interactive digital environment.': 'اطّلع على شرائح حقيقية لعلم الأمراض واستكشفها في بيئة رقمية تفاعلية.',
  'Interactive Courses & Assessment': 'دورات واختبارات تفاعلية',
  'Combine pathology slides with educational content, quizzes, assessments, and learning materials.': 'اجمع شرائح علم الأمراض مع المحتوى التعليمي والاختبارات القصيرة والتقييمات والمواد التعليمية.',
  'Learning Management Experience': 'تجربة لإدارة التعلم',
  'Give educators the tools to create courses while helping learners follow their learning and progress.': 'امنح المعلمين أدوات لإنشاء الدورات، وساعد المتعلمين على متابعة تعلمهم وتقدمهم.',
  'A specialized medical education platform that empowers the pathology community through structured learning, interactive case discussions, and slide management':
    'منصة متخصصة في التعليم الطبي تمكّن مجتمع علم الأمراض عبر التعلم المنظم ومناقشة الحالات التفاعلية وإدارة الشرائح',
  'Accredited for digital learning': 'معتمدة للتعلم الرقمي',
  'Ebssar is accredited by the National eLearning Center (NeLC) in Saudi Arabia as an Educational Platform Provider under the Short Training Programs classification.':
    'إبصار معتمدة من المركز الوطني للتعليم الإلكتروني في المملكة العربية السعودية بوصفها مزودًا لمنصة تعليمية ضمن تصنيف البرامج التدريبية القصيرة.',
  'Ebssar accreditation certificate from the National eLearning Center (NeLC)': 'شهادة اعتماد إبصار من المركز الوطني للتعليم الإلكتروني',
  'Enlarge image: Ebssar accreditation certificate from the National eLearning Center (NeLC)': 'تكبير الصورة: شهادة اعتماد إبصار من المركز الوطني للتعليم الإلكتروني',

  /* ---------- OncoMeet ---------- */
  'OncoMeet — Oncology teams, connected around every case | ExpertApps': 'أونكو ميت: فرق الأورام مترابطة حول كل حالة | إكسبرت آب',
  'A collaborative oncology platform that brings multidisciplinary teams, patient cases, and clinical discussions together in one connected environment.':
    'منصة تعاونية لعلاج الأورام تجمع الفرق متعددة التخصصات وحالات المرضى والنقاشات السريرية في بيئة واحدة مترابطة.',
  'Oncology teams, connected around every case': 'فرق الأورام مترابطة حول كل حالة',
  'Visit OncoMeet': 'زيارة أونكو ميت',
  'A collaborative platform built for multidisciplinary oncology care': 'منصة تعاونية لرعاية الأورام متعددة التخصصات',
  'OncoMeet helps oncology teams organize patient cases, collaborate across specialties, and manage multidisciplinary tumor board discussions within one digital environment.':
    'تساعد أونكو ميت فرق الأورام على تنظيم حالات المرضى والتعاون بين التخصصات وإدارة نقاشات مجالس الأورام متعددة التخصصات في بيئة رقمية واحدة.',
  'Healthcare · Oncology': 'الرعاية الصحية · الأورام',
  'Oncology Collaboration Platform, Tumor Board Management, Telemedicine, Clinical Decision Support':
    'منصة التعاون في علاج الأورام، وإدارة مجالس الأورام، والطب الاتصالي، ودعم القرار السريري',
  'Traditional tumor boards face fragmented patient data, manual workflows, and communication delays':
    'تواجه مجالس الأورام التقليدية تشتت بيانات المرضى والإجراءات اليدوية وتأخر التواصل',
  'Oncology decisions often involve multiple specialists, patient information, clinical discussions, and treatment planning across different teams and locations.':
    'تتطلب قرارات علاج الأورام غالبًا مشاركة عدة أطباء متخصصين ومعلومات المريض والنقاشات السريرية وتخطيط العلاج بين فرق ومواقع مختلفة.',
  'One place for multidisciplinary oncology collaboration': 'مكان واحد للتعاون متعدد التخصصات في علاج الأورام',
  'Patient Case Collaboration': 'التعاون حول حالات المرضى',
  'Bring patient cases and clinical information together for multidisciplinary review.': 'اجمع حالات المرضى والمعلومات السريرية لمراجعتها من فريق متعدد التخصصات.',
  'Tumor Board Management': 'إدارة مجالس الأورام',
  'Organize and manage multidisciplinary tumor board discussions in one environment.': 'نظّم نقاشات مجالس الأورام متعددة التخصصات وأدرها في بيئة واحدة.',
  'Remote Clinical Collaboration': 'التعاون السريري عن بعد',
  'Enable oncology teams to collaborate and participate remotely across locations.': 'مكّن فرق الأورام من التعاون والمشاركة عن بعد من مواقع مختلفة.',
  'A digital tumor board platform that unifies multidisciplinary oncology workflows, case presentation, and collaborative decision-making':
    'منصة رقمية لمجالس الأورام توحّد سير العمل متعدد التخصصات وعرض الحالات واتخاذ القرار المشترك',

  /* ---------- AuctionEx ---------- */
  'AuctionEx — Digital auctions, managed from end to end | ExpertApps': 'أوكشن إكس: إدارة متكاملة للمزادات الرقمية | إكسبرت آب',
  'A digital auction ecosystem that connects auction management, real-time bidding, and bidder experiences across web and mobile.':
    'منظومة مزادات رقمية تربط إدارة المزادات والمزايدة الفورية وتجربة المزايدين عبر الويب والجوال.',
  'Digital auctions, managed from end to end': 'إدارة متكاملة للمزادات الرقمية',
  'Visit AuctionEx': 'زيارة أوكشن إكس',
  'A complete digital environment for managing auctions': 'بيئة رقمية متكاملة لإدارة المزادات',
  'AuctionEx brings auction setup, bidder management, live bidding, monitoring, and reporting into one connected digital experience for administrators and participants.':
    'تجمع أوكشن إكس إعداد المزادات وإدارة المزايدين والمزايدة المباشرة والمراقبة والتقارير في تجربة رقمية واحدة مترابطة للمسؤولين والمشاركين.',
  'Commerce · Auctions': 'التجارة · المزادات',
  'UI/UX Design · Digital Product Design': 'تصميم واجهات المستخدم وتجربته · تصميم المنتجات الرقمية',
  'Admin Platform · Bidder Mobile App · Marketing Website': 'منصة الإدارة · تطبيق جوال للمزايدين · موقع تسويقي',
  'Digital auctions require multiple experiences to work as one': 'تتطلب المزادات الرقمية تجارب متعددة تعمل معًا',
  'Managing auctions involves administrators, bidders, auction items, live activity, and transactions — all of which need to stay connected throughout the auction process.':
    'تشمل إدارة المزادات المسؤولين والمزايدين وعناصر المزاد والنشاط المباشر والمعاملات، ويجب أن تبقى جميعها مترابطة طوال المزاد.',
  'One connected experience for auctions and bidding': 'تجربة واحدة مترابطة للمزادات والمزايدة',
  'Auction Management': 'إدارة المزادات',
  'Create and manage auctions, participants, items, and bidding activity from one administrative platform.': 'أنشئ المزادات وأدر المشاركين والعناصر ونشاط المزايدة من منصة إدارية واحدة.',
  'Digital Bidding Experience': 'تجربة مزايدة رقمية',
  'Enable bidders to participate through a dedicated mobile experience with live and queue-based bidding.': 'مكّن المزايدين من المشاركة عبر تطبيق جوال مخصص يدعم المزايدة المباشرة والمزايدة بالدور.',
  'Monitoring & Reporting': 'المراقبة والتقارير',
  'Give administrators visibility into auction activity through dashboards and reporting tools.': 'امنح المسؤولين رؤية واضحة لنشاط المزادات عبر لوحات المعلومات وأدوات التقارير.',
  'Built around the complete auction journey': 'مصممة حول رحلة المزاد كاملة',

  /* ---------- Voxera ---------- */
  'Voxera — Customer conversations, connected | ExpertApps': 'فوكسيرا: محادثات عملاء مترابطة | إكسبرت آب',
  'An Arabic-first cloud contact center for managing customer conversations, calls, campaigns, and service operations.':
    'مركز اتصال سحابي يضع العربية أولًا لإدارة محادثات العملاء والمكالمات والحملات وعمليات الخدمة.',
  'Customer conversations, connected': 'محادثات عملاء مترابطة',
  'Visit Website': 'زيارة الموقع الإلكتروني',
  'Get it on Google Play': 'احصل عليه من جوجل بلاي',
  'Download on the App Store': 'حمّله من آب ستور',
  'Built for modern customer service operations': 'مصممة لعمليات خدمة العملاء الحديثة',
  'Voxera gives service teams and supervisors the tools to manage conversations, customers, calls, tickets, campaigns, and performance across web and mobile.':
    'تمنح فوكسيرا فرق الخدمة والمشرفين أدوات لإدارة المحادثات والعملاء والمكالمات والتذاكر والحملات والأداء عبر الويب والجوال.',
  'Customer Service · Contact Center': 'خدمة العملاء · مراكز الاتصال',
  'Cloud Contact Center · Unified Inbox · Call Management · WhatsApp Campaigns · AI Assistant · Reporting & Monitoring':
    'مركز اتصال سحابي · صندوق وارد موحد · إدارة المكالمات · حملات واتساب · مساعد ذكاء اصطناعي · التقارير والمراقبة',
  'Customer interactions are often scattered across channels and tools': 'تتوزع تفاعلات العملاء غالبًا على قنوات وأدوات متعددة',
  'Managing multiple communication channels separately makes it harder for teams to maintain context, coordinate responses, and monitor service performance.':
    'إدارة كل قناة تواصل بشكل منفصل تجعل متابعة سياق المحادثات وتنسيق الردود ومراقبة أداء الخدمة أصعب على الفرق.',
  'A complete contact center experience': 'تجربة متكاملة لمركز الاتصال',
  'Connect Conversations': 'ربط المحادثات',
  'Bring WhatsApp, Messenger, and Instagram conversations into one unified inbox.': 'اجمع محادثات واتساب وماسنجر وإنستغرام في صندوق وارد موحد.',
  'Manage Calls': 'إدارة المكالمات',
  'Connect phone operations with call history, recordings, and cloud PBX integration.': 'اربط عمليات الهاتف بسجل المكالمات والتسجيلات والتكامل مع المقسم الهاتفي السحابي.',
  'Support & Collaborate': 'الدعم والتعاون',
  'Assign conversations, add internal notes, manage customers, and track support tickets.': 'أسند المحادثات، وأضف ملاحظات داخلية، وأدر العملاء، وتابع تذاكر الدعم.',
  'Engage Customers': 'التفاعل مع العملاء',
  'Create and manage WhatsApp campaigns using approved templates and customer audiences.': 'أنشئ حملات واتساب وأدرها باستخدام قوالب معتمدة وشرائح محددة من العملاء.',
  'Monitor & Improve': 'المراقبة والتحسين',
  'Track live calls, queues, team performance, reports, and customer-service operations.': 'تابع المكالمات المباشرة وقوائم الانتظار وأداء الفريق والتقارير وعمليات خدمة العملاء.',
  'Assist with AI': 'المساعدة بالذكاء الاصطناعي',
  'Use AI to answer customers from the company knowledge base and review campaign content before sending.': 'استخدم الذكاء الاصطناعي للرد على العملاء من قاعدة معرفة الشركة ومراجعة محتوى الحملات قبل إرسالها.',
  'Explore the Voxera experience across web and mobile': 'استكشف تجربة فوكسيرا عبر الويب والجوال',
};

// Patterned labels on the product pages (logo, hero image, gallery, "Learn More about …")
const PRODUCT_NAMES = ['BonTech', 'HistoApp', 'Ebssar', 'OncoMeet', 'AuctionEx', 'Voxera'];
const AR_NAME = { BonTech: 'بون تك', HistoApp: 'هيستو آب', Ebssar: 'إبصار', OncoMeet: 'أونكو ميت', AuctionEx: 'أوكشن إكس', Voxera: 'فوكسيرا' };
const GALLERY = { BonTech: 4, HistoApp: 5, Ebssar: 7, OncoMeet: 7, AuctionEx: 6, Voxera: 8 };
for (const n of PRODUCT_NAMES) {
  const a = AR_NAME[n];
  AR[`${n} logo`] = `شعار ${a}`;
  AR[`about ${n}`] = `عن ${a}`;
  AR[`${n} screens`] = `شاشات ${a}`;
  AR[`${n} on desktop and mobile screens`] = `${a} على شاشات الحاسوب والجوال`;
  AR[`Enlarge image: ${n} on desktop and mobile screens`] = `تكبير الصورة: ${a} على شاشات الحاسوب والجوال`;
  for (let i = 1; i <= GALLERY[n]; i++) {
    AR[`${n} screen ${i} of ${GALLERY[n]}`] = `شاشة ${i} من ${GALLERY[n]} في ${a}`;
    AR[`Enlarge image: ${n} screen ${i} of ${GALLERY[n]}`] = `تكبير الصورة: شاشة ${i} من ${GALLERY[n]} في ${a}`;
  }
}

module.exports = { AR, KEEP };
