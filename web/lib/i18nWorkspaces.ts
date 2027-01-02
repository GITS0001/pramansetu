/**
 * Translations (EN / HI / MR) for /department, /monitor, and /attack workspaces.
 * Hindi (hi) and Marathi (mr) translations are drafts for prototype review.
 */

import type { Lang } from "./i18n";

export const DEPARTMENT_I18N: Record<
  Lang,
  {
    badge: string;
    title: string;
    subtitle: string;
    tabsAria: string;
    tabLabels: { revenue: string; land: string; rti: string };
    deptMeta: {
      revenue: {
        label: string;
        fields: Record<string, { label: string; placeholder: string }>;
      };
      land: {
        label: string;
        fields: Record<string, { label: string; placeholder: string }>;
      };
      rti: {
        label: string;
        fields: Record<string, { label: string; placeholder: string }>;
      };
    };
    sampleFill: string;
    issueBtn: string;
    issuingBtn: string;
    errReachDept: string;
    errIssue: string;
    errAction: (kind: "correct" | "revoke") => string;
    errEnterField: (label: string) => string;
    errWholeNumber: string;
    errTitle: string;
    toastIssuedTitle: string;
    toastIssuedFail: string;
    toastRefPrefix: string;
    toastCorrectedTitle: string;
    toastRevokedTitle: string;
    toastUpdatedDesc: (ref: string) => string;
    toastActionFail: (kind: "correct" | "revoke") => string;
    qrCardTitle: string;
    noProofTitle: string;
    noProofDesc: string;
    committedTitle: string;
    committedReadyBefore: string;
    committedReadyAfter: string;
    qrSizePrefix: string;
    qrBytesSuffix: string;
    fitsQr: string;
    tooLargeQr: string;
    makeFullscreen: string;
    downloadProof: string;
    copyText: string;
    copiedPsp1: string;
    issuedRecordsTitle: (deptUpper: string) => string;
    noRecordsTitle: string;
    noRecordsDesc: string;
    tableCaption: (dept: string) => string;
    cols: { ref: string; version: string; status: string; logIndex: string; actions: string };
    statusLabels: { active: string; superseded: string; revoked: string };
    actions: { package: string; history: string; correct: string; revoke: string };
    fullscreenAria: string;
    fullscreenTitle: string;
    closeFullscreen: string;
    historyTitle: (ref: string) => string;
    historyDesc: string;
    eventKinds: { issued: string; corrected: string; revoked: string };
    logPrefix: string;
    recordedAt: (ts: string) => string;
    linkedFrom: (ver: number) => string;
    initialEntry: string;
    close: string;
    confirmRevokeTitle: string;
    confirmCorrectTitle: string;
    cancel: string;
    confirmRevokeBtn: string;
    confirmCorrectBtn: string;
    confirmRevokeBefore: string;
    confirmRevokeAfter: string;
    confirmCorrectBefore: (nextVer: number) => string;
    confirmCorrectAfter: string;
  }
