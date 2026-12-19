import {
  FORMAL_EN,
  FORMAL_MY,
  weddingConfig,
} from "@/config/weddingConfig";

export type Language = "en" | "my" | "ja";

const VENUE = weddingConfig.venue.name;

export const copy = {
  my: {
    formalTitle: "မင်္ဂလာဖိတ်ကြားလွှာ",
    formal: FORMAL_MY,
    venueTitle: "အချိန်နှင့် နေရာ",
    dateLine: weddingConfig.event.dateLine.my,
    schedule: `ဧည့်ခံပွဲ ၁၇:၃၀ • ${VENUE}`,
    beats: [
      { time: "၁၇:၃၀", title: "ဧည့်ခံပွဲ", detail: "ဧည့်သည်များကို ကြိုဆိုပါသည်" },
      { time: "၁၈:၀၀ - ၂၁:၀၀", title: "မင်္ဂလာပွဲ", detail: VENUE },
    ],
    addressLabel: "လိပ်စာ",
    venueName: VENUE,
    addressJa: weddingConfig.venue.addressJa,
    addressEn: weddingConfig.venue.addressEn,
    station:
      "Omotesando (Ginza / Hanzomon / Chiyoda) — Exit A4 မှ လမ်းလျှောက် ၄ မိနစ်ခန့်",
    maps: "မြေပုံတွင် ကြည့်ရန်",
    openInvite: "ဖိတ်ကြားလွှာကို ဖွင့်ပါ ⌄",
    countdownTitle: "မင်္ဂလာနေ့သို့ ရေတွက်ခြင်း",
    rsvpDeadline: weddingConfig.event.rsvpDeadlineCopy.my,
    rsvpTitle: "တက်ရောက်ရန် အကြောင်းပြန်ပါ",
    rsvpLead: "မတ်လ ၂၁ ရက်နေ့တွင် အတူရှိမည်လား ပြောပြပါ။",
    fullName: "ဧည့်သည်အမည်အပြည့်အစုံ",
    phone: "ဖုန်း / LINE ID",
    phoneHint: "ဖုန်းနံပါတ် သို့မဟုတ် LINE ID",
    email: "Gmail / အီးမေးလ်",
    emailHint: "example@gmail.com",
    attend: "တက်ရောက်ပါမည်",
    decline: "မတက်ရောက်နိုင်ပါ",
    groomSide: "သတို့သားဘက်",
    brideSide: "သတို့သမီးဘက်",
    accompanying: "အတူတူ ပွဲတက်ရောက်မည့်သူ အမည်",
    accompanyingHint: "ဥပမာ- မောင်--- (သို့မဟုတ်) မောင်--- ၊ မ---",
    children: "ကလေးငယ် ပါဝင်ပါသလား?",
    childrenNo: "မပါပါ",
    childrenYes: "ပါဝင်ပါသည်",
    guestCount: "ဧည့်သည်ဦးရေ",
    diet: "အစားအသောက် / ဓာတ်မတည့်မှု",
    dietHint: "ဥပမာ ဝက်သားမစားပါ၊ ဟာလာလ်၊ သက်သက်လွတ်၊ မရှိ",
    wishes: "စုံတွဲအတွက် ဆုတောင်းစကား",
    send: "အကြောင်းပြန်မည်",
    arrivalNote:
      "မင်္ဂလာပွဲသို့ ညနေ ၅:၃၀ အရောက် တက်ရောက်ပေးပါရန် လေးစားစွာဖြင့် မေတ္တာရပ်ခံအပ်ပါတယ် ခင်ဗျာ/ရှင့်",
    thanks: "အကြောင်းပြန်ပေးသည့်အတွက် အထူးကျေးဇူးတင်ရှိပါသည်။",
    duplicate: "ဤအမည်ဖြင့် စာရင်းသွင်းပြီး ဖြစ်ပါသည်။",
    closed:
      "RSVP သတ်မှတ်ရက် ကျော်သွားပါပြီ။ တက်ရောက်မည်ဆိုပါက သတို့သား/သတို့သမီးအား တိုက်ရိုက် အကြောင်းကြားပေးပါရန်။",
    mute: "တေးကို ပိတ်ရန်",
    unmute: "တေးကို ဖွင့်ရန်",
  },
  en: {
    formalTitle: "Wedding Invitation",
    formal: FORMAL_EN,
    venueTitle: "Time & Venue",
    dateLine: weddingConfig.event.dateLine.en,
    schedule: `Reception 17:30 • ${VENUE}`,
    beats: [
      { time: "17:30", title: "Reception", detail: "Guests are welcomed" },
      { time: "18:00 - 21:00", title: "Wedding Celebration", detail: VENUE },
    ],
    addressLabel: "Address",
    venueName: VENUE,
    addressJa: weddingConfig.venue.addressJa,
    addressEn: weddingConfig.venue.addressEn,
    station:
      "Omotesando (Ginza / Hanzomon / Chiyoda) — Exit A4, about 4 minutes on foot",
    maps: "Open in Google Maps",
    openInvite: "Open the invitation ⌄",
    countdownTitle: "Countdown to Our Big Day",
    rsvpDeadline: weddingConfig.event.rsvpDeadlineCopy.en,
    rsvpTitle: "Kindly reply",
    rsvpLead: "Tell us whether you will be with us on March 21.",
    fullName: "Guest Full Name",
    phone: "Phone / LINE ID",
    phoneHint: "Phone number or LINE ID",
    email: "Gmail / Email",
    emailHint: "example@gmail.com",
    attend: "Joyfully accepts",
    decline: "Regretfully declines",
    groomSide: "Groom's Side",
    brideSide: "Bride's Side",
    accompanying: "Accompanying Guest Name(s)",
    accompanyingHint: "e.g. Alex, May",
    children: "Children Attending?",
    childrenNo: "No",
    childrenYes: "Yes",
    guestCount: "Total Guests",
    diet: "Dietary Preferences / Allergies",
    dietHint: "e.g. No pork, Halal, Vegetarian, None",
    wishes: "Wishes & Blessings for the Couple",
    send: "Send reply",
    arrivalNote:
      "We kindly request that you arrive by 5:30 PM for the wedding celebration.",
    thanks: "Thank you for taking the time to RSVP.",
    duplicate: "Your RSVP has already been recorded.",
    closed:
      "The RSVP deadline has passed. If you wish to attend, please contact the couple directly.",
    mute: "Mute music",
    unmute: "Unmute music",
  },
  ja: {
    formalTitle: "結婚式のご案内",
    formal: `謹啓

皆様におかれましては
ますますご清祥のことと
お慶び申し上げます

このたび 私たちは
結婚することになりました
つきましては 日頃お世話になっております皆様に
感謝を込めて ささやかな小宴を
催したく存じます

ご多用中 誠に恐縮ではございますが
ぜひご出席をいただきたく
ご案内申し上げます

謹白`,
    venueTitle: "日時・会場",
    dateLine: weddingConfig.event.dateLine.ja,
    schedule: `披露宴 17:30 • ${VENUE}`,
    beats: [
      { time: "17:30", title: "披露宴", detail: "ご来賓をお迎えします" },
      { time: "18:00 - 21:00", title: "ご婚礼", detail: VENUE },
    ],
    addressLabel: "住所",
    venueName: VENUE,
    addressJa: weddingConfig.venue.addressJa,
    addressEn: weddingConfig.venue.addressEn,
    station: "表参道（銀座線・半蔵門線・千代田線）A4出口より徒歩約4分",
    maps: "Googleマップで開く",
    openInvite: "招待状を開く ⌄",
    countdownTitle: "結婚式までのカウントダウン",
    rsvpDeadline: weddingConfig.event.rsvpDeadlineCopy.ja,
    rsvpTitle: "ご出欠のお願い",
    rsvpLead: "3月21日、ご一緒いただけますでしょうか。",
    fullName: "ご出席者名",
    phone: "電話 / LINE ID",
    phoneHint: "電話番号または LINE ID",
    email: "Gmail / メールアドレス",
    emailHint: "example@gmail.com",
    attend: "ご出席",
    decline: "ご欠席",
    groomSide: "新郎側",
    brideSide: "新婦側",
    accompanying: "同伴者様のお名前",
    accompanyingHint: "例：山田様、佐藤様",
    children: "お子様のご同伴",
    childrenNo: "なし",
    childrenYes: "あり",
    guestCount: "ご出席人数",
    diet: "食事のご要望 / アレルギー",
    dietHint: "例：豚肉なし、ハラル、ベジタリアン、なし",
    wishes: "お二人へのお祝いの言葉",
    send: "返事を送る",
    arrivalNote:
      "当日は午後5時30分までにお越しくださいますよう心よりお願い申し上げます。",
    thanks: "ご返信いただき誠にありがとうございます。",
    duplicate: "すでにご回答が登録されております。",
    closed:
      "ご出欠回答の受付期限を過ぎております。ご出席をご希望の場合は新郎新婦へ直接ご連絡ください。",
    mute: "音楽を消す",
    unmute: "音楽を流す",
  },
} as const;
