/**
 * Lightweight i18n dictionaries for /verify and the Honesty Panel.
 * NOTE: Hindi (hi) and Marathi (mr) translations are drafts and need native speaker review before production release.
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
    title: "Verify a Government Record",
    subtitle: "Check a Pramansetu proof package on your own device — works even without internet.",
    offlineBadge: "Checked on this device, no network used",
    honestyTitle: "What this check does and does not prove",
    honestyBody:
      "Proves this record was included in the log at its checkpoint and unchanged since. Does not prove the content is true. Offline checks cannot show newer corrections or revocations, or a later fork.",
    untrustedKeysWarning: "The issuer's key was not checked against a trusted list (keys came from the package itself).",
    trustedKeysBadge: "Issuer and log keys matched the local trusted list",
    scanQrTab: "Scan QR",
    uploadTab: "Upload file",
    pasteTab: "Paste text",
    verifyButton: "Check record",
    verifyAnotherButton: "Verify another",
    printResultButton: "Print result",
    printDeviceLine: "Checked with Pramansetu on the viewer's device.",
    copySummaryButton: "Copy result summary",
    summaryCopied: "Summary copied",
    miniGuide: ["1. Scan or paste", "2. We check on your device", "3. See the result"],
    checkOnlineButton: "Check online for updates (optional)",
    verifiedHeadline: "This record is in the log and has not changed since",
    caveatHeadline: "This record is in the log, with a caveat",
    failedHeadline: "We could not confirm this record",
    validBanner: "This record is in the log and has not changed since",
    invalidBanner: "We could not confirm this record",
    checks: {
      commitment: "Record fingerprint matches the logged entry",
      entry_structure: "Log entry format is valid",
      issuer_sig: "Department signature is valid",
      checkpoint_sig: "Log snapshot signature is valid",
      index_bounds: "Record position is within the log snapshot size",
      inclusion_proof: "Proof this record is in the log matches the snapshot",
      keys_trusted: "Keys match the local trusted list",
    },
    keyStatusLabel: "Department signing key status",
    keyHistoryOutdated: "Key history may be outdated (this proof is newer than your local trusted list).",
    keyStatusMeanings: {
      active_at_log_index: "Active when this record was logged (enrolled before entry, not revoked).",
      suspect_window: "Signed during a reported key-compromise window — requires department or auditor review.",
      revoked_before_entry: "Revoked before this record was logged — signature rejected.",
      not_yet_enrolled: "Not yet enrolled when this record was logged — signature rejected.",
      unknown: "The issuer's key was not checked against an indexed trusted list.",
    },
  },
  // Draft translation — needs native speaker review
  hi: {
    title: "सरकारी रिकॉर्ड सत्यापित करें",
    subtitle: "अपने डिवाइस पर प्रमाणसेतु प्रमाण पैकेज जांचें — बिना इंटरनेट के भी काम करता है।",
    offlineBadge: "इस डिवाइस पर जांचा गया, कोई नेटवर्क उपयोग नहीं हुआ",
    honestyTitle: "यह जांच क्या सिद्ध करती है और क्या नहीं",
    honestyBody:
      "यह सिद्ध करता है कि यह रिकॉर्ड चेकपॉइंट पर लॉग में शामिल था और तब से बदला नहीं गया है। यह सामग्री के सत्य होने को सिद्ध नहीं करता। ऑफ़लाइन जांच नए सुधार, निरसन या बाद के फ़ॉर्क नहीं दिखा सकती।",
    draftTranslationNote: "मसौदा अनुवाद — मूल वक्ता द्वारा समीक्षा आवश्यक है।",
    untrustedKeysWarning: "जारीकर्ता की कुंजी विश्वसनीय सूची से नहीं जांची गई (कुंजियाँ पैकेज से आई हैं)।",
    trustedKeysBadge: "कुंजियाँ स्थानीय विश्वसनीय सूची से मेल खाती हैं",
    scanQrTab: "QR स्कैन करें",
    uploadTab: "फ़ाइल अपलोड करें",
    pasteTab: "टेक्स्ट पेस्ट करें",
    verifyButton: "रिकॉर्ड जांचें",
    verifyAnotherButton: "अन्य रिकॉर्ड जांचें",
    printResultButton: "परिणाम प्रिंट करें",
    printDeviceLine: "दर्शक के डिवाइस पर प्रमाणसेतु से जांचा गया।",
    copySummaryButton: "परिणाम सारांश कॉपी करें",
    summaryCopied: "सारांश कॉपी हो गया",
    miniGuide: ["१. स्कैन या पेस्ट करें", "२. हम आपके डिवाइस पर जांचते हैं", "३. परिणाम देखें"],
    checkOnlineButton: "ऑनलाइन अपडेट जांचें (वैकल्पिक)",
    verifiedHeadline: "यह रिकॉर्ड लॉग में है और तब से बदला नहीं गया है",
    caveatHeadline: "यह रिकॉर्ड लॉग में है, लेकिन एक चेतावनी के साथ",
    failedHeadline: "हम इस रिकॉर्ड की पुष्टि नहीं कर सके",
    validBanner: "यह रिकॉर्ड लॉग में है और तब से बदला नहीं गया है",
    invalidBanner: "हम इस रिकॉर्ड की पुष्टि नहीं कर सके",
    checks: {
      commitment: "रिकॉर्ड फ़िंगरप्रिंट लॉग प्रविष्टि से मेल खाता है",
      entry_structure: "लॉग प्रविष्टि प्रारूप मान्य है",
      issuer_sig: "विभाग हस्ताक्षर मान्य है",
      checkpoint_sig: "लॉग स्नैपशॉट हस्ताक्षर मान्य है",
      index_bounds: "रिकॉर्ड स्थिति लॉग स्नैपशॉट आकार के भीतर है",
      inclusion_proof: "लॉग में शामिल होने का प्रमाण स्नैपशॉट से मेल खाता है",
      keys_trusted: "कुंजियाँ स्थानीय विश्वसनीय सूची से मेल खाती हैं",
    },
    keyStatusLabel: "विभाग हस्ताक्षर कुंजी की स्थिति",
    keyHistoryOutdated: "कुंजी इतिहास पुराना हो सकता है (पैकेज स्थानीय विश्वसनीय सूची से नया है)।",
    keyStatusMeanings: {
      active_at_log_index: "लॉग होने के समय सक्रिय थी (प्रविष्टि से पहले नामांकित, निरस्त नहीं)।",
      suspect_window: "रिपोर्ट की गई कुंजी-समझौता अवधि में हस्ताक्षरित — विभाग या ऑडिटर समीक्षा आवश्यक।",
      revoked_before_entry: "इस प्रविष्टि से पहले कुंजी निरस्त हो चुकी थी — अस्वीकृत।",
      not_yet_enrolled: "इस प्रविष्टि के समय कुंजी नामांकित नहीं थी — अस्वीकृत।",
      unknown: "जारीकर्ता की कुंजी अनुक्रमित विश्वसनीय सूची से नहीं जांची गई।",
    },
  },
  // Draft translation — needs native speaker review
  mr: {
    title: "सरकारी रेकॉर्ड पडताळा",
    subtitle: "तुमच्या डिव्हाइसवर प्रमाणसेतू पुरावा पॅकेज तपासा — इंटरनेटशिवायही चालते.",
    offlineBadge: "या डिव्हाइसवर तपासले, नेटवर्क वापरले नाही",
    honestyTitle: "ही तपासणी काय सिद्ध करते आणि काय नाही",
    honestyBody:
      "हा रेकॉर्ड चेकपॉइंटवर लॉगमध्ये समाविष्ट होता आणि तेव्हापासून बदललेला नाही हे सिद्ध होते. मजकूर खरा आहे हे सिद्ध होत नाही. ऑफलाइन तपासणी नवीन दुरुस्त्या, रद्द करणे किंवा नंतरचा फोर्क दाखवू शकत नाही.",
    draftTranslationNote: "मसुदा भाषांतर — मूळ भाषिकाच्या पुनरावलोकनाची आवश्यकता आहे.",
    untrustedKeysWarning: "जारीकर्त्याची किल्ली विश्वासार्ह यादीशी तपासलेली नाही (किल्ल्या पॅकेजमधून आल्या आहेत).",
    trustedKeysBadge: "किल्ल्या स्थानिक विश्वासार्ह यादीशी जुळल्या",
    scanQrTab: "QR स्कॅन करा",
    uploadTab: "फाइल अपलोड करा",
    pasteTab: "मजकूर पेस्ट करा",
    verifyButton: "रेकॉर्ड तपासा",
    verifyAnotherButton: "दुसरा रेकॉर्ड तपासा",
    printResultButton: "निकाल प्रिंट करा",
    printDeviceLine: "पाहणाऱ्याच्या डिव्हाइसवर प्रमाणसेतूने तपासले.",
    copySummaryButton: "निकालाचा सारांश कॉपी करा",
    summaryCopied: "सारांश कॉपी झाला",
    miniGuide: ["१. स्कॅन किंवा पेस्ट करा", "२. आम्ही तुमच्या डिव्हाइसवर तपासतो", "३. निकाल पहा"],
    checkOnlineButton: "ऑनलाइन अद्यतने तपासा (ऐच्छिक)",
    verifiedHeadline: "हा रेकॉर्ड लॉगमध्ये आहे आणि तेव्हापासून बदललेला नाही",
    caveatHeadline: "हा रेकॉर्ड लॉगमध्ये आहे, परंतु एका सूचनेसह",
    failedHeadline: "आम्ही या रेकॉर्डची खात्री करू शकलो नाही",
    validBanner: "हा रेकॉर्ड लॉगमध्ये आहे आणि तेव्हापासून बदललेला नाही",
    invalidBanner: "आम्ही या रेकॉर्डची खात्री करू शकलो नाही",
    checks: {
      commitment: "रेकॉर्ड फिंगरप्रिंट लॉग नोंदीशी जुळतो",
      entry_structure: "लॉग नोंद स्वरूप वैध आहे",
      issuer_sig: "विभाग स्वाक्षरी वैध आहे",
      checkpoint_sig: "लॉग स्नॅपशॉट स्वाक्षरी वैध आहे",
      index_bounds: "नोंद स्थान लॉग स्नॅपशॉट आकाराच्या आत आहे",
      inclusion_proof: "लॉगमध्ये समाविष्ट असल्याचा पुरावा स्नॅपशॉटशी जुळतो",
      keys_trusted: "किल्ल्या स्थानिक विश्वासार्ह यादीशी जुळतात",
    },
    keyStatusLabel: "विभाग स्वाक्षरी किल्लीची स्थिती",
    keyHistoryOutdated: "किल्ली इतिहास जुना असू शकतो (पॅकेज स्थानिक विश्वासार्ह यादीपेक्षा नवीन आहे).",
    keyStatusMeanings: {
      active_at_log_index: "नोंद होताना सक्रिय होती (नोंदीपूर्वी नोंदणीकृत, रद्द नाही).",
      suspect_window: "तडजोड झालेल्या कालावधीत स्वाक्षरी — विभाग किंवा ऑडिटर पुनरावलोकन आवश्यक.",
      revoked_before_entry: "या नोंदीपूर्वी किल्ली रद्द झाली होती — नाकारले.",
      not_yet_enrolled: "या नोंदीच्या वेळी किल्ली नोंदणीकृत नव्हती — नाकारले.",
      unknown: "जारीकर्त्याची किल्ली अनुक्रमित विश्वासार्ह यादीशी तपासलेली नाही.",
    },
  },
};

export interface HomeTranslations {
  heroHeadline: string;
  heroSubtitle: string;
  verifyCta: string;
  howItWorksCta: string;
  trustFacts: [string, string, string];
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  steps: Array<{ title: string; body: string }>;
  liveSummaryTitle: string;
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
    heroHeadline: "Check that a government record has not been changed",
    heroSubtitle:
      "See whether an official record matches its public append-only log entry and has remained unchanged since it was logged.",
    verifyCta: "Verify a record",
    howItWorksCta: "How it works",
    trustFacts: [
      "Checked on your device",
      "No personal data in the public log",
      "Works offline",
    ],
    howItWorksTitle: "How Pramansetu works",
    howItWorksSubtitle:
      "Four simple steps connect each issued record to independent public checks.",
    steps: [
      {
        title: "1. Sign",
        body: "The issuing department signs the record's salted fingerprint with its registered key.",
      },
      {
        title: "2. Log",
        body: "The signed fingerprint is appended to the tamper-evident public log and sealed in a snapshot.",
      },
      {
        title: "3. Watch",
        body: "An independent monitor and witnesses check that the log only grows and matches department records.",
      },
      {
        title: "4. Verify",
        body: "Anyone can check a record's proof file or QR code on their own device, even without internet.",
      },
    ],
    liveSummaryTitle: "Public Transparency Log",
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
    heroHeadline: "जांचें कि कोई सरकारी रिकॉर्ड बदला नहीं गया है",
    heroSubtitle:
      "देखें कि क्या कोई आधिकारिक रिकॉर्ड सार्वजनिक अपेंड-ओनली लॉग प्रविष्टि से मेल खाता है और लॉग होने के बाद से अपरिवर्तित है।",
    verifyCta: "रिकॉर्ड जांचें",
    howItWorksCta: "यह कैसे काम करता है",
    trustFacts: [
      "आपके डिवाइस पर जांच",
      "सार्वजनिक लॉग में कोई व्यक्तिगत डेटा नहीं",
      "ऑफ़लाइन काम करता है",
    ],
    howItWorksTitle: "प्रमाणसेतु कैसे काम करता है",
    howItWorksSubtitle:
      "चार सरल चरण प्रत्येक जारी किए गए रिकॉर्ड को स्वतंत्र सार्वजनिक जांच से जोड़ते हैं।",
    steps: [
      {
        title: "१. हस्ताक्षर",
        body: "जारीकर्ता विभाग अपनी पंजीकृत कुंजी से रिकॉर्ड के सॉल्टेड फ़िंगरप्रिंट पर हस्ताक्षर करता है।",
      },
      {
        title: "२. लॉग",
        body: "हस्ताक्षरित फ़िंगरप्रिंट को सार्वजनिक लॉग में जोड़ा जाता है और एक स्नैपशॉट में सील किया जाता है।",
      },
      {
        title: "३. निगरानी",
        body: "एक स्वतंत्र मॉनिटर और गवाह जांचते हैं कि लॉग केवल आगे बढ़ता है और विभागीय रिकॉर्ड से मेल खाता है।",
      },
      {
        title: "४. सत्यापन",
        body: "कोई भी व्यक्ति अपने डिवाइस पर बिना इंटरनेट के भी प्रमाण फ़ाइल या क्यूआर कोड से जांच कर सकता है।",
      },
    ],
    liveSummaryTitle: "सार्वजनिक पारदर्शिता लॉग",
    entriesLoggedLabel: "लॉग की गई प्रविष्टियाँ",
    latestSnapshotLabel: "नवीनतम लॉग स्नैपशॉट",
    snapshotSigLabel: "स्नैपशॉट हस्ताक्षर",
    openAlertsLabel: "खुली ऑडिटर चेतावनियाँ",
    activityTitle: "विभाग के अनुसार गतिविधि",
    recentEntriesTitle: "हालिया लॉग प्रविष्टियाँ",
    recentEntriesNote: "केवल रिकॉर्ड फ़िंगरप्रिंट के शुरुआती अक्षर दिखाए जा रहे हैं (गोपनीयता-सुरक्षित)।",
    draftNote: "मसौदा अनुवाद — मूल वक्ता द्वारा समीक्षा आवश्यक है।",
  },
  // Draft translation — needs native speaker review
  mr: {
    heroHeadline: "सरकारी रेकॉर्ड बदललेला नाही याची खात्री करा",
    heroSubtitle:
      "अधिकृत रेकॉर्ड सार्वजनिक लॉग नोंदीशी जुळतो का आणि नोंद झाल्यापासून त्यात बदल झालेला नाही का ते पहा.",
    verifyCta: "रेकॉर्ड तपासा",
    howItWorksCta: "हे कसे कार्य करते",
    trustFacts: [
      "तुमच्या डिव्हाइसवर तपासणी",
      "सार्वजनिक लॉगमध्ये वैयक्तिक माहिती नाही",
      "ऑफलाइन कार्य करते",
    ],
    howItWorksTitle: "प्रमाणसेतू कसे कार्य करते",
    howItWorksSubtitle:
      "चार सोपे टप्पे प्रत्येक जारी केलेल्या रेकॉर्डला स्वतंत्र सार्वजनिक तपासणीशी जोडतात।",
    steps: [
      {
        title: "१. स्वाक्षरी",
        body: "जारी करणारा विभाग आपल्या नोंदणीकृत किल्लीने रेकॉर्डच्या फिंगरप्रिंटवर स्वाक्षरी करतो.",
      },
      {
        title: "२. लॉग",
        body: "स्वाक्षरी केलेला फिंगरप्रिंट सार्वजनिक लॉगमध्ये जोडला जातो आणि स्नॅपशॉटमध्ये बंद केला जातो.",
      },
      {
        title: "३. देखरेख",
        body: "स्वतंत्र मॉनिटर आणि साक्षीदार लॉग फक्त वाढतो आणि विभागीय नोंदींशी जुळतो याची तपासणी करतात.",
      },
      {
        title: "४. पडताळणी",
        body: "कोणीही इंटरनेटशिवाय आपल्या डिव्हाइसवर पुरावा फाइल किंवा क्यूआर कोड तपासू शकतो.",
      },
    ],
    liveSummaryTitle: "सार्वजनिक पारदर्शकता लॉग",
    entriesLoggedLabel: "नोंदवलेल्या नोंदी",
    latestSnapshotLabel: "ताजा लॉग स्नॅपशॉट",
    snapshotSigLabel: "स्नॅपशॉट स्वाक्षरी",
    openAlertsLabel: "खुले ऑडिटर इशारे",
    activityTitle: "विभागानुसार नोंदणी",
    recentEntriesTitle: "अलीकडील लॉग नोंदी",
    recentEntriesNote: "फक्त रेकॉर्ड फिंगरप्रिंटचे सुरुवातीचे अक्षर दाखवले आहेत (गोपनीयता-सुरक्षित).",
    draftNote: "मसुदा भाषांतर — मूळ भाषिकाच्या पुनरावलोकनाची आवश्यकता आहे.",
  },
};

export const SHELL_I18N: Record<Lang, { footerHonesty: string; footerSynthetic: string }> = {
  en: {
    footerHonesty:
      "Pramansetu proves a record was logged and unchanged; it does not prove the contents are true.",
    footerSynthetic: "Synthetic data only — Incursion 2027 (Bharat Trust Log).",
  },
  // Draft translation — needs native speaker review
  hi: {
    footerHonesty:
      "प्रमाणसेतु यह सिद्ध करता है कि रिकॉर्ड लॉग किया गया था और अपरिवर्तित है; यह सामग्री के सत्य होने को सिद्ध नहीं करता।",
    footerSynthetic: "केवल कृत्रिम डेटा — भारत ट्रस्ट लॉग।",
  },
  // Draft translation — needs native speaker review
  mr: {
    footerHonesty:
      "प्रमाणसेतू रेकॉर्ड लॉग झाला होता आणि बदललेला नाही हे सिद्ध करते; मजकूर खरा आहे हे सिद्ध करत नाही.",
    footerSynthetic: "फक्त कृत्रिम डेटा — भारत ट्रस्ट लॉग.",
  },
};