> = {
  en: {
    badge: "Department workspace · Sample records",
    title: "Issue & Manage Records",
    subtitle:
      "Issue certificates to the public log, generate a scannable QR proof for citizens, and publish corrections or cancellations while keeping full history.",
    tabsAria: "Choose issuing department",
    tabLabels: { revenue: "Revenue", land: "Land", rti: "RTI" },
    deptMeta: {
      revenue: {
        label: "Revenue (Income Certificate)",
        fields: {
          certificate_no: { label: "Certificate number", placeholder: "SYNTH-INC-2026-9001" },
          applicant_alias: { label: "Applicant name / alias (sample)", placeholder: "Citizen-Sample" },
          annual_income_inr: { label: "Annual income (whole INR)", placeholder: "320000" },
          district_code: { label: "District code", placeholder: "DIST-01" },
          financial_year: { label: "Financial year", placeholder: "2026-27" },
        },
      },
      land: {
        label: "Land (Land Extract)",
        fields: {
          parcel_id: { label: "Plot / Parcel ID", placeholder: "SYNTH-PLOT-901" },
          holder_alias: { label: "Landholder name / alias (sample)", placeholder: "Landholder-Sample" },
          area_sq_m: { label: "Area (whole sq. metres)", placeholder: "240" },
          taluka_code: { label: "Taluka code", placeholder: "TAL-02" },
          land_class: { label: "Land type", placeholder: "residential" },
        },
      },
      rti: {
        label: "RTI (RTI Reply)",
        fields: {
          application_no: { label: "Application number", placeholder: "SYNTH-RTI-2026-901" },
          requester_alias: { label: "Applicant name / alias (sample)", placeholder: "Requester-Sample" },
          public_authority: { label: "Public office", placeholder: "Dept-Unit-1" },
          disclosed_pages: { label: "Pages disclosed (whole number)", placeholder: "8" },
          summary: { label: "Reply summary", placeholder: "Synthetic RTI disclosure summary" },
        },
      },
    },
    sampleFill: "Fill sample details",
    issueBtn: "Issue & seal record",
    issuingBtn: "Sealing record...",
    errReachDept: "Could not reach the Department service. Check that the backend is running and try again.",
    errIssue: "Could not issue and seal this record. Check that the public log service is running.",
    errAction: (kind) => `Could not ${kind} this record. It may already be replaced or cancelled.`,
    errEnterField: (label) => `Enter a value for ${label.toLowerCase()}.`,
    errWholeNumber: "Use a whole number (no decimals).",
    errTitle: "Could not complete request",
    toastIssuedTitle: "Record issued & sealed",
    toastIssuedFail: "Could not issue record",
    toastRefPrefix: "Record ID",
    toastCorrectedTitle: "Corrected version logged (original history is preserved)",
    toastRevokedTitle: "Record cancelled (revoked) in public log",
    toastUpdatedDesc: (ref) => `Record ${ref} updated with a new version in history.`,
    toastActionFail: (kind) => `Could not ${kind} record`,
    qrCardTitle: "Citizen QR Code & Proof File",
    noProofTitle: "No record selected yet",
    noProofDesc:
      "Issue a new record on the left, or click Package on any record below to view its QR code and downloadable proof file.",
    committedTitle: "Record sealed in the public log",
    committedReadyBefore: "Record ",
    committedReadyAfter: " is ready to share with the citizen.",
    qrSizePrefix: "QR code size:",
    qrBytesSuffix: "bytes",
    fitsQr: "Ready to scan as QR",
    tooLargeQr: "Too large for QR — download file instead",
    makeFullscreen: "Enlarge QR for phone scanning",
    downloadProof: "Download proof file",
    copyText: "Copy proof code",
    copiedPsp1: "Proof code copied",
    issuedRecordsTitle: (deptUpper) => `Issued Records (${deptUpper})`,
    noRecordsTitle: "No records issued in this department yet",
    noRecordsDesc: "Use the form above to issue your first sample record.",
    tableCaption: (dept) => `Issued records for ${dept}`,
    cols: { ref: "Record ID", version: "Version", status: "Status", logIndex: "Public log #", actions: "Actions" },
    statusLabels: { active: "Current", superseded: "Replaced by newer version", revoked: "Cancelled (Revoked)" },
    actions: { package: "Package", history: "History", correct: "Correct", revoke: "Revoke" },
    fullscreenAria: "Fullscreen QR code",
    fullscreenTitle: "Scan with Citizen Record Checker (/verify)",
    closeFullscreen: "Close fullscreen",
    historyTitle: (ref) => `Correction & version history (${ref})`,
    historyDesc:
      "Full record history: every correction or cancellation adds a new version while original history is preserved.",
    eventKinds: {
      issued: "Original record issued",
      corrected: "Corrected version (original history is preserved)",
      revoked: "Cancelled (Revoked)",
    },
    logPrefix: "Public log #",
    recordedAt: (ts) => `Logged on ${ts}`,
    linkedFrom: (ver) => ` · Corrected from v${ver}`,
    initialEntry: " · First issued version",
    close: "Close",
    confirmRevokeTitle: "Cancel (revoke) this record?",
    confirmCorrectTitle: "Publish a corrected version?",
    cancel: "Cancel",
    confirmRevokeBtn: "Confirm cancellation",
    confirmCorrectBtn: "Publish corrected version",
    confirmRevokeBefore: "This records a cancellation entry for ",
    confirmRevokeAfter:
      ". The original version stays visible in the history, and no further edits can be made afterward.",
    confirmCorrectBefore: (nextVer) => `This publishes a corrected version (v${nextVer}) for `,
    confirmCorrectAfter: "; the earlier version stays visible in the history as replaced.",
  },
  hi: {
    badge: "विभाग कार्यक्षेत्र · सिंथेटिक रिकॉर्ड",
    title: "विभाग जारीकर्ता पोर्टल",
    subtitle:
      "पारदर्शिता लॉग में सिंथेटिक रिकॉर्ड जारी करें, नागरिकों के लिए स्कैन करने योग्य QR प्रमाण पैकेज बनाएँ, और लिंक किए गए सुधार या निरसन जोड़ें।",
    tabsAria: "जारीकर्ता विभाग चुनें",
    tabLabels: { revenue: "राजस्व", land: "भूमि", rti: "RTI" },
    deptMeta: {
      revenue: {
        label: "राजस्व (आय प्रमाण पत्र)",
        fields: {
          certificate_no: { label: "प्रमाण पत्र संख्या", placeholder: "SYNTH-INC-2026-9001" },
          applicant_alias: { label: "आवेदक उपनाम (सिंथेटिक)", placeholder: "Citizen-Sample" },
          annual_income_inr: { label: "वार्षिक आय (पूर्ण INR)", placeholder: "320000" },
          district_code: { label: "जिला कोड", placeholder: "DIST-01" },
          financial_year: { label: "वित्तीय वर्ष", placeholder: "2026-27" },
        },
      },
      land: {
        label: "भूमि (भूमि उद्धरण)",
        fields: {
          parcel_id: { label: "भूखंड ID", placeholder: "SYNTH-PLOT-901" },
          holder_alias: { label: "धारक उपनाम (सिंथेटिक)", placeholder: "Landholder-Sample" },
          area_sq_m: { label: "क्षेत्रफल (पूर्ण वर्ग मीटर)", placeholder: "240" },
          taluka_code: { label: "तालुका कोड", placeholder: "TAL-02" },
          land_class: { label: "भूमि वर्ग", placeholder: "residential" },
        },
      },
      rti: {
        label: "RTI (RTI उत्तर)",
        fields: {
          application_no: { label: "आवेदन संख्या", placeholder: "SYNTH-RTI-2026-901" },
          requester_alias: { label: "आवेदक उपनाम (सिंथेटिक)", placeholder: "Requester-Sample" },
          public_authority: { label: "लोक प्राधिकारी", placeholder: "Dept-Unit-1" },
          disclosed_pages: { label: "प्रकट पृष्ठ (पूर्ण संख्या)", placeholder: "8" },
          summary: { label: "उत्तर सारांश", placeholder: "Synthetic RTI disclosure summary" },
        },
      },
    },
    sampleFill: "सैंपल भरें",
    issueBtn: "रिकॉर्ड जारी व लॉग करें",
    issuingBtn: "रिकॉर्ड लॉग हो रहा है...",
    errReachDept: "विभाग सेवा तक नहीं पहुँचा जा सका। जांचें कि बैकएंड चल रहा है और पुनः प्रयास करें।",
    errIssue: "यह रिकॉर्ड जारी और लॉग नहीं हो सका। जांचें कि ट्रस्ट लॉग चल रहा है।",
    errAction: (kind) =>
      kind === "correct"
        ? "इस रिकॉर्ड में सुधार नहीं हो सका। यह पहले ही प्रतिस्थापित या निरस्त हो सकता है।"
        : "यह रिकॉर्ड निरस्त नहीं हो सका। यह पहले ही प्रतिस्थापित या निरस्त हो सकता है।",
    errEnterField: (label) => `${label} के लिए मान दर्ज करें।`,
    errWholeNumber: "पूर्ण संख्या का उपयोग करें (दशमलव नहीं)।",
    errTitle: "अनुरोध पूरा नहीं हो सका",
    toastIssuedTitle: "रिकॉर्ड जारी और लॉग किया गया",
    toastIssuedFail: "रिकॉर्ड जारी नहीं हो सका",
    toastRefPrefix: "संदर्भ",
    toastCorrectedTitle: "लिंक किया गया सुधार लॉग हुआ",
    toastRevokedTitle: "रिकॉर्ड लॉग में निरस्त हुआ",
    toastUpdatedDesc: (ref) => `संदर्भ ${ref} नई लिंक की गई प्रविष्टि के साथ अपडेट हुआ।`,
    toastActionFail: (kind) => (kind === "correct" ? "रिकॉर्ड सुधारा नहीं जा सका" : "रिकॉर्ड निरस्त नहीं हो सका"),
    qrCardTitle: "नागरिक प्रमाण और QR कोड",
    noProofTitle: "अभी कोई प्रमाण नहीं चुना गया",
    noProofDesc:
      "बाईं ओर नया रिकॉर्ड जारी करें, या QR कोड और डाउनलोड करने योग्य प्रमाण फ़ाइल देखने के लिए नीचे किसी भी पंक्ति पर 'पैकेज' चुनें।",
    committedTitle: "रिकॉर्ड पारदर्शिता लॉग में दर्ज हो गया",
    committedReadyBefore: "संदर्भ ",
    committedReadyAfter: " नागरिक को देने के लिए तैयार है।",
    qrSizePrefix: "QR पेलोड आकार:",
    qrBytesSuffix: "बाइट्स (त्रुटि सुधार M)",
    fitsQr: "QR में फिट (<= 1800 B)",
    tooLargeQr: "QR के लिए बहुत बड़ा — फ़ाइल उपयोग करें",
    makeFullscreen: "स्कैन के लिए फ़ुलस्क्रीन करें",
    downloadProof: "प्रमाण फ़ाइल डाउनलोड करें",
    copyText: "टेक्स्ट कॉपी करें",
    copiedPsp1: "PSP1: टेक्स्ट कॉपी हुआ",
    issuedRecordsTitle: (deptUpper) => `जारी किए गए रिकॉर्ड (${deptUpper})`,
    noRecordsTitle: "इस विभाग में अभी कोई रिकॉर्ड जारी नहीं हुआ",
    noRecordsDesc: "अपना पहला सिंथेटिक रिकॉर्ड जारी करने के लिए ऊपर दिया फॉर्म उपयोग करें।",
    tableCaption: (dept) => `${dept} के लिए जारी किए गए रिकॉर्ड`,
    cols: { ref: "संदर्भ", version: "संस्करण", status: "स्थिति", logIndex: "लॉग स्थिति", actions: "कार्रवाई" },
    statusLabels: { active: "सक्रिय", superseded: "प्रतिस्थापित", revoked: "निरस्त" },
    actions: { package: "पैकेज", history: "इतिहास", correct: "सुधारें", revoke: "निरस्त करें" },
    fullscreenAria: "फ़ुलस्क्रीन QR कोड",
    fullscreenTitle: "नागरिक वेरिफायर (/verify) से स्कैन करें",
    closeFullscreen: "फ़ुलस्क्रीन बंद करें",
    historyTitle: (ref) => `संस्करण इतिहास (${ref})`,
    historyDesc:
      "अपेंड-ओनली ऑडिट ट्रेल: हर सुधार या निरसन पिछले सभी संस्करणों को सुरक्षित रखते हुए एक नई लिंक की गई प्रविष्टि जोड़ता है।",
    eventKinds: { issued: "जारी", corrected: "सुधारित", revoked: "निरस्त" },
    logPrefix: "लॉग #",
    recordedAt: (ts) => `दर्ज: ${ts}`,
    linkedFrom: (ver) => ` · v${ver} से लिंक`,
    initialEntry: " · प्रारंभिक प्रविष्टि",
    close: "बंद करें",
    confirmRevokeTitle: "यह रिकॉर्ड निरस्त करें?",
    confirmCorrectTitle: "लिंक किया गया सुधार जोड़ें?",
    cancel: "रद्द करें",
    confirmRevokeBtn: "निरसन की पुष्टि करें",
    confirmCorrectBtn: "सुधार की पुष्टि करें",
    confirmRevokeBefore: "यह ",
    confirmRevokeAfter:
      " के लिए एक नई लिंक की गई निरसन प्रविष्टि बनाता है। पुराना संस्करण इतिहास में बना रहता है और इसके बाद कोई सुधार नहीं जोड़ा जा सकता।",
    confirmCorrectBefore: (nextVer) => `यह v${nextVer} के रूप में नई लिंक की गई प्रविष्टि बनाता है — `,
    confirmCorrectAfter: " का पुराना संस्करण 'प्रतिस्थापित' के रूप में इतिहास में बना रहता है।",
  },
  mr: {
    badge: "विभाग कार्यक्षेत्र · सिंथेटिक नोंदी",
    title: "विभाग जारीकर्ता पोर्टल",
    subtitle:
      "पारदर्शकता लॉगमध्ये सिंथेटिक नोंदी जारी करा, नागरिकांसाठी स्कॅन करण्यायोग्य QR पुरावा पॅकेजेस तयार करा आणि जोडलेल्या दुरुस्त्या किंवा रद्दीकरण जोडा.",
    tabsAria: "जारीकर्ता विभाग निवडा",
    tabLabels: { revenue: "महसूल", land: "भूमी", rti: "RTI" },
    deptMeta: {
      revenue: {
        label: "महसूल (उत्पन्न प्रमाणपत्र)",
        fields: {
          certificate_no: { label: "प्रमाणपत्र क्रमांक", placeholder: "SYNTH-INC-2026-9001" },
          applicant_alias: { label: "अर्जदार टोपणनाव (सिंथेटिक)", placeholder: "Citizen-Sample" },
          annual_income_inr: { label: "वार्षिक उत्पन्न (पूर्ण रुपये)", placeholder: "320000" },
          district_code: { label: "जिल्हा कोड", placeholder: "DIST-01" },
          financial_year: { label: "आर्थिक वर्ष", placeholder: "2026-27" },
        },
      },
      land: {
        label: "भूमी (भूमी उतारा)",
        fields: {
          parcel_id: { label: "भूखंड ID", placeholder: "SYNTH-PLOT-901" },
          holder_alias: { label: "धारक टोपणनाव (सिंथेटिक)", placeholder: "Landholder-Sample" },
          area_sq_m: { label: "क्षेत्रफळ (पूर्ण चौ. मीटर)", placeholder: "240" },
          taluka_code: { label: "तालुका कोड", placeholder: "TAL-02" },
          land_class: { label: "जमिनीचा प्रकार", placeholder: "residential" },
        },
      },
      rti: {
        label: "RTI (RTI उत्तर)",
        fields: {
          application_no: { label: "अर्ज क्रमांक", placeholder: "SYNTH-RTI-2026-901" },
          requester_alias: { label: "अर्जदार टोपणनाव (सिंथेटिक)", placeholder: "Requester-Sample" },
          public_authority: { label: "सार्वजनिक प्राधिकरण", placeholder: "Dept-Unit-1" },
          disclosed_pages: { label: "उघडलेली पाने (पूर्ण संख्या)", placeholder: "8" },
          summary: { label: "उत्तर सारांश", placeholder: "Synthetic RTI disclosure summary" },
        },
      },
    },
    sampleFill: "नमुना भरा",
    issueBtn: "नोंद जारी व लॉग करा",
    issuingBtn: "नोंद लॉग होत आहे...",
    errReachDept: "विभाग सेवेशी संपर्क होऊ शकला नाही. बॅकएंड सुरू आहे का ते तपासा आणि पुन्हा प्रयत्न करा.",
    errIssue: "ही नोंद जारी आणि लॉग करता आली नाही. ट्रस्ट लॉग सुरू आहे का ते तपासा.",
    errAction: (kind) =>
      kind === "correct"
        ? "ही नोंद दुरुस्त करता आली नाही. ती आधीच बदललेली किंवा रद्द केलेली असू शकते."
        : "ही नोंद रद्द करता आली नाही. ती आधीच बदललेली किंवा रद्द केलेली असू शकते.",
    errEnterField: (label) => `${label} साठी मूल्य प्रविष्ट करा.`,
    errWholeNumber: "पूर्ण संख्या वापरा (दशांश नको).",
    errTitle: "विनंती पूर्ण होऊ शकली नाही",
    toastIssuedTitle: "नोंद जारी आणि लॉग झाली",
    toastIssuedFail: "नोंद जारी करता आली नाही",
    toastRefPrefix: "संदर्भ",
    toastCorrectedTitle: "जोडलेली दुरुस्ती लॉग झाली",
    toastRevokedTitle: "नोंद लॉगमध्ये रद्द झाली",
    toastUpdatedDesc: (ref) => `संदर्भ ${ref} नवीन जोडलेल्या नोंदीसह अपडेट झाला.`,
    toastActionFail: (kind) => (kind === "correct" ? "नोंद दुरुस्त करता आली नाही" : "नोंद रद्द करता आली नाही"),
    qrCardTitle: "नागरिक पुरावा आणि QR कोड",
    noProofTitle: "अद्याप कोणताही पुरावा निवडलेला नाही",
    noProofDesc:
      "डावीकडे नवीन नोंद जारी करा किंवा QR कोड आणि डाउनलोड करण्यायोग्य पुरावा फाइल पाहण्यासाठी खालील कोणत्याही ओळीवर 'पॅकेज' निवडा.",
    committedTitle: "नोंद पारदर्शकता लॉगमध्ये नोंदवली गेली",
    committedReadyBefore: "संदर्भ ",
    committedReadyAfter: " नागरिकाला देण्यासाठी तयार आहे.",
    qrSizePrefix: "QR पेलोड आकार:",
    qrBytesSuffix: "बाइट्स (त्रुटी दुरुस्ती M)",
    fitsQr: "QR मध्ये बसते (<= 1800 B)",
    tooLargeQr: "QR साठी खूप मोठे — फाइल वापरा",
    makeFullscreen: "स्कॅनसाठी पूर्णस्क्रीन करा",
    downloadProof: "पुरावा फाइल डाउनलोड करा",
    copyText: "मजकूर कॉपी करा",
    copiedPsp1: "PSP1: मजकूर कॉपी झाला",
    issuedRecordsTitle: (deptUpper) => `जारी केलेल्या नोंदी (${deptUpper})`,
    noRecordsTitle: "या विभागात अद्याप कोणत्याही नोंदी जारी केलेल्या नाहीत",
    noRecordsDesc: "तुमची पहिली सिंथेटिक नोंद जारी करण्यासाठी वरील फॉर्म वापरा.",
    tableCaption: (dept) => `${dept} साठी जारी केलेल्या नोंदी`,
    cols: { ref: "संदर्भ", version: "आवृत्ती", status: "स्थिती", logIndex: "लॉग स्थान", actions: "कृती" },
    statusLabels: { active: "सक्रिय", superseded: "बदललेले", revoked: "रद्द" },
    actions: { package: "पॅकेज", history: "इतिहास", correct: "दुरुस्त करा", revoke: "रद्द करा" },
    fullscreenAria: "पूर्णस्क्रीन QR कोड",
    fullscreenTitle: "नागरिक वेरिफायर (/verify) ने स्कॅन करा",
    closeFullscreen: "पूर्णस्क्रीन बंद करा",
    historyTitle: (ref) => `आवृत्ती इतिहास (${ref})`,
    historyDesc:
      "अपेंड-ओनली ऑडिट ट्रेल: प्रत्येक दुरुस्ती किंवा रद्दीकरण मागील सर्व आवृत्त्या जपून नवीन जोडलेली नोंद तयार करते.",
    eventKinds: { issued: "जारी", corrected: "दुरुस्त", revoked: "रद्द" },
    logPrefix: "लॉग #",
    recordedAt: (ts) => `नोंदवले: ${ts}`,
    linkedFrom: (ver) => ` · v${ver} वरून जोडलेले`,
    initialEntry: " · प्रारंभिक नोंद",
    close: "बंद करा",
    confirmRevokeTitle: "ही नोंद रद्द करायची का?",
    confirmCorrectTitle: "जोडलेली दुरुस्ती नोंदवायची का?",
    cancel: "रद्द करा",
    confirmRevokeBtn: "रद्दीकरणाची खात्री करा",
    confirmCorrectBtn: "दुरुस्तीची खात्री करा",
    confirmRevokeBefore: "यामुळे ",
    confirmRevokeAfter:
      " साठी नवीन जोडलेली रद्दीकरण नोंद तयार होते. जुनी आवृत्ती इतिहासात राहते आणि त्यानंतर कोणतीही दुरुस्ती जोडता येत नाही.",
    confirmCorrectBefore: (nextVer) => `यामुळे नवीन जोडलेली नोंद (v${nextVer}) तयार होते — `,
    confirmCorrectAfter: " ची जुनी आवृत्ती इतिहासात 'बदललेले' म्हणून राहते.",
  },
};

