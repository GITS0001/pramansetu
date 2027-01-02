/**
 * Lightweight i18n dictionaries for /verify, the Honesty Panel, shell header/footer, and the "/" landing page.
 * NOTE: Hindi (hi) and Marathi (mr) translations are drafts and need native speaker review before any non-prototype use.
 */

export type Lang = "en" | "hi" | "mr";

export const VERIFY_I18N: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    offlineBadge: string;
    honestyTitle: string;
    honestyBody: string;
    draftTranslationNote?: string;
    untrustedKeysWarning: string;
    trustedKeysBadge: string;
    scanQrTab: string;
    uploadTab: string;
    pasteTab: string;
    verifyButton: string;
    verifyAnotherButton: string;
    printResultButton: string;
    printDeviceLine: string;
    copySummaryButton: string;
    summaryCopied: string;
    miniGuide: [string, string, string];
    checkOnlineButton: string;
    verifiedHeadline: string;
    caveatHeadline: string;
    failedHeadline: string;
    validBanner: string;
    invalidBanner: string;
    checks: {
      commitment: string;
      entry_structure: string;
      issuer_sig: string;
      checkpoint_sig: string;
      index_bounds: string;
      inclusion_proof: string;
      keys_trusted: string;
    };
    keyStatusLabel: string;
    keyHistoryOutdated: string;
    keyStatusMeanings: {
      active_at_log_index: string;
      suspect_window: string;
      revoked_before_entry: string;
      not_yet_enrolled: string;
      unknown: string;
    };
  }
> = {
  en: {
    title: "Check a Government Record",
    subtitle:
      "Paste your record code, upload your proof file, or scan the QR code to see if it was really issued and has not been changed — works even without internet.",
    offlineBadge: "Checked on your device · No internet used",
    honestyTitle: "What this check confirms — and what it doesn't",
    honestyBody:
      "A valid check confirms this record was logged in the public record log and hasn't been changed since. It does not confirm whether the facts inside the document are true. Offline checks cannot show newer cancellations or updates.",
    untrustedKeysWarning:
      "The department's seal was not checked against a trusted list (it came from the proof file itself).",
    trustedKeysBadge: "Department seal and public log seal matched the local trusted list",
    scanQrTab: "Scan QR code",
    uploadTab: "Upload proof file",
    pasteTab: "Paste code / text",
    verifyButton: "Check record now",
    verifyAnotherButton: "Check another record",
    printResultButton: "Print result",
    printDeviceLine: "Checked with Pramansetu on the viewer's device.",
    copySummaryButton: "Copy result summary",
    summaryCopied: "Summary copied",
    miniGuide: ["1. Scan QR or paste code", "2. Checked on your device", "3. See your plain result"],
    checkOnlineButton: "Check online for newer updates (optional)",
    verifiedHeadline: "This record is in the log and has not changed since",
    caveatHeadline: "Record found in the log — needs one quick check",
    failedHeadline: "Warning: We could not confirm this record — it may have been altered",
    validBanner: "This record is in the log and has not changed since",
    invalidBanner: "Warning: We could not confirm this record — it may have been altered",
    checks: {
      commitment: "Document content matches the public record log",
      entry_structure: "Record details are complete and properly formatted",
      issuer_sig: "Verified department seal",
      checkpoint_sig: "Public timestamp & record seal is valid",
      index_bounds: "Record number fits within the public log size",
      inclusion_proof: "Confirmed inside the public record log",
      keys_trusted: "Department seal matches the local trusted list",
    },
    keyStatusLabel: "Department seal status",
    keyHistoryOutdated:
      "Your local department directory may be outdated (this proof is newer than your saved list).",
    keyStatusMeanings: {
      active_at_log_index:
        "This department's seal was active when the record was issued (registered beforehand and not cancelled).",
      suspect_window:
        "Issued during a reported department-key issue window — please double-check with the issuing office.",
      revoked_before_entry: "This department seal was already cancelled before the record was logged — rejected.",
      not_yet_enrolled: "This department seal was not registered when the record was logged — rejected.",
      unknown: "The department's seal was not checked against an indexed trusted list.",
    },
  },
  // Draft translation — needs native speaker review
  hi: {
    title: "सरकारी रिकॉर्ड जांचें",
    subtitle:
      "QR कोड स्कैन करें, प्रमाण फ़ाइल अपलोड करें या रिकॉर्ड कोड पेस्ट करें — तुरंत देखें कि रिकॉर्ड जारी हुआ था और बदला नहीं गया है। बिना इंटरनेट के भी काम करता है।",
    offlineBadge: "आपके डिवाइस पर जांचा गया · कोई इंटरनेट उपयोग नहीं",
    honestyTitle: "यह जांच क्या बताती है — और क्या नहीं",
    honestyBody:
      "मान्य जांच यह पुष्टि करती है कि यह रिकॉर्ड सार्वजनिक लॉग में दर्ज था और तब से बदला नहीं गया है। यह दस्तावेज़ के भीतर लिखी जानकारी के सत्य होने की पुष्टि नहीं करती। ऑफ़लाइन जांच नए रद्दीकरण या अपडेट नहीं दिखा सकती।",
    draftTranslationNote: "मसौदा अनुवाद — मूल वक्ता द्वारा समीक्षा आवश्यक है।",
    untrustedKeysWarning:
      "विभाग की मुहर स्थानीय विश्वसनीय सूची से नहीं जांची गई (विवरण केवल फ़ाइल से लिए गए हैं)।",
    trustedKeysBadge: "विभाग और सार्वजनिक लॉग की मुहर स्थानीय विश्वसनीय सूची से मेल खाती है",
    scanQrTab: "QR कोड स्कैन करें",
    uploadTab: "प्रमाण फ़ाइल अपलोड करें",
    pasteTab: "कोड / टेक्स्ट पेस्ट करें",
    verifyButton: "अभी जांचें",
    verifyAnotherButton: "दूसरा रिकॉर्ड जांचें",
    printResultButton: "परिणाम प्रिंट करें",
    printDeviceLine: "दर्शक के डिवाइस पर प्रमाणसेतु से जांचा गया।",
    copySummaryButton: "परिणाम सारांश कॉपी करें",
    summaryCopied: "सारांश कॉपी हो गया",
    miniGuide: ["१. QR स्कैन या कोड पेस्ट करें", "२. आपके डिवाइस पर जांच", "३. सरल परिणाम देखें"],
    checkOnlineButton: "नए अपडेट के लिए ऑनलाइन जांचें (वैकल्पिक)",
    verifiedHeadline: "यह रिकॉर्ड लॉग में है और तब से बदला नहीं गया है",
    caveatHeadline: "रिकॉर्ड लॉग में मिला — एक अतिरिक्त जांच आवश्यक है",
    failedHeadline: "चेतावनी: हम इस रिकॉर्ड की पुष्टि नहीं कर सके — इसमें बदलाव हो सकता है",
    validBanner: "यह रिकॉर्ड लॉग में है और तब से बदला नहीं गया है",
    invalidBanner: "चेतावनी: हम इस रिकॉर्ड की पुष्टि नहीं कर सके — इसमें बदलाव हो सकता है",
    checks: {
      commitment: "दस्तावेज़ की सामग्री सार्वजनिक लॉग से मेल खाती है",
      entry_structure: "रिकॉर्ड का प्रारूप पूर्ण और मान्य है",
      issuer_sig: "सत्यापित विभागीय मुहर",
      checkpoint_sig: "सार्वजनिक समय-मुहर और रिकॉर्ड सील मान्य है",
      index_bounds: "रिकॉर्ड संख्या सार्वजनिक लॉग की सीमा में है",
      inclusion_proof: "सार्वजनिक रिकॉर्ड लॉग में मौजूदगी की पुष्टि हुई",
      keys_trusted: "विभागीय मुहर स्थानीय विश्वसनीय सूची से मेल खाती है",
    },
    keyStatusLabel: "विभागीय मुहर की स्थिति",
    keyHistoryOutdated: "आपकी स्थानीय विभाग सूची पुरानी हो सकती है (यह प्रमाण आपकी सूची से नया है)।",
    keyStatusMeanings: {
      active_at_log_index: "रिकॉर्ड जारी होते समय विभाग की मुहर सक्रिय थी (पहले से पंजीकृत और रद्द नहीं)।",
      suspect_window:
        "रिपोर्ट की गई कुंजी-समस्या अवधि में जारी — कृपया विभाग या ऑडिटर से पुष्टि करें।",
      revoked_before_entry: "इस रिकॉर्ड से पहले ही यह विभागीय मुहर रद्द हो चुकी थी — अस्वीकृत।",
      not_yet_enrolled: "इस रिकॉर्ड के समय यह विभागीय मुहर पंजीकृत नहीं थी — अस्वीकृत।",
      unknown: "विभाग की मुहर अनुक्रमित विश्वसनीय सूची से नहीं जांची गई।",
    },
  },
  // Draft translation — needs native speaker review
  mr: {
    title: "सरकारी नोंद तपासा",
    subtitle:
      "QR कोड स्कॅन करा, पुरावा फाइल अपलोड करा किंवा कोड पेस्ट करा — नोंद जारी झाली होती आणि बदललेली नाही हे लगेच पहा. इंटरनेटशिवायही चालते.",
    offlineBadge: "तुमच्या डिव्हाइसवर तपासले · इंटरनेट वापरले नाही",
    honestyTitle: "ही तपासणी काय सांगते — आणि काय नाही",
    honestyBody:
      "वैध तपासणी ही नोंद सार्वजनिक लॉगमध्ये नोंदवली गेली होती आणि तेव्हापासून बदललेली नाही याची खात्री देते. कागदपत्रातील माहिती खरी आहे याची खात्री देत नाही. ऑफलाइन तपासणी नवीन रद्दीकरण किंवा बदल दाखवू शकत नाही.",
    draftTranslationNote: "मसुदा भाषांतर — मूळ भाषिकाच्या पुनरावलोकनाची आवश्यकता आहे.",
    untrustedKeysWarning:
      "विभागाची मोहर स्थानिक विश्वासार्ह यादीशी तपासलेली नाही (तपशील फक्त फाइलमधून घेतले आहेत).",
    trustedKeysBadge: "विभाग आणि सार्वजनिक लॉगची मोहर स्थानिक विश्वासार्ह यादीशी जुळली",
    scanQrTab: "QR कोड स्कॅन करा",
    uploadTab: "पुरावा फाइल अपलोड करा",
    pasteTab: "कोड / मजकूर पेस्ट करा",
    verifyButton: "आत्ताच तपासा",
    verifyAnotherButton: "दुसरी नोंद तपासा",
    printResultButton: "निकाल प्रिंट करा",
    printDeviceLine: "पाहणाऱ्याच्या डिव्हाइसवर प्रमाणसेतूने तपासले.",
    copySummaryButton: "निकालाचा सारांश कॉपी करा",
    summaryCopied: "सारांश कॉपी झाला",
    miniGuide: ["१. QR स्कॅन किंवा कोड पेस्ट करा", "२. तुमच्या डिव्हाइसवर तपासणी", "३. सोपा निकाल पहा"],
    checkOnlineButton: "नवीन बदलांसाठी ऑनलाइन तपासा (ऐच्छिक)",
    verifiedHeadline: "हा रेकॉर्ड लॉगमध्ये आहे आणि तेव्हापासून बदललेला नाही",
    caveatHeadline: "नोंद लॉगमध्ये सापडली — एक अतिरिक्त तपासणी आवश्यक आहे",
    failedHeadline: "इशारा: आम्ही या नोंदीची खात्री करू शकलो नाही — त्यात बदल झालेला असू शकतो",
    validBanner: "हा रेकॉर्ड लॉगमध्ये आहे आणि तेव्हापासून बदललेला नाही",
    invalidBanner: "इशारा: आम्ही या नोंदीची खात्री करू शकलो नाही — त्यात बदल झालेला असू शकतो",
    checks: {
      commitment: "कागदपत्रातील मजकूर सार्वजनिक लॉगशी जुळतो",
      entry_structure: "नोंदीचा तपशील पूर्ण आणि वैध आहे",
      issuer_sig: "सत्यापित विभागीय मोहर",
      checkpoint_sig: "सार्वजनिक वेळ-मोहर व रेकॉर्ड सील वैध आहे",
      index_bounds: "नोंद क्रमांक सार्वजनिक लॉगच्या मर्यादेत आहे",
      inclusion_proof: "सार्वजनिक लॉगमध्ये नोंद असल्याची खात्री झाली",
      keys_trusted: "विभागीय मोहर स्थानिक विश्वासार्ह यादीशी जुळते",
    },
    keyStatusLabel: "विभागीय मोहरीची स्थिती",
    keyHistoryOutdated: "तुमची स्थानिक विभाग यादी जुनी असू शकते (हा पुरावा यादीपेक्षा नवीन आहे).",
    keyStatusMeanings: {
      active_at_log_index: "नोंद जारी होताना विभागाची मोहर सक्रिय होती (आधी नोंदणीकृत, रद्द नाही).",
      suspect_window: "तडजोड झालेल्या कालावधीत जारी — कृपया संबंधित कार्यालयाकडून खात्री करा.",
      revoked_before_entry: "या नोंदीपूर्वीच विभागाची मोहर रद्द झाली होती — नाकारले.",
      not_yet_enrolled: "या नोंदीच्या वेळी विभागाची मोहर नोंदणीकृत नव्हती — नाकारले.",
      unknown: "विभागाची मोहर अनुक्रमित विश्वासार्ह यादीशी तपासलेली नाही.",
    },
  },
};

export interface ShellTranslations {
  subtitle: string;
  navProblem: string;
  navHowItWorks: string;
  navFeatures: string;
  navSecurity: string;
  navResults: string;
  navFaq: string;
  navLandingGroup: string;
  navWorkspacesGroup: string;
  navDepartments: string;
  navAuditors: string;
  navAttackDemo: string;
  navProofPath: string;
  navDemoBadge: string;
  verifyCta: string;
  footerHonesty: string;
  footerSynthetic: string;
  footerGithub: string;
  footerDocs: string;
  footerLicense: string;
  footerThreatModel: string;
  footerWorkspacesLabel: string;
  footerLinksLabel: string;
  footerTrackLine: string;
}

