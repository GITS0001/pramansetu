/**
 * Translations (EN / HI / MR) for shared shell elements, /how-it-works, /log, /verify, and /tree.
 * Hindi (hi) and Marathi (mr) translations are drafts for prototype review.
 */

import type { Lang } from "./i18n";

export const COMMON_SHELL_I18N: Record<
  Lang,
  {
    skipToMain: string;
    offlineStrong: string;
    offlineBeforeLink: string;
    offlineLinkText: string;
    offlineAfterLink: string;
    notFoundStamp: string;
    notFoundTitle: string;
    notFoundBody: string;
    notFoundHome: string;
    notFoundVerify: string;
    errorEyebrow: string;
    errorTitle: string;
    errorBody: string;
    errorRetry: string;
    errorHome: string;
  }
> = {
  en: {
    skipToMain: "Skip to main content",
    offlineStrong: "You are offline.",
    offlineBeforeLink: "Live dashboards are paused, but ",
    offlineLinkText: "Citizen Verification (/verify)",
    offlineAfterLink: " still works on this device.",
    notFoundStamp: "NOT IN REGISTER",
    notFoundTitle: "We could not find that page in the register",
    notFoundBody:
      "The address may have been mistyped or moved. You can return to the Pramansetu home page or go straight to the record verifier.",
    notFoundHome: "Back to home",
    notFoundVerify: "Verify a record",
    errorEyebrow: "Something went wrong",
    errorTitle: "This page could not load",
    errorBody:
      "An unexpected error occurred in the browser. No real records were affected. You can retry or return to the home page.",
    errorRetry: "Try again",
    errorHome: "Go home",
  },
  hi: {
    skipToMain: "मुख्य सामग्री पर जाएँ",
    offlineStrong: "आप ऑफ़लाइन हैं।",
    offlineBeforeLink: "लाइव डैशबोर्ड रुके हुए हैं, लेकिन ",
    offlineLinkText: "नागरिक सत्यापन (/verify)",
    offlineAfterLink: " अभी भी इस डिवाइस पर काम करता है।",
    notFoundStamp: "रजिस्टर में नहीं",
    notFoundTitle: "यह पृष्ठ रजिस्टर में नहीं मिला",
    notFoundBody:
      "हो सकता है पता गलत टाइप हुआ हो या पृष्ठ हटा दिया गया हो। आप प्रमाणसेतु मुख्य पृष्ठ पर लौट सकते हैं या सीधे रिकॉर्ड वेरिफायर पर जा सकते हैं।",
    notFoundHome: "मुख्य पृष्ठ पर लौटें",
    notFoundVerify: "रिकॉर्ड जांचें",
    errorEyebrow: "कुछ गड़बड़ हुई",
    errorTitle: "यह पृष्ठ लोड नहीं हो सका",
    errorBody:
      "ब्राउज़र में एक अप्रत्याशित त्रुटि हुई। कोई वास्तविक रिकॉर्ड प्रभावित नहीं हुआ है। आप पुनः प्रयास कर सकते हैं या मुख्य पृष्ठ पर लौट सकते हैं।",
    errorRetry: "पुनः प्रयास करें",
    errorHome: "मुख्य पृष्ठ",
  },
  mr: {
    skipToMain: "मुख्य मजकुरावर जा",
    offlineStrong: "तुम्ही ऑफलाइन आहात.",
    offlineBeforeLink: "लाइव्ह डॅशबोर्ड थांबलेले आहेत, पण ",
    offlineLinkText: "नागरिक पडताळणी (/verify)",
    offlineAfterLink: " या डिव्हाइसवर अजूनही चालते.",
    notFoundStamp: "रजिस्टरमध्ये नाही",
    notFoundTitle: "हे पृष्ठ रजिस्टरमध्ये सापडले नाही",
    notFoundBody:
      "पत्ता चुकीचा टाइप केला असावा किंवा पृष्ठ हलवले असावे. तुम्ही प्रमाणसेतू मुख्यपृष्ठावर परत जाऊ शकता किंवा थेट रेकॉर्ड पडताळणी उघडू शकता.",
    notFoundHome: "मुख्यपृष्ठावर जा",
    notFoundVerify: "रेकॉर्ड तपासा",
    errorEyebrow: "काहीतरी चूक झाली",
    errorTitle: "हे पृष्ठ लोड होऊ शकले नाही",
    errorBody:
      "ब्राउझरमध्ये अनपेक्षित त्रुटी आली. कोणत्याही खऱ्या नोंदींवर परिणाम झालेला नाही. तुम्ही पुन्हा प्रयत्न करू शकता किंवा मुख्यपृष्ठावर जाऊ शकता.",
    errorRetry: "पुन्हा प्रयत्न करा",
    errorHome: "मुख्यपृष्ठ",
  },
};

export const HOW_IT_WORKS_I18N: Record<
  Lang,
  {
    eyebrow: string;
    stamp: string;
    title: string;
    lead: string;
    flowchartTitle: string;
    flowchartLead: string;
    threeStepsTitle: string;
    steps: [
      { title: string; description: string },
      { title: string; description: string },
      { title: string; description: string },
    ];
    merkleTitle: string;
    merkleLeadBefore: string;
    merkleLeadStrong: string;
    merkleLeadAfter: string;
    merkleRegionAria: string;
    merkleSvgAria: string;
    svgHeadTitle: string;
    svgSibling2: string;
    svgComputed: string;
    svgEntryPrefix: string;
    svgNotNeeded: string;
    svgSibling1: string;
    svgYourRecord: string;
    merkleCaption: string;
    glossaryTitle: string;
    glossary: Array<{ term: string; plain: string }>;
    ctaTitle: string;
    ctaBody: string;
    ctaVerify: string;
    ctaLog: string;
  }
