// Mock data shaped like the real backend response.
//
// GET /api/v1/admin/reports  ->  get_all_reports returns:
// {
//   status: 200,
//   message: "Reports fetched successfully",
//   data: { count, stats: { pendingReports, completedReports }, reports: [ ...this array ] }
// }
//
// How the real fields look:
//  - id         the report's MongoDB id (added by the controller)
//  - createdAt  ISO date string (the page formats it)
//  - reporter   the user who filed the report; avatar is { imgUrl }
//  - founder    the reported user (owner of the item); status is "active" or "inactive"
//  - item       the reported item; the picture is image_url
//  - a reporter / founder / item is null when that user or item was deleted
//
// When you connect the API, delete this file and use json.data.reports.


const reports = [
  {
    id: "6b2a10c479046d03b1059e01",
    description:
      "هذا المستخدم نشر غرضاً غير حقيقي. تواصلت معه بخصوص الغرض ولم يكن لديه أي معلومات تثبت ملكيته له. أعتقد أن الإعلان مضلل.",
    createdAt: "2026-12-05T09:14:31.000Z",
    status: "pending",

    reporter: {
      _id: "6b2a10c479046d03b1059d11",
      name: "أحمد محمد",
      email: "ahmed@example.com",
      phone: "01012345678",
      faculty: "كلية الهندسة",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=12",
        img_id: "",
      },
    },

    reportedUser: {
      _id: "6b2a10c479046d03b1059d21",
      name: "محمد علي",
      email: "mohamed@example.com",
      phone: "01123456789",
      faculty: "كلية التجارة",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=33",
        img_id: "",
      },
    },

    item: {
      _id: "6b2a10c479046d03b1059c31",
      name: "محفظة جلدية سوداء",
      location: "المبنى الرئيسي",
      place: "بجوار مكتب الأمن",
      status: "approved",
      image: [
        {
          imgUrl:
            "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400",
          img_id: "",
        },
      ],
    },
  },

  {
    id: "6b2a10c479046d03b1059e02",
    description:
      "الصورة الموجودة في الإعلان لا تتطابق مع الغرض الحقيقي، كما أن الموقع المذكور غير صحيح.",
    createdAt: "2026-12-06T16:40:05.000Z",
    status: "pending",

    reporter: {
      _id: "6b2a10c479046d03b1059d12",
      name: "سارة أحمد",
      email: "sara@example.com",
      phone: "01234567890",
      faculty: "كلية العلوم",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=47",
        img_id: "",
      },
    },

    reportedUser: {
      _id: "6b2a10c479046d03b1059d22",
      name: "عمر حسن",
      email: "omar@example.com",
      phone: "01098765432",
      faculty: "كلية التجارة",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=15",
        img_id: "",
      },
    },

    item: {
      _id: "6b2a10c479046d03b1059c32",
      name: "ساعة يد",
      location: "كلية التجارة",
      place: "قاعة المحاضرات",
      status: "approved",
      image: [
        {
          imgUrl:
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
          img_id: "",
        },
      ],
    },
  },

  {
    id: "6b2a10c479046d03b1059e03",
    description: "الإعلان مكرر وتم نشره عدة مرات بنفس الصور.",
    createdAt: "2026-12-03T11:02:48.000Z",
    status: "reviewed",

    reporter: {
      _id: "6b2a10c479046d03b1059d13",
      name: "نور حسن",
      email: "nour@example.com",
      phone: "01111222333",
      faculty: "كلية الحاسبات",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=60",
        img_id: "",
      },
    },

    reportedUser: {
      _id: "6b2a10c479046d03b1059d23",
      name: "كريم سمير",
      email: "karim@example.com",
      phone: "01222333444",
      faculty: "كلية الهندسة",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=60",
        img_id: "",
      },
    },

    item: {
      _id: "6b2a10c479046d03b1059c33",
      name: "مفاتيح سيارة",
      location: "البوابة الرئيسية",
      place: "موقف السيارات",
      status: "rejected",
      image: [
        {
          imgUrl:
            "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400",
          img_id: "",
        },
      ],
    },
  },

  {
    id: "6b2a10c479046d03b1059e04",
    description: "بلاغ غير دقيق.",
    createdAt: "2026-12-01T08:20:00.000Z",
    status: "rejected",

    reporter: {
      _id: "6b2a10c479046d03b1059d14",
      name: "ياسمين خالد",
      email: "yasmin@example.com",
      phone: "01055556666",
      faculty: "كلية الآداب",
      avatar: {
        imgUrl: "https://i.pravatar.cc/100?img=47",
        img_id: "",
      },
    },

    // The reported user was deleted afterwards.
    reportedUser: null,

    item: {
      _id: "6b2a10c479046d03b1059c34",
      name: "حقيبة ظهر زرقاء",
      location: "كلية العلوم",
      place: "المكتبة",
      status: "approved",
      image: [
        {
          imgUrl:
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
          img_id: "",
        },
      ],
    },
  },
];

export default reports;