export const SHELL_I18N: Record<Lang, ShellTranslations> = {
  en: {
    subtitle: "Bharat Trust Log",
    navProblem: "Problem",
    navHowItWorks: "How it works",
    navFeatures: "Features",
    navSecurity: "Security",
    navResults: "Results",
    navFaq: "FAQ",
    navLandingGroup: "Overview",
    navWorkspacesGroup: "Workspaces",
    navDepartments: "Departments",
    navAuditors: "Auditors",
    navAttackDemo: "Attack demo",
    navProofPath: "Proof path",
    navDemoBadge: "Demo",
    verifyCta: "Verify a record",
    footerHonesty:
      "Pramansetu proves a record was logged and has not changed since that snapshot; it does not prove the contents are true.",
    footerSynthetic: "Synthetic data only. Prototype.",
    footerGithub: "GitHub repository",
    footerDocs: "Documentation",
    footerLicense: "MIT License",
    footerThreatModel: "Threat model",
    footerWorkspacesLabel: "Prototype workspaces",
    footerLinksLabel: "Project & documentation",
    footerTrackLine: "GDG DIT x Incursion 2027, Glass Wall track GW-4",
  },
  // Draft translation — needs native speaker review
  hi: {
    subtitle: "भारत ट्रस्ट लॉग",
    navProblem: "समस्या",
    navHowItWorks: "कार्यप्रणाली",
    navFeatures: "विशेषताएँ",
    navSecurity: "सुरक्षा मॉडल",
    navResults: "परिणाम",
    navFaq: "प्रश्नोत्तर",
    navLandingGroup: "अवलोकन",
    navWorkspacesGroup: "कार्यक्षेत्र",
    navDepartments: "विभाग",
    navAuditors: "ऑडिटर",
    navAttackDemo: "अटैक डेमो",
    navProofPath: "प्रमाण पथ",
    navDemoBadge: "डेमो",
    verifyCta: "रिकॉर्ड जांचें",
    footerHonesty:
      "प्रमाणसेतु यह सिद्ध करता है कि रिकॉर्ड लॉग किया गया था और उस स्नैपशॉट के बाद बदला नहीं गया है; यह सामग्री के सत्य होने को सिद्ध नहीं करता।",
    footerSynthetic: "केवल कृत्रिम डेटा। प्रोटोटाइप।",
    footerGithub: "गिटहब रिपॉजिटरी",
    footerDocs: "दस्तावेज़",
    footerLicense: "एमआईटी लाइसेंस",
    footerThreatModel: "खतरा मॉडल",
    footerWorkspacesLabel: "प्रोटोटाइप कार्यक्षेत्र",
    footerLinksLabel: "परियोजना और दस्तावेज़",
    footerTrackLine: "जीडीजी डीआईटी × इनकर्शन २०२७, ग्लास वॉल ट्रैक GW-4",
  },
  // Draft translation — needs native speaker review
  mr: {
    subtitle: "भारत ट्रस्ट लॉग",
    navProblem: "समस्या",
    navHowItWorks: "कार्यपद्धती",
    navFeatures: "वैशिष्ट्ये",
    navSecurity: "सुरक्षा मॉडेल",
    navResults: "निकाल",
    navFaq: "शंकासमाधान",
    navLandingGroup: "आढावा",
    navWorkspacesGroup: "कार्यक्षेत्रे",
    navDepartments: "विभाग",
    navAuditors: "ऑडिटर",
    navAttackDemo: "हल्ला डेमो",
    navProofPath: "पुरावा मार्ग",
    navDemoBadge: "डेमो",
    verifyCta: "रेकॉर्ड तपासा",
    footerHonesty:
      "प्रमाणसेतू रेकॉर्ड लॉग झाला होता आणि त्या स्नॅपशॉटनंतर बदललेला नाही हे सिद्ध करते; मजकूर खरा आहे हे सिद्ध करत नाही.",
    footerSynthetic: "फक्त कृत्रिम डेटा. प्रोटोटाइप.",
    footerGithub: "गिटहब रिपॉझिटरी",
    footerDocs: "दस्तऐवज",
    footerLicense: "एमआयटी परवाना",
    footerThreatModel: "धोका मॉडेल",
    footerWorkspacesLabel: "प्रोटोटाइप कार्यक्षेत्रे",
    footerLinksLabel: "प्रकल्प आणि दस्तऐवज",
    footerTrackLine: "जीडीजी डीआयटी × इनकर्शन २०२७, ग्लास वॉल ट्रॅक GW-4",
  },
};

export interface HomeTranslations {
  heroHeadline: string;
  heroSubtitle: string;
  verifyCta: string;
  howItWorksCta: string;
  watchDemoCta: string;
  prototypeCaption: string;
  trustFacts: [string, string, string];
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  steps: Array<{ title: string; body: string }>;
  liveSummaryTitle: string;
  liveSummaryEyebrow: string;
  liveSummarySubtitle: string;
  demoStackDownTitle: string;
  demoStackDownBody: string;
  retryLabel: string;
  entriesLoggedLabel: string;
  latestSnapshotLabel: string;
  snapshotSigLabel: string;
  openAlertsLabel: string;
  activityTitle: string;
  recentEntriesTitle: string;
  recentEntriesNote: string;
  draftNote?: string;
}

export const HOME_I18N: Record<Lang, HomeTranslations> = {
  en: {
    heroHeadline: "Was this government record really issued, and has it been changed?",
    heroSubtitle:
      "Scan the QR code, upload your proof file, or paste your record code to check any certificate, land record, or RTI reply in seconds — right on your phone, even without internet.",
    verifyCta: "Verify a record",
    howItWorksCta: "How it works",
    watchDemoCta: "Watch the 4-minute demo",
    prototypeCaption: "Prototype on synthetic data.",
    trustFacts: [
      "Checked on your device",
      "No personal data posted publicly",
      "Works without internet",
    ],
    howItWorksTitle: "How Pramansetu protects your records",
    howItWorksSubtitle:
      "Four simple steps let any citizen check whether a document was changed after it was issued.",
    steps: [
      {
        title: "1. Department stamps the record",
        body: "When an office issues your certificate, it creates a unique sealed code and stamps it with its verified department seal.",
      },
      {
        title: "2. Locked in the public log",
        body: "That sealed code is added to a permanent public register with a public timestamp & record seal.",
      },
      {
        title: "3. Watched by independent monitors",
        body: "Separate watchdogs keep their own copy of the public log so secret edits or deletions are caught immediately.",
      },
      {
        title: "4. Check anytime on your phone",
        body: "Scan the QR code or open your proof file on your own device to confirm nothing changed — even offline.",
      },
    ],
    liveSummaryTitle: "Live public transparency log",
    liveSummaryEyebrow: "Live log",
    liveSummarySubtitle:
      "When the local demo services are running, this panel shows the latest signed log snapshot and privacy-safe fingerprint prefixes.",
    demoStackDownTitle: "The demo stack is not running",
    demoStackDownBody:
      "Start the local services to inspect live snapshots here, or open the offline verifier to check a proof package right now with no backend required.",
    retryLabel: "Check again",
    entriesLoggedLabel: "Entries logged",
    latestSnapshotLabel: "Latest log snapshot",
    snapshotSigLabel: "Snapshot signature",
    openAlertsLabel: "Open auditor alerts",
    activityTitle: "Activity by Department",
    recentEntriesTitle: "Recent Log Entries",
    recentEntriesNote: "Showing record fingerprint prefixes only (privacy-safe).",
  },
  // Draft translation — needs native speaker review
  hi: {
    heroHeadline: "क्या यह सरकारी रिकॉर्ड सच में जारी हुआ था, और क्या इसमें कोई बदलाव हुआ है?",
    heroSubtitle:
      "QR कोड स्कैन करें, प्रमाण फ़ाइल अपलोड करें या रिकॉर्ड कोड पेस्ट करें — किसी भी प्रमाणपत्र, भूमि रिकॉर्ड या RTI उत्तर को अपने फ़ोन पर कुछ ही सेकंड में जांचें, बिना इंटरनेट के भी।",
    verifyCta: "रिकॉर्ड जांचें",
    howItWorksCta: "यह कैसे काम करता है",
    watchDemoCta: "४-मिनट का डेमो देखें",
    prototypeCaption: "कृत्रिम डेटा पर निर्मित प्रोटोटाइप।",
    trustFacts: [
      "आपके डिवाइस पर जांच",
      "सार्वजनिक लॉग में कोई व्यक्तिगत डेटा नहीं",
      "बिना इंटरनेट के भी काम करता है",
    ],
    howItWorksTitle: "प्रमाणसेतु आपके रिकॉर्ड की रक्षा कैसे करता है",
    howItWorksSubtitle:
      "चार सरल चरण हर नागरिक को यह जांचने देते हैं कि जारी होने के बाद दस्तावेज़ बदला तो नहीं गया।",
    steps: [
      {
        title: "१. विभाग मुहर लगाता है",
        body: "प्रमाणपत्र जारी करते समय कार्यालय एक अनूठा कोड बनाकर उस पर अपनी सत्यापित विभागीय मुहर लगाता है।",
      },
      {
        title: "२. सार्वजनिक लॉग में लॉक",
        body: "वह कोड स्थायी सार्वजनिक रजिस्टर में सार्वजनिक समय-मुहर और रिकॉर्ड सील के साथ जुड़ जाता है।",
      },
      {
        title: "३. स्वतंत्र निगरानी",
        body: "अलग निगरानी सेवाएँ अपनी प्रति रखती हैं ताकि कोई भी गुप्त बदलाव या विलोपन तुरंत पकड़ा जा सके।",
      },
      {
        title: "४. कभी भी फ़ोन पर जांचें",
        body: "बिना इंटरनेट के भी अपने डिवाइस पर QR कोड या प्रमाण फ़ाइल से पुष्टि करें कि कुछ बदला नहीं गया।",
      },
    ],
    liveSummaryTitle: "लाइव सार्वजनिक पारदर्शिता लॉग",
    liveSummaryEyebrow: "लाइव लॉग",
    liveSummarySubtitle:
      "जब स्थानीय डेमो सेवाएँ चालू होती हैं, तो यह पैनल नवीनतम हस्ताक्षरित लॉग स्नैपशॉट और गोपनीयता-अनुकूल फ़िंगरप्रिंट उपसर्ग दिखाता है।",
    demoStackDownTitle: "डेमो स्टैक चालू नहीं है",
    demoStackDownBody:
      "लाइव स्नैपशॉट देखने के लिए स्थानीय सेवाएँ प्रारंभ करें, या बिना किसी सर्वर के प्रमाण पैकेज जांचने के लिए ऑफ़लाइन सत्यापनकर्ता खोलें।",
    retryLabel: "पुनः जांचें",
    entriesLoggedLabel: "लॉग की गई प्रविष्टियाँ",
    latestSnapshotLabel: "नवीनतम लॉग स्नैपशॉट",
    snapshotSigLabel: "स्नैपशॉट हस्ताक्षर",
    openAlertsLabel: "खुली ऑडिटर चेतावनियाँ",
    activityTitle: "विभाग के अनुसार गतिविधि",
    recentEntriesTitle: "हालिया लॉग प्रविष्टियाँ",
    recentEntriesNote: "केवल रिकॉर्ड फ़िंगरप्रिंट के शुरुआती अक्षर दिखाए जा रहे हैं।",
    draftNote: "मसौदा अनुवाद — मूल वक्ता द्वारा समीक्षा आवश्यक है।",
  },
  // Draft translation — needs native speaker review
  mr: {
    heroHeadline: "ही सरकारी नोंद खरंच जारी झाली होती का, आणि त्यात काही बदल झाला आहे का?",
    heroSubtitle:
      "QR कोड स्कॅन करा, पुरावा फाइल अपलोड करा किंवा कोड पेस्ट करा — कोणतेही प्रमाणपत्र, भूमी नोंद किंवा RTI उत्तर तुमच्या फोनवर काही सेकंदांत तपासा, इंटरनेटशिवायही.",
    verifyCta: "रेकॉर्ड तपासा",
    howItWorksCta: "हे कसे कार्य करते",
    watchDemoCta: "४-मिनिटांचा डेमो पहा",
    prototypeCaption: "कृत्रिम डेटावरील प्रोटोटाइप.",
    trustFacts: [
      "तुमच्या डिव्हाइसवर तपासणी",
      "सार्वजनिक लॉगमध्ये वैयक्तिक माहिती नाही",
      "इंटरनेटशिवायही चालते",
    ],
    howItWorksTitle: "प्रमाणसेतू तुमच्या नोंदींचे रक्षण कसे करतो",
    howItWorksSubtitle:
      "चार सोप्या टप्प्यांमुळे कोणीही कागदपत्र जारी झाल्यानंतर बदलले आहे का ते तपासू शकते.",
    steps: [
      {
        title: "१. विभाग मोहर लावतो",
        body: "प्रमाणपत्र देताना कार्यालय एक खास कोड तयार करून त्यावर सत्यापित विभागीय मोहर लावते.",
      },
      {
        title: "२. सार्वजनिक लॉगमध्ये सील",
        body: "तो कोड कायमच्या सार्वजनिक रजिस्टरमध्ये सार्वजनिक वेळ-मोहर व सीलसह नोंदवला जातो.",
      },
      {
        title: "३. स्वतंत्र देखरेख",
        body: "स्वतंत्र निरीक्षक स्वतःची प्रत ठेवतात, त्यामुळे कोणताही गुपचूप बदल किंवा हटवणे लगेच पकडले जाते.",
      },
      {
        title: "४. कधीही फोनवर तपासा",
        body: "इंटरनेटशिवायही तुमच्या फोनवर QR कोड किंवा पुरावा फाइल तपासून कागदपत्र बदलले नसल्याची खात्री करा.",
      },
    ],
    liveSummaryTitle: "थेट सार्वजनिक पारदर्शकता लॉग",
    liveSummaryEyebrow: "थेट लॉग",
    liveSummarySubtitle:
      "स्थानिक डेमो सेवा सुरू असताना, हा विभाग ताजा स्वाक्षरीकृत लॉग स्नॅपशॉट आणि फिंगरप्रिंटचे सुरुवातीचे अक्षर दाखवतो.",
    demoStackDownTitle: "डेमो स्टॅक सुरू नाही",
    demoStackDownBody:
      "थेट स्नॅपशॉट पाहण्यासाठी स्थानिक सेवा सुरू करा किंवा सर्व्हरशिवाय पुरावा पॅकेज तपासण्यासाठी ऑफलाइन पडताळणी उघडा.",
    retryLabel: "पुन्हा तपासा",
    entriesLoggedLabel: "नोंदवलेल्या नोंदी",
    latestSnapshotLabel: "ताजा लॉग स्नॅपशॉट",
    snapshotSigLabel: "स्नॅपशॉट स्वाक्षरी",
    openAlertsLabel: "खुले ऑडिटर इशारे",
    activityTitle: "विभागानुसार नोंदणी",
    recentEntriesTitle: "अलीकडील लॉग नोंदी",
    recentEntriesNote: "फक्त रेकॉर्ड फिंगरप्रिंटचे सुरुवातीचे अक्षर दाखवले आहेत.",
    draftNote: "मसुदा भाषांतर — मूळ भाषिकाच्या पुनरावलोकनाची आवश्यकता आहे.",
  },
};