> = {
  en: {
    eyebrow: "Plain-language guide · Bharat Trust Log",
    stamp: "PUBLIC REGISTER",
    title: "How Pramansetu makes tampering visible",
    lead: "Today, most government portals ask you to trust whatever their database currently returns. Pramansetu borrows the idea behind Certificate Transparency: every issued record leaves a permanent, privacy-safe fingerprint in an open register that nobody can quietly edit later.",
    flowchartTitle: "End-to-end flowchart: how Pramansetu works",
    flowchartLead:
      "Follow a single record from the issuing department to a citizen's device. Toggle between the normal path and a tampering attempt to see exactly where fraud gets caught.",
    threeStepsTitle: "Three steps from office desk to citizen check",
    steps: [
      {
        title: "Publish a salted hash",
        description:
          "The issuing office combines the record with a random salt, computes its SHA-256 hash, signs that hash with its registered Ed25519 key, and hands the citizen the record plus proof package.",
      },
      {
        title: "Seal into the Merkle tree",
        description:
          "The public log appends the signed hash as a new leaf in a binary hash tree and publishes a signed log head. Independent witnesses verify that the new tree cleanly extends yesterday's tree.",
      },
      {
        title: "Verify anywhere, even offline",
        description:
          "A citizen, journalist, or auditor checks the short inclusion proof against the signed log head in milliseconds — confirming the record existed at that snapshot and has not changed since.",
      },
    ],
    merkleTitle: "Inside a Merkle inclusion proof",
    merkleLeadBefore: "To verify ",
    merkleLeadStrong: "Entry #0017 (Land record · Pune)",
    merkleLeadAfter:
      ", your browser does not need entries #0014, #0015, or #0016 in full. It only combines your record hash with two highlighted sibling hashes along the path up to the signed log head.",
    merkleRegionAria: "Merkle tree diagram showing a record, its sibling proof path, and the public log head",
    merkleSvgAria: "Binary hash tree connecting Entry #0017 and two proof hashes up to Log Head #0018",
    svgHeadTitle: "Public Log Head (#0018 · Signed)",
    svgSibling2: "Proof sibling #2 (supplied)",
    svgComputed: "Computed branch hash",
    svgEntryPrefix: "Entry",
    svgNotNeeded: "Not needed to check #17",
    svgSibling1: "Proof sibling #1",
    svgYourRecord: "Your Record (#0017)",
    merkleCaption:
      "Green boxes show your record and the hashes your browser computes; warm amber boxes show the two sibling hashes supplied in the inclusion proof.",
    glossaryTitle: "Plain-language glossary",
    glossary: [
      {
        term: "Hash (record fingerprint)",
        plain:
          "A fixed 64-character summary produced from a record and a random secret salt. Changing even one digit of the record produces a completely different hash, while the hash alone reveals none of the citizen's private details.",
      },
      {
        term: "Append-only log & log head",
        plain:
          "A public register where new record hashes can only be added at the end. Every time the log updates, it signs a 'log head' — a single root hash summarizing the entire history up to that moment.",
      },
      {
        term: "Merkle inclusion proof",
        plain:
          "A short list of partner hashes from the tree that lets your phone or laptop recompute the signed log head from your record alone, without downloading the rest of the database.",
      },
      {
        term: "Independent monitor & witnesses",
        plain:
          "Separate watchdog services that store earlier log heads and co-sign consistent updates. If anyone tries to rewrite an old record or show two different histories, the mismatch becomes public cryptographic evidence.",
      },
    ],
    ctaTitle: "Try verifying a record or exploring the register",
    ctaBody:
      "Remember: a valid proof confirms that a record was logged at a specific snapshot and never altered afterward — it does not prove that the statement written inside the record is factually true.",
    ctaVerify: "Verify a record",
    ctaLog: "Open log explorer",
  },
  hi: {
    eyebrow: "सरल मार्गदर्शिका · भारत ट्रस्ट लॉग",
    stamp: "सार्वजनिक रजिस्टर",
    title: "प्रमाणसेतु छेड़छाड़ को कैसे दृश्यमान बनाता है",
    lead: "आज अधिकांश सरकारी पोर्टल आपसे उनके डेटाबेस पर आँख बंद कर भरोसा करने को कहते हैं। प्रमाणसेतु सर्टिफ़िकेट ट्रांसपेरेंसी की तरह काम करता है: जारी किया गया प्रत्येक रिकॉर्ड एक खुले रजिस्टर में स्थायी, गोपनीयता-सुरक्षित फ़िंगरप्रिंट छोड़ता है जिसे कोई चुपचाप बदल नहीं सकता।",
    flowchartTitle: "एंड-टू-एंड फ़्लोचार्ट: प्रमाणसेतु कैसे काम करता है",
    flowchartLead:
      "जारीकर्ता विभाग से नागरिक के डिवाइस तक एक रिकॉर्ड का सफ़र देखें। सामान्य प्रक्रिया और छेड़छाड़ के प्रयास के बीच स्विच करके देखें कि धोखाधड़ी कहाँ पकड़ी जाती है।",
    threeStepsTitle: "कार्यालय से नागरिक जांच तक तीन चरण",
    steps: [
      {
        title: "सॉल्टेड हैश प्रकाशित करें",
        description:
          "जारीकर्ता कार्यालय रिकॉर्ड को एक रैंडम सॉल्ट के साथ जोड़कर उसका SHA-256 हैश निकालता है, पंजीकृत Ed25519 कुंजी से हस्ताक्षर करता है, और नागरिक को रिकॉर्ड तथा प्रमाण पैकेज देता है।",
      },
      {
        title: "मर्कल ट्री में सील करें",
        description:
          "सार्वजनिक लॉग हस्ताक्षरित हैश को बाइनरी हैश ट्री में नई पत्ती के रूप में जोड़ता है और हस्ताक्षरित लॉग हेड जारी करता है। स्वतंत्र विटनेस पुष्टि करते हैं कि नया ट्री पुराने ट्री का सही विस्तार है।",
      },
      {
        title: "कहीं भी जांचें, ऑफ़लाइन भी",
        description:
          "नागरिक, पत्रकार या ऑडिटर मिलीसेकंड में हस्ताक्षरित लॉग हेड के विरुद्ध छोटे इनक्लूज़न प्रूफ़ की जांच कर सकते हैं — जिससे पुष्टि होती है कि रिकॉर्ड उस स्नैपशॉट में था और बदला नहीं गया।",
      },
    ],
    merkleTitle: "मर्कल इनक्लूज़न प्रूफ़ के अंदर क्या होता है",
    merkleLeadBefore: "",
    merkleLeadStrong: "प्रविष्टि #0017 (भूमि रिकॉर्ड · पुणे)",
    merkleLeadAfter:
      " की पुष्टि के लिए आपके ब्राउज़र को #0014, #0015 या #0016 के पूरे डेटा की ज़रूरत नहीं होती। यह केवल आपके रिकॉर्ड हैश को दो सिबलिंग हैश के साथ जोड़कर हस्ताक्षरित लॉग हेड तक पहुँचता है।",
    merkleRegionAria: "रिकॉर्ड, सिबलिंग प्रमाण पथ और सार्वजनिक लॉग हेड दिखाने वाला मर्कल ट्री आरेख",
    merkleSvgAria: "प्रविष्टि #0017 और दो प्रूफ़ हैश को लॉग हेड #0018 से जोड़ने वाला बाइनरी हैश ट्री",
    svgHeadTitle: "सार्वजनिक लॉग हेड (#0018 · हस्ताक्षरित)",
    svgSibling2: "प्रूफ़ सिबलिंग #2 (प्रदत्त)",
    svgComputed: "गणना किया गया शाखा हैश",
    svgEntryPrefix: "प्रविष्टि",
    svgNotNeeded: "#17 की जांच के लिए अनावश्यक",
    svgSibling1: "प्रूफ़ सिबलिंग #1",
    svgYourRecord: "आपका रिकॉर्ड (#0017)",
    merkleCaption:
      "हरे बॉक्स आपका रिकॉर्ड और ब्राउज़र द्वारा गणना किए गए हैश दिखाते हैं; एम्बर बॉक्स इनक्लूज़न प्रूफ़ में दिए गए दो सिबलिंग हैश दिखाते हैं।",
    glossaryTitle: "सरल शब्दावली",
    glossary: [
      {
        term: "हैश (रिकॉर्ड फ़िंगरप्रिंट)",
        plain:
          "रिकॉर्ड और रैंडम गुप्त सॉल्ट से बना 64-अक्षर का सारांश। रिकॉर्ड का एक भी अंक बदलने पर हैश पूरी तरह बदल जाता है, जबकि अकेले हैश से नागरिक की निजी जानकारी नहीं दिखती।",
      },
      {
        term: "अपेंड-ओनली लॉग और लॉग हेड",
        plain:
          "ऐसा सार्वजनिक रजिस्टर जिसमें नए हैश केवल अंत में जोड़े जा सकते हैं। हर अपडेट पर लॉग एक 'लॉग हेड' साइन करता है — जो उस क्षण तक के पूरे इतिहास का एक रूट हैश होता है।",
      },
      {
        term: "मर्कल इनक्लूज़न प्रूफ़",
        plain:
          "ट्री के सहयोगी हैश की एक छोटी सूची, जिससे आपका फ़ोन या लैपटॉप पूरा डेटाबेस डाउनलोड किए बिना अकेले आपके रिकॉर्ड से हस्ताक्षरित लॉग हेड की गणना कर सकता है।",
      },
      {
        term: "स्वतंत्र मॉनिटर और विटनेस",
        plain:
          "अलग निगरानी सेवाएँ जो पुराने लॉग हेड सहेजती हैं और संगत अपडेट पर सह-हस्ताक्षर करती हैं। यदि कोई पुराना रिकॉर्ड बदले या दो अलग इतिहास दिखाए, तो असमानता सार्वजनिक प्रमाण बन जाती है।",
      },
    ],
    ctaTitle: "रिकॉर्ड सत्यापित करें या रजिस्टर देखें",
    ctaBody:
      "याद रखें: मान्य प्रमाण केवल यह पुष्टि करता है कि रिकॉर्ड एक निश्चित स्नैपशॉट पर लॉग किया गया था और बाद में बदला नहीं गया — यह रिकॉर्ड के अंदर लिखी बात की तथ्यात्मक सत्यता सिद्ध नहीं करता।",
    ctaVerify: "रिकॉर्ड जांचें",
    ctaLog: "लॉग एक्सप्लोरर खोलें",
  },
  mr: {
    eyebrow: "सोप्या भाषेतील मार्गदर्शक · भारत ट्रस्ट लॉग",
    stamp: "सार्वजनिक रजिस्टर",
    title: "प्रमाणसेतू छेडछाड कशी उघडकीस आणतो",
    lead: "आज बहुतेक सरकारी पोर्टल त्यांच्या डेटाबेसवर आंधळा विश्वास ठेवण्यास सांगतात. प्रमाणसेतू सर्टिफिकेट ट्रान्सपरन्सीची कल्पना वापरतो: जारी केलेली प्रत्येक नोंद खुल्या रजिस्टरमध्ये कायमचा, गोपनीयता-सुरक्षित फिंगरप्रिंट ठेवते जो कोणीही गुपचूप बदलू शकत नाही.",
    flowchartTitle: "एंड-टू-एंड फ्लोचार्ट: प्रमाणसेतू कसे कार्य करते",
    flowchartLead:
      "जारीकर्ता विभागापासून नागरिकाच्या डिव्हाइसपर्यंत एका नोंदीचा प्रवास पहा. सामान्य मार्ग आणि छेडछाडीचा प्रयत्न यामध्ये बदल करून फसवणूक कोठे पकडली जाते ते पहा.",
    threeStepsTitle: "कार्यालयापासून नागरिक तपासणीपर्यंत तीन टप्पे",
    steps: [
      {
        title: "सॉल्टेड हॅश प्रकाशित करा",
        description:
          "जारीकर्ता कार्यालय नोंदीसोबत रँडम सॉल्ट जोडून SHA-256 हॅश तयार करते, नोंदणीकृत Ed25519 किल्लीने स्वाक्षरी करते आणि नागरिकाला नोंद व पुरावा पॅकेज देते.",
      },
      {
        title: "मर्कल ट्रीमध्ये सील करा",
        description:
          "सार्वजनिक लॉग स्वाक्षरीकृत हॅश बायनरी हॅश ट्रीमध्ये नवीन पान म्हणून जोडतो आणि स्वाक्षरीकृत लॉग हेड प्रसिद्ध करतो. स्वतंत्र विटनेस नवीन ट्री जुन्या ट्रीचा योग्य विस्तार असल्याचे तपासतात.",
      },
      {
        title: "कुठेही तपासा, ऑफलाइनही",
        description:
          "नागरिक, पत्रकार किंवा ऑडिटर मिलीसेकंदांत स्वाक्षरीकृत लॉग हेडशी छोटा इन्क्लूजन पुरावा तपासतात — नोंद त्या स्नॅपशॉटमध्ये होती आणि तेव्हापासून बदललेली नाही याची खात्री होते.",
      },
    ],
    merkleTitle: "मर्कल इन्क्लूजन पुराव्याच्या आत काय असते",
    merkleLeadBefore: "",
    merkleLeadStrong: "नोंद #0017 (भूमी नोंद · पुणे)",
    merkleLeadAfter:
      " तपासण्यासाठी तुमच्या ब्राउझरला #0014, #0015 किंवा #0016 च्या पूर्ण डेटाची गरज नसते. ते फक्त तुमचा रेकॉर्ड हॅश आणि दोन सिबलिंग हॅश एकत्र करून स्वाक्षरीकृत लॉग हेडपर्यंत पोहोचते.",
    merkleRegionAria: "नोंद, सिबलिंग पुरावा मार्ग आणि सार्वजनिक लॉग हेड दाखवणारा मर्कल ट्री आराखडा",
    merkleSvgAria: "नोंद #0017 आणि दोन पुरावा हॅश यांना लॉग हेड #0018 शी जोडणारा बायनरी हॅश ट्री",
    svgHeadTitle: "सार्वजनिक लॉग हेड (#0018 · स्वाक्षरीकृत)",
    svgSibling2: "पुरावा सिबलिंग #2 (दिलेले)",
    svgComputed: "मोजलेला शाखा हॅश",
    svgEntryPrefix: "नोंद",
    svgNotNeeded: "#17 तपासण्यासाठी आवश्यक नाही",
    svgSibling1: "पुरावा सिबलिंग #1",
    svgYourRecord: "तुमची नोंद (#0017)",
    merkleCaption:
      "हिरवे बॉक्स तुमची नोंद आणि ब्राउझरने मोजलेले हॅश दाखवतात; अँबर बॉक्स इन्क्लूजन पुराव्यात दिलेले दोन सिबलिंग हॅश दाखवतात.",
    glossaryTitle: "सोप्या भाषेतील शब्दकोश",
    glossary: [
      {
        term: "हॅश (रेकॉर्ड फिंगरप्रिंट)",
        plain:
          "नोंद आणि रँडम गुप्त सॉल्टपासून तयार झालेला ६४-अक्षरी सारांश. नोंदीतील एकही अंक बदलल्यास हॅश पूर्णपणे बदलतो, तर फक्त हॅशवरून नागरिकाची वैयक्तिक माहिती कळत नाही.",
      },
      {
        term: "अपेंड-ओनली लॉग आणि लॉग हेड",
        plain:
          "असे सार्वजनिक रजिस्टर ज्यात नवीन हॅश फक्त शेवटी जोडता येतात. प्रत्येक अपडेटला लॉग 'लॉग हेड' साइन करतो — जो त्या क्षणापर्यंतच्या संपूर्ण इतिहासाचा एक रूट हॅश असतो.",
      },
      {
        term: "मर्कल इन्क्लूजन पुरावा",
        plain:
          "ट्रीमधील सहकारी हॅशची छोटी यादी, ज्यामुळे तुमचा फोन किंवा लॅपटॉप पूर्ण डेटाबेस डाउनलोड न करता फक्त तुमच्या नोंदीवरून स्वाक्षरीकृत लॉग हेड पुन्हा मोजू शकतो.",
      },
      {
        term: "स्वतंत्र मॉनिटर आणि विटनेस",
        plain:
          "वेगळ्या देखरेख सेवा ज्या जुने लॉग हेड साठवतात आणि सुसंगत अपडेट्सवर सह-स्वाक्षरी करतात. कोणीही जुनी नोंद बदलण्याचा किंवा दोन वेगळे इतिहास दाखवण्याचा प्रयत्न केल्यास विसंगती सार्वजनिक पुरावा बनते.",
      },
    ],
    ctaTitle: "नोंद पडताळून पहा किंवा रजिस्टर एक्सप्लोर करा",
    ctaBody:
      "लक्षात ठेवा: वैध पुरावा फक्त हे सिद्ध करतो की नोंद एका विशिष्ट स्नॅपशॉटवर लॉग झाली होती आणि नंतर बदलली गेली नाही — तो नोंदीतील मजकूर खरा असल्याचे सिद्ध करत नाही.",
    ctaVerify: "रेकॉर्ड तपासा",
    ctaLog: "लॉग एक्सप्लोरर उघडा",
  },
};