export const MONITOR_I18N: Record<
  Lang,
  {
    badge: string;
    title: string;
    subtitle: string;
    lastUpdatedPrefix: string;
    pausedNote: string;
    refreshNote: string;
    runPollBtn: string;
    pollingBtn: string;
    connIssueTitle: string;
    connErr: string;
    pollErr: string;
    toastPollDone: string;
    toastPollFail: string;
    toastAckTitle: (id: number) => string;
    toastAckDesc: string;
    toastAckFail: string;
    announceOne: (title: string) => string;
    announceMany: (n: number) => string;
    boardAria: string;
    openAlertsLabel: string;
    monitorOffline: string;
    highLabel: string;
    otherLabel: string;
    noOpenAlerts: string;
    entriesMirrored: string;
    independentCopy: string;
    lastAuditPoll: string;
    pollOk: string;
    pollErrors: string;
    pollWaiting: string;
    independentWitnesses: string;
    notConfigured: string;
    lagNote: string;
    auditAlertsTitle: (n: number) => string;
    filterStatusAria: string;
    statusFilters: { all: string; open: string; acknowledged: string };
    filterKindAria: string;
    allAlertTypes: string;
    openWord: string;
    acknowledgedWord: string;
    positionPrefix: string;
    inspect: string;
    acknowledge: string;
    unavailableTitle: string;
    unavailableDesc: string;
    noAlertsTitle: string;
    noAlertsDesc: string;
    timelineTitle: string;
    timelineDesc: string;
    noSnapshots: string;
    snapshotPrefix: string;
    trusted: string;
    untrusted: string;
    modalClose: string;
    modalAck: string;
    modalAlertPrefix: string;
    whatHappened: string;
    noSummary: string;
    whatNext: string;
    defaultNext: string;
    showTech: string;
    hideTech: string;
    failedCheck: string;
    firstSeen: string;
    lastSeen: string;
    plainAlertTitles: Record<string, string>;
  }