export interface LandingSectionCopy {
  problem: {
    eyebrow: string;
    title: string;
    lead: string;
    attacks: Array<{ title: string; body: string }>;
    rtiCalloutTitle: string;
    rtiCalloutPrefix: string;
    rtiCalloutConnector: string;
    rtiCalloutSuffix: string;
    rtiSourceSnsLabel: string;
    rtiSourcePrintLabel: string;
    shortfallsTitle: string;
    shortfalls: Array<{ title: string; body: string }>;
  };
  diagram: {
    ariaLabel: string;
    caption: string;
    showTextAlt: string;
    hideTextAlt: string;
    nodes: {
      deptTitle: string;
      deptSub: string;
      logTitle: string;
      logSub: string;
      monitorTitle: string;
      monitorSub: string;
      witnessTitle: string;
      witnessSub: string;
      citizenTitle: string;
      citizenSub: string;
      edgeAppend: string;
      edgeAudit: string;
      edgeSnapshots: string;
      edgeCosign: string;
      edgeProof: string;
    };
    textAltSteps: [string, string, string, string, string];
  };
  parts: {
    eyebrow: string;
    title: string;
    lead: string;
    jobLabel: string;
    limitLabel: string;
    items: Array<{ name: string; job: string; limit: string }>;
  };
  features: {
    eyebrow: string;
    title: string;
    lead: string;
    items: Array<{ title: string; body: string }>;
  };
  seeItWork: {
    eyebrow: string;
    title: string;
    lead: string;
    cards: Array<{
      href: "/verify" | "/department" | "/attack";
      title: string;
      body: string;
      cta: string;
      badge?: string;
    }>;
    secondaryLabel: string;
    monitorLink: string;
    treeLink: string;
  };
  whatItMeans: {
    eyebrow: string;
    title: string;
    lead: string;
    doesTitle: string;
    doesItems: [string, string, string];
    doesNotTitle: string;
    doesNotItems: [string, string, string];
  };
  security: {
    eyebrow: string;
    title: string;
    lead: string;
    attackerTitle: string;
    attackerBody: string;
    catchesTitle: string;
    catchesBody: string;
    cannotTitle: string;
    cannotItems: [string, string, string];
    assumptionsTitle: string;
    assumptionsBody: string;
    threatModelLinkLabel: string;
  };
  results: {
    eyebrow: string;
    title: string;
    lead: string;
    colMetric: string;
    colMeasured: string;
    colCaveat: string;
    sourcePrefix: string;
    rows: Array<{
      figureKey:
        | "evalCleanRun"
        | "evalDetectedAttacks"
        | "evalDetectedLatencyMax"
        | "evalForgeBlocked"
        | "evalCompromisedAccepted"
        | "evalCompromisedSuspect"
        | "benchTreeBuild"
        | "benchProofLength"
        | "benchPythonVerify"
        | "benchTsVerify"
        | "benchLiveAppend"
        | "benchBulkAndStartup";
      metric: string;
      caveat: string;
    }>;
  };
  standards: {
    eyebrow: string;
    title: string;
    lead: string;
    stackLabel: string;
    standardsLabel: string;
    noBlockchainLine: string;
  };
  roadmap: {
    eyebrow: string;
    title: string;
    lead: string;
    phases: Array<{ phase: string; title: string; status: string; detail: string }>;
    futureTitle: string;
    futureItems: [string, string, string, string];
  };
  faq: {
    eyebrow: string;
    title: string;
    lead: string;
    items: Array<{ id: string; question: string; answer: string }>;
  };
  team: {
    eyebrow: string;
    title: string;
    orgLine: string;
    trackLine: string;
    problemTitleLabel: string;
    problemTitle: string;
    membersTitle: string;
  };
}