export const LOG_EXPLORER_I18N: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    lead: string;
    verifyCta: string;
    logHeadAria: string;
    logHeadTitle: string;
    connectedLive: string;
    sampleSnapshot: string;
    stampLogged: string;
    registerSize: string;
    entriesWord: string;
    rootHash: string;
    lastUpdated: string;
    loggedEntriesPrefix: string;
    filterDeptAria: string;
    depts: { all: string; revenue: string; land: string; rti: string };
    searchLabel: string;
    searchPlaceholder: string;
    tableCaption: string;
    cols: {
      number: string;
      title: string;
      office: string;
      timestamp: string;
      hash: string;
      status: string;
      proof: string;
    };
    inspect: string;
    inspectProofArrow: string;
    pageWord: string;
    ofWord: string;
    previous: string;
    next: string;
    drawerAriaPrefix: string;
    closeDrawerAria: string;
    drawerDescriptionBefore: string;
    drawerDescriptionMid: string;
    drawerDescriptionAfter: string;
    loadingProof: string;
    openFullVerifier: string;
    closeDrawer: string;
    statusTags: { verified: string; notFound: string; recorded: string };
    proofList: {
      step1: string;
      step2Prefix: string;
      siblingSingular: string;
      siblingPlural: string;
      step2Desc: string;
      singleEntry: string;
      siblingStepPrefix: string;
      siblingStepSuffix: string;
      step3: string;
    };
    verifyForm: {
      labelBase: string;
      labelDropSuffix: string;
      helper: string;
      placeholder: string;
      checking: string;
      submit: string;
      tryExample: string;
      sampleLogged: string;
      sampleMissing: string;
      verifiedInLog: string;
      entryPrefix: string;
      addedPrefix: string;
      copyProof: string;
      copiedProof: string;
      matchPrefix: string;
      matchBody: string;
      notFoundTag: string;
      notFoundTitle: string;
      notFoundWhatMeans: string;
      notFoundBodyBefore: string;
      notFoundLinkText: string;
      notFoundBodyAfter: string;
    };
  }
