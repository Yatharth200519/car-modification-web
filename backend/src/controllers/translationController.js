/**
 * Translation & Regional Localization Controller
 * Covers all 22 Eighth Schedule Languages of the Republic of India + English
 */

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', script: 'Latin', rtl: false },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', script: 'Devanagari', rtl: false },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', script: 'Bengali', rtl: false },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', script: 'Telugu', rtl: false },
  { code: 'mr', name: 'Marathi', native: 'मराठी', script: 'Devanagari', rtl: false },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', script: 'Tamil', rtl: false },
  { code: 'ur', name: 'Urdu', native: 'اردو', script: 'Nastaliq', rtl: true },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', script: 'Gujarati', rtl: false },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', script: 'Kannada', rtl: false },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', script: 'Malayalam', rtl: false },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', script: 'Odia', rtl: false },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'Gurmukhi', rtl: false },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', script: 'Bengali-Assamese', rtl: false },
  { code: 'ma', name: 'Maithili', native: 'मैथिली', script: 'Devanagari', rtl: false },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', script: 'Devanagari', rtl: false },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', script: 'Devanagari', rtl: false },
  { code: 'sd', name: 'Sindhi', native: 'سنڌي / सिन्धी', script: 'Perso-Arabic', rtl: true },
  { code: 'kok', name: 'Konkani', native: 'कोंकणी', script: 'Devanagari', rtl: false },
  { code: 'doi', name: 'Dogri', native: 'डोगरी', script: 'Devanagari', rtl: false },
  { code: 'ks', name: 'Kashmiri', native: 'كٲشُر / कॉशुर', script: 'Perso-Arabic', rtl: true },
  { code: 'brx', name: 'Bodo', native: 'बड़ो', script: 'Devanagari', rtl: false },
  { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', script: 'Ol Chiki', rtl: false },
  { code: 'mni', name: 'Manipuri', native: 'ꯃꯩꯇꯩꯂꯣꯟ', script: 'Meetei Mayek', rtl: false }
];

export function getLanguagesList(req, res) {
  return res.status(200).json({
    success: true,
    totalCount: SUPPORTED_LANGUAGES.length,
    languages: SUPPORTED_LANGUAGES
  });
}

export function getTranslationBundle(req, res) {
  const { lang } = req.params;
  const langMeta = SUPPORTED_LANGUAGES.find(l => l.code === lang.toLowerCase());

  if (!langMeta) {
    return res.status(404).json({
      success: false,
      message: `Language '${lang}' is not supported. Use one of: ${SUPPORTED_LANGUAGES.map(l => l.code).join(', ')}`
    });
  }

  return res.status(200).json({
    success: true,
    language: langMeta
  });
}