export const LANDING_I18N: Record<Lang, LandingSectionCopy> = {
  en: {
    problem: {
      eyebrow: "The problem",
      title: "When records live in one mutable database, silent edits leave no public trace",
      lead: "An insider — a clerk, contractor, or compromised server administrator — can alter, delete, or backdate a record after issuance, and neither citizens nor external auditors have independent evidence of what was originally recorded.",
      attacks: [
        {
          title: "Tampering",
          body: "Changing a name, amount, or parcel boundary directly inside a department table after a certificate was issued.",
        },
        {
          title: "Deletion",
          body: "Quietly removing an issued record or RTI entry from storage as if it never existed.",
        },
        {
          title: "Backdating",
          body: "Inserting a newly created entry with an older claimed date to make it look historical.",
        },
        {
          title: "Silent rewrite",
          body: "Overwriting past log rows and recomputing hashes when no outside observer holds an earlier signed snapshot.",
        },
        {
          title: "Forged issuer key",
          body: "Signing entries with an unregistered, stolen, or already-revoked key to impersonate a department.",
        },
        {
          title: "Split view",
          body: "Showing one log history to a citizen while serving a different branch of the tree to an auditor.",
        },
      ],
      rtiCalloutTitle: "Why independent verifiability matters",
      rtiCalloutPrefix:
        "Public record disputes already face steep backlogs: Satark Nagrik Sangathan's RTI Report Card documented",
      rtiCalloutConnector: "and news reporting on the next cycle noted",
      rtiCalloutSuffix:
        "Giving citizens an offline-verifiable inclusion proof does not solve administrative backlogs, but it lets anyone demonstrate whether an issued record was altered after logging.",
      rtiSourceSnsLabel: "Source: SNS RTI Report Card 2024–25 (PDF)",
      rtiSourcePrintLabel: "Source: ThePrint (2026)",
      shortfallsTitle: "Why today's approaches fall short",
      shortfalls: [
        {
          title: "Mutable database alone",
          body: "Anyone with administrator credentials or SQL access can update or delete rows in place without leaving tamper-evident external proof.",
        },
        {
          title: "Plain QR code link",
          body: "A QR code that simply opens a URL on the issuer's server fails offline and shows whatever the server's current database row happens to hold today.",
        },
        {
          title: "Blockchain alone",
          body: "Blockchain alone does not establish issuer authenticity or truthful records, and can add operational complexity.",
        },
      ],
    },
    diagram: {
      ariaLabel: "Pramansetu system architecture diagram across five independent components",
      caption:
        "Scroll horizontally on small screens to inspect every link, or open the step-by-step text description below.",
      showTextAlt: "Read step-by-step diagram description",
      hideTextAlt: "Hide diagram description",
      nodes: {
        deptTitle: "1. Departments",
        deptSub: "Revenue · Land · RTI",
        logTitle: "2. Trust Log",
        logSub: "Append-only Merkle tree",
        monitorTitle: "3. Monitor",
        monitorSub: "Own DB & 10 alert checks",
        witnessTitle: "4. Witnesses (w1, w2)",
        witnessSub: "Co-sign consistent snapshots",
        citizenTitle: "5. Citizen Verifier",
        citizenSub: "Offline browser check",
        edgeAppend: "Signed salted fingerprint",
        edgeAudit: "Audit channel (/audit/export)",
        edgeSnapshots: "Snapshots & witness evidence",
        edgeCosign: "Consistency proof & co-sign",
        edgeProof: "QR / .proof.json (offline)",
      },
      textAltSteps: [
        "Departments (Revenue, Land, RTI) keep records and 16-byte salts in their own database and send only a signed salted SHA-256 fingerprint to the Trust Log.",
        "The Trust Log verifies the department signature against registrar-enrolled keys, appends the entry to an RFC 6962 Merkle tree, and signs a snapshot.",
        "Witnesses w1 and w2 verify consistency proofs from their last co-signed snapshot before co-signing a new snapshot, storing conflicting heads if a fork appears.",
        "The independent monitor polls log snapshots, checks witness evidence, and cross-checks authenticated department exports and public proof packages in its own database.",
        "Citizens verify a QR code or .proof.json package directly in the browser using a pinned local key bundle, with zero network calls required.",
      ],
    },
    parts: {
      eyebrow: "Meet the parts",
      title: "Five separated roles — each with a clear job and an explicit limit",
      lead: "No single service is asked to be unconditionally trustworthy; each part checks another.",
      jobLabel: "Its job:",
      limitLabel: "Its limit:",
      items: [
        {
          name: "Department services",
          job: "Issue, correct, and revoke synthetic Revenue, Land, and RTI records and sign each salted fingerprint with an enrolled Ed25519 key.",
          limit: "A corrupt department or stolen active key can still sign a factually false record until that key is revoked.",
        },
        {
          name: "Trust Log",
          job: "Maintain the append-only Merkle tree of public entries and publish signed snapshots and inclusion/consistency proofs.",
          limit: "Never sees raw records or salts, and a compromised log operator could attempt a fork unless watched by monitors and witnesses.",
        },
        {
          name: "Independent monitor",
          job: "Mirror entries into its own database, verify append-only consistency, and audit department records against logged fingerprints.",
          limit: "Cannot catch edits made before its first observation or survive simultaneous collusion of every monitor, witness, and the log.",
        },
        {
          name: "Witnesses",
          job: "Verify RFC 9162 consistency from previously seen snapshots before co-signing, exposing split-view forks.",
          limit: "Both demo witnesses (w1, w2) are run by the same team here, so real deployment requires independent operators.",
        },
        {
          name: "Citizen verifier",
          job: "Run all cryptographic checks locally on the user's phone or laptop from a QR code or .proof.json file without internet.",
          limit: "Offline verification cannot see newer corrections, later key revocations, or a fork created after the local key list was exported.",
        },
      ],
    },
    features: {
      eyebrow: "Capabilities",
      title: "What this prototype implements",
      lead: "Every cryptographic routine lives once in the shared core and is cross-checked by automated Python and TypeScript parity tests.",
      items: [
        {
          title: "Salted commitments (privacy-safe log)",
          body: "Only a 16-byte salted SHA-256 record fingerprint and minimal metadata enter the public log; raw records stay off the log.",
        },
        {
          title: "Append-only Merkle log & signed snapshots",
          body: "RFC 6962 tree hashing and Ed25519-signed snapshots bind every logged entry so historical edits break root verification.",
        },
        {
          title: "Independent auditor monitor",
          body: "Runs against its own database and pinned public keys, raising 10 specific alert kinds from real verification checks.",
        },
        {
          title: "Witness co-signing",
          body: "Two witness instances verify append-only consistency proofs before co-signing and retain equivocation evidence on conflict.",
        },
        {
          title: "Linked corrections and revocations",
          body: "Mistakes are never overwritten; corrections and revocations append new version-linked entries for the same reference.",
        },
        {
          title: "Registrar key lifecycle",
          body: "Key enrolment and revocation are themselves logged entries, with suspect-window flagging when a key compromise is reported.",
        },
        {
          title: "Offline QR & file verification",
          body: "Compact PSP1 CBOR+deflate QR codes and .proof.json packages verify locally in the browser with zero network calls.",
        },
        {
          title: "Three-language interface (draft HI/MR)",
          body: "Verifier and overview screens switch between English, Hindi, and Marathi (Hindi and Marathi strings are drafts needing native review).",
        },
        {
          title: "Attack Mode simulator",
          body: "Gated demo workspace runs nine insider attack scenarios side by side against a naive database and Pramansetu.",
        },
      ],
    },
    seeItWork: {
      eyebrow: "See it work",
      title: "Explore the prototype workspaces",
      lead: "Offline record verification works right away in your browser; issuing records and running insider attacks use the local demo services.",
      cards: [
        {
          href: "/verify",
          title: "Citizen Verifier",
          body: "Scan a QR code, upload a .proof.json file, or paste a PSP1 string to check inclusion locally with zero network calls.",
          cta: "Open offline verifier",
        },
        {
          href: "/department",
          title: "Department Issuer Portal",
          body: "Issue synthetic Revenue, Land, or RTI records, append linked corrections or revocations, and generate scannable QR codes.",
          cta: "Open department portal",
        },
        {
          href: "/attack",
          title: "Insider Attack Simulator",
          body: "Run guided tampering, deletion, rollback, split-view, and stolen-key scenarios and compare naive storage against Pramansetu.",
          cta: "Open attack demo",
          badge: "Demo mode: needs the demo stack",
        },
      ],
      secondaryLabel: "Additional inspection views:",
      monitorLink: "Auditor Monitor (/monitor)",
      treeLink: "Merkle Proof Path Visualizer (/tree)",
    },
    whatItMeans: {
      eyebrow: "Honesty boundary",
      title: "What a valid check does and does not tell you",
      lead: "Proves this record was included in the log at its checkpoint and unchanged since. Does not prove the content is true. Offline checks cannot show newer corrections or revocations, or a later fork.",
      doesTitle: "A passing check confirms",
      doesItems: [
        "The record's salted fingerprint was included in the append-only log at the cited snapshot number and UTC timestamp.",
        "Neither the record fields nor the logged entry have been altered since that snapshot was signed.",
        "The department signing key status matched your loaded trusted key list at that log position (when a trust bundle is loaded).",
      ],
      doesNotTitle: "A passing check never confirms",
      doesNotItems: [
        "That the statements inside the record are factually true — a dishonest officer with an active key can log false claims.",
        "That the document carries legal validity, statutory authority, or court admissibility.",
        "When checking offline, whether a newer correction, revocation, or split-view fork occurred after your snapshot and key list.",
      ],
    },
    security: {
      eyebrow: "Security model in brief",
      title: "Threat boundaries and explicit trust assumptions",
      lead: "Pramansetu is designed around transparency and detection rather than prevention claims.",
      attackerTitle: "Who the attacker is",
      attackerBody:
        "An insider — a clerk, contractor, database administrator, or compromised log operator — who can edit department rows, backdate entries, or fork the log.",
      catchesTitle: "What the monitor catches",
      catchesBody:
        "Post-logging record edits, silent deletions, version rollbacks, backdated timestamps beyond policy, log rewrites or shrinks, split-view forks observed by a witness or monitor, invalid signatures, and post-revocation signing.",
      cannotTitle: "What it cannot catch",
      cannotItems: [
        "An attack carried out before any monitor or witness ever observed the log.",
        "Simultaneous collusion of the Trust Log operator and all monitors and witnesses.",
        "A stolen department key issuing validly signed records until that key is revoked in the log.",
      ],
      assumptionsTitle: "Trust assumptions",
      assumptionsBody:
        "Requires at least one honest monitor or witness, authenticated audit export access for department cross-checks, and a pinned registrar public key. In this prototype, both demo witnesses (w1 and w2) are run by the same team, demonstrating the mechanism rather than organizational independence.",
      threatModelLinkLabel: "Read full docs/THREAT_MODEL.md on GitHub",
    },
    results: {
      eyebrow: "Measured prototype results",
      title: "Evaluation and 100,000-entry benchmark",
      lead: "Every figure below is copied directly from our committed evaluation and benchmark runs on synthetic data, alongside its test-harness caveats.",
      colMetric: "Scenario or benchmark metric",
      colMeasured: "Measured result",
      colCaveat: "Test conditions & caveats",
      sourcePrefix: "Source:",
      rows: [
        {
          figureKey: "evalCleanRun",
          metric: "Clean run (issue + correct + revoke + witnesses)",
          caveat: "20 fresh runs in an in-process ASGI + SQLite test harness on synthetic records.",
        },
        {
          figureKey: "evalDetectedAttacks",
          metric:
            "Insider attacks (tamper, delete, rollback, backdate, log-rewrite, log-shrink, split-view witness & direct, colluding forge-issuer)",
          caveat: "20 fresh runs per scenario, in-process ASGI + SQLite harness.",
        },
        {
          figureKey: "evalDetectedLatencyMax",
          metric: "Median monitor detection time across detected attacks",
          caveat: "In-process ASGI + SQLite poll latency; network deployment will add HTTP transit time.",
        },
        {
          figureKey: "evalForgeBlocked",
          metric: "Forged issuer key against honest log (forge-issuer blocked)",
          caveat: "Prevented at the log (rejected during append; zero monitor alerts needed).",
        },
        {
          figureKey: "evalCompromisedAccepted",
          metric: "Stolen department key before revocation",
          caveat: "Documented limitation (not a detection): pre-revocation signatures are valid until revoked.",
        },
        {
          figureKey: "evalCompromisedSuspect",
          metric: "Stolen department key after registrar revocation",
          caveat: "Suspect window flags all records by that key in the window for manual review.",
        },
        {
          figureKey: "benchPythonVerify",
          metric: "Python full proof package verification at 100,000 entries",
          caveat: "100,000 synthetic entries on macOS arm64; meets < 2 s per-proof target.",
        },
        {
          figureKey: "benchTsVerify",
          metric: "TypeScript offline proof verification at 100,000 entries",
          caveat: "1,000 random proofs in Node.js v24 on macOS arm64; meets < 2 s per-proof target.",
        },
        {
          figureKey: "benchProofLength",
          metric: "Inclusion proof size at 100,000 entries",
          caveat: "Logarithmic O(log n) RFC 6962 sibling path; fits inside compact PSP1 QR codes.",
        },
        {
          figureKey: "benchTreeBuild",
          metric: "In-memory MerkleTree construction (100,000 leaves)",
          caveat: "O(n) level construction in Python 3.14 on synthetic leaf hashes.",
        },
        {
          figureKey: "benchLiveAppend",
          metric: "Live POST /log/append with snapshot on every append",
          caveat: "CHECKPOINT_EVERY=1 over 500 sequential appends on file-backed SQLite.",
        },
        {
          figureKey: "benchBulkAndStartup",
          metric: "100,000-entry bulk load and startup integrity check",
          caveat: "Bulk SQLite load (CHECKPOINT_EVERY=1000) bypassed per-entry API signature checks; startup recomputes all 100k leaves.",
        },
      ],
    },
    standards: {
      eyebrow: "Tech and standards",
      title: "Built on established transparency standards",
      lead: "Open internet specifications for canonical JSON, Merkle transparency logs, and Ed25519 signatures keep proofs small and independently verifiable.",
      stackLabel: "Implementation stack",
      standardsLabel: "Referenced specifications",
      noBlockchainLine: "No blockchain required.",
    },
    roadmap: {
      eyebrow: "Roadmap",
      title: "Seven prototype phases and future work",
      lead: "Honest status of what is implemented in this hackathon repository today and what remains outside prototype scope.",
      phases: [
        {
          phase: "Phase 1",
          title: "Cryptographic & Merkle core",
          status: "Implemented in prototype",
          detail: "RFC 8785-style canonical JSON, 16-byte salted SHA-256 commitments, RFC 6962/9162 Merkle proofs, and unit/differential tests.",
        },
        {
          phase: "Phase 2",
          title: "Trust Log & Department issuer services",
          status: "Implemented in prototype",
          detail: "Separate FastAPI services and databases, atomic entry+snapshot commits, startup integrity check, and linked correction chains.",
        },
        {
          phase: "Phase 3",
          title: "Independent monitor & demo attack suite",
          status: "Implemented in prototype",
          detail: "Separate auditor evidence database, 10 alert kinds, citizen-package cross-check, and DEMO_MODE-gated insider attack simulator.",
        },
        {
          phase: "Phase 4",
          title: "Offline TypeScript verifier & compact PSP1 QR",
          status: "Implemented in prototype",
          detail: "Framework-free @noble verifier with Python-TS parity vectors, CBOR+deflate QR payloads, and Service Worker offline caching.",
        },
        {
          phase: "Phase 5",
          title: "Witness co-signing, key lifecycle & 100k benchmark",
          status: "Implemented in prototype",
          detail: "Witnesses w1/w2 equivocation defence, registrar-signed key_enroll/key_revoke with suspect windows, and 100k synthetic benchmark.",
        },
        {
          phase: "Phase 6",
          title: "Key isolation & release hygiene",
          status: "Local verified · Docker unverified",
          detail: "Per-service key directories, read-only pubkeys mounts, compose isolation linter, lockfiles, and CI test workflow (Docker not yet run end-to-end by authors).",
        },
        {
          phase: "Phase 7",
          title: "Civic UI, accessibility & trilingual draft copy",
          status: "Implemented (draft HI/MR)",
          detail: "Three-state verifier UI, privacy-safe print sheet, Playwright + axe-core checks, and English/Hindi/Marathi interface (HI/MR need native review).",
        },
      ],
      futureTitle: "Future extensions (beyond this prototype)",
      futureItems: [
        "Witnesses operated by organizationally independent external institutions (universities, civil-society auditors, statutory bodies).",
        "Offline hardware-backed multi-party registrar ceremony (HSM / threshold signing) for department key enrolment and revocation.",
        "End-to-end multi-host PostgreSQL and container deployment testing under real network partitions.",
        "Native-speaker review of Hindi and Marathi copy and integration with W3C Verifiable Credentials 2.0 wallets.",
      ],
    },
    faq: {
      eyebrow: "Frequently asked questions",
      title: "Common questions and honest answers",
      lead: "Straight answers grounded in our threat model and prototype scope.",
      items: [
        {
          id: "why-not-blockchain",
          question: "Why not blockchain?",
          answer:
            "An append-only RFC 6962 Merkle log with Ed25519 snapshots and co-signing witnesses gives cryptographic inclusion and consistency proofs in milliseconds without consensus fees, token economics, or peer-to-peer ledger overhead. Blockchain alone does not establish issuer authenticity or truthful records, and can add operational complexity.",
        },
        {
          id: "collusion",
          question: "What if the log and the monitor collude?",
          answer:
            "If the Trust Log and every monitor and witness collude simultaneously before anyone else observes an earlier snapshot, they can rewrite unseen history. Transparency logs rely on at least one honest, independent monitor or witness holding previously signed snapshots.",
        },
        {
          id: "stolen-key",
          question: "What if a department key is stolen?",
          answer:
            "Until the stolen key is revoked, records signed with it carry valid signatures and will be accepted — a documented limitation. Once the registrar logs a key_revoke entry with a compromised_from_index window, post-revocation signatures are rejected and entries inside the suspect window are flagged for manual review.",
        },
        {
          id: "record-true",
          question: "Does a valid result mean the record is true?",
          answer:
            "No. A valid result only proves that the record's fingerprint was included in the log at that snapshot and has not changed since. It never proves that the statements inside the record are factually accurate or legally valid.",
        },
        {
          id: "prototype-scope",
          question: "Is this production ready?",
          answer:
            "No — Pramansetu is not production-ready. It is a hackathon prototype built for Incursion 2027 on synthetic data, with demo witnesses run in one stack and draft Hindi/Marathi translations.",
        },
        {
          id: "what-data",
          question: "What data does it use?",
          answer:
            "100% synthetic records only (synthetic Revenue, Land, and RTI fixtures and synthetic 100,000-entry benchmark payloads). No real personal data or live government systems are touched, and only salted SHA-256 commitments appear in the public log.",
        },
        {
          id: "work-offline",
          question: "Does it work offline?",
          answer:
            "Yes. After visiting /verify once while online so the browser caches the static verifier and local key list, you can verify QR codes and .proof.json files with zero network connection. Offline checks cannot see newer corrections, later key revocations, or later forks.",
        },
        {
          id: "who-can-verify",
          question: "Who can verify?",
          answer:
            "Anyone holding a record's QR code or .proof.json package — a citizen, clerk, journalist, or auditor — can verify it directly in their browser without needing an account or special credentials.",
        },
      ],
    },
    team: {
      eyebrow: "Team and event",
      title: "Built for Incursion 2027",
      orgLine: "Team Xcaliber, Pimpri Chinchwad College of Engineering, Pune.",
      trackLine: "GDG DIT x Incursion 2027, Glass Wall track GW-4",
      problemTitleLabel: "Problem statement",
      problemTitle: "Bharat Trust Log: A National Transparency Log for Government Records",
      membersTitle: "Team members",
    },
  },
  // Draft translation — needs native speaker review
  hi: {
    problem: {
      eyebrow: "समस्या",
      title: "जब रिकॉर्ड केवल एक परिवर्तनशील डेटाबेस में रहते हैं, तो गुप्त बदलाव कोई सार्वजनिक निशान नहीं छोड़ते",
      lead: "कोई आंतरिक व्यक्ति — क्लर्क, ठेकेदार या समझौता किया गया सर्वर व्यवस्थापक — जारी होने के बाद रिकॉर्ड को बदल सकता है, हटा सकता है या पुरानी तारीख डाल सकता है, और नागरिकों के पास मूल रिकॉर्ड का कोई स्वतंत्र प्रमाण नहीं होता।",
      attacks: [
        {
          title: "छेड़छाड़",
          body: "प्रमाणपत्र जारी होने के बाद विभागीय तालिका में सीधे नाम, राशि या भूमि सीमा बदल देना।",
        },
        {
          title: "रिकॉर्ड हटाना",
          body: "जारी किए गए रिकॉर्ड या सूचना के अधिकार की प्रविष्टि को संग्रहण से चुपचाप मिटा देना।",
        },
        {
          title: "पुरानी तारीख डालना",
          body: "नई बनाई गई प्रविष्टि में पुरानी दावा की गई तारीख डालकर उसे पहले का दिखाना।",
        },
        {
          title: "मौन पुनर्लेखन",
          body: "जब किसी बाहरी पर्यवेक्षक के पास पुराना हस्ताक्षरित स्नैपशॉट न हो, तब पुरानी पंक्तियों को बदलकर हैश दोबारा बनाना।",
        },
        {
          title: "जाली जारीकर्ता कुंजी",
          body: "विभाग का रूप धारण करने के लिए अपंजीकृत, चोरी हुई या निरस्त कुंजी से प्रविष्टियों पर हस्ताक्षर करना।",
        },
        {
          title: "विभाजित दृश्य (फ़ॉर्क)",
          body: "नागरिक को लॉग का एक इतिहास दिखाना और ऑडिटर को ट्री की दूसरी शाखा प्रस्तुत करना।",
        },
      ],
      rtiCalloutTitle: "स्वतंत्र सत्यापन क्यों आवश्यक है",
      rtiCalloutPrefix:
        "सार्वजनिक रिकॉर्ड विवादों में पहले से भारी लंबित मामले हैं: सतर्क नागरिक संगठन के सूचना का अधिकार रिपोर्ट कार्ड ने दर्ज किया",
      rtiCalloutConnector: "और अगले चक्र की समाचार रिपोर्ट में उल्लेख किया गया",
      rtiCalloutSuffix:
        "ऑफ़लाइन-सत्यापन योग्य समावेशन प्रमाण प्रशासनिक लंबित मामलों को समाप्त नहीं करता, किंतु यह किसी को भी यह दिखाने की क्षमता देता है कि लॉग होने के बाद रिकॉर्ड बदला गया या नहीं।",
      rtiSourceSnsLabel: "स्रोत: एसएनएस आरटीआई रिपोर्ट कार्ड २०२४–२५ (पीडीएफ)",
      rtiSourcePrintLabel: "स्रोत: द प्रिंट (२०२६)",
      shortfallsTitle: "आज के सामान्य तरीके क्यों अपर्याप्त हैं",
      shortfalls: [
        {
          title: "केवल सामान्य डेटाबेस",
          body: "प्रशासक अधिकार रखने वाला कोई भी व्यक्ति बिना बाहरी छेड़छाड़-प्रदर्शक सबूत छोड़े पंक्तियों को बदल या मिटा सकता है।",
        },
        {
          title: "साधारण क्यूआर लिंक",
          body: "केवल सर्वर का वेब पता खोलने वाला क्यूआर कोड ऑफ़लाइन काम नहीं करता और सर्वर में उस समय जो भी लिखा हो वही दिखा देता है।",
        },
        {
          title: "केवल ब्लॉकचेन",
          body: "अकेला ब्लॉकचेन जारीकर्ता की प्रामाणिकता या रिकॉर्ड की सत्यता स्थापित नहीं करता, और परिचालन जटिलता बढ़ा सकता है।",
        },
      ],
    },
    diagram: {
      ariaLabel: "पाँच स्वतंत्र घटकों में प्रमाणसेतु प्रणाली संरचना आरेख",
      caption:
        "छोटी स्क्रीन पर प्रत्येक कड़ी देखने के लिए क्षैतिज स्क्रॉल करें, या नीचे चरणबद्ध पाठ विवरण खोलें।",
      showTextAlt: "आरेख का चरणबद्ध विवरण पढ़ें",
      hideTextAlt: "आरेख विवरण छिपाएँ",
      nodes: {
        deptTitle: "१. विभाग",
        deptSub: "राजस्व · भूमि · आरटीआई",
        logTitle: "२. ट्रस्ट लॉग",
        logSub: "अपेंड-ओनली मर्कल ट्री",
        monitorTitle: "३. मॉनिटर",
        monitorSub: "स्वयं का डेटाबेस व १० जांच",
        witnessTitle: "४. गवाह (w1, w2)",
        witnessSub: "संगत स्नैपशॉट सह-हस्ताक्षर",
        citizenTitle: "५. नागरिक सत्यापनकर्ता",
        citizenSub: "ऑफ़लाइन ब्राउज़र जांच",
        edgeAppend: "हस्ताक्षरित सॉल्टेड फ़िंगरप्रिंट",
        edgeAudit: "ऑडिट चैनल (/audit/export)",
        edgeSnapshots: "स्नैपशॉट व गवाह साक्ष्य",
        edgeCosign: "संगतता प्रमाण व सह-हस्ताक्षर",
        edgeProof: "क्यूआर / .proof.json (ऑफ़लाइन)",
      },
      textAltSteps: [
        "विभाग (राजस्व, भूमि, आरटीआई) अपने डेटाबेस में मूल रिकॉर्ड और १६-बाइट सॉल्ट रखते हैं तथा ट्रस्ट लॉग को केवल हस्ताक्षरित सॉल्टेड SHA-256 फ़िंगरप्रिंट भेजते हैं।",
        "ट्रस्ट लॉग रजिस्ट्रार द्वारा नामांकित कुंजियों से हस्ताक्षर जांचता है, मर्कल ट्री में प्रविष्टि जोड़ता है और स्नैपशॉट पर हस्ताक्षर करता है।",
        "गवाह w1 और w2 नए स्नैपशॉट पर सह-हस्ताक्षर करने से पहले पिछले स्नैपशॉट से संगतता प्रमाण जांचते हैं और विरोध होने पर साक्ष्य सहेजते हैं।",
        "स्वतंत्र मॉनिटर लॉग स्नैपशॉट और गवाह साक्ष्य जांचता है तथा अपने डेटाबेस में विभागीय ऑडिट निर्यात और सार्वजनिक प्रमाण पैकेज का मिलान करता है।",
        "नागरिक स्थानीय विश्वसनीय कुंजी सूची की सहायता से बिना किसी नेटवर्क कॉल के सीधे ब्राउज़र में क्यूआर कोड या प्रमाण फ़ाइल जांचते हैं।",
      ],
    },
    parts: {
      eyebrow: "प्रणाली के घटक",
      title: "पाँच अलग-अलग भूमिकाएँ — प्रत्येक का स्पष्ट कार्य और स्पष्ट सीमा",
      lead: "किसी एक सेवा पर आँख मूँदकर भरोसा नहीं किया जाता; हर हिस्सा दूसरे की जांच करता है।",
      jobLabel: "इसका कार्य:",
      limitLabel: "इसकी सीमा:",
      items: [
        {
          name: "विभागीय सेवाएँ",
          job: "कृत्रिम राजस्व, भूमि और आरटीआई रिकॉर्ड जारी करना, सुधारना या निरस्त करना और प्रत्येक फ़िंगरप्रिंट पर नामांकित Ed25519 कुंजी से हस्ताक्षर करना।",
          limit: "कोई भ्रष्ट विभाग या चोरी हुई सक्रिय कुंजी निरस्त होने से पहले तथ्यात्मक रूप से गलत रिकॉर्ड पर हस्ताक्षर कर सकती है।",
        },
        {
          name: "ट्रस्ट लॉग",
          job: "सार्वजनिक प्रविष्टियों का अपेंड-ओनली मर्कल ट्री रखना और हस्ताक्षरित स्नैपशॉट तथा समावेशन/संगतता प्रमाण प्रकाशित करना।",
          limit: "यह मूल रिकॉर्ड या सॉल्ट कभी नहीं देखता, और मॉनिटर व गवाहों के बिना समझौता किया गया लॉग ऑपरेटर फ़ॉर्क का प्रयास कर सकता है।",
        },
        {
          name: "स्वतंत्र मॉनिटर",
          job: "अपने अलग डेटाबेस में प्रविष्टियों की प्रतिलिपि रखना, अपेंड-ओनली संगतता जांचना और विभागीय रिकॉर्ड का लॉग फ़िंगरप्रिंट से मिलान करना।",
          limit: "यह अपने पहले अवलोकन से पूर्व किए गए बदलाव नहीं पकड़ सकता और सभी मॉनिटर, गवाह व लॉग की एकसाथ मिलीभगत को नहीं रोक सकता।",
        },
        {
          name: "गवाह सेवाएँ",
          job: "सह-हस्ताक्षर करने से पहले पिछले स्नैपशॉट से RFC 9162 संगतता जांचना ताकि विभाजित-दृश्य फ़ॉर्क सामने आ सके।",
          limit: "इस डेमो में दोनों गवाह (w1, w2) एक ही टीम द्वारा चलाए जा रहे हैं; वास्तविक उपयोग में स्वतंत्र संस्थाएँ आवश्यक हैं।",
        },
        {
          name: "नागरिक सत्यापनकर्ता",
          job: "बिना इंटरनेट के फ़ोन या लैपटॉप पर क्यूआर कोड या .proof.json फ़ाइल से सभी क्रिप्टोग्राफ़िक जांच स्थानीय रूप से चलाना।",
          limit: "ऑफ़लाइन जांच स्थानीय कुंजी सूची बनने के बाद हुए नए सुधार, कुंजी निरसन या बाद के फ़ॉर्क नहीं देख सकती।",
        },
      ],
    },
    features: {
      eyebrow: "क्षमताएँ",
      title: "इस प्रोटोटाइप में क्या लागू किया गया है",
      lead: "प्रत्येक क्रिप्टोग्राफ़िक फ़ंक्शन साझा कोर में एक बार लिखा गया है और स्वचालित पायथन व टाइपस्क्रिप्ट समतुल्यता परीक्षणों से जांचा गया है।",
      items: [
        {
          title: "सॉल्टेड कमिटमेंट (गोपनीयता-अनुकूल लॉग)",
          body: "सार्वजनिक लॉग में केवल १६-बाइट सॉल्टेड SHA-256 फ़िंगरप्रिंट और न्यूनतम मेटाडेटा जाता है; मूल रिकॉर्ड लॉग से बाहर रहते हैं।",
        },
        {
          title: "अपेंड-ओनली मर्कल लॉग व हस्ताक्षरित स्नैपशॉट",
          body: "RFC 6962 ट्री हैशिंग और Ed25519 स्नैपशॉट प्रत्येक प्रविष्टि को बाँधते हैं जिससे पुराने बदलाव रूट जांच में पकड़ लिए जाते हैं।",
        },
        {
          title: "स्वतंत्र ऑडिटर मॉनिटर",
          body: "अपने स्वयं के डेटाबेस और पिन की गई सार्वजनिक कुंजियों के साथ वास्तविक सत्यापन से १० प्रकार की चेतावनियाँ उत्पन्न करता है।",
        },
        {
          title: "गवाह सह-हस्ताक्षर",
          body: "दो गवाह इंस्टेंस सह-हस्ताक्षर से पहले संगतता प्रमाण जांचते हैं और विरोधाभास होने पर दोनों स्नैपशॉट साक्ष्य के रूप में सहेजते हैं।",
        },
        {
          title: "श्रृंखलाबद्ध सुधार और निरसन",
          body: "त्रुटियों को कभी मिटाया नहीं जाता; सुधार और निरसन उसी संदर्भ के लिए नए संस्करण-जुड़े रिकॉर्ड के रूप में जुड़ते हैं।",
        },
        {
          title: "रजिस्ट्रार कुंजी जीवनचक्र",
          body: "कुंजी नामांकन और निरसन स्वयं लॉग प्रविष्टियाँ हैं, जिनमें कुंजी समझौते की स्थिति में संदिग्ध-अवधि चिह्न शामिल है।",
        },
        {
          title: "ऑफ़लाइन क्यूआर और फ़ाइल सत्यापन",
          body: "संक्षिप्त PSP1 क्यूआर कोड और .proof.json पैकेज बिना किसी नेटवर्क कॉल के सीधे ब्राउज़र में स्थानीय रूप से जांचे जाते हैं।",
        },
        {
          title: "तीन-भाषा इंटरफ़ेस (मसौदा हिन्दी/मराठी)",
          body: "सत्यापन और अवलोकन पृष्ठ अंग्रेजी, हिन्दी और मराठी में उपलब्ध हैं (हिन्दी व मराठी अनुवाद मसौदा हैं, मूल वक्ता समीक्षा आवश्यक)।",
        },
        {
          title: "अटैक मोड सिम्युलेटर",
          body: "नियंत्रित डेमो कार्यक्षेत्र नौ आंतरिक हमलों को साधारण डेटाबेस और प्रमाणसेतु के बीच आमने-सामने चलाकर दिखाता है।",
        },
      ],
    },
    seeItWork: {
      eyebrow: "प्रत्यक्ष देखें",
      title: "प्रोटोटाइप कार्यक्षेत्र खोलें",
      lead: "ऑफ़लाइन रिकॉर्ड सत्यापन आपके ब्राउज़र में तुरंत चलता है; रिकॉर्ड जारी करने और अटैक डेमो के लिए स्थानीय डेमो सेवाएँ आवश्यक हैं।",
      cards: [
        {
          href: "/verify",
          title: "नागरिक सत्यापनकर्ता",
          body: "बिना किसी नेटवर्क कॉल के स्थानीय रूप से जांच करने के लिए क्यूआर स्कैन करें, .proof.json अपलोड करें या PSP1 टेक्स्ट पेस्ट करें।",
          cta: "ऑफ़लाइन सत्यापनकर्ता खोलें",
        },
        {
          href: "/department",
          title: "विभागीय जारीकर्ता पोर्टल",
          body: "कृत्रिम राजस्व, भूमि या आरटीआई रिकॉर्ड जारी करें, जुड़े हुए सुधार या निरसन जोड़ें और स्कैन करने योग्य क्यूआर कोड बनाएँ।",
          cta: "विभाग पोर्टल खोलें",
        },
        {
          href: "/attack",
          title: "आंतरिक हमला सिम्युलेटर",
          body: "छेड़छाड़, विलोपन, रोलबैक, विभाजित-दृश्य और चोरी हुई कुंजी के परिदृश्य चलाएँ और साधारण डेटाबेस से तुलना देखें।",
          cta: "अटैक डेमो खोलें",
          badge: "डेमो मोड: डेमो स्टैक आवश्यक है",
        },
      ],
      secondaryLabel: "अतिरिक्त निरीक्षण पृष्ठ:",
      monitorLink: "ऑडिटर मॉनिटर (/monitor)",
      treeLink: "मर्कल प्रमाण पथ दृश्य (/tree)",
    },
    whatItMeans: {
      eyebrow: "स्पष्ट सीमा",
      title: "एक मान्य जांच आपको क्या बताती है और क्या नहीं",
      lead: "यह सिद्ध करता है कि यह रिकॉर्ड चेकपॉइंट पर लॉग में शामिल था और तब से बदला नहीं गया है। यह सामग्री के सत्य होने को सिद्ध नहीं करता। ऑफ़लाइन जांच नए सुधार, निरसन या बाद के फ़ॉर्क नहीं दिखा सकती।",
      doesTitle: "सफल जांच यह पुष्टि करती है",
      doesItems: [
        "रिकॉर्ड का सॉल्टेड फ़िंगरप्रिंट उल्लिखित स्नैपशॉट संख्या और यूटीसी समय पर अपेंड-ओनली लॉग में शामिल था।",
        "उस स्नैपशॉट पर हस्ताक्षर होने के बाद से न तो रिकॉर्ड फ़ील्ड और न ही लॉग प्रविष्टि में कोई बदलाव हुआ है।",
        "उस लॉग स्थिति पर विभागीय हस्ताक्षर कुंजी की स्थिति आपकी लोड की गई विश्वसनीय कुंजी सूची से मेल खाती थी।",
      ],
      doesNotTitle: "सफल जांच कभी यह पुष्टि नहीं करती",
      doesNotItems: [
        "कि रिकॉर्ड के भीतर लिखी बातें तथ्यात्मक रूप से सत्य हैं — सक्रिय कुंजी वाला बेईमान अधिकारी गलत विवरण लॉग कर सकता है।",
        "कि दस्तावेज़ को कानूनी वैधता या न्यायालयीन स्वीकार्यता प्राप्त है।",
        "ऑफ़लाइन जांचते समय, कि आपके स्नैपशॉट और कुंजी सूची के बाद कोई नया सुधार, निरसन या विभाजित-दृश्य फ़ॉर्क हुआ है या नहीं।",
      ],
    },
    security: {
      eyebrow: "संक्षिप्त सुरक्षा मॉडल",
      title: "खतरे की सीमाएँ और स्पष्ट विश्वास मान्यताएँ",
      lead: "प्रमाणसेतु रोकथाम के दावों के बजाय पारदर्शिता और छेड़छाड़ की पहचान पर आधारित है।",
      attackerTitle: "हमलावर कौन हो सकता है",
      attackerBody:
        "कोई आंतरिक व्यक्ति — क्लर्क, ठेकेदार, डेटाबेस व्यवस्थापक या समझौता किया गया लॉग ऑपरेटर — जो विभागीय पंक्तियों को बदल सकता है, पुरानी तारीख डाल सकता है या लॉग फ़ॉर्क कर सकता है।",
      catchesTitle: "मॉनिटर क्या पकड़ता है",
      catchesBody:
        "लॉग होने के बाद रिकॉर्ड में बदलाव, गुप्त विलोपन, संस्करण रोलबैक, नीति से अधिक पुरानी तारीख, लॉग पुनर्लेखन या संकुचन, गवाह या मॉनिटर द्वारा देखा गया विभाजित-दृश्य फ़ॉर्क, अमान्य हस्ताक्षर और निरसन के बाद हस्ताक्षर।",
      cannotTitle: "यह क्या नहीं पकड़ सकता",
      cannotItems: [
        "किसी भी मॉनिटर या गवाह द्वारा लॉग देखे जाने से पहले किया गया हमला।",
        "ट्रस्ट लॉग ऑपरेटर और सभी मॉनिटर व गवाहों की एकसाथ मिलीभगत।",
        "चोरी हुई विभागीय कुंजी से जारी किए गए मान्य हस्ताक्षरित रिकॉर्ड, जब तक कि वह कुंजी लॉग में निरस्त न कर दी जाए।",
      ],
      assumptionsTitle: "विश्वास मान्यताएँ",
      assumptionsBody:
        "कम से कम एक ईमानदार मॉनिटर या गवाह, विभागीय मिलान के लिए प्रमाणित ऑडिट निर्यात पहुँच और पिन की गई रजिस्ट्रार सार्वजनिक कुंजी आवश्यक है। इस प्रोटोटाइप में दोनों डेमो गवाह (w1 और w2) एक ही टीम द्वारा चलाए गए हैं, जो संगठनात्मक स्वतंत्रता के बजाय कार्यविधि प्रदर्शित करते हैं।",
      threatModelLinkLabel: "गिटहब पर पूरा docs/THREAT_MODEL.md पढ़ें",
    },
    results: {
      eyebrow: "मापे गए प्रोटोटाइप परिणाम",
      title: "मूल्यांकन और १,००,०००-प्रविष्टि बेंचमार्क",
      lead: "नीचे दिया गया प्रत्येक आँकड़ा कृत्रिम डेटा पर हमारे मूल्यांकन और बेंचमार्क परीक्षणों से उसकी शर्तों सहित ज्यों का त्यों लिया गया है।",
      colMetric: "परिदृश्य या बेंचमार्क मापदंड",
      colMeasured: "मापा गया परिणाम",
      colCaveat: "परीक्षण शर्तें और सीमाएँ",
      sourcePrefix: "स्रोत:",
      rows: [
        {
          figureKey: "evalCleanRun",
          metric: "स्वच्छ रन (जारी + सुधार + निरसन + गवाह)",
          caveat: "कृत्रिम रिकॉर्ड पर इन-प्रोसेस ASGI + SQLite परीक्षण हार्नेस में २० रन।",
        },
        {
          figureKey: "evalDetectedAttacks",
          metric:
            "आंतरिक हमले (छेड़छाड़, विलोपन, रोलबैक, बैकडेट, लॉग-पुनर्लेखन, लॉग-संकुचन, विभाजित-दृश्य, मिलीभगत जाली कुंजी)",
          caveat: "प्रति परिदृश्य २० नए रन, इन-प्रोसेस ASGI + SQLite हार्नेस।",
        },
        {
          figureKey: "evalDetectedLatencyMax",
          metric: "पकड़े गए हमलों में मॉनिटर पहचान का माध्य समय",
          caveat: "इन-प्रोसेस ASGI + SQLite पोल समय; नेटवर्क पर HTTP समय अतिरिक्त होगा।",
        },
        {
          figureKey: "evalForgeBlocked",
          metric: "ईमानदार लॉग के विरुद्ध जाली जारीकर्ता कुंजी (रोका गया)",
          caveat: "लॉग पर ही रोका गया (अपेंड के समय अस्वीकृत; मॉनिटर अलर्ट की आवश्यकता नहीं)।",
        },
        {
          figureKey: "evalCompromisedAccepted",
          metric: "निरसन से पहले चोरी हुई विभागीय कुंजी",
          caveat: "दस्तावेज़ीकृत सीमा (पहचान नहीं): निरसन से पूर्व हस्ताक्षर गणितीय रूप से मान्य होते हैं।",
        },
        {
          figureKey: "evalCompromisedSuspect",
          metric: "रजिस्ट्रार निरसन के बाद चोरी हुई विभागीय कुंजी",
          caveat: "संदिग्ध अवधि उस कुंजी के सभी रिकॉर्ड को मानवीय समीक्षा के लिए चिह्नित करती है।",
        },
        {
          figureKey: "benchPythonVerify",
          metric: "१,००,००० प्रविष्टियों पर पायथन पूर्ण प्रमाण पैकेज सत्यापन",
          caveat: "macOS arm64 पर १,००,००० कृत्रिम प्रविष्टियाँ; प्रति प्रमाण < २ सेकंड लक्ष्य पूर्ण।",
        },
        {
          figureKey: "benchTsVerify",
          metric: "१,००,००० प्रविष्टियों पर टाइपस्क्रिप्ट ऑफ़लाइन सत्यापन",
          caveat: "macOS arm64 पर Node.js v24 में १,००० यादृच्छिक प्रमाण; प्रति प्रमाण < २ सेकंड लक्ष्य पूर्ण।",
        },
        {
          figureKey: "benchProofLength",
          metric: "१,००,००० प्रविष्टियों पर समावेशन प्रमाण आकार",
          caveat: "लघुगणकीय RFC 6962 पथ; संक्षिप्त PSP1 क्यूआर कोड में समा जाता है।",
        },
        {
          figureKey: "benchTreeBuild",
          metric: "मेमोरी में मर्कल ट्री निर्माण (१,००,००० पत्तियाँ)",
          caveat: "कृत्रिम लीफ़ हैश पर पायथन ३.१४ में O(n) स्तर निर्माण।",
        },
        {
          figureKey: "benchLiveAppend",
          metric: "प्रत्येक अपेंड पर स्नैपशॉट सहित लाइव POST /log/append",
          caveat: "फ़ाइल-आधारित SQLite पर ५०० क्रमिक अपेंड में CHECKPOINT_EVERY=1।",
        },
        {
          figureKey: "benchBulkAndStartup",
          metric: "१,००,०००-प्रविष्टि बल्क लोड और स्टार्टअप अखंडता जांच",
          caveat: "बल्क लोड (CHECKPOINT_EVERY=1000) ने प्रति-प्रविष्टि API हस्ताक्षर जांच छोड़ी; स्टार्टअप सभी १ लाख पत्तियाँ पुनः जांचता है।",
        },
      ],
    },
    standards: {
      eyebrow: "तकनीक और मानक",
      title: "स्थापित पारदर्शिता मानकों पर निर्मित",
      lead: "कैननिकल JSON, मर्कल पारदर्शिता लॉग और Ed25519 हस्ताक्षरों के खुले मानक प्रमाणों को छोटा और स्वतंत्र रूप से जांचने योग्य रखते हैं।",
      stackLabel: "तकनीकी स्टैक",
      standardsLabel: "संदर्भित मानक",
      noBlockchainLine: "किसी ब्लॉकचेन की आवश्यकता नहीं है।",
    },
    roadmap: {
      eyebrow: "रोडमैप",
      title: "सात प्रोटोटाइप चरण और भावी विस्तार",
      lead: "इस हैकाथॉन रिपॉजिटरी में आज क्या लागू है और क्या प्रोटोटाइप के दायरे से बाहर है, उसका स्पष्ट विवरण।",
      phases: [
        {
          phase: "चरण १",
          title: "क्रिप्टोग्राफ़िक और मर्कल कोर",
          status: "प्रोटोटाइप में लागू",
          detail: "RFC 8785-शैली कैननिकल JSON, १६-बाइट सॉल्टेड SHA-256 कमिटमेंट, RFC 6962/9162 प्रमाण और इकाई परीक्षण।",
        },
        {
          phase: "चरण २",
          title: "ट्रस्ट लॉग और विभागीय जारीकर्ता सेवाएँ",
          status: "प्रोटोटाइप में लागू",
          detail: "अलग FastAPI सेवाएँ व डेटाबेस, परमाणु प्रविष्टि+स्नैपशॉट कमिट, स्टार्टअप अखंडता जांच और सुधार श्रृंखला।",
        },
        {
          phase: "चरण ३",
          title: "स्वतंत्र मॉनिटर और डेमो अटैक सुइट",
          status: "प्रोटोटाइप में लागू",
          detail: "अलग ऑडिटर साक्ष्य डेटाबेस, १० चेतावनी प्रकार, नागरिक-पैकेज मिलान और DEMO_MODE नियंत्रित हमला सिम्युलेटर।",
        },
        {
          phase: "चरण ४",
          title: "ऑफ़लाइन टाइपस्क्रिप्ट सत्यापनकर्ता व PSP1 क्यूआर",
          status: "प्रोटोटाइप में लागू",
          detail: "पायथन-टाइपस्क्रिप्ट समतुल्यता परीक्षणों के साथ @noble सत्यापनकर्ता, CBOR+deflate क्यूआर और सर्विस वर्कर कैश।",
        },
        {
          phase: "चरण ५",
          title: "गवाह सह-हस्ताक्षर, कुंजी जीवनचक्र व १ लाख बेंचमार्क",
          status: "प्रोटोटाइप में लागू",
          detail: "गवाह w1/w2 विभाजित-दृश्य बचाव, रजिस्ट्रार हस्ताक्षरित कुंजी नामांकन/निरसन और १,००,००० कृत्रिम प्रविष्टि बेंचमार्क।",
        },
        {
          phase: "चरण ६",
          title: "कुंजी पृथक्करण और रिलीज़ स्वच्छता",
          status: "स्थानीय सत्यापित · डॉकर असत्यापित",
          detail: "प्रति-सेवा कुंजी फ़ोल्डर, रीड-ओनली pubkeys माउंट, कंपोज़ लिंटर और CI परीक्षण (डॉकर अभी लेखकों द्वारा एंड-टू-एंड नहीं चलाया गया)।",
        },
        {
          phase: "चरण ७",
          title: "नागरिक इंटरफ़ेस, सुगम्यता और त्रिभाषी मसौदा",
          status: "लागू (मसौदा हिन्दी/मराठी)",
          detail: "तीन-स्तरीय सत्यापन परिणाम, गोपनीयता-अनुकूल प्रिंट शीट, Playwright + axe जांच और तीन भाषाओं का मसौदा इंटरफ़ेस।",
        },
      ],
      futureTitle: "भावी विस्तार (इस प्रोटोटाइप से आगे)",
      futureItems: [
        "वास्तव में स्वतंत्र बाहरी संस्थाओं (विश्वविद्यालयों, नागरिक ऑडिटरों, वैधानिक निकायों) द्वारा संचालित गवाह।",
        "विभागीय कुंजी नामांकन और निरसन के लिए ऑफ़लाइन हार्डवेयर-आधारित बहु-पक्षीय रजिस्ट्रार प्रक्रिया।",
        "वास्तविक नेटवर्क विभाजन के अंतर्गत बहु-होस्ट PostgreSQL और कंटेनर परिनियोजन परीक्षण।",
        "हिन्दी और मराठी अनुवादों की मूल वक्ताओं द्वारा समीक्षा तथा W3C Verifiable Credentials 2.0 वॉलेट एकीकरण।",
      ],
    },
    faq: {
      eyebrow: "सामान्य प्रश्न",
      title: "अक्सर पूछे जाने वाले प्रश्न और स्पष्ट उत्तर",
      lead: "हमारे खतरा मॉडल और प्रोटोटाइप दायरे पर आधारित सीधे उत्तर।",
      items: [
        {
          id: "why-not-blockchain",
          question: "ब्लॉकचेन क्यों नहीं?",
          answer:
            "Ed25519 स्नैपशॉट और सह-हस्ताक्षर करने वाले गवाहों वाला अपेंड-ओनली RFC 6962 मर्कल लॉग बिना सहमति शुल्क, टोकन या पीयर-टू-पीयर लेजर जटिलता के मिलीसेकंड में समावेशन और संगतता प्रमाण देता है। अकेला ब्लॉकचेन जारीकर्ता की प्रामाणिकता या रिकॉर्ड की सत्यता स्थापित नहीं करता, और परिचालन जटिलता बढ़ा सकता है।",
        },
        {
          id: "collusion",
          question: "यदि लॉग और मॉनिटर आपस में मिल जाएँ तो क्या होगा?",
          answer:
            "यदि किसी बाहरी पर्यवेक्षक द्वारा पुराना स्नैपशॉट देखे जाने से पहले ट्रस्ट लॉग और सभी मॉनिटर व गवाह एकसाथ मिल जाएँ, तो वे अनदेखे इतिहास को बदल सकते हैं। पारदर्शिता लॉग कम से कम एक ईमानदार, स्वतंत्र मॉनिटर या गवाह पर निर्भर करते हैं।",
        },
        {
          id: "stolen-key",
          question: "यदि किसी विभाग की कुंजी चोरी हो जाए तो क्या होगा?",
          answer:
            "जब तक चोरी हुई कुंजी निरस्त नहीं होती, उससे हस्ताक्षरित रिकॉर्ड वैध हस्ताक्षर रखते हैं और स्वीकार किए जाएँगे — यह एक दस्तावेज़ीकृत सीमा है। रजिस्ट्रार द्वारा संदिग्ध अवधि के साथ key_revoke लॉग किए जाने के बाद नए हस्ताक्षर अस्वीकृत होते हैं और उस अवधि के रिकॉर्ड समीक्षा के लिए चिह्नित होते हैं।",
        },
        {
          id: "record-true",
          question: "क्या मान्य परिणाम का अर्थ है कि रिकॉर्ड में लिखी बात सत्य है?",
          answer:
            "नहीं। मान्य परिणाम केवल यह सिद्ध करता है कि रिकॉर्ड का फ़िंगरप्रिंट उस स्नैपशॉट पर लॉग में शामिल था और तब से बदला नहीं गया है। यह सामग्री की तथ्यात्मक सत्यता या कानूनी वैधता सिद्ध नहीं करता।",
        },
        {
          id: "prototype-scope",
          question: "क्या यह प्रोडक्शन के लिए तैयार है?",
          answer:
            "नहीं — प्रमाणसेतु प्रोडक्शन के लिए तैयार नहीं है। यह कृत्रिम डेटा पर इनकर्शन २०२७ के लिए बनाया गया हैकाथॉन प्रोटोटाइप है, जिसमें डेमो गवाह एक ही स्टैक में चलते हैं और हिन्दी/मराठी अनुवाद मसौदा हैं।",
        },
        {
          id: "what-data",
          question: "इसमें किस डेटा का उपयोग होता है?",
          answer:
            "केवल १००% कृत्रिम रिकॉर्ड (कृत्रिम राजस्व, भूमि, आरटीआई उदाहरण और १,००,००० कृत्रिम बेंचमार्क प्रविष्टियाँ)। किसी वास्तविक व्यक्तिगत डेटा या सरकारी प्रणाली का उपयोग नहीं किया गया है, और सार्वजनिक लॉग में केवल सॉल्टेड SHA-256 फ़िंगरप्रिंट रहते हैं।",
        },
        {
          id: "work-offline",
          question: "क्या यह ऑफ़लाइन काम करता है?",
          answer:
            "हाँ। ऑनलाइन रहते हुए एक बार /verify खोलने के बाद ब्राउज़र सत्यापनकर्ता और स्थानीय कुंजी सूची सहेज लेता है, जिसके बाद बिना इंटरनेट के क्यूआर कोड और .proof.json फ़ाइलें जांची जा सकती हैं। ऑफ़लाइन जांच नए सुधार, बाद के कुंजी निरसन या बाद के फ़ॉर्क नहीं दिखा सकती।",
        },
        {
          id: "who-can-verify",
          question: "कौन सत्यापन कर सकता है?",
          answer:
            "जिसके पास भी रिकॉर्ड का क्यूआर कोड या .proof.json पैकेज है — नागरिक, क्लर्क, पत्रकार या ऑडिटर — वह बिना किसी खाते या विशेष अनुमति के सीधे अपने ब्राउज़र में इसकी जांच कर सकता है।",
        },
      ],
    },
    team: {
      eyebrow: "टीम और आयोजन",
      title: "इनकर्शन २०२७ के लिए निर्मित",
      orgLine: "टीम एक्सकैलिबर, पिंपरी चिंचवड कॉलेज ऑफ इंजीनियरिंग, पुणे।",
      trackLine: "जीडीजी डीआईटी × इनकर्शन २०२७, ग्लास वॉल ट्रैक GW-4",
      problemTitleLabel: "समस्या विवरण",
      problemTitle: "भारत ट्रस्ट लॉग: सरकारी रिकॉर्ड के लिए एक राष्ट्रीय पारदर्शिता लॉग",
      membersTitle: "टीम सदस्य",
    },
  },
  // Draft translation — needs native speaker review
  mr: {
    problem: {
      eyebrow: "समस्या",
      title: "जेव्हा नोंदी एकाच बदलण्यायोग्य डेटाबेसमध्ये असतात, तेव्हा छुप्या बदलांचा कोणताही सार्वजनिक पुरावा उरत नाही",
      lead: "एखादा अंतर्गत व्यक्ती — लिपिक, कंत्राटदार किंवा तडजोड झालेला सर्व्हर प्रशासक — प्रमाणपत्र दिल्यानंतर रेकॉर्ड बदलू शकतो, हटवू शकतो किंवा जुनी तारीख टाकू शकतो आणि मूळ नोंदीचा स्वतंत्र पुरावा नागरिकांकडे नसतो.",
      attacks: [
        {
          title: "फेरफार",
          body: "प्रमाणपत्र जारी झाल्यानंतर विभागीय तक्त्यामध्ये थेट नाव, रक्कम किंवा जमिनीची हद्द बदलणे.",
        },
        {
          title: "नोंद हटवणे",
          body: "जारी केलेला रेकॉर्ड किंवा माहिती अधिकाराची नोंद साठ्यातून गुपचूप काढून टाकणे.",
        },
        {
          title: "जुनी तारीख टाकणे",
          body: "नव्याने तयार केलेल्या नोंदीला जुनी दावा केलेली तारीख देऊन ती पूर्वीची असल्याचे भासवणे.",
        },
        {
          title: "छुपे पुनर्लेखन",
          body: "कोणत्याही बाह्य निरीक्षकाकडे जुना स्वाक्षरीकृत स्नॅपशॉट नसताना मागील ओळी बदलून हॅश पुन्हा तयार करणे.",
        },
        {
          title: "बनावट जारीकर्ता किल्ली",
          body: "विभागाची तोतयेगिरी करण्यासाठी अनोंदणीकृत, चोरीला गेलेल्या किंवा रद्द केलेल्या किल्लीने स्वाक्षरी करणे.",
        },
        {
          title: "विभाजित दृश्य (फोर्क)",
          body: "नागरिकाला लॉगचा एक इतिहास दाखवणे आणि ऑडिटरला ट्रीची दुसरीच शाखा सादर करणे.",
        },
      ],
      rtiCalloutTitle: "स्वतंत्र पडताळणी का महत्त्वाची आहे",
      rtiCalloutPrefix:
        "सार्वजनिक नोंदींच्या वादांमध्ये आधीच मोठी प्रलंबित प्रकरणे आहेत: सतर्क नागरिक संघटनेच्या माहिती अधिकार अहवालात नोंदवले गेले",
      rtiCalloutConnector: "आणि पुढील टप्प्यातील वृत्त अहवालात नमूद केले गेले",
      rtiCalloutSuffix:
        "ऑफलाइन तपासता येणारा समावेशन पुरावा प्रशासकीय प्रलंबित प्रकरणे सोडवत नाही, पण लॉग झाल्यानंतर रेकॉर्ड बदलला गेला का हे कोणालाही सिद्ध करता येते.",
      rtiSourceSnsLabel: "स्रोत: एसएनएस आरटीआय अहवाल २०२४–२५ (पीडीएफ)",
      rtiSourcePrintLabel: "स्रोत: द प्रिंट (२०२६)",
      shortfallsTitle: "सध्याचे पर्याय का अपुरे पडतात",
      shortfalls: [
        {
          title: "फक्त बदलण्यायोग्य डेटाबेस",
          body: "प्रशासकीय प्रवेश असलेली कोणतीही व्यक्ती बाह्य पुरावा न ठेवता थेट ओळी बदलू किंवा हटवू शकते.",
        },
        {
          title: "साधा क्यूआर दुवा",
          body: "फक्त सर्व्हरचा पत्ता उघडणारा क्यूआर कोड ऑफलाइन चालत नाही आणि सर्व्हरमध्ये त्या क्षणी जे असेल तेच दाखवतो.",
        },
        {
          title: "फक्त ब्लॉकचेन",
          body: "एकटा ब्लॉकचेन जारीकर्त्याची ओळख किंवा नोंदींची सत्यता प्रस्थापित करत नाही आणि कामकाजाची गुंतागुंत वाढवू शकतो.",
        },
      ],
    },
    diagram: {
      ariaLabel: "पाच स्वतंत्र घटकांमधील प्रमाणसेतू प्रणाली रचना आकृती",
      caption:
        "लहान स्क्रीनवर सर्व दुवे पाहण्यासाठी आडवे स्क्रोल करा किंवा खालील टप्प्याटप्प्याचे वर्णन उघडा.",
      showTextAlt: "आकृतीचे टप्प्याटप्प्याचे वर्णन वाचा",
      hideTextAlt: "आकृतीचे वर्णन लपवा",
      nodes: {
        deptTitle: "१. विभाग",
        deptSub: "महसूल · जमीन · आरटीआय",
        logTitle: "२. ट्रस्ट लॉग",
        logSub: "अपेंड-ओनली मर्कल ट्री",
        monitorTitle: "३. मॉनिटर",
        monitorSub: "स्वतंत्र डेटाबेस व १० तपासण्या",
        witnessTitle: "४. साक्षीदार (w1, w2)",
        witnessSub: "सुसंगत स्नॅपशॉट सह-स्वाक्षरी",
        citizenTitle: "५. नागरिक पडताळणी",
        citizenSub: "ऑफलाइन ब्राउझर तपासणी",
        edgeAppend: "स्वाक्षरीकृत सॉल्टेड फिंगरप्रिंट",
        edgeAudit: "ऑडिट वाहिनी (/audit/export)",
        edgeSnapshots: "स्नॅपशॉट व साक्षीदार पुरावा",
        edgeCosign: "सुसंगतता पुरावा व सह-स्वाक्षरी",
        edgeProof: "क्यूआर / .proof.json (ऑफलाइन)",
      },
      textAltSteps: [
        "विभाग (महसूल, जमीन, आरटीआय) मूळ रेकॉर्ड आणि १६-बाइट सॉल्ट स्वतःच्या डेटाबेसमध्ये ठेवतात आणि ट्रस्ट लॉगला फक्त स्वाक्षरीकृत सॉल्टेड SHA-256 फिंगरप्रिंट पाठवतात.",
        "ट्रस्ट लॉग निबंधकाने नोंदणीकृत केलेल्या किल्ल्यांशी स्वाक्षरी तपासतो, मर्कल ट्रीमध्ये नोंद जोडतो आणि स्नॅपशॉटवर स्वाक्षरी करतो.",
        "साक्षीदार w1 आणि w2 नवीन स्नॅपशॉटवर सह-स्वाक्षरी करण्यापूर्वी मागील स्नॅपशॉटशी सुसंगतता पुरावा तपासतात आणि विसंगती आढळल्यास पुरावा जतन करतात.",
        "स्वतंत्र मॉनिटर लॉग स्नॅपशॉट व साक्षीदार पुरावा तपासतो आणि स्वतःच्या डेटाबेसमध्ये विभागीय ऑडिट निर्यात व सार्वजनिक पॅकेजची पडताळणी करतो.",
        "नागरिक स्थानिक विश्वासार्ह किल्ली यादीच्या मदतीने नेटवर्कशिवाय थेट ब्राउझरमध्ये क्यूआर कोड किंवा पुरावा फाइल तपासतात.",
      ],
    },
    parts: {
      eyebrow: "प्रणालीचे घटक",
      title: "पाच स्वतंत्र भूमिका — प्रत्येकाचे स्पष्ट काम आणि स्पष्ट मर्यादा",
      lead: "कोणत्याही एका सेवेवर आंधळा विश्वास ठेवला जात नाही; प्रत्येक भाग दुसऱ्याची तपासणी करतो.",
      jobLabel: "याचे काम:",
      limitLabel: "याची मर्यादा:",
      items: [
        {
          name: "विभागीय सेवा",
          job: "कृत्रिम महसूल, जमीन आणि आरटीआय रेकॉर्ड जारी करणे, दुरुस्त करणे किंवा रद्द करणे आणि नोंदणीकृत Ed25519 किल्लीने फिंगरप्रिंटवर स्वाक्षरी करणे.",
          limit: "भ्रष्ट विभाग किंवा चोरीला गेलेली सक्रिय किल्ली रद्द होईपर्यंत चुकीच्या माहितीवर वैध स्वाक्षरी करू शकते.",
        },
        {
          name: "ट्रस्ट लॉग",
          job: "सार्वजनिक नोंदींचा अपेंड-ओनली मर्कल ट्री राखणे आणि स्वाक्षरीकृत स्नॅपशॉट व समावेशन/सुसंगतता पुरावे प्रसिद्ध करणे.",
          limit: "मूळ रेकॉर्ड किंवा सॉल्ट कधीही पाहत नाही, आणि मॉनिटर व साक्षीदारांशिवाय तडजोड झालेला लॉग चालक फोर्क करण्याचा प्रयत्न करू शकतो.",
        },
        {
          name: "स्वतंत्र मॉनिटर",
          job: "स्वतःच्या डेटाबेसमध्ये नोंदींची प्रत ठेवणे, अपेंड-ओनली सुसंगतता तपासणे आणि विभागीय नोंदींची लॉग फिंगरप्रिंटशी पडताळणी करणे.",
          limit: "पहिल्या निरीक्षणापूर्वी केलेले बदल पकडू शकत नाही किंवा लॉग आणि सर्व मॉनिटर/साक्षीदारांची एकत्रित संगनमत रोखू शकत नाही.",
        },
        {
          name: "साक्षीदार सेवा",
          job: "सह-स्वाक्षरी करण्यापूर्वी मागील स्नॅपशॉटशी RFC 9162 सुसंगतता तपासणे जेणेकरून विभाजित-दृश्य फोर्क उघड होईल.",
          limit: "या डेमोमध्ये दोन्ही साक्षीदार (w1, w2) एकाच संघाद्वारे चालवले जातात; प्रत्यक्ष वापरात स्वतंत्र संस्था आवश्यक आहेत.",
        },
        {
          name: "नागरिक पडताळणी",
          job: "इंटरनेटशिवाय फोन किंवा लॅपटॉपवर क्यूआर कोड किंवा .proof.json फाइलमधून सर्व क्रिप्टोग्राफिक तपासण्या स्थानिक पातळीवर चालवणे.",
          limit: "ऑफलाइन तपासणी स्थानिक किल्ली यादी घेतल्यानंतर झालेले नवीन बदल, किल्ली रद्द होणे किंवा नंतरचा फोर्क पाहू शकत नाही.",
        },
      ],
    },
    features: {
      eyebrow: "क्षमता",
      title: "या प्रोटोटाइपमध्ये काय समाविष्ट आहे",
      lead: "प्रत्येक क्रिप्टोग्राफिक सूत्र सामायिक कोअरमध्ये एकदाच लिहिले गेले आहे आणि स्वयंचलित पायथन व टाइपस्क्रिप्ट चाचण्यांनी तपासले आहे.",
      items: [
        {
          title: "सॉल्टेड कमिटमेंट (गोपनीयता-जपणारा लॉग)",
          body: "सार्वजनिक लॉगमध्ये फक्त १६-बाइट सॉल्टेड SHA-256 फिंगरप्रिंट आणि किमान मेटाडेटा जातो; मूळ मजकूर लॉगबाहेर राहतो.",
        },
        {
          title: "अपेंड-ओनली मर्कल लॉग व स्वाक्षरीकृत स्नॅपशॉट",
          body: "RFC 6962 ट्री हॅशिंग आणि Ed25519 स्नॅपशॉट प्रत्येक नोंद बांधून ठेवतात ज्यामुळे जुने बदल रूट तपासणीत उघड होतात.",
        },
        {
          title: "स्वतंत्र ऑडिटर मॉनिटर",
          body: "स्वतःच्या डेटाबेस आणि पिन केलेल्या सार्वजनिक किल्ल्यांसह प्रत्यक्ष पडताळणीतून १० प्रकारचे इशारे तयार करतो.",
        },
        {
          title: "साक्षीदार सह-स्वाक्षरी",
          body: "दोन साक्षीदार सह-स्वाक्षरीपूर्वी सुसंगतता पुरावे तपासतात आणि विसंगती आढळल्यास दोन्ही स्नॅपशॉट पुरावा म्हणून ठेवतात.",
        },
        {
          title: "साखळीबद्ध दुरुस्त्या आणि रद्द नोंदी",
          body: "चुका कधीही खोडल्या जात नाहीत; दुरुस्त्या आणि रद्द नोंदी त्याच संदर्भासाठी नवीन आवृत्ती म्हणून जोडल्या जातात.",
        },
        {
          title: "निबंधक किल्ली जीवनचक्र",
          body: "किल्ली नोंदणी आणि रद्द करणे या स्वतः लॉग नोंदी आहेत, ज्यात तडजोड कालावधीसाठी संशयास्पद-खोली खूण समाविष्ट आहे.",
        },
        {
          title: "ऑफलाइन क्यूआर आणि फाइल पडताळणी",
          body: "संक्षिप्त PSP1 क्यूआर कोड आणि .proof.json पॅकेज कोणत्याही नेटवर्क कॉलशिवाय थेट ब्राउझरमध्ये स्थानिक पातळीवर तपासले जातात.",
        },
        {
          title: "तीन-भाषा इंटरफेस (मसुदा हिंदी/मराठी)",
          body: "पडताळणी आणि आढावा पृष्ठे इंग्रजी, हिंदी आणि मराठीत बदलता येतात (हिंदी व मराठी मजकूर मसुदा असून मूळ भाषिक पुनरावलोकन आवश्यक आहे).",
        },
        {
          title: "हल्ला मोड सिम्युलेटर",
          body: "नियंत्रित डेमो कार्यक्षेत्र नऊ अंतर्गत हल्ले साध्या डेटाबेस आणि प्रमाणसेतूमध्ये समोरासमोर चालवून दाखवते.",
        },
      ],
    },
    seeItWork: {
      eyebrow: "प्रत्यक्ष पहा",
      title: "प्रोटोटाइप कार्यक्षेत्रे वापरा",
      lead: "ऑफलाइन रेकॉर्ड पडताळणी तुमच्या ब्राउझरमध्ये लगेच चालते; नवीन रेकॉर्ड जारी करणे आणि हल्ला डेमोसाठी स्थानिक डेमो सेवा आवश्यक आहेत.",
      cards: [
        {
          href: "/verify",
          title: "नागरिक पडताळणी",
          body: "नेटवर्कशिवाय स्थानिक तपासणीसाठी क्यूआर स्कॅन करा, .proof.json फाइल अपलोड करा किंवा PSP1 मजकूर पेस्ट करा.",
          cta: "ऑफलाइन पडताळणी उघडा",
        },
        {
          href: "/department",
          title: "विभागीय जारीकर्ता पोर्टल",
          body: "कृत्रिम महसूल, जमीन किंवा आरटीआय रेकॉर्ड जारी करा, साखळीबद्ध दुरुस्त्या किंवा रद्द नोंदी जोडा आणि क्यूआर कोड तयार करा.",
          cta: "विभाग पोर्टल उघडा",
        },
        {
          href: "/attack",
          title: "अंतर्गत हल्ला सिम्युलेटर",
          body: "फेरफार, हटवणे, रोलबॅक, विभाजित-दृश्य आणि चोरीच्या किल्लीचे प्रयोग चालवा आणि साध्या डेटाबेसशी तुलना पहा.",
          cta: "हल्ला डेमो उघडा",
          badge: "डेमो मोड: डेमो स्टॅक आवश्यक आहे",
        },
      ],
      secondaryLabel: "इतर निरीक्षण पृष्ठे:",
      monitorLink: "ऑडिटर मॉनिटर (/monitor)",
      treeLink: "मर्कल पुरावा मार्ग दृश्य (/tree)",
    },
    whatItMeans: {
      eyebrow: "स्पष्ट मर्यादा",
      title: "वैध तपासणी तुम्हाला काय सांगते आणि काय सांगत नाही",
      lead: "हा रेकॉर्ड चेकपॉइंटवर लॉगमध्ये समाविष्ट होता आणि तेव्हापासून बदललेला नाही हे सिद्ध होते. मजकूर खरा आहे हे सिद्ध होत नाही. ऑफलाइन तपासणी नवीन दुरुस्त्या, रद्द करणे किंवा नंतरचा फोर्क दाखवू शकत नाही.",
      doesTitle: "यशस्वी तपासणी याची खात्री देते",
      doesItems: [
        "रेकॉर्डचा सॉल्टेड फिंगरप्रिंट नमूद केलेल्या स्नॅपशॉट क्रमांकावर आणि यूटीसी वेळेला अपेंड-ओनली लॉगमध्ये समाविष्ट होता.",
        "त्या स्नॅपशॉटवर स्वाक्षरी झाल्यापासून रेकॉर्डमधील माहिती किंवा लॉग नोंदीत कोणताही बदल झालेला नाही.",
        "त्या लॉग स्थानावर विभागीय स्वाक्षरी किल्लीची स्थिती तुमच्याकडील स्थानिक विश्वासार्ह किल्ली यादीशी जुळली.",
      ],
      doesNotTitle: "यशस्वी तपासणी कधीही याची खात्री देत नाही",
      doesNotItems: [
        "की रेकॉर्डमधील मजकूर वस्तुस्थितीनुसार खरा आहे — सक्रिय किल्ली असलेला अप्रामाणिक अधिकारी खोटी नोंद लॉग करू शकतो.",
        "की दस्तऐवजाला कायदेशीर वैधता किंवा न्यायालयीन मान्यता आहे.",
        "ऑफलाइन तपासताना, तुमच्या स्नॅपशॉट आणि किल्ली यादीनंतर एखादी नवीन दुरुस्ती, रद्द नोंद किंवा फोर्क झाला आहे का.",
      ],
    },
    security: {
      eyebrow: "संक्षिप्त सुरक्षा मॉडेल",
      title: "धोक्याच्या मर्यादा आणि स्पष्ट गृहीतके",
      lead: "प्रमाणसेतू प्रतिबंधाच्या दाव्यांऐवजी पारदर्शकता आणि फेरफार ओळखण्यावर आधारित आहे.",
      attackerTitle: "हल्लेखोर कोण असू शकतो",
      attackerBody:
        "कोणताही अंतर्गत व्यक्ती — लिपिक, कंत्राटदार, डेटाबेस प्रशासक किंवा तडजोड झालेला लॉग चालक — जो विभागीय नोंदी बदलू शकतो, जुनी तारीख टाकू शकतो किंवा लॉग फोर्क करू शकतो.",
      catchesTitle: "मॉनिटर काय पकडतो",
      catchesBody:
        "लॉग झाल्यानंतरचे रेकॉर्ड बदल, छुपी हटवाहतूक, आवृत्ती रोलबॅक, धोरणाबाहेरील जुन्या तारखा, लॉग पुनर्लेखन किंवा कपात, साक्षीदार किंवा मॉनिटरने पाहिलेला विभाजित-दृश्य फोर्क, अवैध स्वाक्षऱ्या आणि रद्द झाल्यानंतरची स्वाक्षरी.",
      cannotTitle: "हे काय पकडू शकत नाही",
      cannotItems: [
        "कोणत्याही मॉनिटर किंवा साक्षीदाराने लॉग पाहण्यापूर्वी केलेला हल्ला.",
        "ट्रस्ट लॉग चालक आणि सर्व मॉनिटर व साक्षीदारांचे एकाच वेळी झालेले संगनमत.",
        "चोरीला गेलेल्या विभागीय किल्लीने जारी केलेले वैध स्वाक्षरीकृत रेकॉर्ड, जोपर्यंत ती किल्ली लॉगमध्ये रद्द केली जात नाही.",
      ],
      assumptionsTitle: "विश्वास गृहीतके",
      assumptionsBody:
        "किमान एक निष्पक्ष मॉनिटर किंवा साक्षीदार, विभागीय तपासणीसाठी प्रमाणित ऑडिट निर्यात प्रवेश आणि पिन केलेली निबंधक सार्वजनिक किल्ली आवश्यक आहे. या प्रोटोटाइपमध्ये दोन्ही डेमो साक्षीदार (w1 आणि w2) एकाच संघाद्वारे चालवले गेले आहेत, जे संस्थात्मक स्वातंत्र्याऐवजी कार्यपद्धती दाखवतात.",
      threatModelLinkLabel: "गिटहबवर पूर्ण docs/THREAT_MODEL.md वाचा",
    },
    results: {
      eyebrow: "मोजलेले प्रोटोटाइप निकाल",
      title: "मूल्यमापन आणि १,००,०००-नोंदींचा बेंचमार्क",
      lead: "खालील प्रत्येक आकडा कृत्रिम डेटावरील आमच्या मूल्यमापन आणि बेंचमार्क चाचण्यांमधून त्याच्या अटींसह तसाच घेतला आहे.",
      colMetric: "प्रयोग किंवा बेंचमार्क मोजमाप",
      colMeasured: "मोजलेला निकाल",
      colCaveat: "चाचणी अटी व मर्यादा",
      sourcePrefix: "स्रोत:",
      rows: [
        {
          figureKey: "evalCleanRun",
          metric: "स्वच्छ चाचणी (जारी + दुरुस्ती + रद्द + साक्षीदार)",
          caveat: "कृत्रिम नोंदींवर इन-प्रोसेस ASGI + SQLite चाचणी संचात २० फेऱ्या.",
        },
        {
          figureKey: "evalDetectedAttacks",
          metric:
            "अंतर्गत हल्ले (फेरफार, हटवणे, रोलबॅक, जुनी तारीख, लॉग-पुनर्लेखन, लॉग-कपात, विभाजित-दृश्य, संगनमत बनावट किल्ली)",
          caveat: "प्रत्येक प्रयोगाच्या २० नव्या फेऱ्या, इन-प्रोसेस ASGI + SQLite संच.",
        },
        {
          figureKey: "evalDetectedLatencyMax",
          metric: "पकडलेल्या हल्ल्यांमध्ये मॉनिटर ओळखीचा मध्यमान वेळ",
          caveat: "इन-प्रोसेस ASGI + SQLite वेळ; प्रत्यक्ष नेटवर्कवर HTTP वेळ वाढेल.",
        },
        {
          figureKey: "evalForgeBlocked",
          metric: "निष्पक्ष लॉगविरुद्ध बनावट जारीकर्ता किल्ली (अडवले)",
          caveat: "लॉगवरच अडवले (नोंद जोडताना नाकारले; मॉनिटर इशाऱ्याची गरज नाही).",
        },
        {
          figureKey: "evalCompromisedAccepted",
          metric: "रद्द होण्यापूर्वी चोरीची विभागीय किल्ली",
          caveat: "नोंदवलेली मर्यादा (ओळख नव्हे): रद्द होण्यापूर्वीच्या स्वाक्षऱ्या गणितीयदृष्ट्या वैध असतात.",
        },
        {
          figureKey: "evalCompromisedSuspect",
          metric: "निबंधकाने रद्द केल्यानंतर चोरीची विभागीय किल्ली",
          caveat: "संशयास्पद कालावधी त्या किल्लीच्या सर्व नोंदी मानवी तपासणीसाठी खूण करतो.",
        },
        {
          figureKey: "benchPythonVerify",
          metric: "१,००,००० नोंदींवर पायथन पूर्ण पॅकेज पडताळणी",
          caveat: "macOS arm64 वर १,००,००० कृत्रिम नोंदी; प्रति पुरावा < २ सेकंद उद्दिष्ट पूर्ण.",
        },
        {
          figureKey: "benchTsVerify",
          metric: "१,००,००० नोंदींवर टाइपस्क्रिप्ट ऑफलाइन पडताळणी",
          caveat: "macOS arm64 वर Node.js v24 मध्ये १,००० यादृच्छिक पुरावे; प्रति पुरावा < २ सेकंद उद्दिष्ट पूर्ण.",
        },
        {
          figureKey: "benchProofLength",
          metric: "१,००,००० नोंदींवर समावेशन पुराव्याचा आकार",
          caveat: "लॉगरिदमिक RFC 6962 मार्ग; संक्षिप्त PSP1 क्यूआर कोडमध्ये बसतो.",
        },
        {
          figureKey: "benchTreeBuild",
          metric: "मेमरीमध्ये मर्कल ट्री बांधणी (१,००,००० पाने)",
          caveat: "कृत्रिम लीफ हॅशवर पायथन ३.१४ मध्ये O(n) स्तर बांधणी.",
        },
        {
          figureKey: "benchLiveAppend",
          metric: "प्रत्येक नोंदीवर स्नॅपशॉटसह थेट POST /log/append",
          caveat: "फाइल-आधारित SQLite वर ५०० सलग नोंदींमध्ये CHECKPOINT_EVERY=1.",
        },
        {
          figureKey: "benchBulkAndStartup",
          metric: "१,००,०००-नोंदी बल्क लोड आणि स्टार्टअप अखंडता तपासणी",
          caveat: "बल्क लोडने (CHECKPOINT_EVERY=1000) प्रति-नोंद API स्वाक्षरी तपासणी वगळली; स्टार्टअप सर्व १ लाख पाने पुन्हा तपासतो.",
        },
      ],
    },
    standards: {
      eyebrow: "तंत्रज्ञान आणि मानके",
      title: "प्रस्थापित पारदर्शकता मानकांवर आधारित",
      lead: "कॅननिकल JSON, मर्कल पारदर्शकता लॉग आणि Ed25519 स्वाक्षऱ्यांची खुली मानके पुरावे लहान आणि स्वतंत्रपणे तपासण्यायोग्य ठेवतात.",
      stackLabel: "अंमलबजावणी संच",
      standardsLabel: "संदर्भित मानके",
      noBlockchainLine: "कोणत्याही ब्लॉकचेनची गरज नाही.",
    },
    roadmap: {
      eyebrow: "रोडमॅप",
      title: "सात प्रोटोटाइप टप्पे आणि पुढील विस्तार",
      lead: "या हॅकाथॉन रिपॉझिटरीमध्ये आज काय कार्यान्वित आहे आणि काय प्रोटोटाइपच्या कक्षेबाहेर आहे याची स्पष्ट स्थिती.",
      phases: [
        {
          phase: "टप्पा १",
          title: "क्रिप्टोग्राफिक आणि मर्कल कोअर",
          status: "प्रोटोटाइपमध्ये कार्यान्वित",
          detail: "RFC 8785-शैलीतील कॅननिकल JSON, १६-बाइट सॉल्टेड SHA-256 कमिटमेंट, RFC 6962/9162 पुरावे आणि चाचण्या.",
        },
        {
          phase: "टप्पा २",
          title: "ट्रस्ट लॉग आणि विभागीय जारीकर्ता सेवा",
          status: "प्रोटोटाइपमध्ये कार्यान्वित",
          detail: "स्वतंत्र FastAPI सेवा व डेटाबेस, एकत्रित नोंद+स्नॅपशॉट व्यवहार, स्टार्टअप अखंडता तपासणी आणि दुरुस्ती साखळी.",
        },
        {
          phase: "टप्पा ३",
          title: "स्वतंत्र मॉनिटर आणि डेमो हल्ला संच",
          status: "प्रोटोटाइपमध्ये कार्यान्वित",
          detail: "स्वतंत्र ऑडिटर पुरावा डेटाबेस, १० इशारा प्रकार, नागरिक-पॅकेज पडताळणी आणि DEMO_MODE नियंत्रित हल्ला सिम्युलेटर.",
        },
        {
          phase: "टप्पा ४",
          title: "ऑफलाइन टाइपस्क्रिप्ट पडताळणी व PSP1 क्यूआर",
          status: "प्रोटोटाइपमध्ये कार्यान्वित",
          detail: "पायथन-टाइपस्क्रिप्ट समतुल्यता चाचण्यांसह @noble पडताळणी, CBOR+deflate क्यूआर आणि सर्व्हिस वर्कर कॅश.",
        },
        {
          phase: "टप्पा ५",
          title: "साक्षीदार सह-स्वाक्षरी, किल्ली जीवनचक्र व १ लाख बेंचमार्क",
          status: "प्रोटोटाइपमध्ये कार्यान्वित",
          detail: "साक्षीदार w1/w2 विभाजित-दृश्य संरक्षण, निबंधक स्वाक्षरीकृत किल्ली नोंदणी/रद्द आणि १,००,००० कृत्रिम नोंदींचा बेंचमार्क.",
        },
        {
          phase: "टप्पा ६",
          title: "किल्ली विलगीकरण आणि रिलीझ स्वच्छता",
          status: "स्थानिक तपासलेले · डॉकर अतपासलेले",
          detail: "प्रति-सेवा किल्ली फोल्डर, रीड-ओनली pubkeys माउंट, कंपोज लिंटर आणि CI चाचण्या (डॉकर अद्याप लेखकांनी पूर्ण चालवलेले नाही).",
        },
        {
          phase: "टप्पा ७",
          title: "नागरिक इंटरफेस, सुलभता आणि त्रिभाषी मसुदा",
          status: "कार्यान्वित (मसुदा हिंदी/मराठी)",
          detail: "तीन-स्तरीय पडताळणी निकाल, गोपनीयता-जपणारी प्रिंट प्रत, Playwright + axe चाचण्या आणि तीन भाषांचा मसुदा इंटरफेस.",
        },
      ],
      futureTitle: "पुढील विस्तार (या प्रोटोटाइपपलीकडे)",
      futureItems: [
        "खरोखर स्वतंत्र बाह्य संस्थांद्वारे (विद्यापीठे, नागरी ऑडिटर, वैधानिक संस्था) चालवले जाणारे साक्षीदार.",
        "विभागीय किल्ली नोंदणी आणि रद्द करण्यासाठी ऑफलाइन हार्डवेअर-आधारित बहु-पक्षीय निबंधक प्रक्रिया.",
        "प्रत्यक्ष नेटवर्क विभाजनाखाली बहु-होस्ट PostgreSQL आणि कंटेनर चाचणी.",
        "हिंदी व मराठी भाषांतरांचे मूळ भाषिकांकडून पुनरावलोकन आणि W3C Verifiable Credentials 2.0 वॉलेट जोडणी.",
      ],
    },
    faq: {
      eyebrow: "नेहमीचे प्रश्न",
      title: "सामान्य प्रश्न आणि स्पष्ट उत्तरे",
      lead: "आमच्या धोका मॉडेल आणि प्रोटोटाइपच्या कक्षेवर आधारित थेट उत्तरे.",
      items: [
        {
          id: "why-not-blockchain",
          question: "ब्लॉकचेन का नाही?",
          answer:
            "Ed25519 स्नॅपशॉट आणि सह-स्वाक्षरी करणाऱ्या साक्षीदारांसह अपेंड-ओनली RFC 6962 मर्कल लॉग कोणतेही शुल्क, टोकन किंवा पीअर-टू-पीअर लेजर गुंतागुंतीशिवाय मिलिसेकंदात समावेशन आणि सुसंगतता पुरावे देतो. एकटा ब्लॉकचेन जारीकर्त्याची ओळख किंवा नोंदींची सत्यता प्रस्थापित करत नाही आणि कामकाजाची गुंतागुंत वाढवू शकतो.",
        },
        {
          id: "collusion",
          question: "जर लॉग आणि मॉनिटर यांनी संगनमत केले तर काय होईल?",
          answer:
            "कोणत्याही बाह्य निरीक्षकाने जुना स्नॅपशॉट पाहण्यापूर्वी ट्रस्ट लॉग आणि सर्व मॉनिटर व साक्षीदार एकत्र आले, तर ते न पाहिलेला इतिहास बदलू शकतात. पारदर्शकता लॉग किमान एका निष्पक्ष, स्वतंत्र मॉनिटर किंवा साक्षीदारावर अवलंबून असतात.",
        },
        {
          id: "stolen-key",
          question: "विभागाची किल्ली चोरीला गेली तर काय होईल?",
          answer:
            "जोपर्यंत चोरीची किल्ली रद्द होत नाही, तोपर्यंत तिने स्वाक्षरी केलेले रेकॉर्ड वैध स्वाक्षरी बाळगतात आणि स्वीकारले जातात — ही एक नोंदवलेली मर्यादा आहे. निबंधकाने संशयास्पद कालावधीसह key_revoke नोंदवल्यानंतर पुढील स्वाक्षऱ्या नाकारल्या जातात आणि त्या कालावधीतील नोंदी तपासणीसाठी खूण केल्या जातात.",
        },
        {
          id: "record-true",
          question: "वैध निकालाचा अर्थ रेकॉर्डमधील मजकूर खरा आहे असा होतो का?",
          answer:
            "नाही. वैध निकाल फक्त हे सिद्ध करतो की रेकॉर्डचा फिंगरप्रिंट त्या स्नॅपशॉटवर लॉगमध्ये समाविष्ट होता आणि तेव्हापासून बदललेला नाही. मजकूर वस्तुस्थितीनुसार अचूक किंवा कायदेशीरदृष्ट्या वैध असल्याचे ते सिद्ध करत नाही.",
        },
        {
          id: "prototype-scope",
          question: "हे प्रोडक्शनसाठी तयार आहे का?",
          answer:
            "नाही — प्रमाणसेतू प्रोडक्शनसाठी तयार नाही. हा कृत्रिम डेटावर इनकर्शन २०२७ साठी तयार केलेला हॅकाथॉन प्रोटोटाइप आहे, ज्यात डेमो साक्षीदार एकाच संचात चालतात आणि हिंदी/मराठी भाषांतरे मसुदा स्वरूपात आहेत.",
        },
        {
          id: "what-data",
          question: "यात कोणता डेटा वापरला आहे?",
          answer:
            "फक्त १००% कृत्रिम रेकॉर्ड (कृत्रिम महसूल, जमीन, आरटीआय उदाहरणे आणि १,००,००० कृत्रिम बेंचमार्क नोंदी). कोणताही खरा वैयक्तिक डेटा किंवा थेट सरकारी प्रणाली वापरलेली नाही, आणि सार्वजनिक लॉगमध्ये फक्त सॉल्टेड SHA-256 फिंगरप्रिंट दिसतात.",
        },
        {
          id: "work-offline",
          question: "हे ऑफलाइन चालते का?",
          answer:
            "होय. ऑनलाइन असताना एकदा /verify उघडल्यानंतर ब्राउझर पडताळणी कोड आणि स्थानिक किल्ली यादी जतन करतो, त्यानंतर इंटरनेटशिवाय क्यूआर कोड आणि .proof.json फाइल्स तपासता येतात. ऑफलाइन तपासणी नवीन दुरुस्त्या, नंतरचे किल्ली रद्द होणे किंवा नंतरचा फोर्क दाखवू शकत नाही.",
        },
        {
          id: "who-can-verify",
          question: "पडताळणी कोण करू शकतो?",
          answer:
            "ज्यांच्याकडे रेकॉर्डचा क्यूआर कोड किंवा .proof.json पॅकेज आहे अशी कोणतीही व्यक्ती — नागरिक, लिपिक, पत्रकार किंवा ऑडिटर — कोणत्याही खात्याशिवाय थेट स्वतःच्या ब्राउझरमध्ये पडताळणी करू शकते.",
        },
      ],
    },
    team: {
      eyebrow: "संघ आणि उपक्रम",
      title: "इनकर्शन २०२७ साठी निर्मित",
      orgLine: "टीम एक्सकॅलिबर, पिंपरी चिंचवड कॉलेज ऑफ इंजिनिअरिंग, पुणे.",
      trackLine: "जीडीजी डीआयटी × इनकर्शन २०२७, ग्लास वॉल ट्रॅक GW-4",
      problemTitleLabel: "समस्या विधान",
      problemTitle: "भारत ट्रस्ट लॉग: सरकारी नोंदींसाठी राष्ट्रीय पारदर्शकता लॉग",
      membersTitle: "संघ सदस्य",
    },
  },
};