> = {
  en: {
    eyebrow: "Public transparency register · Privacy-safe hashes only",
    title: "Log Explorer",
    lead: "Inspect the current signed log head and browse committed record hashes. Select any row to open its Merkle inclusion proof path.",
    verifyCta: "Verify a record",
    logHeadAria: "Current log head",
    logHeadTitle: "Current Signed Log Head",
    connectedLive: "Connected to live Trust Log service",
    sampleSnapshot: "Showing sample data (synthetic offline snapshot)",
    stampLogged: "LOGGED",
    registerSize: "Register size",
    entriesWord: "entries",
    rootHash: "Root hash",
    lastUpdated: "Last updated",
    loggedEntriesPrefix: "Logged entries",
    filterDeptAria: "Filter by department",
    depts: { all: "All", revenue: "Revenue", land: "Land", rti: "RTI" },
    searchLabel: "Filter entries by number, title, office, or hash",
    searchPlaceholder: "Filter by office, #number, or hash…",
    tableCaption: "Paginated public transparency register entries",
    cols: {
      number: "Number",
      title: "Title",
      office: "Office",
      timestamp: "Timestamp",
      hash: "Hash",
      status: "Status",
      proof: "Proof",
    },
    inspect: "Inspect",
    inspectProofArrow: "Inspect proof →",
    pageWord: "Page",
    ofWord: "of",
    previous: "Previous",
    next: "Next",
    drawerAriaPrefix: "Inclusion proof details for",
    closeDrawerAria: "Close proof drawer",
    drawerDescriptionBefore: "These sibling hashes connect entry ",
    drawerDescriptionMid: " directly to signed log head ",
    drawerDescriptionAfter: ". Altering this record would break every hash step below.",
    loadingProof: "Loading inclusion proof…",
    openFullVerifier: "Open full verifier",
    closeDrawer: "Close drawer",
    statusTags: { verified: "Verified", notFound: "Not found", recorded: "Recorded" },
    proofList: {
      step1: "1. Record hash (starting leaf)",
      step2Prefix: "2. Inclusion proof path",
      siblingSingular: "sibling hash",
      siblingPlural: "sibling hashes",
      step2Desc: "Combining your record hash step by step with these sibling hashes reproduces the public log head.",
      singleEntry: "Single-entry tree (no sibling hashes needed).",
      siblingStepPrefix: "Step",
      siblingStepSuffix: "sibling",
      step3: "3. Resulting public log head root",
    },
    verifyForm: {
      labelBase: "Enter a 64-character record hash",
      labelDropSuffix: " (or drop a hash file here)",
      helper:
        "A hash is a fixed-length digital fingerprint of a record — it lets you check the public log without exposing private names or numbers.",
      placeholder: "e.g. a80bf5a9f19c949bd2d0f47f7b3cae3a9285b08dec5426297f8915c7cb959d91",
      checking: "Checking log…",
      submit: "Verify hash",
      tryExample: "Try an example:",
      sampleLogged: "Sample logged hash (#0017)",
      sampleMissing: "Unlogged hash (not found)",
      verifiedInLog: "Verified in log",
      entryPrefix: "Entry",
      addedPrefix: "Added",
      copyProof: "Copy proof",
      copiedProof: "Copied proof",
      matchPrefix: "Inclusion proof matches log head",
      matchBody:
        "This hash was recorded in the append-only register and has remained unchanged since that snapshot. (This confirms log history, not whether the underlying statement is factually true.)",
      notFoundTag: "Not found",
      notFoundTitle: "This hash is not in the current register snapshot",
      notFoundWhatMeans: 'What "not found" means:',
      notFoundBodyBefore:
        "either the document was modified after issuance (changing even one character changes its hash), the issuing office has not published it to this log head yet, or the hash was mistyped. If you have a full .proof.json file or QR code, check it in the ",
      notFoundLinkText: "full offline proof verifier",
      notFoundBodyAfter: ".",
    },
  },
  hi: {
    eyebrow: "सार्वजनिक पारदर्शिता रजिस्टर · केवल गोपनीयता-सुरक्षित हैश",
    title: "लॉग एक्सप्लोरर",
    lead: "वर्तमान हस्ताक्षरित लॉग हेड देखें और दर्ज रिकॉर्ड हैश ब्राउज़ करें। किसी भी पंक्ति पर क्लिक करके उसका मर्कल इनक्लूज़न प्रूफ़ पथ खोलें।",
    verifyCta: "रिकॉर्ड जांचें",
    logHeadAria: "वर्तमान लॉग हेड",
    logHeadTitle: "वर्तमान हस्ताक्षरित लॉग हेड",
    connectedLive: "लाइव ट्रस्ट लॉग सेवा से जुड़ा है",
    sampleSnapshot: "सैंपल डेटा दिखाया जा रहा है (सिंथेटिक ऑफ़लाइन स्नैपशॉट)",
    stampLogged: "लॉग में दर्ज",
    registerSize: "रजिस्टर आकार",
    entriesWord: "प्रविष्टियाँ",
    rootHash: "रूट हैश",
    lastUpdated: "अंतिम अपडेट",
    loggedEntriesPrefix: "लॉग की गई प्रविष्टियाँ",
    filterDeptAria: "विभाग के अनुसार फ़िल्टर करें",
    depts: { all: "सभी", revenue: "राजस्व", land: "भूमि", rti: "RTI" },
    searchLabel: "संख्या, शीर्षक, कार्यालय या हैश से फ़िल्टर करें",
    searchPlaceholder: "कार्यालय, #संख्या या हैश से खोजें…",
    tableCaption: "सार्वजनिक पारदर्शिता रजिस्टर की प्रविष्टियाँ",
    cols: {
      number: "संख्या",
      title: "शीर्षक",
      office: "कार्यालय",
      timestamp: "समय",
      hash: "हैश",
      status: "स्थिति",
      proof: "प्रमाण",
    },
    inspect: "देखें",
    inspectProofArrow: "प्रमाण देखें →",
    pageWord: "पृष्ठ",
    ofWord: "का",
    previous: "पिछला",
    next: "अगला",
    drawerAriaPrefix: "इनक्लूज़न प्रूफ़ विवरण:",
    closeDrawerAria: "प्रूफ़ पैनल बंद करें",
    drawerDescriptionBefore: "ये सिबलिंग हैश प्रविष्टि ",
    drawerDescriptionMid: " को सीधे हस्ताक्षरित लॉग हेड ",
    drawerDescriptionAfter: " से जोड़ते हैं। रिकॉर्ड बदलने पर नीचे का हर हैश चरण टूट जाएगा।",
    loadingProof: "इनक्लूज़न प्रूफ़ लोड हो रहा है…",
    openFullVerifier: "पूर्ण वेरिफायर खोलें",
    closeDrawer: "पैनल बंद करें",
    statusTags: { verified: "सत्यापित", notFound: "नहीं मिला", recorded: "दर्ज" },
    proofList: {
      step1: "1. रिकॉर्ड हैश (प्रारंभिक पत्ती)",
      step2Prefix: "2. इनक्लूज़न प्रूफ़ पथ",
      siblingSingular: "सिबलिंग हैश",
      siblingPlural: "सिबलिंग हैश",
      step2Desc: "आपके रिकॉर्ड हैश को इन सिबलिंग हैश के साथ चरणबद्ध जोड़ने पर सार्वजनिक लॉग हेड बनता है।",
      singleEntry: "एकल-प्रविष्टि ट्री (सिबलिंग हैश की आवश्यकता नहीं)।",
      siblingStepPrefix: "चरण",
      siblingStepSuffix: "सिबलिंग",
      step3: "3. परिणामी सार्वजनिक लॉग हेड रूट",
    },
    verifyForm: {
      labelBase: "64-अक्षर का रिकॉर्ड हैश दर्ज करें",
      labelDropSuffix: " (या हैश फ़ाइल यहाँ छोड़ें)",
      helper:
        "हैश रिकॉर्ड का निश्चित लंबाई वाला डिजिटल फ़िंगरप्रिंट है — यह निजी नाम या संख्या उजागर किए बिना सार्वजनिक लॉग जांचने देता है।",
      placeholder: "उदा. a80bf5a9f19c949bd2d0f47f7b3cae3a9285b08dec5426297f8915c7cb959d91",
      checking: "लॉग जांचा जा रहा है…",
      submit: "हैश जांचें",
      tryExample: "उदाहरण आज़माएँ:",
      sampleLogged: "सैंपल दर्ज हैश (#0017)",
      sampleMissing: "अन-लॉग्ड हैश (नहीं मिला)",
      verifiedInLog: "लॉग में सत्यापित",
      entryPrefix: "प्रविष्टि",
      addedPrefix: "जोड़ा गया",
      copyProof: "प्रमाण कॉपी करें",
      copiedProof: "प्रमाण कॉपी हो गया",
      matchPrefix: "इनक्लूज़न प्रूफ़ लॉग हेड से मेल खाता है",
      matchBody:
        "यह हैश अपेंड-ओनली रजिस्टर में दर्ज किया गया था और उस स्नैपशॉट के बाद से बदला नहीं गया है। (यह लॉग इतिहास की पुष्टि करता है, रिकॉर्ड की तथ्यात्मक सत्यता की नहीं।)",
      notFoundTag: "नहीं मिला",
      notFoundTitle: "यह हैश वर्तमान रजिस्टर स्नैपशॉट में नहीं है",
      notFoundWhatMeans: '"नहीं मिला" का अर्थ:',
      notFoundBodyBefore:
        "या तो दस्तावेज़ जारी होने के बाद बदला गया (एक अक्षर बदलने से भी हैश बदल जाता है), कार्यालय ने इसे अभी इस लॉग हेड में प्रकाशित नहीं किया है, या हैश गलत टाइप हुआ है। यदि आपके पास पूरी .proof.json फ़ाइल या QR कोड है, तो इसे ",
      notFoundLinkText: "पूर्ण ऑफ़लाइन प्रमाण वेरिफायर",
      notFoundBodyAfter: " में जांचें।",
    },
  },
  mr: {
    eyebrow: "सार्वजनिक पारदर्शकता रजिस्टर · फक्त गोपनीयता-सुरक्षित हॅश",
    title: "लॉग एक्सप्लोरर",
    lead: "सध्याचा स्वाक्षरीकृत लॉग हेड पहा आणि नोंदवलेले रेकॉर्ड हॅश ब्राउझ करा. मर्कल इन्क्लूजन पुरावा मार्ग पाहण्यासाठी कोणत्याही ओळीवर क्लिक करा.",
    verifyCta: "रेकॉर्ड तपासा",
    logHeadAria: "सध्याचा लॉग हेड",
    logHeadTitle: "सध्याचा स्वाक्षरीकृत लॉग हेड",
    connectedLive: "लाइव्ह ट्रस्ट लॉग सेवेशी जोडलेले",
    sampleSnapshot: "नमुना डेटा दाखवला जात आहे (सिंथेटिक ऑफलाइन स्नॅपशॉट)",
    stampLogged: "लॉगमध्ये नोंद",
    registerSize: "रजिस्टर आकार",
    entriesWord: "नोंदी",
    rootHash: "रूट हॅश",
    lastUpdated: "शेवटचे अपडेट",
    loggedEntriesPrefix: "लॉग केलेल्या नोंदी",
    filterDeptAria: "विभागानुसार फिल्टर करा",
    depts: { all: "सर्व", revenue: "महसूल", land: "भूमी", rti: "RTI" },
    searchLabel: "क्रमांक, शीर्षक, कार्यालय किंवा हॅशने फिल्टर करा",
    searchPlaceholder: "कार्यालय, #क्रमांक किंवा हॅश शोधा…",
    tableCaption: "सार्वजनिक पारदर्शकता रजिस्टरमधील नोंदी",
    cols: {
      number: "क्रमांक",
      title: "शीर्षक",
      office: "कार्यालय",
      timestamp: "वेळ",
      hash: "हॅश",
      status: "स्थिती",
      proof: "पुरावा",
    },
    inspect: "तपासा",
    inspectProofArrow: "पुरावा पहा →",
    pageWord: "पृष्ठ",
    ofWord: "पैकी",
    previous: "मागील",
    next: "पुढील",
    drawerAriaPrefix: "इन्क्लूजन पुरावा तपशील:",
    closeDrawerAria: "पुरावा पॅनेल बंद करा",
    drawerDescriptionBefore: "हे सिबलिंग हॅश नोंद ",
    drawerDescriptionMid: " ला थेट स्वाक्षरीकृत लॉग हेड ",
    drawerDescriptionAfter: " शी जोडतात. नोंद बदलल्यास खालील प्रत्येक हॅश टप्पा मोडेल.",
    loadingProof: "इन्क्लूजन पुरावा लोड होत आहे…",
    openFullVerifier: "पूर्ण वेरिफायर उघडा",
    closeDrawer: "पॅनेल बंद करा",
    statusTags: { verified: "सत्यापित", notFound: "सापडले नाही", recorded: "नोंदवलेले" },
    proofList: {
      step1: "1. रेकॉर्ड हॅश (प्रारंभिक पान)",
      step2Prefix: "2. इन्क्लूजन पुरावा मार्ग",
      siblingSingular: "सिबलिंग हॅश",
      siblingPlural: "सिबलिंग हॅश",
      step2Desc: "तुमचा रेकॉर्ड हॅश या सिबलिंग हॅशसोबत टप्प्याटप्प्याने जोडल्यास सार्वजनिक लॉग हेड मिळतो.",
      singleEntry: "एकल-नोंद ट्री (सिबलिंग हॅशची आवश्यकता नाही).",
      siblingStepPrefix: "टप्पा",
      siblingStepSuffix: "सिबलिंग",
      step3: "3. परिणामी सार्वजनिक लॉग हेड रूट",
    },
    verifyForm: {
      labelBase: "64-अक्षरी रेकॉर्ड हॅश टाका",
      labelDropSuffix: " (किंवा हॅश फाइल येथे सोडा)",
      helper:
        "हॅश हा नोंदीचा ठराविक लांबीचा डिजिटल फिंगरप्रिंट आहे — तो वैयक्तिक नावे किंवा क्रमांक उघड न करता सार्वजनिक लॉग तपासू देतो.",
      placeholder: "उदा. a80bf5a9f19c949bd2d0f47f7b3cae3a9285b08dec5426297f8915c7cb959d91",
      checking: "लॉग तपासत आहे…",
      submit: "हॅश तपासा",
      tryExample: "उदाहरण वापरून पहा:",
      sampleLogged: "नमुना नोंदलेला हॅश (#0017)",
      sampleMissing: "नोंद नसलेला हॅश (सापडला नाही)",
      verifiedInLog: "लॉगमध्ये सत्यापित",
      entryPrefix: "नोंद",
      addedPrefix: "नोंदवले",
      copyProof: "पुरावा कॉपी करा",
      copiedProof: "पुरावा कॉपी झाला",
      matchPrefix: "इन्क्लूजन पुरावा लॉग हेडशी जुळतो",
      matchBody:
        "हा हॅश अपेंड-ओनली रजिस्टरमध्ये नोंदवला गेला होता आणि त्या स्नॅपशॉटपासून बदललेला नाही. (हे लॉग इतिहासाची खात्री देते, नोंदीतील मजकूर खरा असल्याचे नाही.)",
      notFoundTag: "सापडले नाही",
      notFoundTitle: "हा हॅश सध्याच्या रजिस्टर स्नॅपशॉटमध्ये नाही",
      notFoundWhatMeans: '"सापडले नाही" चा अर्थ:',
      notFoundBodyBefore:
        "दस्तऐवज जारी केल्यानंतर बदलला गेला असेल (एक अक्षर बदलले तरी हॅश बदलतो), कार्यालयाने तो अद्याप या लॉग हेडवर प्रकाशित केलेला नसेल, किंवा हॅश चुकीचा टाइप झाला असेल. तुमच्याकडे पूर्ण .proof.json फाइल किंवा QR कोड असल्यास, ",
      notFoundLinkText: "पूर्ण ऑफलाइन पुरावा वेरिफायर",
      notFoundBodyAfter: " मध्ये तपासा.",
    },
  },
};

