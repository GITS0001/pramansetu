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
    title: "How Pramansetu catches secret changes to records",
    lead: "Today, most government portals ask you to take their current database at its word. Pramansetu keeps a permanent, privacy-safe public record seal for every issued document — so nobody can quietly alter or erase it later.",
    flowchartTitle: "Step-by-step: how your record is protected",
    flowchartLead:
      "Follow a single record from the issuing office to your phone. Switch between the normal path and a tampering attempt to see exactly where secret edits get caught.",
    threeStepsTitle: "Three simple steps from office desk to your phone",
    steps: [
      {
        title: "Office stamps your record",
        description:
          "When an office issues your certificate, it creates a unique unreadable code for the document, stamps it with a verified department seal, and gives you a QR code or proof file.",
      },
      {
        title: "Locked in the public record log",
        description:
          "That sealed code is added to a permanent public register with a public timestamp & record seal. Independent watchdogs confirm old entries are never rewritten.",
      },
      {
        title: "Check anywhere — even offline",
        description:
          "Anyone can scan the QR code or open the proof file on their own phone in milliseconds — confirming the document existed at that timestamp and has not changed since.",
      },
    ],
    merkleTitle: "How your phone confirms a record is in the log",
    merkleLeadBefore: "To check ",
    merkleLeadStrong: "Entry #0017 (Land record · Pune)",
    merkleLeadAfter:
      ", your phone does not need to download everyone else's records. It only combines your record's sealed code with two partner codes to match the public timestamp & record seal.",
    merkleRegionAria: "Diagram showing how a record connects to the public timestamp and record seal",
    merkleSvgAria: "Proof path connecting Entry #0017 and two partner codes up to Public Seal #0018",
    svgHeadTitle: "Public Timestamp & Record Seal (#0018)",
    svgSibling2: "Partner code #2 (included)",
    svgComputed: "Combined check code",
    svgEntryPrefix: "Record",
    svgNotNeeded: "Not needed to check #17",
    svgSibling1: "Partner code #1",
    svgYourRecord: "Your Record (#0017)",
    merkleCaption:
      "Green boxes show your record and the codes your phone checks; amber boxes show the two small partner codes bundled with your QR proof.",
    glossaryTitle: "Plain-English guide to key terms",
    glossary: [
      {
        term: "Unique record code (record fingerprint)",
        plain:
          "A 64-character sealed code created from your document plus a secret random key. Changing even one digit changes the entire code, while the code alone never reveals your name or personal details.",
      },
      {
        term: "Public record log & public seal",
        plain:
          "A permanent public register where new record codes can only be added, never erased. Each update creates a public timestamp & record seal locking the entire history up to that moment.",
      },
      {
        term: "Record proof path (inclusion proof)",
        plain:
          "A tiny list of partner codes inside your QR or proof file that lets your phone verify your record against the public seal without downloading the whole register.",
      },
      {
        term: "Independent watchdogs (monitor & witnesses)",
        plain:
          "Separate observers that keep their own copy of past public seals. If anyone tries to rewrite an old record or show two different histories, the mismatch is immediately exposed.",
      },
    ],
    ctaTitle: "Try checking a record or browsing the public log",
    ctaBody:
      "Remember: a valid check confirms this record was logged in the public record log and hasn't been changed since — it does not confirm whether the facts inside the document are true.",
    ctaVerify: "Check a record",
    ctaLog: "Browse public log",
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
    eyebrow: "Public record register · Private details stay hidden",
    title: "Public Record Register",
    lead: "Browse records locked in the public log with their public timestamp & record seal. Click any row to inspect its technical proof.",
    verifyCta: "Check a record",
    logHeadAria: "Current public timestamp and record seal",
    logHeadTitle: "Current Public Timestamp & Record Seal",
    connectedLive: "Connected to live public log",
    sampleSnapshot: "Showing sample data (offline preview)",
    stampLogged: "LOGGED",
    registerSize: "Total records logged",
    entriesWord: "records",
    rootHash: "Public record seal",
    lastUpdated: "Last updated",
    loggedEntriesPrefix: "Publicly logged records",
    filterDeptAria: "Filter by department",
    depts: { all: "All", revenue: "Revenue", land: "Land", rti: "RTI" },
    searchLabel: "Search by record number, title, office, or record code",
    searchPlaceholder: "Search by office, #number, or record code…",
    tableCaption: "Paginated public record register entries",
    cols: {
      number: "Number",
      title: "Record",
      office: "Department",
      timestamp: "Date Logged",
      hash: "Record Code",
      status: "Status",
      proof: "Proof",
    },
    inspect: "Inspect",
    inspectProofArrow: "View proof →",
    pageWord: "Page",
    ofWord: "of",
    previous: "Previous",
    next: "Next",
    drawerAriaPrefix: "Technical proof details for",
    closeDrawerAria: "Close proof drawer",
    drawerDescriptionBefore: "These proof codes connect record ",
    drawerDescriptionMid: " directly to public timestamp & record seal ",
    drawerDescriptionAfter: ". Altering this record would break the seal below.",
    loadingProof: "Loading proof details…",
    openFullVerifier: "Check a full record",
    closeDrawer: "Close",
    statusTags: { verified: "Verified", notFound: "Not found", recorded: "Logged" },
    proofList: {
      step1: "1. Record sealed code",
      step2Prefix: "2. Technical proof path",
      siblingSingular: "partner code",
      siblingPlural: "partner codes",
      step2Desc: "Combining your record code with these partner codes reproduces the public timestamp & record seal.",
      singleEntry: "Single-record register (no partner codes needed).",
      siblingStepPrefix: "Step",
      siblingStepSuffix: "partner",
      step3: "3. Resulting public record seal",
    },
    verifyForm: {
      labelBase: "Paste a 64-character Record ID",
      labelDropSuffix: " (or drop a proof file here)",
      helper:
        "A record ID is a unique sealed code for a document — it lets you check the public log without showing personal names or private numbers.",
      placeholder: "e.g. a80bf5a9f19c949bd2d0f47f7b3cae3a9285b08dec5426297f8915c7cb959d91",
      checking: "Checking public log…",
      submit: "Check record ID",
      tryExample: "Try a sample:",
      sampleLogged: "Sample logged record (#0017)",
      sampleMissing: "Sample altered / missing ID",
      verifiedInLog: "Found & unchanged",
      entryPrefix: "Record",
      addedPrefix: "Logged on",
      copyProof: "Copy technical proof",
      copiedProof: "Copied proof",
      matchPrefix: "Matches public timestamp & record seal",
      matchBody:
        "This record code is locked in the public register and has not changed since that timestamp. (Confirms the record was logged and unchanged — not whether the facts inside it are true.)",
      notFoundTag: "Not found",
      notFoundTitle: "Warning: This record ID does not match the public log",
      notFoundWhatMeans: "What this means:",
      notFoundBodyBefore:
        "either the document was altered after it was issued, the issuing office has not logged it yet, or the code was mistyped. If you have a QR code or proof file, check it in the ",
      notFoundLinkText: "full offline record checker",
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
    eyebrow: "Public record checker · Works offline · Your document stays on your device",
    stamp: "OFFLINE READY",
    stepsAria: "Verification steps",
    bundleLoadedPrefix: "Local trusted list loaded:",
    bundleLogKey: "public seal",
    bundleUpdated: "Updated",
    noBundleStrong: "No local trusted list loaded.",
    noBundleText: "Your check will still run offline, with a note that department seals came from the proof file itself.",
    cardTitle: "Check if this record was really issued and unchanged",
    cardDesc: "Scan the QR code on your document, upload your proof file, or paste your record code below.",
    tabAria: "Choose how to provide a proof",
    dropTitle: "Drop your proof file (.proof.json) here, or pick it from your device",
    dropSub: "Maximum file size: 20 KB. Checked on your device without uploading.",
    chooseFile: "Choose proof file",
    chooseFileAria: "Choose a .proof.json file",
    fileTooLarge: "That file is larger than 20 KB. Please choose a Pramansetu proof file.",
    emptyInputErr: "Paste your record proof code, upload a proof file, or scan the QR code to check.",
    inputTooLargeErr: "This proof is larger than the 20 KB limit. Please upload a valid Pramansetu proof file.",
    parseErr:
      "We could not read that proof. Make sure you pasted the complete proof code or uploaded the full proof file and try again.",
    proofInputLabel: "Proof text (record code or proof file contents)",
    proofInputPlaceholder: "Paste your record proof code or proof file text here",
    clearBtn: "Clear",
    quickSamplesLabel: "Try a quick sample:",
    sampleValid: "Try valid record",
    sampleTampered: "Try altered record",
    sampleNoBundle: "Try without trusted list",
    whatCheckedTitle: "Detailed checks run on your device",
    passed: "Passed",
    failed: "Failed",
    commitmentTerm: "Unique record code",
    commitmentExp:
      "A unique sealed code created from your document so your private details never appear in the public log.",
    commitmentTech: "SHA-256 salted commitment",
    inclusionTerm: "Confirmed in the public log",
    inclusionExp: "Proves your document's sealed code is locked inside the public timestamp & record seal.",
    inclusionTech: "RFC 9162 Merkle inclusion proof",
    keyPillActive: "Active seal",
    keyPillReview: "Needs office check",
    keyPillNotChecked: "Not checked",
    keyPillRejected: "Rejected seal",
    witnessTitle: "Independent watchdogs agree (optional)",
    witnessTerm: "Independent watchdogs",
    witnessExp:
      "Separate observers who co-sign the public log so nobody can show different histories to different people.",
    witnessTech: "witness_quorum",
    witnessAgreed: (valid, threshold) => `${valid} of ${threshold} agreed`,
    witnessNotIncluded: "Not included (optional)",
    witnessCheckedDesc: "Optional watchdog co-signatures were verified against your local trusted list.",
    witnessOptionalDesc: "Watchdog co-signatures are optional; leaving them out does not mean a check failed.",
    techShow: "View Technical Proof (For Auditors & Judges)",
    techHide: "Hide Technical Proof",
    techRef: "Record reference",
    techDeptKey: "Department & seal key ID",
    techCommitment: "Record fingerprint (SHA-256 commitment)",
    techRoot: "Public timestamp & record seal (Merkle root)",
    techProofLen: "Proof path length",
    techHashNodes: (n) => `${n} hash node(s)`,
    techKeyStatus: "Key status code",
    onlineCardTitle: "Check online for newer updates or cancellations (optional)",
    onlineCardDesc:
      "Uses the internet to see if the department issued a corrected version or cancelled this record after it was first logged.",
    onlineLoadingText: "Checking public log...",
    onlineErr: "Could not reach the public log right now. Your offline result above is still valid on this device.",
    onlineHistoryFor: "Record history for",
    onlineRevoked: "Cancelled (Revoked) in public log",
    onlineVersions: (n) => `${n} versions — corrected version exists (original history is preserved)`,
    onlineLatest: "Latest version in public log",
    onlineAppendProofLabel: "History check (log never rewritten):",
    onlineConsistentTrue: "Confirmed — the latest public log cleanly extends your snapshot.",
    onlineConsistentFalse: "Warning — the latest public log does not match this earlier snapshot.",
    onlineConsistentNull: "Already at the latest public snapshot.",
    hashLookupTitle: "Check using a 64-character Record ID",
    hashLookupLead:
      "Only have a 64-character record ID from the public register? Paste or drop it below to check its status and copy its proof.",
    summaryTitle: "Pramansetu Verification Summary",
    summaryResultPrefix: "Result",
    summarySnapshotPrefix: "Log snapshot",
    summaryKeyStatusPrefix: "Department seal status",
    summaryNote: "Note: Confirms logged and unchanged since snapshot; does not confirm facts inside the document are true.",
    hero: {
      snapshotPrefix: "Public seal · Log snapshot #",
      snapshotUnavailable: "Public seal unavailable",
      nextStepPrefix: "Next step: ",
      failReasonPrefix: "Warning: This record does not match the public log and may have been altered because ",
      failReasonFallback: "Warning: This record does not match the public log and may have been altered.",
      failNextStep: "Ask the issuing department for a fresh proof file or contact an auditor.",
      caveatNextStep: "Refresh the trusted list when online, or ask the department to confirm its seal.",
      verifiedReason: "Every check passed against your local trusted list — the department seal and public timestamp match.",
      failedChecks: {
        commitment: "the record fingerprint does not match",
        entry_structure: "the record format is invalid",
        issuer_sig: "the department seal could not be verified",
        checkpoint_sig: "the public timestamp & record seal could not be verified",
        index_bounds: "the record number falls outside the public log",
        inclusion_proof: "the proof that this record is in the log failed",
        keys_trusted: "the department seal does not match the trusted list",
        revoked: "the department seal was already cancelled",
        not_enrolled: "the department seal was not registered yet",
      },
      caveats: {
        noBundle: "The department seal was not checked against a trusted list.",
        suspectWindow: "This record was issued during a reported key-compromise window and requires review.",
        unknownKey: "The department seal was not checked against an indexed trusted list.",
        outdated: "Your local trusted list is older than this proof; seal history may be outdated.",
        witnessQuorum: "Optional independent witness quorum was not met for this public seal.",
      },
    },
    qrScanner: {
      noticeTitle: "Before turning on your camera",
      noticeBody:
        "Your camera stays on your device and nothing is uploaded. Point it at the QR code on your certificate to check it automatically.",
      startBtn: "Turn on camera & scan QR",
      stopBtn: "Stop camera",
      httpsHint: "Works on HTTPS or localhost.",
      noCameraErr:
        "Your browser cannot open the camera here (camera scanning needs HTTPS or localhost). Use Upload proof file or Paste code instead.",
      deniedErr:
        "Camera permission was denied or no camera was found. Allow camera access or switch to Upload proof file or Paste code.",
    },
  },
  hi: {
    eyebrow: "सार्वजनिक रिकॉर्ड जांचकर्ता · ऑफ़लाइन काम करता है · दस्तावेज़ आपके डिवाइस पर ही रहता है",
    stamp: "ऑफ़लाइन तैयार",
    stepsAria: "सत्यापन चरण",
    bundleLoadedPrefix: "स्थानीय विश्वसनीय सूची लोड:",
    bundleLogKey: "सार्वजनिक सील",
    bundleUpdated: "अपडेट",
    noBundleStrong: "कोई स्थानीय विश्वसनीय सूची लोड नहीं है।",
    noBundleText: "जांच फिर भी ऑफ़लाइन चलेगी, इस सूचना के साथ कि विभाग की मुहर प्रमाण फ़ाइल से ही जांची गई है।",
    cardTitle: "जांचें कि यह रिकॉर्ड सच में जारी हुआ था और बदला नहीं गया है",
    cardDesc: "दस्तावेज़ का QR कोड स्कैन करें, प्रमाण फ़ाइल अपलोड करें या नीचे रिकॉर्ड कोड पेस्ट करें।",
    tabAria: "प्रमाण देने का तरीका चुनें",
    dropTitle: "अपनी प्रमाण फ़ाइल (.proof.json) यहाँ छोड़ें या डिवाइस से चुनें",
    dropSub: "अधिकतम फ़ाइल आकार: 20 KB। अपलोड किए बिना आपके डिवाइस पर ही जांचा जाता है।",
    chooseFile: "प्रमाण फ़ाइल चुनें",
    chooseFileAria: ".proof.json फ़ाइल चुनें",
    fileTooLarge: "यह फ़ाइल 20 KB से बड़ी है। कृपया मान्य प्रमाणसेतु प्रमाण फ़ाइल चुनें।",
    emptyInputErr: "जांचने के लिए रिकॉर्ड कोड पेस्ट करें, प्रमाण फ़ाइल अपलोड करें या QR कोड स्कैन करें।",
    inputTooLargeErr: "यह प्रमाण 20 KB की सीमा से बड़ा है। कृपया मान्य प्रमाणसेतु प्रमाण फ़ाइल अपलोड करें।",
    parseErr:
      "हम यह प्रमाण पढ़ नहीं सके। जांचें कि आपने पूरा कोड या पूरी प्रमाण फ़ाइल डाली है और फिर प्रयास करें।",
    proofInputLabel: "प्रमाण टेक्स्ट (रिकॉर्ड कोड या प्रमाण फ़ाइल की सामग्री)",
    proofInputPlaceholder: "अपना रिकॉर्ड प्रमाण कोड या फ़ाइल टेक्स्ट यहाँ पेस्ट करें",
    clearBtn: "साफ़ करें",
    quickSamplesLabel: "त्वरित उदाहरण आज़माएँ:",
    sampleValid: "मान्य रिकॉर्ड आज़माएँ",
    sampleTampered: "बदला हुआ रिकॉर्ड आज़माएँ",
    sampleNoBundle: "सूची के बिना आज़माएँ",
    whatCheckedTitle: "आपके डिवाइस पर चली विस्तृत जांचें",
    passed: "सफल",
    failed: "असफल",
    commitmentTerm: "अद्वितीय रिकॉर्ड कोड",
    commitmentExp:
      "आपके दस्तावेज़ से बना अनूठा सीलबंद कोड, जिससे आपके निजी विवरण कभी सार्वजनिक लॉग में नहीं जाते।",
    commitmentTech: "SHA-256 सॉल्टेड कमिटमेंट",
    inclusionTerm: "सार्वजनिक लॉग में पुष्टि",
    inclusionExp: "यह सिद्ध करता है कि आपके दस्तावेज़ का सीलबंद कोड सार्वजनिक समय-मुहर और रिकॉर्ड सील में दर्ज है।",
    inclusionTech: "RFC 9162 मर्कल इनक्लूज़न प्रूफ़",
    keyPillActive: "सक्रिय मुहर",
    keyPillReview: "कार्यालय जांच आवश्यक",
    keyPillNotChecked: "नहीं जांचा गया",
    keyPillRejected: "अस्वीकृत मुहर",
    witnessTitle: "स्वतंत्र निगरानी सहमति (वैकल्पिक)",
    witnessTerm: "स्वतंत्र निगरानी सेवाएँ",
    witnessExp:
      "अलग पर्यवेक्षक जो सार्वजनिक लॉग पर सह-हस्ताक्षर करते हैं ताकि किसी को अलग इतिहास न दिखाया जा सके।",
    witnessTech: "witness_quorum",
    witnessAgreed: (valid, threshold) => `${threshold} में से ${valid} सहमत`,
    witnessNotIncluded: "शामिल नहीं (वैकल्पिक)",
    witnessCheckedDesc: "स्थानीय विश्वसनीय सूची के विरुद्ध वैकल्पिक निगरानी सह-हस्ताक्षर जांचे गए।",
    witnessOptionalDesc: "निगरानी सह-हस्ताक्षर वैकल्पिक हैं; न होने का मतलब विफलता नहीं है।",
    techShow: "तकनीकी प्रमाण देखें (ऑडिटर और जजों के लिए)",
    techHide: "तकनीकी प्रमाण छिपाएँ",
    techRef: "रिकॉर्ड संदर्भ",
    techDeptKey: "विभाग और मुहर कुंजी ID",
    techCommitment: "रिकॉर्ड फ़िंगरप्रिंट (SHA-256 कमिटमेंट)",
    techRoot: "सार्वजनिक समय-मुहर व सील (मर्कल रूट)",
    techProofLen: "प्रमाण पथ लंबाई",
    techHashNodes: (n) => `${n} हैश नोड`,
    techKeyStatus: "कुंजी स्थिति कोड",
    onlineCardTitle: "नए अपडेट या रद्दीकरण के लिए ऑनलाइन जांचें (वैकल्पिक)",
    onlineCardDesc:
      "यह देखने के लिए इंटरनेट का उपयोग करता है कि बाद में विभाग ने कोई सुधारित संस्करण जारी किया या रिकॉर्ड रद्द किया।",
    onlineLoadingText: "सार्वजनिक लॉग जांच रहे हैं...",
    onlineErr: "अभी सार्वजनिक लॉग तक नहीं पहुँचा जा सका। ऊपर दिया गया आपका ऑफ़लाइन परिणाम अभी भी मान्य है।",
    onlineHistoryFor: "रिकॉर्ड इतिहास:",
    onlineRevoked: "सार्वजनिक लॉग में रद्द (निरस्त)",
    onlineVersions: (n) => `${n} संस्करण — सुधारित संस्करण मौजूद (मूल इतिहास सुरक्षित)`,
    onlineLatest: "सार्वजनिक लॉग में नवीनतम संस्करण",
    onlineAppendProofLabel: "इतिहास जांच (लॉग बदला नहीं गया):",
    onlineConsistentTrue: "पुष्ट — नवीनतम सार्वजनिक लॉग आपके स्नैपशॉट का सही विस्तार है।",
    onlineConsistentFalse: "चेतावनी — नवीनतम सार्वजनिक लॉग इस पुराने स्नैपशॉट से मेल नहीं खाता।",
    onlineConsistentNull: "पहले से ही नवीनतम सार्वजनिक स्नैपशॉट पर है।",
    hashLookupTitle: "64-अक्षर के रिकॉर्ड ID से जांचें",
    hashLookupLead:
      "यदि आपके पास सार्वजनिक रजिस्टर का केवल 64-अक्षर का रिकॉर्ड ID है, तो उसकी स्थिति देखने के लिए नीचे पेस्ट करें।",
    summaryTitle: "प्रमाणसेतु सत्यापन सारांश",
    summaryResultPrefix: "परिणाम",
    summarySnapshotPrefix: "लॉग स्नैपशॉट",
    summaryKeyStatusPrefix: "विभागीय मुहर स्थिति",
    summaryNote: "नोट: यह स्नैपशॉट के बाद अपरिवर्तित होने की पुष्टि करता है; सामग्री के सत्य होने की नहीं।",
    hero: {
      snapshotPrefix: "सार्वजनिक सील · लॉग स्नैपशॉट #",
      snapshotUnavailable: "सार्वजनिक सील उपलब्ध नहीं",
      nextStepPrefix: "अगला कदम: ",
      failReasonPrefix: "चेतावनी: यह रिकॉर्ड सार्वजनिक लॉग से मेल नहीं खाता और इसमें बदलाव हो सकता है क्योंकि ",
      failReasonFallback: "चेतावनी: यह रिकॉर्ड सार्वजनिक लॉग से मेल नहीं खाता और इसमें बदलाव हो सकता है।",
      failNextStep: "जारीकर्ता विभाग से नई प्रमाण फ़ाइल मांगें या ऑडिटर से संपर्क करें।",
      caveatNextStep: "ऑनलाइन होने पर विश्वसनीय सूची ताज़ा करें, या विभाग से मुहर की पुष्टि करें।",
      verifiedReason: "स्थानीय विश्वसनीय सूची के विरुद्ध हर जांच सफल रही — विभाग की मुहर और सार्वजनिक समय-मुहर मेल खाते हैं।",
      failedChecks: {
        commitment: "रिकॉर्ड फ़िंगरप्रिंट मेल नहीं खाता",
        entry_structure: "रिकॉर्ड प्रारूप अमान्य है",
        issuer_sig: "विभाग की मुहर सत्यापित नहीं हुई",
        checkpoint_sig: "सार्वजनिक समय-मुहर व सील सत्यापित नहीं हुई",
        index_bounds: "रिकॉर्ड संख्या सार्वजनिक लॉग की सीमा से बाहर है",
        inclusion_proof: "लॉग में शामिल होने का प्रमाण असफल रहा",
        keys_trusted: "विभाग की मुहर विश्वसनीय सूची से मेल नहीं खाती",
        revoked: "विभाग की मुहर पहले ही रद्द हो चुकी थी",
        not_enrolled: "विभाग की मुहर तब तक पंजीकृत नहीं थी",
      },
      caveats: {
        noBundle: "विभाग की मुहर विश्वसनीय सूची से नहीं जांची गई।",
        suspectWindow: "यह रिकॉर्ड रिपोर्ट की गई कुंजी-समझौता अवधि में जारी हुआ था और समीक्षा आवश्यक है।",
        unknownKey: "विभाग की मुहर अनुक्रमित विश्वसनीय सूची से नहीं जांची गई।",
        outdated: "आपकी स्थानीय विश्वसनीय सूची इस प्रमाण से पुरानी है; मुहर इतिहास पुराना हो सकता है।",
        witnessQuorum: "इस सार्वजनिक सील के लिए वैकल्पिक स्वतंत्र निगरानी कोरम पूरा नहीं हुआ।",
      },
    },
    qrScanner: {
      noticeTitle: "कैमरा चालू करने से पहले",
      noticeBody:
        "आपका कैमरा इसी डिवाइस पर रहता है और कुछ अपलोड नहीं होता। प्रमाणपत्र के QR कोड पर दिखाएँ — जांच अपने आप शुरू हो जाएगी।",
      startBtn: "कैमरा चालू करें और QR स्कैन करें",
      stopBtn: "कैमरा बंद करें",
      httpsHint: "HTTPS या localhost पर काम करता है।",
      noCameraErr:
        "आपका ब्राउज़र यहाँ कैमरा नहीं खोल सकता (QR स्कैनिंग के लिए HTTPS या localhost चाहिए)। फ़ाइल अपलोड या कोड पेस्ट टैब उपयोग करें।",
      deniedErr:
        "कैमरा अनुमति नहीं मिली या कैमरा उपलब्ध नहीं है। अनुमति दें या फ़ाइल अपलोड / कोड पेस्ट चुनें।",
    },
  },
  mr: {
    eyebrow: "सार्वजनिक नोंद तपासणी · ऑफलाइन चालते · तुमचे कागदपत्र तुमच्याच डिव्हाइसवर राहते",
    stamp: "ऑफलाइन सज्ज",
    stepsAria: "पडताळणी टप्पे",
    bundleLoadedPrefix: "स्थानिक विश्वासार्ह यादी लोड:",
    bundleLogKey: "सार्वजनिक सील",
    bundleUpdated: "अपडेट",
    noBundleStrong: "स्थानिक विश्वासार्ह यादी लोड केलेली नाही.",
    noBundleText: "तपासणी तरीही ऑफलाइन चालेल, पण विभागाची मोहर फक्त पुरावा फाइलवरून तपासली जाईल.",
    cardTitle: "ही नोंद खरंच जारी झाली होती आणि बदलली नाही का ते तपासा",
    cardDesc: "तुमच्या कागदपत्रावरील QR कोड स्कॅन करा, पुरावा फाइल अपलोड करा किंवा खाली कोड पेस्ट करा.",
    tabAria: "पुरावा देण्याची पद्धत निवडा",
    dropTitle: "तुमची पुरावा फाइल (.proof.json) येथे सोडा किंवा डिव्हाइसवरून निवडा",
    dropSub: "कमाल फाइल आकार: 20 KB. अपलोड न करता तुमच्या डिव्हाइसवरच तपासले जाते.",
    chooseFile: "पुरावा फाइल निवडा",
    chooseFileAria: ".proof.json फाइल निवडा",
    fileTooLarge: "ही फाइल 20 KB पेक्षा मोठी आहे. कृपया वैध प्रमाणसेतू पुरावा फाइल निवडा.",
    emptyInputErr: "तपासण्यासाठी रेकॉर्ड कोड पेस्ट करा, पुरावा फाइल अपलोड करा किंवा QR कोड स्कॅन करा.",
    inputTooLargeErr: "हा पुरावा 20 KB मर्यादेपेक्षा मोठा आहे. कृपया वैध प्रमाणसेतू पुरावा फाइल अपलोड करा.",
    parseErr:
      "आम्ही हा पुरावा वाचू शकलो नाही. तुम्ही पूर्ण कोड किंवा पूर्ण पुरावा फाइल दिली आहे का ते तपासा.",
    proofInputLabel: "पुरावा मजकूर (रेकॉर्ड कोड किंवा पुरावा फाइल मजकूर)",
    proofInputPlaceholder: "तुमचा रेकॉर्ड पुरावा कोड किंवा फाइल मजकूर येथे पेस्ट करा",
    clearBtn: "साफ करा",
    quickSamplesLabel: "झटपट नमुने तपासा:",
    sampleValid: "वैध नोंद तपासा",
    sampleTampered: "बदललेली नोंद तपासा",
    sampleNoBundle: "यादीशिवाय तपासा",
    whatCheckedTitle: "तुमच्या डिव्हाइसवर झालेल्या सविस्तर तपासण्या",
    passed: "उत्तीर्ण",
    failed: "अयशस्वी",
    commitmentTerm: "खास रेकॉर्ड कोड",
    commitmentExp:
      "तुमच्या कागदपत्रापासून तयार केलेला सीलबंद कोड, ज्यामुळे तुमची खाजगी माहिती कधीही सार्वजनिक लॉगवर जात नाही.",
    commitmentTech: "SHA-256 सॉल्टेड कमिटमेंट",
    inclusionTerm: "सार्वजनिक लॉगमध्ये खात्री",
    inclusionExp: "तुमच्या कागदपत्राचा सीलबंद कोड सार्वजनिक वेळ-मोहर व सीलमध्ये नोंदवलेला असल्याचे सिद्ध करते.",
    inclusionTech: "RFC 9162 मर्कल इन्क्लूजन पुरावा",
    keyPillActive: "सक्रिय मोहर",
    keyPillReview: "कार्यालय तपासणी आवश्यक",
    keyPillNotChecked: "तपासलेले नाही",
    keyPillRejected: "नाकारलेली मोहर",
    witnessTitle: "स्वतंत्र निरीक्षकांची सहमती (ऐच्छिक)",
    witnessTerm: "स्वतंत्र निरीक्षक",
    witnessExp:
      "वेगळे निरीक्षक जे सार्वजनिक लॉगवर सह-स्वाक्षरी करतात जेणेकरून कोणालाही वेगळा इतिहास दाखवता येणार नाही.",
    witnessTech: "witness_quorum",
    witnessAgreed: (valid, threshold) => `${threshold} पैकी ${valid} सहमत`,
    witnessNotIncluded: "समाविष्ट नाही (ऐच्छिक)",
    witnessCheckedDesc: "स्थानिक विश्वासार्ह यादीशी ऐच्छिक निरीक्षक सह-स्वाक्षऱ्या तपासल्या गेल्या.",
    witnessOptionalDesc: "निरीक्षक सह-स्वाक्षऱ्या ऐच्छिक आहेत; त्या नसणे म्हणजे तपासणी अयशस्वी होणे नव्हे.",
    techShow: "तांत्रिक पुरावा पहा (ऑडिटर आणि जजांसाठी)",
    techHide: "तांत्रिक पुरावा लपवा",
    techRef: "रेकॉर्ड संदर्भ",
    techDeptKey: "विभाग आणि मोहर किल्ली ID",
    techCommitment: "रेकॉर्ड फिंगरप्रिंट (SHA-256 कमिटमेंट)",
    techRoot: "सार्वजनिक वेळ-मोहर व सील (मर्कल रूट)",
    techProofLen: "पुरावा मार्ग लांबी",
    techHashNodes: (n) => `${n} हॅश नोड`,
    techKeyStatus: "किल्ली स्थिती कोड",
    onlineCardTitle: "नवीन बदल किंवा रद्दीकरणासाठी ऑनलाइन तपासा (ऐच्छिक)",
    onlineCardDesc:
      "नंतर विभागाने दुरुस्त आवृत्ती जारी केली किंवा ही नोंद रद्द केली का ते तपासण्यासाठी इंटरनेट वापरते.",
    onlineLoadingText: "सार्वजनिक लॉग तपासत आहे...",
    onlineErr: "सध्या सार्वजनिक लॉगपर्यंत पोहोचता आले नाही. वरील तुमचा ऑफलाइन निकाल अजूनही वैध आहे.",
    onlineHistoryFor: "नोंदीचा इतिहास:",
    onlineRevoked: "सार्वजनिक लॉगमध्ये रद्द",
    onlineVersions: (n) => `${n} आवृत्त्या — दुरुस्त आवृत्ती आहे (मूळ इतिहास जतन आहे)`,
    onlineLatest: "सार्वजनिक लॉगमधील नवीनतम आवृत्ती",
    onlineAppendProofLabel: "इतिहास तपासणी (लॉग बदललेला नाही):",
    onlineConsistentTrue: "पुष्टी — नवीनतम सार्वजनिक लॉग या स्नॅपशॉटचा सुसंगत विस्तार आहे.",
    onlineConsistentFalse: "इशारा — नवीनतम सार्वजनिक लॉग या जुन्या स्नॅपशॉटशी जुळत नाही.",
    onlineConsistentNull: "आधीच नवीनतम सार्वजनिक स्नॅपशॉटवर आहे.",
    hashLookupTitle: "64-अक्षरी रेकॉर्ड ID ने तपासा",
    hashLookupLead:
      "सार्वजनिक रजिस्टरमधील फक्त 64-अक्षरी रेकॉर्ड ID आहे का? त्याची स्थिती पाहण्यासाठी खाली पेस्ट करा.",
    summaryTitle: "प्रमाणसेतू पडताळणी सारांश",
    summaryResultPrefix: "निकाल",
    summarySnapshotPrefix: "लॉग स्नॅपशॉट",
    summaryKeyStatusPrefix: "विभागीय मोहर स्थिती",
    summaryNote: "टीप: स्नॅपशॉटनंतर नोंद बदलली नसल्याची खात्री देते; मजकूर खरा असल्याचे सिद्ध करत नाही.",
    hero: {
      snapshotPrefix: "सार्वजनिक सील · लॉग स्नॅपशॉट #",
      snapshotUnavailable: "सार्वजनिक सील उपलब्ध नाही",
      nextStepPrefix: "पुढील पाऊल: ",
      failReasonPrefix: "इशारा: ही नोंद सार्वजनिक लॉगशी जुळत नाही आणि त्यात बदल झालेला असू शकतो कारण ",
      failReasonFallback: "इशारा: ही नोंद सार्वजनिक लॉगशी जुळत नाही आणि त्यात बदल झालेला असू शकतो.",
      failNextStep: "जारीकर्ता विभागाकडून नवीन पुरावा फाइल मागा किंवा ऑडिटरशी संपर्क साधा.",
      caveatNextStep: "ऑनलाइन असताना विश्वासार्ह यादी ताजी करा, किंवा विभागाकडून मोहरीची खात्री करा.",
      verifiedReason: "स्थानिक विश्वासार्ह यादीविरुद्ध प्रत्येक तपासणी उत्तीर्ण झाली — विभागाची मोहर व सार्वजनिक वेळ-मोहर जुळतात.",
      failedChecks: {
        commitment: "रेकॉर्ड फिंगरप्रिंट जुळत नाही",
        entry_structure: "नोंदीचे स्वरूप अवैध आहे",
        issuer_sig: "विभागाची मोहर सत्यापित झाली नाही",
        checkpoint_sig: "सार्वजनिक वेळ-मोहर व सील सत्यापित झाली नाही",
        index_bounds: "नोंद क्रमांक सार्वजनिक लॉगच्या मर्यादेबाहेर आहे",
        inclusion_proof: "लॉगमध्ये समाविष्ट असल्याचा पुरावा अयशस्वी झाला",
        keys_trusted: "विभागाची मोहर विश्वासार्ह यादीशी जुळत नाही",
        revoked: "विभागाची मोहर आधीच रद्द झाली होती",
        not_enrolled: "विभागाची मोहर तेव्हा नोंदणीकृत नव्हती",
      },
      caveats: {
        noBundle: "विभागाची मोहर विश्वासार्ह यादीशी तपासलेली नाही.",
        suspectWindow: "ही नोंद तडजोड झालेल्या कालावधीत जारी झाली होती आणि पुनरावलोकन आवश्यक आहे.",
        unknownKey: "विभागाची मोहर अनुक्रमित विश्वासार्ह यादीशी तपासलेली नाही.",
        outdated: "तुमची स्थानिक विश्वासार्ह यादी या पुराव्यापेक्षा जुनी आहे; मोहर इतिहास जुना असू शकतो.",
        witnessQuorum: "या सार्वजनिक सीलसाठी ऐच्छिक स्वतंत्र निरीक्षक कोरम पूर्ण झाला नाही.",
      },
    },
    qrScanner: {
      noticeTitle: "कॅमेरा चालू करण्यापूर्वी",
      noticeBody:
        "तुमचा कॅमेरा याच डिव्हाइसवर राहतो आणि काहीही अपलोड होत नाही. प्रमाणपत्रावरील QR कोडवर धरा — तपासणी आपोआप सुरू होईल.",
      startBtn: "कॅमेरा चालू करा आणि QR स्कॅन करा",
      stopBtn: "कॅमेरा बंद करा",
      httpsHint: "HTTPS किंवा localhost वर चालते.",
      noCameraErr:
        "तुमचा ब्राउझर येथे कॅमेरा उघडू शकत नाही (QR स्कॅनसाठी HTTPS किंवा localhost आवश्यक आहे). पुरावा फाइल अपलोड किंवा कोड पेस्ट वापरा.",
      deniedErr:
        "कॅमेरा परवानगी नाकारली गेली किंवा कॅमेरा सापडला नाही. परवानगी द्या किंवा पुरावा फाइल अपलोड / कोड पेस्ट वापरा.",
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
    visualPill: "Auditor & judge view",
    title: "Record Proof Path",
    subtitle:
      "Pick any record number in the public log to see how it connects to the public timestamp & record seal.",
    loadErr: "Could not reach the public log to load the latest seal.",
    proofErr: "Could not load the proof path for this record.",
    recordPosLabel: (max) => `Record number (0 to ${max}):`,
    proofNodesRequired: (count, treeSize) =>
      `${count} partner code${count === 1 ? "" : "s"} needed for public seal #${treeSize}`,
    emptyTitle: "No records in the public log yet",
    emptyDesc: "Issue a sample record from the Department page to inspect its proof path here.",
    svg: {
      legendAria: "Diagram legend",
      yourRecord: "Your record",
      proofNodes: "Partner codes",
      signedRoot: "Public record seal",
      regionAria: "Scrollable record proof path diagram",
      svgAria: (idx, proofLen, treeSize) =>
        `Proof path connecting record ${idx} through ${proofLen} partner codes to public record seal #${treeSize}`,
      signedRootLabel: (treeSize) => `Public Record Seal (#${treeSize})`,
      proofNodeLabel: (n) => `Partner code ${n}`,
      first16Note: (treeSize, proofLen) =>
        `Showing first 16 records of ${treeSize}; all ${proofLen} partner code(s) are shown above. Scroll horizontally on narrow screens.`,
      stepByStepTitle: "Step-by-step path (plain text)",
      stepStartPrefix: "Start with ",
      stepStartMid: "your record",
      stepSingle: "No partner codes needed (single-record log).",
      stepCombinePrefix: "Combine with ",
      stepCombineNode: (n) => `partner code ${n}`,
      stepResultPrefix: "Result matches the ",
      stepResultStrong: "public timestamp & record seal",
      stepResultSize: (treeSize) => `(total ${treeSize}):`,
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