> = {
  en: {
    badge: "Independent watchdog · Separate audit copy",
    title: "Public Audit Monitor",
    subtitle: "Independent watchdog checking that no department or server has quietly changed, deleted, or backdated a public record.",
    lastUpdatedPrefix: "Last checked",
    pausedNote: " (auto-refresh paused while viewing details)",
    refreshNote: " (updates every 3 s)",
    runPollBtn: "Run poll now",
    pollingBtn: "Checking records...",
    connIssueTitle: "Monitor connection issue",
    connErr: "Could not reach the independent Monitor service right now.",
    pollErr: "Could not run an immediate check. Make sure the Monitor service is running.",
    toastPollDone: "Audit check finished",
    toastPollFail: "Audit check could not start",
    toastAckTitle: (id) => `Alert #${id} marked reviewed`,
    toastAckDesc: "Saved as acknowledged in the independent audit log.",
    toastAckFail: "Could not mark alert as reviewed",
    announceOne: (t) => `New audit warning: ${t}.`,
    announceMany: (n) => `${n} new audit warnings raised.`,
    boardAria: "Audit monitor summary",
    openAlertsLabel: "Open warnings",
    monitorOffline: "Monitor offline",
    highLabel: "urgent",
    otherLabel: "other",
    noOpenAlerts: "All records clean",
    entriesMirrored: "Records backed up",
    independentCopy: "Independent watchdog copy",
    lastAuditPoll: "Last audit check",
    pollOk: "Everything matched",
    pollErrors: "Completed with warnings",
    pollWaiting: "Waiting for first check",
    independentWitnesses: "Independent watchdogs",
    notConfigured: "Not running",
    lagNote: "Status only — a short delay is not an alert",
    auditAlertsTitle: (n) => `Tampering & Audit Warnings (${n})`,
    filterStatusAria: "Filter by status",
    statusFilters: { all: "All warnings", open: "Open only", acknowledged: "Reviewed" },
    filterKindAria: "Filter by warning type",
    allAlertTypes: "All warning types",
    openWord: "Open",
    acknowledgedWord: "Reviewed",
    positionPrefix: "record #",
    inspect: "Inspect",
    acknowledge: "Mark reviewed",
    unavailableTitle: "Audit monitor is offline",
    unavailableDesc: "Start the independent Monitor service to see live tampering warnings and public seal history.",
    noAlertsTitle: "No matching warnings",
    noAlertsDesc: "Every record checked by the independent watchdog matches its saved public copy.",
    timelineTitle: "Public Timestamp & Seal Timeline",
    timelineDesc: "Suspicious or conflicting seals are kept as evidence and never replace the verified baseline.",
    noSnapshots: "No public seals recorded yet.",
    snapshotPrefix: "Public seal #",
    trusted: "Verified",
    untrusted: "Suspicious",
    modalClose: "Close",
    modalAck: "Mark as reviewed",
    modalAlertPrefix: "Warning #",
    whatHappened: "What happened",
    noSummary: "No summary provided.",
    whatNext: "Recommended next step",
    defaultNext: "Notify the department officer and keep the audit evidence.",
    showTech: "View Technical Proof (For Auditors & Judges)",
    hideTech: "Hide Technical Proof",
    failedCheck: "Check that failed:",
    firstSeen: "First detected:",
    lastSeen: "Last seen:",
    plainAlertTitles: {
      RECORD_TAMPERED: "Warning: A record was altered after it was logged",
      RECORD_DELETED: "Warning: A logged record was deleted from department storage",
      BACKDATED: "Warning: A record's date does not match its public timestamp",
      CONSISTENCY_FAIL: "Warning: The public log history failed its integrity check",
      ROOT_MISMATCH: "Warning: The public record seal does not match its entries",
      LOG_ENTRY_CHANGED: "Warning: A previously logged entry was secretly altered",
      LOG_SHRANK: "Warning: Records were removed from the public log",
      SPLIT_VIEW: "Warning: Two conflicting versions of the public log exist",
      BAD_CHECKPOINT_SIG: "Warning: A public timestamp & record seal could not be verified",
      BAD_ISSUER_SIGNATURE: "Warning: A department seal could not be verified",
    },
  },
  hi: {
    badge: "स्वतंत्र ऑडिटर · अलग साक्ष्य भंडार",
    title: "ऑडिटर मॉनिटर डैशबोर्ड",
    subtitle: "लॉग स्नैपशॉट, विभाग फ़िंगरप्रिंट और विटनेस की जांच करने वाला स्वतंत्र साक्ष्य भंडार।",
    lastUpdatedPrefix: "अंतिम अपडेट",
    pausedNote: " (विवरण देखते समय ऑटो-रिफ्रेश रुका है)",
    refreshNote: " (हर 3 सेकंड में रिफ्रेश)",
    runPollBtn: "अभी पोल चलाएँ",
    pollingBtn: "ऑडिट पोल चल रहा है...",
    connIssueTitle: "मॉनिटर कनेक्शन समस्या",
    connErr: "अभी स्वतंत्र मॉनिटर सेवा तक नहीं पहुँचा जा सका।",
    pollErr: "तत्काल पोल शुरू नहीं हो सका। जांचें कि मॉनिटर सेवा चल रही है।",
    toastPollDone: "ऑडिट पोल पूरा हुआ",
    toastPollFail: "पोल शुरू नहीं हो सका",
    toastAckTitle: (id) => `अलर्ट #${id} स्वीकार किया गया`,
    toastAckDesc: "मॉनिटर डेटाबेस में स्वीकृत के रूप में दर्ज।",
    toastAckFail: "अलर्ट स्वीकार नहीं हो सका",
    announceOne: (t) => `नया ऑडिटर अलर्ट: ${t}।`,
    announceMany: (n) => `${n} नए ऑडिटर अलर्ट जारी हुए।`,
    boardAria: "मॉनिटर स्थिति बोर्ड",
    openAlertsLabel: "खुले अलर्ट",
    monitorOffline: "मॉनिटर ऑफ़लाइन",
    highLabel: "उच्च",
    otherLabel: "अन्य",
    noOpenAlerts: "कोई खुला अलर्ट नहीं",
    entriesMirrored: "मिरर की गई प्रविष्टियाँ",
    independentCopy: "स्वतंत्र अपेंड-ओनली प्रति",
    lastAuditPoll: "अंतिम ऑडिट पोल",
    pollOk: "सफलतापूर्वक पूर्ण",
    pollErrors: "त्रुटियों के साथ पूर्ण",
    pollWaiting: "पहले पोल की प्रतीक्षा",
    independentWitnesses: "स्वतंत्र विटनेस",
    notConfigured: "कॉन्फ़िगर नहीं",
    lagNote: "केवल स्थिति — देरी कभी अलर्ट नहीं होती",
    auditAlertsTitle: (n) => `ऑडिट अलर्ट (${n})`,
    filterStatusAria: "स्थिति के अनुसार फ़िल्टर करें",
    statusFilters: { all: "सभी स्थितियाँ", open: "केवल खुले", acknowledged: "स्वीकृत" },
    filterKindAria: "अलर्ट प्रकार के अनुसार फ़िल्टर करें",
    allAlertTypes: "सभी अलर्ट प्रकार",
    openWord: "खुला",
    acknowledgedWord: "स्वीकृत",
    positionPrefix: "स्थिति #",
    inspect: "जांचें",
    acknowledge: "स्वीकार करें",
    unavailableTitle: "मॉनिटर सेवा अनुपलब्ध",
    unavailableDesc: "लाइव ऑडिट अलर्ट और सहेजे गए साक्ष्य लोड करने के लिए स्वतंत्र मॉनिटर सेवा शुरू करें।",
    noAlertsTitle: "कोई मेल खाने वाला अलर्ट नहीं",
    noAlertsDesc: "स्वतंत्र मॉनिटर द्वारा जांचा गया सब कुछ उसके सहेजे गए साक्ष्य से मेल खाता है।",
    timelineTitle: "लॉग स्नैपशॉट टाइमलाइन",
    timelineDesc: "अविश्वसनीय स्नैपशॉट साक्ष्य के रूप में सुरक्षित रखे जाते हैं और विश्वसनीय बेसलाइन को कभी नहीं बदलते।",
    noSnapshots: "अभी तक कोई स्नैपशॉट नहीं देखा गया।",
    snapshotPrefix: "स्नैपशॉट #",
    trusted: "विश्वसनीय",
    untrusted: "अविश्वसनीय",
    modalClose: "बंद करें",
    modalAck: "अलर्ट स्वीकार करें",
    modalAlertPrefix: "अलर्ट #",
    whatHappened: "क्या हुआ",
    noSummary: "कोई सारांश उपलब्ध नहीं।",
    whatNext: "आगे क्या करें",
    defaultNext: "विभाग अधिकारी को सूचित करें और लॉग साक्ष्य सुरक्षित रखें।",
    showTech: "तकनीकी साक्ष्य दिखाएँ (संपादित)",
    hideTech: "तकनीकी साक्ष्य छिपाएँ",
    failedCheck: "विफल जांच:",
    firstSeen: "पहली बार देखा गया:",
    lastSeen: "अंतिम बार देखा गया:",
    plainAlertTitles: {
      RECORD_TAMPERED: "लॉग होने के बाद एक रिकॉर्ड बदला गया",
      RECORD_DELETED: "लॉग किया गया रिकॉर्ड विभाग भंडारण से गायब है",
      BACKDATED: "रिकॉर्ड की तारीख लॉग होने के समय से मेल नहीं खाती",
      CONSISTENCY_FAIL: "लॉग अपेंड-ओनली इतिहास जांच में विफल रहा",
      ROOT_MISMATCH: "लॉग स्नैपशॉट अपनी प्रविष्टियों से मेल नहीं खाता",
      LOG_ENTRY_CHANGED: "पहले देखी गई लॉग प्रविष्टि बदली गई",
      LOG_SHRANK: "लॉग पहले देखे गए आकार से छोटा हो गया",
      SPLIT_VIEW: "दो परस्पर विरोधी लॉग स्नैपशॉट मौजूद हैं",
      BAD_CHECKPOINT_SIG: "लॉग स्नैपशॉट हस्ताक्षर सत्यापन विफल रहा",
      BAD_ISSUER_SIGNATURE: "हस्ताक्षर कुंजी या हस्ताक्षर जांच विफल रही",
    },
  },
  mr: {
    badge: "स्वतंत्र ऑडिटर · वेगळा पुरावा साठा",
    title: "ऑडिटर मॉनिटर डॅशबोर्ड",
    subtitle: "लॉग स्नॅपशॉट, विभाग फिंगरप्रिंट्स आणि विटनेस तपासणारा स्वतंत्र पुरावा साठा.",
    lastUpdatedPrefix: "शेवटचे अपडेट",
    pausedNote: " (तपशील पाहताना ऑटो-रिफ्रेश थांबवले आहे)",
    refreshNote: " (दर ३ सेकंदांनी रिफ्रेश)",
    runPollBtn: "आता पोल चालवा",
    pollingBtn: "ऑडिट पोल सुरू आहे...",
    connIssueTitle: "मॉनिटर कनेक्शन समस्या",
    connErr: "सध्या स्वतंत्र मॉनिटर सेवेशी संपर्क होऊ शकला नाही.",
    pollErr: "तात्काळ पोल सुरू करता आला नाही. मॉनिटर सेवा सुरू आहे का ते तपासा.",
    toastPollDone: "ऑडिट पोल पूर्ण झाला",
    toastPollFail: "पोल सुरू करता आला नाही",
    toastAckTitle: (id) => `अलर्ट #${id} स्वीकारला`,
    toastAckDesc: "मॉनिटर डेटाबेसमध्ये स्वीकारलेला म्हणून नोंदवला.",
    toastAckFail: "अलर्ट स्वीकारता आला नाही",
    announceOne: (t) => `नवीन ऑडिटर अलर्ट: ${t}.`,
    announceMany: (n) => `${n} नवीन ऑडिटर अलर्ट जारी झाले.`,
    boardAria: "मॉनिटर स्थिती फलक",
    openAlertsLabel: "खुले अलर्ट",
    monitorOffline: "मॉनिटर ऑफलाइन",
    highLabel: "उच्च",
    otherLabel: "इतर",
    noOpenAlerts: "खुले अलर्ट नाहीत",
    entriesMirrored: "मिरर केलेल्या नोंदी",
    independentCopy: "स्वतंत्र अपेंड-ओनली प्रत",
    lastAuditPoll: "शेवटचा ऑडिट पोल",
    pollOk: "यशस्वीरित्या पूर्ण",
    pollErrors: "त्रुटींसह पूर्ण",
    pollWaiting: "पहिल्या पोलची प्रतीक्षा",
    independentWitnesses: "स्वतंत्र विटनेस",
    notConfigured: "कॉन्फिगर केलेले नाही",
    lagNote: "फक्त स्थिती — विलंब कधीही अलर्ट नसतो",
    auditAlertsTitle: (n) => `ऑडिट अलर्ट (${n})`,
    filterStatusAria: "स्थितीनुसार फिल्टर करा",
    statusFilters: { all: "सर्व स्थिती", open: "फक्त खुले", acknowledged: "स्वीकारलेले" },
    filterKindAria: "अलर्ट प्रकारानुसार फिल्टर करा",
    allAlertTypes: "सर्व अलर्ट प्रकार",
    openWord: "खुला",
    acknowledgedWord: "स्वीकारलेला",
    positionPrefix: "स्थान #",
    inspect: "तपासा",
    acknowledge: "स्वीकारा",
    unavailableTitle: "मॉनिटर सेवा अनुपलब्ध",
    unavailableDesc: "लाइव्ह ऑडिट अलर्ट आणि साठवलेले पुरावे लोड करण्यासाठी स्वतंत्र मॉनिटर सेवा सुरू करा.",
    noAlertsTitle: "जुळणारे अलर्ट नाहीत",
    noAlertsDesc: "स्वतंत्र मॉनिटरने तपासलेले सर्व काही त्याच्या साठवलेल्या पुराव्याशी जुळते.",
    timelineTitle: "लॉग स्नॅपशॉट टाइमलाइन",
    timelineDesc: "अविश्वासार्ह स्नॅपशॉट पुरावा म्हणून जपले जातात आणि विश्वासार्ह बेसलाइन कधीही बदलत नाहीत.",
    noSnapshots: "अद्याप कोणताही स्नॅपशॉट आढळला नाही.",
    snapshotPrefix: "स्नॅपशॉट #",
    trusted: "विश्वासार्ह",
    untrusted: "अविश्वासार्ह",
    modalClose: "बंद करा",
    modalAck: "अलर्ट स्वीकारा",
    modalAlertPrefix: "अलर्ट #",
    whatHappened: "काय घडले",
    noSummary: "सारांश उपलब्ध नाही.",
    whatNext: "पुढे काय करावे",
    defaultNext: "विभाग अधिकाऱ्याला कळवा आणि लॉग पुरावा जतन करा.",
    showTech: "तांत्रिक पुरावा दाखवा (संपादित)",
    hideTech: "तांत्रिक पुरावा लपवा",
    failedCheck: "अयशस्वी तपासणी:",
    firstSeen: "प्रथम आढळले:",
    lastSeen: "शेवटचे आढळले:",
    plainAlertTitles: {
      RECORD_TAMPERED: "लॉग झाल्यानंतर एक नोंद बदलली गेली",
      RECORD_DELETED: "लॉग केलेली नोंद विभाग साठ्यातून गहाळ आहे",
      BACKDATED: "नोंदीची तारीख ती लॉग झालेल्या वेळेनुसार नाही",
      CONSISTENCY_FAIL: "लॉग अपेंड-ओनली इतिहास तपासणीत अयशस्वी झाला",
      ROOT_MISMATCH: "लॉग स्नॅपशॉट त्याच्या नोंदींशी जुळत नाही",
      LOG_ENTRY_CHANGED: "पूर्वी पाहिलेली लॉग नोंद बदलली गेली",
      LOG_SHRANK: "लॉग पूर्वी पाहिलेल्या आकारापेक्षा लहान झाला",
      SPLIT_VIEW: "दोन परस्परविरोधी लॉग स्नॅपशॉट अस्तित्वात आहेत",
      BAD_CHECKPOINT_SIG: "लॉग स्नॅपशॉट स्वाक्षरी पडताळणी अयशस्वी झाली",
      BAD_ISSUER_SIGNATURE: "स्वाक्षरी किल्ली किंवा स्वाक्षरी तपासणी अयशस्वी झाली",
    },
  },
};