export const VERIFY_EXTRA_I18N: Record<
  Lang,
  {
    eyebrow: string;
    stamp: string;
    stepsAria: string;
    bundleLoadedPrefix: string;
    bundleLogKey: string;
    bundleUpdated: string;
    noBundleStrong: string;
    noBundleText: string;
    cardTitle: string;
    cardDesc: string;
    tabAria: string;
    dropTitle: string;
    dropSub: string;
    chooseFile: string;
    chooseFileAria: string;
    fileTooLarge: string;
    emptyInputErr: string;
    inputTooLargeErr: string;
    parseErr: string;
    proofInputLabel: string;
    proofInputPlaceholder: string;
    clearBtn: string;
    quickSamplesLabel: string;
    sampleValid: string;
    sampleTampered: string;
    sampleNoBundle: string;
    whatCheckedTitle: string;
    passed: string;
    failed: string;
    commitmentTerm: string;
    commitmentExp: string;
    commitmentTech: string;
    inclusionTerm: string;
    inclusionExp: string;
    inclusionTech: string;
    keyPillActive: string;
    keyPillReview: string;
    keyPillNotChecked: string;
    keyPillRejected: string;
    witnessTitle: string;
    witnessTerm: string;
    witnessExp: string;
    witnessTech: string;
    witnessAgreed: (valid: number, threshold: number) => string;
    witnessNotIncluded: string;
    witnessCheckedDesc: string;
    witnessOptionalDesc: string;
    techShow: string;
    techHide: string;
    techRef: string;
    techDeptKey: string;
    techCommitment: string;
    techRoot: string;
    techProofLen: string;
    techHashNodes: (n: number) => string;
    techKeyStatus: string;
    onlineCardTitle: string;
    onlineCardDesc: string;
    onlineLoadingText: string;
    onlineErr: string;
    onlineHistoryFor: string;
    onlineRevoked: string;
    onlineVersions: (n: number) => string;
    onlineLatest: string;
    onlineAppendProofLabel: string;
    onlineConsistentTrue: string;
    onlineConsistentFalse: string;
    onlineConsistentNull: string;
    hashLookupTitle: string;
    hashLookupLead: string;
    summaryTitle: string;
    summaryResultPrefix: string;
    summarySnapshotPrefix: string;
    summaryKeyStatusPrefix: string;
    summaryNote: string;
    hero: {
      snapshotPrefix: string;
      snapshotUnavailable: string;
      nextStepPrefix: string;
      failReasonPrefix: string;
      failReasonFallback: string;
      failNextStep: string;
      caveatNextStep: string;
      verifiedReason: string;
      failedChecks: {
        commitment: string;
        entry_structure: string;
        issuer_sig: string;
        checkpoint_sig: string;
        index_bounds: string;
        inclusion_proof: string;
        keys_trusted: string;
        revoked: string;
        not_enrolled: string;
      };
      caveats: {
        noBundle: string;
        suspectWindow: string;
        unknownKey: string;
        outdated: string;
        witnessQuorum: string;
      };
    };
    qrScanner: {
      noticeTitle: string;
      noticeBody: string;
      startBtn: string;
      stopBtn: string;
      httpsHint: string;
      noCameraErr: string;
      deniedErr: string;
    };
  }
