const sampleAvatar = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#c7d2fe"/><circle cx="32" cy="25" r="11" fill="#4f46e5"/><path d="M10 64c0-13 10-22 22-22s22 9 22 22z" fill="#4f46e5"/></svg>',
)}`;

const users = [
  {
    id: "6b11390e79046d03b1059d7f",
    name: "سارة أحمد",
    email: "sara.ahmed@campus.edu",
    phone: "01012345678",
    faculty: "كلية الهندسة",
    password: "password123",
    role: "admin",
    avatar: {
      imgUrl: sampleAvatar,
      img_id: "",
    },
    status: "active",
    createdAt: "2026-11-02T09:14:31.000Z",
  },
  {
    id: "6b1138fd79046d03b1059d7d",
    name: "محمد علي",
    email: "mohamed.ali@campus.edu",
    phone: "01123456789",
    faculty: "كلية التجارة",
    password: "password123",
    role: "admin",
    avatar: {
      imgUrl: "",
      img_id: "",
    },
    status: "active",
    createdAt: "2026-11-15T16:40:05.000Z",
  },
  {
    id: "6b113a2179046d03b1059d81",
    name: "نور حسن",
    email: "nour.hassan@campus.edu",
    phone: "01234567890",
    faculty: "",
    password: "password123",
    role: "user",
    avatar: {
      imgUrl: "",
      img_id: "",
    },
    status: "inactive",
    createdAt: "2026-12-01T11:02:48.000Z",
  },
];

export default users;