export const ATTACK_I18N: Record<
  Lang,
  {
    demoPill: string;
    syntheticPill: string;
    title: string;
    subtitle: string;
    presenterEnter: string;
    presenterExit: string;
    resetDemo: string;
    disabledTitle: string;
    disabledBeforeCode: string;
    disabledAfterCode: string;
    steps: Array<{ label: string; description: string }>;
    targetDeptLabel: string;
    targetRefLabel: string;
    targetRefPlaceholder: string;
    depts: { revenue: string; land: string; rti: string };
    catalogDescriptions: Record<string, string>;
    expectedBlocked: string;
    expectedAlertsPrefix: string;
    expectedNone: string;
    noScenariosTitle: string;
    noScenariosDesc: string;
    scenariosAria: string;
    outcomePrefix: string;
    preventedPill: string;
    alertsRaisedPill: (n: number) => string;
    noAlertsPill: string;
    compromised1Title: string;
    compromised1BodyBefore: string;
    compromised1Accepted: string;
    compromised1BodyAfter: string;
    compromised2Title: string;
    compromised2BodyBefore: string;
    compromised2BodyAfter: string;
    compromised3Title: string;
    compromised3BodyBefore: string;
    compromised3BodyAfter: string;
    compromised4Title: string;
    compromised4Body: string;
    expectedAlertsLabel: string;
    actualAlertsLabel: string;
    nonePrevented: string;
    noAlertsText: string;
    showRaw: string;
    hideRaw: string;
    cleanTitle: string;
    cleanDesc: string;
    compareAria: string;
    naiveTitle: string;
    trustsLocalDb: string;
    naiveSaysPrefix: string;
    naiveDesc: string;
    pramansetuTitle: string;
    matchesLogPill: string;
    tamperingFlaggedPill: string;
    pramansetuMatches: string;
    pramansetuMismatch: string;
    fingerprintMatchLabel: string;
    openAlertsLabel: string;
    resetModalTitle: string;
    resetModalBodyBefore: string;
    resetModalBodyAfter: string;
    cancel: string;
    confirmReset: string;
    resetting: string;
    errCatalog: string;
    errAttack: string;
    errReset: string;
    toastCompleted: (id: string) => string;
    toastResetTitle: string;
    toastResetDesc: string;
  }