> = {
  en: {
    eyebrow: "Client-side offline cryptographic verifier · Zero record data leaves your browser",
    stamp: "OFFLINE READY",
    stepsAria: "Verification steps",
    bundleLoadedPrefix: "Local trusted list loaded:",
    bundleLogKey: "log key",
    bundleUpdated: "Updated",
    noBundleStrong: "No local trusted list loaded.",
    noBundleText: "Offline checks will still run, with a caveat that keys came from the proof itself.",
    cardTitle: "Verify a full proof package (QR, .proof.json, or PSP1 text)",
    cardDesc: "Checks the salted record commitment, Ed25519 office signature, Merkle inclusion proof, and signed log head offline.",
    tabAria: "Choose how to provide a proof",
    dropTitle: "Drop a .proof.json file here, or choose a file from your device",
    dropSub: "Maximum file size: 20 KB. Checked locally without uploading.",
    chooseFile: "Choose .proof.json file",
    chooseFileAria: "Choose a .proof.json file",
    fileTooLarge: "That file is larger than 20 KB. Please choose a Pramansetu .proof.json file.",
    emptyInputErr: "Paste a proof package (JSON or PSP1: text), upload a .proof.json file, or scan a QR code.",
    inputTooLargeErr: "This proof is larger than the 20 KB limit. Please upload a valid Pramansetu .proof.json file.",
    parseErr:
      "We could not read that proof format. Check that you copied the complete PSP1: text or .proof.json file and try again.",
    proofInputLabel: "Proof text (PSP1: code or .proof.json)",
    proofInputPlaceholder: 'Paste "PSP1:..." or { "record": ..., "salt": ... }',
    clearBtn: "Clear",
    quickSamplesLabel: "Quick synthetic samples:",
    sampleValid: "Load valid sample",
    sampleTampered: "Load tampered sample",
    sampleNoBundle: "Load without trust list",
    whatCheckedTitle: "What was checked on your device",
    passed: "Passed",
    failed: "Failed",
    commitmentTerm: "Record fingerprint",
    commitmentExp:
      "A unique digital fingerprint computed from your record and a secret random salt so private details stay off the public log.",
    commitmentTech: "SHA-256 salted commitment",
    inclusionTerm: "Proof this record is in the log",
    inclusionExp: "A compact mathematical path linking your record fingerprint up to the signed log snapshot.",
    inclusionTech: "RFC 9162 Merkle inclusion proof",
    keyPillActive: "Active key",
    keyPillReview: "Needs review",
    keyPillNotChecked: "Not checked",
    keyPillRejected: "Rejected key",
    witnessTitle: "Independent witnesses agree (optional)",
    witnessTerm: "Independent witnesses",
    witnessExp:
      "Separate observers that co-sign log snapshots to prevent the log from showing different histories to different people.",
    witnessTech: "witness_quorum",
    witnessAgreed: (valid, threshold) => `${valid} of ${threshold} agreed`,
    witnessNotIncluded: "Not included (optional)",
    witnessCheckedDesc: "Optional witness co-signatures were checked against the local trusted list.",
    witnessOptionalDesc: "Witness co-signatures are optional; their absence does not mean a check failed.",
    techShow: "Show technical details",
    techHide: "Hide technical details",
    techRef: "Record reference",
    techDeptKey: "Department & key ID",
    techCommitment: "Record fingerprint (SHA-256 commitment)",
    techRoot: "Log snapshot root",
    techProofLen: "Inclusion proof length",
    techHashNodes: (n) => `${n} hash node(s)`,
    techKeyStatus: "Key status code",
    onlineCardTitle: "Check online for newer updates (optional)",
    onlineCardDesc:
      "Uses the network to check if a newer correction or revocation was logged after this snapshot, and asks for proof the log was only added to.",
    onlineLoadingText: "Checking log...",
    onlineErr: "Could not reach the Trust Log right now. Your offline result above is still valid on this device.",
    onlineHistoryFor: "Log history for",
    onlineRevoked: "Revoked in log",
    onlineVersions: (n) => `${n} versions (correction exists)`,
    onlineLatest: "Latest version in log",
    onlineAppendProofLabel: "Proof the log was only added to:",
    onlineConsistentTrue: "Confirmed — the latest log snapshot extends this snapshot cleanly.",
    onlineConsistentFalse: "Failed — the latest snapshot is not consistent with this snapshot.",
    onlineConsistentNull: "Already at the latest snapshot.",
    hashLookupTitle: "Quick lookup by record hash",
    hashLookupLead:
      "Only have a 64-character record hash from the public register? Paste or drop it below to inspect its log entry and copy its Merkle inclusion proof.",
    summaryTitle: "Pramansetu Verification Summary",
    summaryResultPrefix: "Result",
    summarySnapshotPrefix: "Log snapshot",
    summaryKeyStatusPrefix: "Key status",
    summaryNote: "Note: Proves logged and unchanged since snapshot; does not prove contents are factually true.",
    hero: {
      snapshotPrefix: "Log snapshot #",
      snapshotUnavailable: "Log snapshot unavailable",
      nextStepPrefix: "Next step: ",
      failReasonPrefix: "Check failed because ",
      failReasonFallback: "One or more cryptographic checks failed.",
      failNextStep: "Ask the issuing department for a fresh proof file or contact an auditor.",
      caveatNextStep: "Refresh the trusted list when online, or ask the department to confirm the signing key.",
      verifiedReason: "Every check passed against your local trusted list.",
      failedChecks: {
        commitment: "the record fingerprint does not match",
        entry_structure: "the log entry format is invalid",
        issuer_sig: "the department signature did not verify",
        checkpoint_sig: "the log snapshot signature did not verify",
        index_bounds: "the record position is outside the snapshot",
        inclusion_proof: "the proof that this record is in the log failed",
        keys_trusted: "the keys do not match the trusted list",
        revoked: "the department key was already revoked",
        not_enrolled: "the department key was not enrolled yet",
      },
      caveats: {
        noBundle: "The issuer's key was not checked against a trusted list.",
        suspectWindow: "This record was signed during a reported key-compromise window and requires review.",
        unknownKey: "The issuer's key was not checked against an indexed trusted list.",
        outdated: "Your local trusted list is older than this proof; key history may be outdated.",
        witnessQuorum: "Optional independent witness quorum was not met for this snapshot.",
      },
    },
    qrScanner: {
      noticeTitle: "Before turning on your camera",
      noticeBody:
        "Your camera feed stays on this device and is never uploaded. Point it at a Pramansetu QR code to check the record automatically.",
      startBtn: "Allow camera and scan QR",
      stopBtn: "Stop camera",
      httpsHint: "Works on HTTPS or localhost.",
      noCameraErr:
        "Your browser cannot open the camera here (camera scanning needs HTTPS or localhost). Use the Upload file or Paste text tab instead.",
      deniedErr:
        "Camera permission was denied or no camera was found. Allow camera access in your browser, or switch to Upload file or Paste text.",
    },
  },
  hi: {
    eyebrow: "क्लाइंट-साइड ऑफ़लाइन क्रिप्टोग्राफ़िक वेरिफायर · कोई रिकॉर्ड डेटा बाहर नहीं जाता",
    stamp: "ऑफ़लाइन तैयार",
    stepsAria: "सत्यापन चरण",
    bundleLoadedPrefix: "स्थानीय विश्वसनीय सूची लोड:",
    bundleLogKey: "लॉग कुंजी",
    bundleUpdated: "अपडेट",
    noBundleStrong: "कोई स्थानीय विश्वसनीय सूची लोड नहीं है।",
    noBundleText: "ऑफ़लाइन जांच फिर भी चलेगी, इस चेतावनी के साथ कि कुंजियाँ प्रमाण पैकेज से ही आई हैं।",
    cardTitle: "पूर्ण प्रमाण पैकेज जांचें (QR, .proof.json, या PSP1 टेक्स्ट)",
    cardDesc: "सॉल्टेड रिकॉर्ड कमिटमेंट, Ed25519 कार्यालय हस्ताक्षर, मर्कल इनक्लूज़न प्रूफ़ और लॉग हेड को ऑफ़लाइन जांचता है।",
    tabAria: "प्रमाण देने का तरीका चुनें",
    dropTitle: ".proof.json फ़ाइल यहाँ छोड़ें, या अपने डिवाइस से चुनें",
    dropSub: "अधिकतम फ़ाइल आकार: 20 KB। अपलोड किए बिना लोकल जांचा जाता है।",
    chooseFile: ".proof.json फ़ाइल चुनें",
    chooseFileAria: ".proof.json फ़ाइल चुनें",
    fileTooLarge: "यह फ़ाइल 20 KB से बड़ी है। कृपया मान्य प्रमाणसेतु .proof.json फ़ाइल चुनें।",
    emptyInputErr: "प्रमाण पैकेज (JSON या PSP1: टेक्स्ट) पेस्ट करें, .proof.json फ़ाइल अपलोड करें, या QR स्कैन करें।",
    inputTooLargeErr: "यह प्रमाण 20 KB की सीमा से बड़ा है। कृपया मान्य प्रमाणसेतु .proof.json फ़ाइल अपलोड करें।",
    parseErr:
      "हम यह प्रमाण प्रारूप पढ़ नहीं सके। जांचें कि आपने पूरा PSP1: टेक्स्ट या .proof.json कॉपी किया है और फिर प्रयास करें।",
    proofInputLabel: "प्रमाण टेक्स्ट (PSP1: कोड या .proof.json)",
    proofInputPlaceholder: '"PSP1:..." या { "record": ..., "salt": ... } पेस्ट करें',
    clearBtn: "साफ़ करें",
    quickSamplesLabel: "त्वरित सिंथेटिक सैंपल:",
    sampleValid: "मान्य सैंपल लोड करें",
    sampleTampered: "छेड़छाड़ वाला सैंपल लोड करें",
    sampleNoBundle: "ट्रस्ट सूची के बिना लोड करें",
    whatCheckedTitle: "आपके डिवाइस पर क्या जांचा गया",
    passed: "सफल",
    failed: "असफल",
    commitmentTerm: "रिकॉर्ड फ़िंगरप्रिंट",
    commitmentExp:
      "आपके रिकॉर्ड और गुप्त रैंडम सॉल्ट से बना अनूठा डिजिटल फ़िंगरप्रिंट, जिससे निजी विवरण सार्वजनिक लॉग से बाहर रहते हैं।",
    commitmentTech: "SHA-256 सॉल्टेड कमिटमेंट",
    inclusionTerm: "लॉग में रिकॉर्ड होने का प्रमाण",
    inclusionExp: "एक संक्षिप्त गणितीय पथ जो आपके रिकॉर्ड फ़िंगरप्रिंट को हस्ताक्षरित लॉग स्नैपशॉट से जोड़ता है।",
    inclusionTech: "RFC 9162 मर्कल इनक्लूज़न प्रूफ़",
    keyPillActive: "सक्रिय कुंजी",
    keyPillReview: "समीक्षा आवश्यक",
    keyPillNotChecked: "नहीं जांचा गया",
    keyPillRejected: "अस्वीकृत कुंजी",
    witnessTitle: "स्वतंत्र विटनेस की सहमति (वैकल्पिक)",
    witnessTerm: "स्वतंत्र विटनेस",
    witnessExp:
      "अलग पर्यवेक्षक जो लॉग स्नैपशॉट पर सह-हस्ताक्षर करते हैं ताकि लॉग अलग-अलग लोगों को अलग इतिहास न दिखा सके।",
    witnessTech: "witness_quorum",
    witnessAgreed: (valid, threshold) => `${threshold} में से ${valid} सहमत`,
    witnessNotIncluded: "शामिल नहीं (वैकल्पिक)",
    witnessCheckedDesc: "स्थानीय विश्वसनीय सूची के विरुद्ध वैकल्पिक विटनेस सह-हस्ताक्षर जांचे गए।",
    witnessOptionalDesc: "विटनेस सह-हस्ताक्षर वैकल्पिक हैं; इनकी अनुपस्थिति का अर्थ विफलता नहीं है।",
    techShow: "तकनीकी विवरण दिखाएँ",
    techHide: "तकनीकी विवरण छिपाएँ",
    techRef: "रिकॉर्ड संदर्भ",
    techDeptKey: "विभाग और कुंजी ID",
    techCommitment: "रिकॉर्ड फ़िंगरप्रिंट (SHA-256 कमिटमेंट)",
    techRoot: "लॉग स्नैपशॉट रूट",
    techProofLen: "इनक्लूज़न प्रूफ़ लंबाई",
    techHashNodes: (n) => `${n} हैश नोड`,
    techKeyStatus: "कुंजी स्थिति कोड",
    onlineCardTitle: "नए अपडेट के लिए ऑनलाइन जांचें (वैकल्पिक)",
    onlineCardDesc:
      "यह देखने के लिए नेटवर्क का उपयोग करता है कि इस स्नैपशॉट के बाद कोई नया सुधार या निरसन दर्ज हुआ है या नहीं, और केवल जोड़ने का प्रमाण मांगता है।",
    onlineLoadingText: "लॉग जांच रहे हैं...",
    onlineErr: "अभी ट्रस्ट लॉग तक नहीं पहुँचा जा सका। ऊपर दिया गया आपका ऑफ़लाइन परिणाम इस डिवाइस पर अभी भी मान्य है।",
    onlineHistoryFor: "लॉग इतिहास:",
    onlineRevoked: "लॉग में निरस्त",
    onlineVersions: (n) => `${n} संस्करण (सुधार मौजूद है)`,
    onlineLatest: "लॉग में नवीनतम संस्करण",
    onlineAppendProofLabel: "केवल जोड़ने (अपेंड-ओनली) का प्रमाण:",
    onlineConsistentTrue: "पुष्ट — नवीनतम लॉग स्नैपशॉट इस स्नैपशॉट का सही विस्तार है।",
    onlineConsistentFalse: "असफल — नवीनतम स्नैपशॉट इस स्नैपशॉट के साथ संगत नहीं है।",
    onlineConsistentNull: "पहले से ही नवीनतम स्नैपशॉट पर है।",
    hashLookupTitle: "रिकॉर्ड हैश से त्वरित खोज",
    hashLookupLead:
      "क्या आपके पास सार्वजनिक रजिस्टर से केवल 64-अक्षर का रिकॉर्ड हैश है? इसकी लॉग प्रविष्टि और मर्कल इनक्लूज़न प्रूफ़ देखने के लिए नीचे पेस्ट या ड्रॉप करें।",
    summaryTitle: "प्रमाणसेतु सत्यापन सारांश",
    summaryResultPrefix: "परिणाम",
    summarySnapshotPrefix: "लॉग स्नैपशॉट",
    summaryKeyStatusPrefix: "कुंजी स्थिति",
    summaryNote: "नोट: यह स्नैपशॉट के बाद अपरिवर्तित होने की पुष्टि करता है; सामग्री के सत्य होने की नहीं।",
    hero: {
      snapshotPrefix: "लॉग स्नैपशॉट #",
      snapshotUnavailable: "लॉग स्नैपशॉट उपलब्ध नहीं",
      nextStepPrefix: "अगला कदम: ",
      failReasonPrefix: "जांच असफल रही क्योंकि ",
      failReasonFallback: "एक या अधिक क्रिप्टोग्राफ़िक जांच असफल रहीं।",
      failNextStep: "जारीकर्ता विभाग से नया प्रमाण पैकेज मांगें या ऑडिटर से संपर्क करें।",
      caveatNextStep: "ऑनलाइन होने पर विश्वसनीय सूची ताज़ा करें, या विभाग से हस्ताक्षर कुंजी की पुष्टि करें।",
      verifiedReason: "स्थानीय विश्वसनीय सूची के विरुद्ध हर जांच सफल रही।",
      failedChecks: {
        commitment: "रिकॉर्ड फ़िंगरप्रिंट मेल नहीं खाता",
        entry_structure: "लॉग प्रविष्टि प्रारूप अमान्य है",
        issuer_sig: "विभाग हस्ताक्षर सत्यापित नहीं हुआ",
        checkpoint_sig: "लॉग स्नैपशॉट हस्ताक्षर सत्यापित नहीं हुआ",
        index_bounds: "रिकॉर्ड स्थिति स्नैपशॉट सीमा से बाहर है",
        inclusion_proof: "लॉग में शामिल होने का प्रमाण असफल रहा",
        keys_trusted: "कुंजियाँ विश्वसनीय सूची से मेल नहीं खातीं",
        revoked: "विभाग कुंजी पहले ही निरस्त हो चुकी थी",
        not_enrolled: "विभाग कुंजी तब तक नामांकित नहीं थी",
      },
      caveats: {
        noBundle: "जारीकर्ता की कुंजी विश्वसनीय सूची से नहीं जांची गई।",
        suspectWindow: "यह रिकॉर्ड रिपोर्ट की गई कुंजी-समझौता अवधि में हस्ताक्षरित हुआ था और समीक्षा आवश्यक है।",
        unknownKey: "जारीकर्ता की कुंजी अनुक्रमित विश्वसनीय सूची से नहीं जांची गई।",
        outdated: "आपकी स्थानीय विश्वसनीय सूची इस प्रमाण से पुरानी है; कुंजी इतिहास पुराना हो सकता है।",
        witnessQuorum: "इस स्नैपशॉट के लिए वैकल्पिक स्वतंत्र विटनेस कोरम पूरा नहीं हुआ।",
      },
    },
    qrScanner: {
      noticeTitle: "कैमरा चालू करने से पहले",
      noticeBody:
        "आपका कैमरा फ़ीड इसी डिवाइस पर रहता है और कभी अपलोड नहीं होता। रिकॉर्ड स्वतः जांचने के लिए इसे प्रमाणसेतु QR कोड पर दिखाएँ।",
      startBtn: "कैमरा अनुमति दें और QR स्कैन करें",
      stopBtn: "कैमरा बंद करें",
      httpsHint: "HTTPS या localhost पर काम करता है।",
      noCameraErr:
        "आपका ब्राउज़र यहाँ कैमरा नहीं खोल सकता (QR स्कैनिंग के लिए HTTPS या localhost आवश्यक है)। फ़ाइल अपलोड या टेक्स्ट पेस्ट टैब का उपयोग करें।",
      deniedErr:
        "कैमरा अनुमति अस्वीकार कर दी गई या कोई कैमरा नहीं मिला। ब्राउज़र में कैमरा अनुमति दें, या फ़ाइल अपलोड / टेक्स्ट पेस्ट चुनें।",
    },
  },
  mr: {
    eyebrow: "क्लायंट-साइड ऑफलाइन क्रिप्टोग्राफिक वेरिफायर · कोणताही डेटा ब्राउझरबाहेर जात नाही",
    stamp: "ऑफलाइन सज्ज",
    stepsAria: "पडताळणी टप्पे",
    bundleLoadedPrefix: "स्थानिक विश्वासार्ह यादी लोड:",
    bundleLogKey: "लॉग किल्ली",
    bundleUpdated: "अपडेट",
    noBundleStrong: "स्थानिक विश्वासार्ह यादी लोड केलेली नाही.",
    noBundleText: "ऑफलाइन तपासणी तरीही चालेल, पण किल्ल्या पुराव्यातूनच घेतल्या आहेत अशी सूचना राहील.",
    cardTitle: "पूर्ण पुरावा पॅकेज तपासा (QR, .proof.json, किंवा PSP1 मजकूर)",
    cardDesc: "सॉल्टेड रेकॉर्ड कमिटमेंट, Ed25519 कार्यालय स्वाक्षरी, मर्कल इन्क्लूजन पुरावा आणि लॉग हेड ऑफलाइन तपासतो.",
    tabAria: "पुरावा देण्याची पद्धत निवडा",
    dropTitle: ".proof.json फाइल येथे सोडा, किंवा डिव्हाइसवरून निवडा",
    dropSub: "कमाल फाइल आकार: 20 KB. अपलोड न करता लोकल तपासले जाते.",
    chooseFile: ".proof.json फाइल निवडा",
    chooseFileAria: ".proof.json फाइल निवडा",
    fileTooLarge: "ही फाइल 20 KB पेक्षा मोठी आहे. कृपया वैध प्रमाणसेतू .proof.json फाइल निवडा.",
    emptyInputErr: "पुरावा पॅकेज (JSON किंवा PSP1: मजकूर) पेस्ट करा, .proof.json फाइल अपलोड करा किंवा QR स्कॅन करा.",
    inputTooLargeErr: "हा पुरावा 20 KB मर्यादेपेक्षा मोठा आहे. कृपया वैध प्रमाणसेतू .proof.json फाइल अपलोड करा.",
    parseErr:
      "आम्ही हे पुरावा स्वरूप वाचू शकलो नाही. तुम्ही पूर्ण PSP1: मजकूर किंवा .proof.json फाइल कॉपी केली आहे का ते तपासा.",
    proofInputLabel: "पुरावा मजकूर (PSP1: कोड किंवा .proof.json)",
    proofInputPlaceholder: '"PSP1:..." किंवा { "record": ..., "salt": ... } पेस्ट करा',
    clearBtn: "साफ करा",
    quickSamplesLabel: "त्वरित सिंथेटिक नमुने:",
    sampleValid: "वैध नमुना लोड करा",
    sampleTampered: "छेडछाड केलेला नमुना लोड करा",
    sampleNoBundle: "विश्वास यादीशिवाय लोड करा",
    whatCheckedTitle: "तुमच्या डिव्हाइसवर काय तपासले गेले",
    passed: "उत्तीर्ण",
    failed: "अयशस्वी",
    commitmentTerm: "रेकॉर्ड फिंगरप्रिंट",
    commitmentExp:
      "तुमची नोंद आणि गुप्त रँडम सॉल्टपासून तयार केलेला अनन्य डिजिटल फिंगरप्रिंट, ज्यामुळे खाजगी तपशील सार्वजनिक लॉगबाहेर राहतात.",
    commitmentTech: "SHA-256 सॉल्टेड कमिटमेंट",
    inclusionTerm: "लॉगमध्ये नोंद असल्याचा पुरावा",
    inclusionExp: "एक संक्षिप्त गणितीय मार्ग जो तुमच्या रेकॉर्ड फिंगरप्रिंटला स्वाक्षरीकृत लॉग स्नॅपशॉटशी जोडतो.",
    inclusionTech: "RFC 9162 मर्कल इन्क्लूजन पुरावा",
    keyPillActive: "सक्रिय किल्ली",
    keyPillReview: "तपासणी आवश्यक",
    keyPillNotChecked: "तपासलेले नाही",
    keyPillRejected: "नाकारलेली किल्ली",
    witnessTitle: "स्वतंत्र विटनेसची सहमती (ऐच्छिक)",
    witnessTerm: "स्वतंत्र विटनेस",
    witnessExp:
      "वेगळे निरीक्षक जे लॉग स्नॅपशॉटवर सह-स्वाक्षरी करतात जेणेकरून लॉग वेगवेगळ्या लोकांना वेगळा इतिहास दाखवू शकणार नाही.",
    witnessTech: "witness_quorum",
    witnessAgreed: (valid, threshold) => `${threshold} पैकी ${valid} सहमत`,
    witnessNotIncluded: "समाविष्ट नाही (ऐच्छिक)",
    witnessCheckedDesc: "स्थानिक विश्वासार्ह यादीशी ऐच्छिक विटनेस सह-स्वाक्षऱ्या तपासल्या गेल्या.",
    witnessOptionalDesc: "विटनेस सह-स्वाक्षऱ्या ऐच्छिक आहेत; त्या नसणे म्हणजे तपासणी अयशस्वी होणे नव्हे.",
    techShow: "तांत्रिक तपशील दाखवा",
    techHide: "तांत्रिक तपशील लपवा",
    techRef: "रेकॉर्ड संदर्भ",
    techDeptKey: "विभाग आणि किल्ली ID",
    techCommitment: "रेकॉर्ड फिंगरप्रिंट (SHA-256 कमिटमेंट)",
    techRoot: "लॉग स्नॅपशॉट रूट",
    techProofLen: "इन्क्लूजन पुरावा लांबी",
    techHashNodes: (n) => `${n} हॅश नोड`,
    techKeyStatus: "किल्ली स्थिती कोड",
    onlineCardTitle: "नवीन अपडेट्ससाठी ऑनलाइन तपासा (ऐच्छिक)",
    onlineCardDesc:
      "या स्नॅपशॉटनंतर नवीन दुरुस्ती किंवा रद्द करणे लॉग झाले आहे का हे तपासण्यासाठी नेटवर्क वापरते आणि केवळ जोडण्याचा पुरावा मागते.",
    onlineLoadingText: "लॉग तपासत आहे...",
    onlineErr: "सध्या ट्रस्ट लॉगपर्यंत पोहोचता आले नाही. वरील तुमचा ऑफलाइन निकाल या डिव्हाइसवर अजूनही वैध आहे.",
    onlineHistoryFor: "लॉग इतिहास:",
    onlineRevoked: "लॉगमध्ये रद्द केलेले",
    onlineVersions: (n) => `${n} आवृत्त्या (दुरुस्ती अस्तित्वात आहे)`,
    onlineLatest: "लॉगमधील नवीनतम आवृत्ती",
    onlineAppendProofLabel: "केवळ जोडण्याचा (अपेंड-ओनली) पुरावा:",
    onlineConsistentTrue: "पुष्टी — नवीनतम लॉग स्नॅपशॉट या स्नॅपशॉटचा सुसंगत विस्तार आहे.",
    onlineConsistentFalse: "अयशस्वी — नवीनतम स्नॅपशॉट या स्नॅपशॉटशी सुसंगत नाही.",
    onlineConsistentNull: "आधीच नवीनतम स्नॅपशॉटवर आहे.",
    hashLookupTitle: "रेकॉर्ड हॅशद्वारे त्वरित शोध",
    hashLookupLead:
      "सार्वजनिक रजिस्टरमधून फक्त 64-अक्षरी रेकॉर्ड हॅश आहे का? त्याची लॉग नोंद आणि मर्कल इन्क्लूजन पुरावा पाहण्यासाठी खाली पेस्ट किंवा ड्रॉप करा.",
    summaryTitle: "प्रमाणसेतू पडताळणी सारांश",
    summaryResultPrefix: "निकाल",
    summarySnapshotPrefix: "लॉग स्नॅपशॉट",
    summaryKeyStatusPrefix: "किल्ली स्थिती",
    summaryNote: "टीप: स्नॅपशॉटनंतर नोंद बदलली नसल्याचे सिद्ध करते; मजकूर खरा असल्याचे सिद्ध करत नाही.",
    hero: {
      snapshotPrefix: "लॉग स्नॅपशॉट #",
      snapshotUnavailable: "लॉग स्नॅपशॉट उपलब्ध नाही",
      nextStepPrefix: "पुढील पाऊल: ",
      failReasonPrefix: "तपासणी अयशस्वी झाली कारण ",
      failReasonFallback: "एक किंवा अधिक क्रिप्टोग्राफिक तपासण्या अयशस्वी झाल्या.",
      failNextStep: "जारीकर्ता विभागाकडून नवीन पुरावा फाइल मागा किंवा ऑडिटरशी संपर्क साधा.",
      caveatNextStep: "ऑनलाइन असताना विश्वासार्ह यादी ताजी करा, किंवा विभागाकडून स्वाक्षरी किल्लीची खात्री करा.",
      verifiedReason: "स्थानिक विश्वासार्ह यादीविरुद्ध प्रत्येक तपासणी उत्तीर्ण झाली.",
      failedChecks: {
        commitment: "रेकॉर्ड फिंगरप्रिंट जुळत नाही",
        entry_structure: "लॉग नोंद स्वरूप अवैध आहे",
        issuer_sig: "विभाग स्वाक्षरी सत्यापित झाली नाही",
        checkpoint_sig: "लॉग स्नॅपशॉट स्वाक्षरी सत्यापित झाली नाही",
        index_bounds: "नोंद स्थान स्नॅपशॉट मर्यादेबाहेर आहे",
        inclusion_proof: "लॉगमध्ये समाविष्ट असल्याचा पुरावा अयशस्वी झाला",
        keys_trusted: "किल्ल्या विश्वासार्ह यादीशी जुळत नाहीत",
        revoked: "विभाग किल्ली आधीच रद्द झाली होती",
        not_enrolled: "विभाग किल्ली तेव्हा नोंदणीकृत नव्हती",
      },
      caveats: {
        noBundle: "जारीकर्त्याची किल्ली विश्वासार्ह यादीशी तपासलेली नाही.",
        suspectWindow: "ही नोंद तडजोड झालेल्या कालावधीत स्वाक्षरीकृत झाली होती आणि पुनरावलोकन आवश्यक आहे.",
        unknownKey: "जारीकर्त्याची किल्ली अनुक्रमित विश्वासार्ह यादीशी तपासलेली नाही.",
        outdated: "तुमची स्थानिक विश्वासार्ह यादी या पुराव्यापेक्षा जुनी आहे; किल्ली इतिहास जुना असू शकतो.",
        witnessQuorum: "या स्नॅपशॉटसाठी ऐच्छिक स्वतंत्र विटनेस कोरम पूर्ण झाला नाही.",
      },
    },
    qrScanner: {
      noticeTitle: "कॅमेरा चालू करण्यापूर्वी",
      noticeBody:
        "तुमचा कॅमेरा फीड याच डिव्हाइसवर राहतो आणि कधीही अपलोड होत नाही. नोंद आपोआप तपासण्यासाठी प्रमाणसेतू QR कोडवर धरा.",
      startBtn: "कॅमेरा परवानगी द्या आणि QR स्कॅन करा",
      stopBtn: "कॅमेरा बंद करा",
      httpsHint: "HTTPS किंवा localhost वर चालते.",
      noCameraErr:
        "तुमचा ब्राउझर येथे कॅमेरा उघडू शकत नाही (QR स्कॅनसाठी HTTPS किंवा localhost आवश्यक आहे). त्याऐवजी फाइल अपलोड किंवा मजकूर पेस्ट टॅब वापरा.",
      deniedErr:
        "कॅमेरा परवानगी नाकारली गेली किंवा कॅमेरा सापडला नाही. ब्राउझरमध्ये कॅमेरा परवानगी द्या किंवा फाइल अपलोड / मजकूर पेस्ट वापरा.",
    },
  },
};

