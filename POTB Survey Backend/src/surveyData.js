// Survey content, in the exact order of the POTB B2B Partner Feedback & Improvement Survey doc.
// type: "single" | "multi" (max = pick up to N) | "text" | "top3"
// An option written as { label, other: true } shows a text box when selected.
const other = { label: "Others", other: true };

export const SECTIONS = [
  {
    title: "Your POTB Partnership",
    questions: [
      {
        id: "q1",
        n: 1,
        type: "single",
        text: "What is your current B2B Partnership Package with POTB?",
        options: ["White Label Package", "Starter Package", "Adventurer Package", "Not sure about my current package"],
      },
      {
        id: "q2",
        n: 2,
        type: "single",
        text: "How long have you been a POTB B2B Partner?",
        options: ["Less than 6 months", "6 months to 1 year", "1–2 years", "3–5 years"],
      },
    ],
  },
  {
    title: "Help Us Improve Our Service",
    questions: [
      {
        id: "q3",
        n: 3,
        type: "single",
        text: "How satisfied are you with POTB's overall service?",
        options: ["Very satisfied", "Satisfied", "Neutral", "Dissatisfied", "Very dissatisfied", "I haven't used POTB's booking services yet."],
      },
      {
        id: "q4",
        n: 4,
        type: "multi",
        max: 3,
        text: "Which areas should POTB prioritize for improvement?",
        options: [
          "Faster responses to inquiries",
          "More competitive B2B rates",
          "More accurate and complete information",
          "Faster resolution of complaints and concerns",
          "Smoother booking and payment processes",
          "Timely updates and release of travel documents",
          "Wider selection of travel packages",
          other,
        ],
      },
      {
        id: "q5",
        n: 5,
        type: "multi",
        max: 3,
        text: "What is the biggest service concern you have experienced with POTB?",
        options: [
          "Delayed responses or assistance",
          "Pricing concerns",
          "Incomplete or unclear information",
          "Booking or operational issues",
          "Unresolved complaints",
          "No major concerns",
          "I haven't booked with POTB yet.",
          other,
        ],
      },
    ],
  },
  {
    title: "How Can We Help Your Business Grow?",
    questions: [
      {
        id: "q6",
        n: 6,
        type: "multi",
        max: 3,
        text: "What are your biggest challenges as a travelpreneur?",
        options: [
          "Finding more customers",
          "Converting inquiries into confirmed bookings",
          "Marketing and promoting my business",
          "Pricing and competition",
          "Limited product and destination knowledge",
          "Managing customer concerns",
          "Business planning and management",
          other,
        ],
      },
      {
        id: "q7",
        n: 7,
        type: "multi",
        max: 3,
        text: "What additional support would you appreciate most from POTB?",
        options: [
          "Better B2B rates and exclusive deals",
          "Ready-to-post marketing materials",
          "Free training and webinars",
          "Sales and marketing coaching",
          "Dedicated B2B partner assistance",
          "Partner incentives and rewards",
          "New travel products and business opportunities",
          other,
        ],
      },
      {
        id: "q8",
        n: 8,
        type: "text",
        text: "What is ONE thing POTB can do to make your business easier or more profitable?",
      },
    ],
  },
  {
    title: "Your Trust & Recommendation",
    questions: [
      {
        id: "q9",
        n: 9,
        type: "single",
        text: "Would you recommend POTB to your friends or fellow travelpreneurs?",
        options: ["Yes", "No"],
      },
      {
        id: "q10",
        n: 10,
        type: "top3",
        text: "What are the TOP 3 things POTB should improve to earn more of your trust and confidence?",
      },
    ],
  },
  {
    title: "Learning & Development",
    questions: [
      {
        id: "q11",
        n: 11,
        type: "multi",
        max: 3,
        text: "What training or learning topics would help you improve and grow your travel business?",
        options: [
          "Digital Marketing and Social Media Strategies",
          "Sales Techniques and Closing Bookings",
          "Customer Service and Complaint Handling",
          "Travel Product and Destination Knowledge",
          "Travel Agency Operations and Management",
          "Pricing, Costing, and Profit Management",
          "AI Tools and Technology for Travel Businesses",
          "Building Corporate and Group Travel Accounts",
          "Leadership and People Management",
          "Business Planning and Strategic Management",
          "Organizational Development and Business Process Improvement",
          other,
        ],
      },
    ],
  },
  {
    title: "Moving Forward Together",
    questions: [
      {
        id: "q12",
        n: 12,
        type: "multi",
        max: 3,
        text: "What new initiatives would you like POTB to introduce to support your business growth?",
        options: [
          "Exclusive partner promotions",
          "Regular travel product updates and orientations",
          "Business mentorship programs",
          "Partner networking and collaboration events",
          "Sales incentives and loyalty rewards",
          "Marketing and lead-generation support",
          other,
        ],
      },
      {
        id: "q13",
        n: 13,
        type: "text",
        text: "How can POTB become a better and more valuable business partner for you?",
      },
    ],
  },
];

export const CONTACT_FIELDS = [
  { id: "agency", label: "Agency/Business Name" },
  { id: "contact", label: "Contact Person" },
  { id: "mobile", label: "Mobile/Viber/WhatsApp" },
];
