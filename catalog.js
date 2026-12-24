// catalog.js — প্যাকেজ, দাম ও স্টক (শুধু এই ফাইল থেকেই স্টোর লিস্ট লোড হবে)
const DEFAULT_CATALOG = [
  // FF TopUp & Memberships (BD)
  { id: "p25", cat: "topup", icon: "💎", name: "25 Diamond (BD)", sub: "Instant UID", price: 21, soldout: false },
  { id: "p50", cat: "topup", icon: "💎", name: "50 Diamond (BD)", sub: "Instant UID", price: 36, soldout: false },
  { id: "p115", cat: "topup", icon: "💎", name: "115 Diamond (BD)", sub: "Instant UID", price: 79, soldout: false },
  { id: "p240", cat: "topup", icon: "💎", name: "240 Diamond (BD)", sub: "Instant UID", price: 156, soldout: false },
  { id: "p610", cat: "topup", icon: "💎", name: "610 Diamond (BD)", sub: "Instant UID", price: 390, soldout: false },
  { id: "p1240", cat: "topup", icon: "💎", name: "1240 Diamond (BD)", sub: "Instant UID", price: 775, soldout: false },
  { id: "p2530", cat: "topup", icon: "💎", name: "2530 Diamond (BD)", sub: "Instant UID", price: 1560, soldout: false },
  { id: "pWeekly", cat: "topup", icon: "🗓️", name: "Weekly Membership", sub: "BD Server", price: 157, soldout: false },
  { id: "pMonthly", cat: "topup", icon: "📆", name: "Monthly Membership", sub: "BD Server", price: 770, soldout: false },
  { id: "pLike200", cat: "topup", icon: "👍", name: "FF Auto Likes (200)", sub: "UID Boost", price: 15, soldout: false },
  { id: "gbClassic", cat: "topup", icon: "🤖", name: "Glory Bot Classic", sub: "1 Basic + 4 Bot", price: 135, soldout: false },
  { id: "gbPremium", cat: "topup", icon: "👑", name: "Glory Bot Premium", sub: "2 Basic + 8 Bot", price: 260, soldout: false },

  // Voucher & Shell
  { id: "vUnipin2000", cat: "voucher", icon: "🎟️", name: "2000 Unipin Voucher", sub: "BD Voucher", price: 1690, soldout: true },
  { id: "vShell100", cat: "voucher", icon: "🐚", name: "MY SHELL (100)", sub: "Garena Shell", price: 195, soldout: false },

  // Subscriptions & Boost
  { id: "subNetflix", cat: "social", icon: "🎬", name: "Netflix (1 Month)", sub: "Subscription", price: 260, soldout: false },
  { id: "subCanva", cat: "social", icon: "🎨", name: "Canva Pro", sub: "1 Month", price: 85, soldout: false },
  { id: "bstFbPage", cat: "boost", icon: "📘", name: "FB Page Followers (1K)", sub: "Social Boost", price: 180, soldout: false }
];
 