> = {
  en: {
    demoPill: "Demo mode",
    syntheticPill: "Synthetic data only",
    title: "Live Attack & Detection Demo",
    subtitle:
      "Run real insider and log-operator tampering scenarios against the running stack, trigger an independent monitor poll, and compare a naive database with Pramansetu.",
    presenterEnter: "Presenter mode",
    presenterExit: "Exit presenter mode",
    resetDemo: "Reset demo",
    disabledTitle: "Demo Attack Mode is disabled",
    disabledBeforeCode: "Attack Mode is only available when ",
    disabledAfterCode: " is enabled on the server.",
    steps: [
      { label: "Issue", description: "Seeded record" },
      { label: "Verify", description: "Baseline clean" },
      { label: "Attack", description: "Insider tamper" },
      { label: "Detect", description: "Monitor poll" },
      { label: "Compare", description: "Naive vs log" },
    ],
    targetDeptLabel: "Target department",
    targetRefLabel: "Target record reference (for tamper / delete / rollback / compare)",
    targetRefPlaceholder: "e.g. revenue-a1b2c3d4e5f6",
    depts: { revenue: "Revenue", land: "Land", rti: "RTI" },
    catalogDescriptions: {},
    expectedBlocked: "Expected: Prevented at the log (0 monitor alerts)",
    expectedAlertsPrefix: "Expected alerts: ",
    expectedNone: "Expected: No monitor alerts",
    noScenariosTitle: "No attack scenarios loaded",
    noScenariosDesc: "Start the Demo Attack Simulator service with DEMO_MODE=true to run live scenarios.",
    scenariosAria: "Attack scenarios",
    outcomePrefix: "Outcome:",
    preventedPill: "Prevented at the log",
    alertsRaisedPill: (n) => `${n} alert type${n === 1 ? "" : "s"} raised`,
    noAlertsPill: "No alerts raised",
    compromised1Title: "1. Before revocation — documented limitation",
    compromised1BodyBefore: "Forged record with stolen key was ",
    compromised1Accepted: "accepted",
    compromised1BodyAfter: " A stolen key produces valid signatures until revoked — this is NOT a detection.",
    compromised2Title: "2. Suspect window flagged",
    compromised2BodyBefore: "Records signed in the compromise window flagged as ",
    compromised2BodyAfter: ": ",
    compromised3Title: "3. Post-revocation forgery prevented",
    compromised3BodyBefore: "Rejected at the Trust Log after ",
    compromised3BodyAfter: ": ",
    compromised4Title: "4. Colluding-log forgery alerted",
    compromised4Body: "Forced post-revocation entry raised: ",
    expectedAlertsLabel: "Expected alerts",
    actualAlertsLabel: "Alerts actually raised",
    nonePrevented: "None (prevented at the log)",
    noAlertsText: "No alerts",
    showRaw: "View Technical Output (For Auditors & Judges)",
    hideRaw: "Hide Technical Output",
    cleanTitle: "Everything is clean — no tampering detected",
    cleanDesc: "Pick any tampering scenario above to test it live against the running services.",
    compareAria: "Ordinary database versus Pramansetu comparison",
    naiveTitle: "Ordinary Database",
    trustsLocalDb: "Only checks its own table",
    naiveSaysPrefix: "Ordinary database says ",
    naiveDesc: "Reads only the office's own database with no public seal or independent audit copy.",
    pramansetuTitle: "Pramansetu",
    matchesLogPill: "Matches public log",
    tamperingFlaggedPill: "Alteration caught",
    pramansetuMatches: "Pramansetu says UNCHANGED",
    pramansetuMismatch: "Pramansetu says ALTERED",
    fingerprintMatchLabel: "Document matches public seal:",
    openAlertsLabel: "Open warnings:",
    resetModalTitle: "Reset demo databases?",
    resetModalBodyBefore:
      "This wipes the demo Trust Log, Department, and Monitor databases, re-enrols the three department keys, reseeds 15 synthetic records, and refreshes ",
    resetModalBodyAfter: " so the monitor returns to 0 open alerts.",
    cancel: "Cancel",
    confirmReset: "Confirm reset",
    resetting: "Resetting...",
    errCatalog: "Could not reach the Demo Attack Simulator service. Check that the backend is running.",
    errAttack: "The attack request could not be completed. Check that a valid record reference is selected.",
    errReset: "Reset failed. Check that the demo attack service is running.",
    toastCompleted: (id) => `Completed scenario: ${id}`,
    toastResetTitle: "Demo reset complete",
    toastResetDesc: "Databases wiped, 15 synthetic records reseeded, 0 open alerts.",
  },
  hi: {
    demoPill: "डेमो मोड",
    syntheticPill: "केवल सिंथेटिक डेटा",
    title: "लाइव अटैक और पहचान डेमो",
    subtitle:
      "चलते हुए स्टैक पर वास्तविक अंदरूनी और लॉग-ऑपरेटर छेड़छाड़ परिदृश्य चलाएँ, स्वतंत्र मॉनिटर पोल ट्रिगर करें, और सामान्य डेटाबेस की तुलना प्रमाणसेतु से करें।",
    presenterEnter: "प्रस्तुतकर्ता मोड",
    presenterExit: "प्रस्तुतकर्ता मोड बंद करें",
    resetDemo: "डेमो रीसेट करें",
    disabledTitle: "डेमो अटैक मोड अक्षम है",
    disabledBeforeCode: "अटैक मोड केवल तभी उपलब्ध होता है जब सर्वर पर ",
    disabledAfterCode: " सक्षम हो।",
    steps: [
      { label: "जारी", description: "सीडेड रिकॉर्ड" },
      { label: "जांच", description: "स्वच्छ आधार" },
      { label: "हमला", description: "अंदरूनी छेड़छाड़" },
      { label: "पहचान", description: "मॉनिटर पोल" },
      { label: "तुलना", description: "सामान्य बनाम लॉग" },
    ],
    targetDeptLabel: "लक्ष्य विभाग",
    targetRefLabel: "लक्ष्य रिकॉर्ड संदर्भ (tamper / delete / rollback / compare के लिए)",
    targetRefPlaceholder: "उदा. revenue-a1b2c3d4e5f6",
    depts: { revenue: "राजस्व", land: "भूमि", rti: "RTI" },
    catalogDescriptions: {
      tamper: "लॉग में सुधार दर्ज किए बिना विभाग DB में record_json को सीधे बदलें।",
      delete: "विभाग DB से रिकॉर्ड पंक्तियाँ सीधे हटाएँ।",
      rollback: "विभाग DB में सुधारे गए रिकॉर्ड को वापस पिछले संस्करण पर लौटाएँ।",
      backdate: "DEMO_MODE ओवरराइड के ज़रिए 30 दिन पुरानी claimed_date वाला रिकॉर्ड जारी करें।",
      "log-rewrite": "मिलीभगत वाला लॉग ऑपरेटर पुरानी प्रविष्टि बदलकर नया हस्ताक्षरित चेकपॉइंट जोड़ता है।",
      "log-shrink": "मिलीभगत वाला लॉग ऑपरेटर अंतिम लॉग प्रविष्टियाँ और चेकपॉइंट हटाता है।",
      "split-view": "एक ही आकार लेकिन अलग रूट वाला दूसरा मान्य हस्ताक्षरित चेकपॉइंट गढ़ें।",
      "forge-issuer-blocked": "अनामांकित कुंजी से हस्ताक्षरित प्रविष्टि /log/append पर भेजें (लॉग पर अवरुद्ध)।",
      "forge-issuer-colluding": "मिलीभगत वाला लॉग ऑपरेटर अनामांकित कुंजी वाली प्रविष्टि सीधे लॉग DB में डालता है।",
      "compromised-key":
        "विभाग कुंजी चोरी: निरसन से पहले की नकल स्वीकार होती है (सीमा), रजिस्ट्रार compromised_from_index से निरस्त करता है (suspect_window), निरसन के बाद अस्वीकृत, और मिलीभगत प्रविष्टि पर BAD_ISSUER_SIGNATURE अलर्ट।",
    },
    expectedBlocked: "अपेक्षित: लॉग पर ही रोका गया (0 मॉनिटर अलर्ट)",
    expectedAlertsPrefix: "अपेक्षित अलर्ट: ",
    expectedNone: "अपेक्षित: कोई मॉनिटर अलर्ट नहीं",
    noScenariosTitle: "कोई अटैक परिदृश्य लोड नहीं हुआ",
    noScenariosDesc: "लाइव परिदृश्य चलाने के लिए DEMO_MODE=true के साथ डेमो अटैक सिम्युलेटर सेवा शुरू करें।",
    scenariosAria: "अटैक परिदृश्य",
    outcomePrefix: "परिणाम:",
    preventedPill: "लॉग पर रोका गया",
    alertsRaisedPill: (n) => `${n} अलर्ट प्रकार जारी`,
    noAlertsPill: "कोई अलर्ट नहीं",
    compromised1Title: "1. निरसन से पहले — प्रलेखित सीमा",
    compromised1BodyBefore: "चोरी हुई कुंजी से बना नकली रिकॉर्ड ",
    compromised1Accepted: "स्वीकार हुआ",
    compromised1BodyAfter: " चोरी हुई कुंजी निरस्त होने तक मान्य हस्ताक्षर बनाती है — यह पहचान नहीं है।",
    compromised2Title: "2. संदिग्ध अवधि चिह्नित",
    compromised2BodyBefore: "समझौता अवधि में हस्ताक्षरित रिकॉर्ड चिह्नित हुए ",
    compromised2BodyAfter: ": ",
    compromised3Title: "3. निरसन के बाद की जालसाज़ी रोकी गई",
    compromised3BodyBefore: "ट्रस्ट लॉग पर अस्वीकृत किया गया (",
    compromised3BodyAfter: " के बाद): ",
    compromised4Title: "4. मिलीभगत लॉग जालसाज़ी पर अलर्ट",
    compromised4Body: "ज़बरन डाली गई निरसन-पश्चात प्रविष्टि से जारी: ",
    expectedAlertsLabel: "अपेक्षित अलर्ट",
    actualAlertsLabel: "वास्तव में जारी अलर्ट",
    nonePrevented: "कोई नहीं (लॉग पर रोका गया)",
    noAlertsText: "कोई अलर्ट नहीं",
    showRaw: "कच्चा परिदृश्य आउटपुट दिखाएँ",
    hideRaw: "कच्चा परिदृश्य आउटपुट छिपाएँ",
    cleanTitle: "स्वच्छ आधार — कोई अलर्ट नहीं",
    cleanDesc: "चलती हुई सेवाओं पर लाइव चलाने के लिए ऊपर कोई भी अटैक परिदृश्य चुनें।",
    compareAria: "सामान्य प्रणाली बनाम प्रमाणसेतु तुलना",
    naiveTitle: "सामान्य प्रणाली",
    trustsLocalDb: "स्थानीय DB पर भरोसा",
    naiveSaysPrefix: "सामान्य प्रणाली कहती है: ",
    naiveDesc: "बिना किसी स्वतंत्र लॉग स्नैपशॉट या ऑडिट ट्रेल के केवल विभाग डेटाबेस पढ़ती है।",
    pramansetuTitle: "प्रमाणसेतु",
    matchesLogPill: "लॉग से मेल",
    tamperingFlaggedPill: "छेड़छाड़ पकड़ी गई",
    pramansetuMatches: "प्रमाणसेतु कहता है: लॉग से मेल खाता है",
    pramansetuMismatch: "प्रमाणसेतु कहता है: असमेल (MISMATCH)",
    fingerprintMatchLabel: "रिकॉर्ड फ़िंगरप्रिंट मिलान:",
    openAlertsLabel: "खुले अलर्ट:",
    resetModalTitle: "डेमो डेटाबेस रीसेट करें?",
    resetModalBodyBefore:
      "यह डेमो ट्रस्ट लॉग, विभाग और मॉनिटर डेटाबेस को साफ़ करता है, तीनों विभाग कुंजियों को फिर नामांकित करता है, 15 सिंथेटिक रिकॉर्ड भरता है, और ",
    resetModalBodyAfter: " को ताज़ा करता है ताकि मॉनिटर 0 खुले अलर्ट पर लौट आए।",
    cancel: "रद्द करें",
    confirmReset: "रीसेट की पुष्टि करें",
    resetting: "रीसेट हो रहा है...",
    errCatalog: "डेमो अटैक सिम्युलेटर सेवा तक नहीं पहुँचा जा सका। जांचें कि बैकएंड चल रहा है।",
    errAttack: "हमला अनुरोध पूरा नहीं हो सका। जांचें कि एक मान्य रिकॉर्ड संदर्भ चुना गया है।",
    errReset: "रीसेट विफल रहा। जांचें कि डेमो अटैक सेवा चल रही है।",
    toastCompleted: (id) => `परिदृश्य पूर्ण: ${id}`,
    toastResetTitle: "डेमो रीसेट पूर्ण",
    toastResetDesc: "डेटाबेस साफ़, 15 सिंथेटिक रिकॉर्ड पुनः दर्ज, 0 खुले अलर्ट।",
  },
  mr: {
    demoPill: "डेमो मोड",
    syntheticPill: "फक्त सिंथेटिक डेटा",
    title: "लाइव्ह हल्ला आणि शोध डेमो",
    subtitle:
      "चालू असलेल्या स्टॅकवर प्रत्यक्ष अंतर्गत व लॉग-ऑपरेटर छेडछाडीचे प्रसंग चालवा, स्वतंत्र मॉनिटर पोल सुरू करा आणि सामान्य डेटाबेसची प्रमाणसेतूशी तुलना करा.",
    presenterEnter: "सादरकर्ता मोड",
    presenterExit: "सादरकर्ता मोड बंद करा",
    resetDemo: "डेमो रीसेट करा",
    disabledTitle: "डेमो हल्ला मोड बंद आहे",
    disabledBeforeCode: "हल्ला मोड फक्त तेव्हाच उपलब्ध असतो जेव्हा सर्व्हरवर ",
    disabledAfterCode: " सुरू असते.",
    steps: [
      { label: "जारी", description: "सीडेड नोंद" },
      { label: "तपासणी", description: "स्वच्छ पाया" },
      { label: "हल्ला", description: "अंतर्गत छेडछाड" },
      { label: "शोध", description: "मॉनिटर पोल" },
      { label: "तुलना", description: "सामान्य विरुद्ध लॉग" },
    ],
    targetDeptLabel: "लक्ष्य विभाग",
    targetRefLabel: "लक्ष्य रेकॉर्ड संदर्भ (tamper / delete / rollback / compare साठी)",
    targetRefPlaceholder: "उदा. revenue-a1b2c3d4e5f6",
    depts: { revenue: "महसूल", land: "भूमी", rti: "RTI" },
    catalogDescriptions: {
      tamper: "लॉगमध्ये दुरुस्ती नोंद न करता विभाग DB मधील record_json थेट बदला.",
      delete: "विभाग DB मधून रेकॉर्ड ओळी थेट हटवा.",
      rollback: "विभाग DB मध्ये दुरुस्त केलेली नोंद पुन्हा मागील आवृत्तीवर आणा.",
      backdate: "DEMO_MODE ओव्हरराइडद्वारे ३० दिवसांपूर्वीची claimed_date असलेली नोंद जारी करा.",
      "log-rewrite": "संगनमत असलेला लॉग ऑपरेटर जुनी नोंद बदलून नवीन स्वाक्षरीकृत चेकपॉइंट जोडतो.",
      "log-shrink": "संगनमत असलेला लॉग ऑपरेटर शेवटच्या लॉग नोंदी आणि चेकपॉइंट्स हटवतो.",
      "split-view": "समान आकार पण वेगळा रूट असलेला दुसरा वैध स्वाक्षरीकृत चेकपॉइंट तयार करा.",
      "forge-issuer-blocked": "नोंदणी नसलेल्या किल्लीने स्वाक्षरी केलेली नोंद /log/append वर पाठवा (लॉगवर अडवली).",
      "forge-issuer-colluding": "संगनमत असलेला लॉग ऑपरेटर नोंदणी नसलेल्या किल्लीची नोंद थेट लॉग DB मध्ये टाकतो.",
      "compromised-key":
        "विभाग किल्ली चोरी: रद्द करण्यापूर्वीचा बनावट दस्तऐवज स्वीकारला जातो (मर्यादा), रजिस्ट्रार compromised_from_index ने रद्द करतो (suspect_window), रद्द केल्यानंतर नाकारला जातो, आणि संगनमत नोंदीवर BAD_ISSUER_SIGNATURE अलर्ट येतो.",
    },
    expectedBlocked: "अपेक्षित: लॉगवरच अडवले (0 मॉनिटर अलर्ट)",
    expectedAlertsPrefix: "अपेक्षित अलर्ट: ",
    expectedNone: "अपेक्षित: मॉनिटर अलर्ट नाही",
    noScenariosTitle: "कोणतेही हल्ला प्रसंग लोड झाले नाहीत",
    noScenariosDesc: "लाइव्ह प्रसंग चालवण्यासाठी DEMO_MODE=true सह डेमो हल्ला सिम्युलेटर सेवा सुरू करा.",
    scenariosAria: "हल्ला प्रसंग",
    outcomePrefix: "निकाल:",
    preventedPill: "लॉगवर अडवले",
    alertsRaisedPill: (n) => `${n} अलर्ट प्रकार जारी`,
    noAlertsPill: "अलर्ट नाही",
    compromised1Title: "१. रद्द करण्यापूर्वी — नोंदवलेली मर्यादा",
    compromised1BodyBefore: "चोरलेल्या किल्लीसह बनावट नोंद ",
    compromised1Accepted: "स्वीकारली गेली",
    compromised1BodyAfter: " चोरलेली किल्ली रद्द होईपर्यंत वैध स्वाक्षऱ्या तयार करते — ही ओळख नाही.",
    compromised2Title: "२. संशयित कालावधी चिन्हांकित",
    compromised2BodyBefore: "तडजोड कालावधीत स्वाक्षरी झालेल्या नोंदी चिन्हांकित केल्या ",
    compromised2BodyAfter: ": ",
    compromised3Title: "३. रद्द केल्यानंतरची बनावटगिरी रोखली",
    compromised3BodyBefore: "ट्रस्ट लॉगवर नाकारले (",
    compromised3BodyAfter: " नंतर): ",
    compromised4Title: "४. संगनमत लॉग बनावटगिरीवर अलर्ट",
    compromised4Body: "जबरदस्तीने टाकलेल्या रद्द-पश्चात नोंदीमुळे जारी: ",
    expectedAlertsLabel: "अपेक्षित अलर्ट",
    actualAlertsLabel: "प्रत्यक्षात जारी अलर्ट",
    nonePrevented: "काहीही नाही (लॉगवर अडवले)",
    noAlertsText: "अलर्ट नाही",
    showRaw: "कच्चा प्रसंग आउटपुट दाखवा",
    hideRaw: "कच्चा प्रसंग आउटपुट लपवा",
    cleanTitle: "स्वच्छ पाया — अलर्ट नाही",
    cleanDesc: "चालू सेवांवर लाइव्ह चालवण्यासाठी वरील कोणताही हल्ला प्रसंग निवडा.",
    compareAria: "सामान्य प्रणाली विरुद्ध प्रमाणसेतू तुलना",
    naiveTitle: "सामान्य प्रणाली",
    trustsLocalDb: "स्थानिक DB वर विश्वास",
    naiveSaysPrefix: "सामान्य प्रणाली म्हणते: ",
    naiveDesc: "कोणत्याही स्वतंत्र लॉग स्नॅपशॉट किंवा ऑडिट ट्रेलशिवाय फक्त विभाग डेटाबेस वाचते.",
    pramansetuTitle: "प्रमाणसेतू",
    matchesLogPill: "लॉगशी जुळते",
    tamperingFlaggedPill: "छेडछाड पकडली",
    pramansetuMatches: "प्रमाणसेतू म्हणते: लॉगशी जुळते",
    pramansetuMismatch: "प्रमाणसेतू म्हणते: विसंगती (MISMATCH)",
    fingerprintMatchLabel: "रेकॉर्ड फिंगरप्रिंट जुळणी:",
    openAlertsLabel: "खुले अलर्ट:",
    resetModalTitle: "डेमो डेटाबेस रीसेट करायचा का?",
    resetModalBodyBefore:
      "यामुळे डेमो ट्रस्ट लॉग, विभाग आणि मॉनिटर डेटाबेस साफ होतात, तिन्ही विभाग किल्ल्या पुन्हा नोंदवल्या जातात, १५ सिंथेटिक नोंदी भरल्या जातात आणि ",
    resetModalBodyAfter: " ताजे केले जाते जेणेकरून मॉनिटर ० खुल्या अलर्टवर परत येतो.",
    cancel: "रद्द करा",
    confirmReset: "रीसेटची खात्री करा",
    resetting: "रीसेट होत आहे...",
    errCatalog: "डेमो हल्ला सिम्युलेटर सेवेशी संपर्क होऊ शकला नाही. बॅकएंड सुरू आहे का ते तपासा.",
    errAttack: "हल्ला विनंती पूर्ण होऊ शकली नाही. वैध रेकॉर्ड संदर्भ निवडला आहे का ते तपासा.",
    errReset: "रीसेट अयशस्वी झाले. डेमो हल्ला सेवा सुरू आहे का ते तपासा.",
    toastCompleted: (id) => `प्रसंग पूर्ण: ${id}`,
    toastResetTitle: "डेमो रीसेट पूर्ण",
    toastResetDesc: "डेटाबेस साफ, १५ सिंथेटिक नोंदी पुन्हा भरल्या, ० खुले अलर्ट.",
  },
};