export const TREE_I18N: Record<
  Lang,
  {
    demoPill: string;
    visualPill: string;
    title: string;
    subtitle: string;
    loadErr: string;
    proofErr: string;
    recordPosLabel: (max: number) => string;
    proofNodesRequired: (count: number, treeSize: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    svg: {
      legendAria: string;
      yourRecord: string;
      proofNodes: string;
      signedRoot: string;
      regionAria: string;
      svgAria: (idx: number, proofLen: number, treeSize: number) => string;
      signedRootLabel: (treeSize: number) => string;
      proofNodeLabel: (n: number) => string;
      first16Note: (treeSize: number, proofLen: number) => string;
      stepByStepTitle: string;
      stepStartPrefix: string;
      stepStartMid: string;
      stepSingle: string;
      stepCombinePrefix: string;
      stepCombineNode: (n: number) => string;
      stepResultPrefix: string;
      stepResultStrong: string;
      stepResultSize: (treeSize: number) => string;
    };
  }
> = {
  en: {
    demoPill: "Demo mode",
    visualPill: "Visual explainer",
    title: "Proof Path Visualizer",
    subtitle:
      "Pick any record position in the log to see the proof nodes that connect it to the signed log snapshot root.",
    loadErr: "Could not reach the Trust Log to load the snapshot.",
    proofErr: "Could not load the inclusion proof path for this position.",
    recordPosLabel: (max) => `Record position (0 to ${max}):`,
    proofNodesRequired: (count, treeSize) =>
      `${count} proof node${count === 1 ? "" : "s"} required for snapshot #${treeSize}`,
    emptyTitle: "No entries in the log yet",
    emptyDesc: "Issue a record from the Departments page to inspect its proof path here.",
    svg: {
      legendAria: "Diagram legend",
      yourRecord: "Your record",
      proofNodes: "Proof nodes",
      signedRoot: "Signed root",
      regionAria: "Scrollable Merkle proof path diagram",
      svgAria: (idx, proofLen, treeSize) =>
        `Proof path connecting record position ${idx} through ${proofLen} proof nodes to signed root of snapshot size ${treeSize}`,
      signedRootLabel: (treeSize) => `Signed Root (snapshot #${treeSize})`,
      proofNodeLabel: (n) => `Proof node ${n}`,
      first16Note: (treeSize, proofLen) =>
        `Showing first 16 positions of ${treeSize}; all ${proofLen} proof node(s) are shown above. Scroll horizontally on narrow screens.`,
      stepByStepTitle: "Step-by-step path (text alternative)",
      stepStartPrefix: "Start with ",
      stepStartMid: "your record",
      stepSingle: "No sibling proof nodes needed (single-entry snapshot).",
      stepCombinePrefix: "Combine with ",
      stepCombineNode: (n) => `proof node ${n}`,
      stepResultPrefix: "Result matches the ",
      stepResultStrong: "signed log snapshot root",
      stepResultSize: (treeSize) => `(size ${treeSize}):`,
    },
  },
  hi: {
    demoPill: "डेमो मोड",
    visualPill: "विज़ुअल व्याख्या",
    title: "प्रूफ़ पथ विज़ुअलाइज़र",
    subtitle:
      "लॉग में कोई भी रिकॉर्ड स्थिति चुनें और देखें कि कौन से प्रूफ़ नोड इसे हस्ताक्षरित लॉग स्नैपशॉट रूट से जोड़ते हैं।",
    loadErr: "स्नैपशॉट लोड करने के लिए ट्रस्ट लॉग तक नहीं पहुँचा जा सका।",
    proofErr: "इस स्थिति के लिए इनक्लूज़न प्रूफ़ पथ लोड नहीं हो सका।",
    recordPosLabel: (max) => `रिकॉर्ड स्थिति (0 से ${max}):`,
    proofNodesRequired: (count, treeSize) =>
      `स्नैपशॉट #${treeSize} के लिए ${count} प्रूफ़ नोड आवश्यक`,
    emptyTitle: "लॉग में अभी कोई प्रविष्टि नहीं है",
    emptyDesc: "यहाँ प्रूफ़ पथ देखने के लिए विभाग पृष्ठ से एक रिकॉर्ड जारी करें।",
    svg: {
      legendAria: "आरेख संकेत",
      yourRecord: "आपका रिकॉर्ड",
      proofNodes: "प्रूफ़ नोड",
      signedRoot: "हस्ताक्षरित रूट",
      regionAria: "स्क्रॉल करने योग्य मर्कल प्रूफ़ पथ आरेख",
      svgAria: (idx, proofLen, treeSize) =>
        `रिकॉर्ड स्थिति ${idx} को ${proofLen} प्रूफ़ नोड के माध्यम से स्नैपशॉट #${treeSize} के हस्ताक्षरित रूट से जोड़ने वाला पथ`,
      signedRootLabel: (treeSize) => `हस्ताक्षरित रूट (स्नैपशॉट #${treeSize})`,
      proofNodeLabel: (n) => `प्रूफ़ नोड ${n}`,
      first16Note: (treeSize, proofLen) =>
        `${treeSize} में से पहली 16 स्थितियाँ दिखाई जा रही हैं; सभी ${proofLen} प्रूफ़ नोड ऊपर दिखाए गए हैं। छोटी स्क्रीन पर क्षैतिज स्क्रॉल करें।`,
      stepByStepTitle: "चरण-दर-चरण पथ (टेक्स्ट विकल्प)",
      stepStartPrefix: "लॉग स्थिति ",
      stepStartMid: "आपका रिकॉर्ड",
      stepSingle: "कोई सिबलिंग प्रूफ़ नोड आवश्यक नहीं (एकल-प्रविष्टि स्नैपशॉट)।",
      stepCombinePrefix: "इसके साथ जोड़ें: ",
      stepCombineNode: (n) => `प्रूफ़ नोड ${n}`,
      stepResultPrefix: "परिणाम मेल खाता है: ",
      stepResultStrong: "हस्ताक्षरित लॉग स्नैपशॉट रूट",
      stepResultSize: (treeSize) => `(आकार ${treeSize}):`,
    },
  },
  mr: {
    demoPill: "डेमो मोड",
    visualPill: "व्हिज्युअल स्पष्टीकरण",
    title: "पुरावा मार्ग व्हिज्युअलायझर",
    subtitle:
      "लॉगमध्ये कोणतेही रेकॉर्ड स्थान निवडा आणि ते स्वाक्षरीकृत लॉग स्नॅपशॉट रूटशी जोडणारे पुरावा नोड्स पहा.",
    loadErr: "स्नॅपशॉट लोड करण्यासाठी ट्रस्ट लॉगपर्यंत पोहोचता आले नाही.",
    proofErr: "या स्थानासाठी इन्क्लूजन पुरावा मार्ग लोड करता आला नाही.",
    recordPosLabel: (max) => `रेकॉर्ड स्थान (0 ते ${max}):`,
    proofNodesRequired: (count, treeSize) =>
      `स्नॅपशॉट #${treeSize} साठी ${count} पुरावा नोड आवश्यक`,
    emptyTitle: "लॉगमध्ये अद्याप कोणतीही नोंद नाही",
    emptyDesc: "येथे पुरावा मार्ग पाहण्यासाठी विभाग पृष्ठावरून एक नोंद जारी करा.",
    svg: {
      legendAria: "आकृती निर्देश",
      yourRecord: "तुमची नोंद",
      proofNodes: "पुरावा नोड्स",
      signedRoot: "स्वाक्षरीकृत रूट",
      regionAria: "स्क्रोल करण्यायोग्य मर्कल पुरावा मार्ग आकृती",
      svgAria: (idx, proofLen, treeSize) =>
        `रेकॉर्ड स्थान ${idx} ला ${proofLen} पुरावा नोड्सद्वारे स्नॅपशॉट #${treeSize} च्या स्वाक्षरीकृत रूटशी जोडणारा मार्ग`,
      signedRootLabel: (treeSize) => `स्वाक्षरीकृत रूट (स्नॅपशॉट #${treeSize})`,
      proofNodeLabel: (n) => `पुरावा नोड ${n}`,
      first16Note: (treeSize, proofLen) =>
        `${treeSize} पैकी पहिली 16 स्थाने दाखवली आहेत; सर्व ${proofLen} पुरावा नोड्स वर दाखवले आहेत. लहान स्क्रीनवर आडवे स्क्रोल करा.`,
      stepByStepTitle: "टप्प्याटप्प्याने मार्ग (मजकूर पर्याय)",
      stepStartPrefix: "लॉग स्थान ",
      stepStartMid: "तुमची नोंद",
      stepSingle: "सिबलिंग पुरावा नोड्स आवश्यक नाहीत (एकल-नोंद स्नॅपशॉट).",
      stepCombinePrefix: "यासोबत जोडा: ",
      stepCombineNode: (n) => `पुरावा नोड ${n}`,
      stepResultPrefix: "निकाल जुळतो: ",
      stepResultStrong: "स्वाक्षरीकृत लॉग स्नॅपशॉट रूट",
      stepResultSize: (treeSize) => `(आकार ${treeSize}):`,
    },
  },
};
