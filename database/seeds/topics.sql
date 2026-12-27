-- Seed topics for all 7 subjects
INSERT OR IGNORE INTO topics (subject_id, slug, name_mr, name_en, display_order) VALUES
  -- History
  ((SELECT id FROM subjects WHERE slug='history'), 'ancient-india', 'प्राचीन भारत', 'Ancient India', 1),
  ((SELECT id FROM subjects WHERE slug='history'), 'medieval-india', 'मध्ययुगीन भारत', 'Medieval India', 2),
  ((SELECT id FROM subjects WHERE slug='history'), 'modern-india', 'आधुनिक भारत', 'Modern India', 3),
  ((SELECT id FROM subjects WHERE slug='history'), 'maharashtra-history', 'महाराष्ट्राचा इतिहास', 'Maharashtra History', 4),
  ((SELECT id FROM subjects WHERE slug='history'), 'shivaji-maharaj', 'छत्रपती शिवाजी महाराज', 'Chhatrapati Shivaji Maharaj', 5),
  ((SELECT id FROM subjects WHERE slug='history'), 'social-reformers', 'समाजसुधारक', 'Social Reformers', 6),
  ((SELECT id FROM subjects WHERE slug='history'), 'freedom-struggle', 'भारतीय स्वातंत्र्यलढा', 'Indian Freedom Struggle', 7),
  ((SELECT id FROM subjects WHERE slug='history'), 'historical-events', 'महत्त्वाच्या ऐतिहासिक घटना', 'Important Historical Events', 8),

  -- Geography
  ((SELECT id FROM subjects WHERE slug='geography'), 'maharashtra-geography', 'महाराष्ट्राचा भूगोल', 'Maharashtra Geography', 1),
  ((SELECT id FROM subjects WHERE slug='geography'), 'rivers-tributaries', 'नद्या व उपनद्या', 'Rivers & Tributaries', 2),
  ((SELECT id FROM subjects WHERE slug='geography'), 'mountain-ranges', 'पर्वतरांगा', 'Mountain Ranges', 3),
  ((SELECT id FROM subjects WHERE slug='geography'), 'soil-climate', 'मृदा व हवामान', 'Soil & Climate', 4),
  ((SELECT id FROM subjects WHERE slug='geography'), 'agriculture-minerals', 'शेती व खनिजे', 'Agriculture & Minerals', 5),
  ((SELECT id FROM subjects WHERE slug='geography'), 'india-physical', 'भारताचा भौतिक भूगोल', 'Physical Geography of India', 6),

  -- Economics
  ((SELECT id FROM subjects WHERE slug='economics'), 'indian-economy', 'भारतीय अर्थव्यवस्था', 'Indian Economy', 1),
  ((SELECT id FROM subjects WHERE slug='economics'), 'national-income', 'राष्ट्रीय उत्पन्न', 'National Income', 2),
  ((SELECT id FROM subjects WHERE slug='economics'), 'inflation', 'चलनवाढ', 'Inflation', 3),
  ((SELECT id FROM subjects WHERE slug='economics'), 'banking-system', 'बँकिंग व्यवस्था', 'Banking System', 4),
  ((SELECT id FROM subjects WHERE slug='economics'), 'budget', 'अर्थसंकल्प', 'Budget', 5),
  ((SELECT id FROM subjects WHERE slug='economics'), 'economic-planning', 'आर्थिक नियोजन', 'Economic Planning', 6),
  ((SELECT id FROM subjects WHERE slug='economics'), 'maharashtra-economy', 'महाराष्ट्राची अर्थव्यवस्था', 'Maharashtra Economy', 7),

  -- General Science
  ((SELECT id FROM subjects WHERE slug='science'), 'physics', 'भौतिकशास्त्र', 'Physics', 1),
  ((SELECT id FROM subjects WHERE slug='science'), 'chemistry', 'रसायनशास्त्र', 'Chemistry', 2),
  ((SELECT id FROM subjects WHERE slug='science'), 'biology', 'जीवशास्त्र', 'Biology', 3),
  ((SELECT id FROM subjects WHERE slug='science'), 'human-body', 'मानवी शरीर', 'Human Body', 4),
  ((SELECT id FROM subjects WHERE slug='science'), 'environment', 'पर्यावरण', 'Environment', 5),
  ((SELECT id FROM subjects WHERE slug='science'), 'inventions', 'वैज्ञानिक शोध', 'Scientific Inventions', 6),
  ((SELECT id FROM subjects WHERE slug='science'), 'daily-science', 'दैनंदिन जीवनातील विज्ञान', 'Everyday Science', 7),

  -- Indian Constitution
  ((SELECT id FROM subjects WHERE slug='constitution'), 'fundamental-rights', 'मूलभूत अधिकार', 'Fundamental Rights', 1),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'fundamental-duties', 'मूलभूत कर्तव्ये', 'Fundamental Duties', 2),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'dpsp', 'राज्याच्या मार्गदर्शक तत्त्वे', 'Directive Principles (DPSP)', 3),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'parliament-legislature', 'संसद व राज्य विधिमंडळ', 'Parliament & State Legislature', 4),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'executives', 'राष्ट्रपती, पंतप्रधान व राज्यपाल', 'President, PM & Governor', 5),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'amendments', 'घटनादुरुस्ती', 'Constitutional Amendments', 6),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'judiciary', 'न्यायव्यवस्था', 'Judiciary', 7),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'panchayati-raj', 'पंचायतराज व्यवस्था', 'Panchayati Raj', 8),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'constitutional-bodies', 'घटनात्मक संस्था', 'Constitutional Bodies', 9),
  ((SELECT id FROM subjects WHERE slug='constitution'), 'key-articles', 'महत्त्वाचे घटनात्मक अनुच्छेद', 'Key Constitutional Articles', 10),

  -- Current Affairs
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'mh-current', 'महाराष्ट्रातील चालू घडामोडी', 'Maharashtra Current Affairs', 1),
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'national-international', 'राष्ट्रीय व आंतरराष्ट्रीय घडामोडी', 'National & International Affairs', 2),
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'govt-schemes', 'सरकारी योजना', 'Government Schemes', 3),
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'sports', 'क्रीडा', 'Sports', 4),
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'awards', 'पुरस्कार व सन्मान', 'Awards & Honours', 5),
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'sci-tech', 'विज्ञान व तंत्रज्ञान', 'Science & Technology', 6),
  ((SELECT id FROM subjects WHERE slug='current-affairs'), 'appointments', 'महत्त्वाच्या नियुक्त्या', 'Important Appointments', 7),

  -- Arithmetic & Reasoning
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'percentage', 'टक्केवारी', 'Percentage', 1),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'profit-loss', 'नफा व तोटा', 'Profit & Loss', 2),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'average', 'सरासरी', 'Average', 3),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'ratio-proportion', 'गुणोत्तर व प्रमाण', 'Ratio & Proportion', 4),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'interest', 'साधे व चक्रवाढ व्याज', 'Simple & Compound Interest', 5),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'time-work', 'वेळ व काम', 'Time & Work', 6),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'speed-distance', 'वेग, वेळ व अंतर', 'Speed, Time & Distance', 7),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'number-series', 'संख्या मालिका', 'Number Series', 8),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'coding-decoding', 'कोडिंग-डिकोडिंग', 'Coding-Decoding', 9),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'blood-relations', 'नातेसंबंध', 'Blood Relations', 10),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'direction-sense', 'दिशा ज्ञान', 'Direction Sense', 11),
  ((SELECT id FROM subjects WHERE slug='arithmetic-reasoning'), 'logical-reasoning', 'तार्किक व बौद्धिक क्षमता', 'Logical Reasoning', 12);
