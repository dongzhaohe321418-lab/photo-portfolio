// The opening collection: photos that ship with the page as files in p/.
// Everything people add themselves lives in the database, not here.
const SEED = {
  person: { id: "opening", name: "光与影", bio: "新西兰、悉尼、日本、英国" },
  sets: [
    { id: "ely", kind: "daily", title: "伊利大教堂", date: "2026-02-01", place: "伊利", medium: "digital", photos: [
      {"id": "dsc-4634", "t": "教堂穹顶", "w": 1066, "h": 1600, "big": 1066, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "24mm f/4 1/25s ISO 900", "color": "rgb(42 27 13)"},
      {"id": "dsc-4700", "t": "大教堂长廊", "w": 1600, "h": 2400, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "24mm f/4 1/25s ISO 560", "color": "rgb(50 28 9)"},
      {"id": "dsc-4665", "t": "彩窗与拱廊", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "38mm f/4 1/40s ISO 800", "color": "rgb(46 28 9)"},
      {"id": "dsc-4671", "t": "石像", "w": 1066, "h": 1600, "big": 1066, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/4 1/125s ISO 2200", "color": "rgb(35 35 32)"},
      {"id": "dsc-4682", "t": "拱门", "w": 899, "h": 1600, "big": 899, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "34mm f/4 1/40s ISO 640", "color": "rgb(37 24 14)"},
    ] },
    { id: "cambridge", kind: "daily", title: "剑桥", date: "2026-01-16", place: "剑桥", medium: "digital", photos: [
      {"id": "dsc-0216", "t": "暮色古城", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z f", "lens": "Nikkor Z 24-70mm f/4 S", "exp": "70mm f/4 1/80s ISO 6400", "color": "rgb(32 56 55)"},
      {"id": "dsc-0185", "t": "街角", "w": 1600, "h": 2400, "big": 1080, "cam": "Nikon Z f", "lens": "Nikkor Z 24-70mm f/4 S", "exp": "70mm f/4 1/80s ISO 1800", "color": "rgb(22 39 44)"},
      {"id": "dsc-0187", "t": "亮着灯的门", "w": 1066, "h": 1600, "big": 1066, "cam": "Nikon Z f", "lens": "Nikkor Z 24-70mm f/4 S", "exp": "70mm f/4 1/80s ISO 2200", "color": "rgb(39 44 45)"},
    ] },
    { id: "milford", kind: "work", title: "米尔福德公路", date: "2025-12-23", place: "新西兰南岛", medium: "digital", photos: [
      {"id": "valley-road", "t": "峡谷公路", "w": 1600, "h": 720, "big": 1080, "exp": "f/16 1/5380s ISO 72", "color": "rgb(107 113 108)"},
      {"id": "dsc-3891", "t": "苔藓微光", "w": 899, "h": 1600, "big": 899, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/5 1/320s ISO 64", "color": "rgb(29 37 20)"},
      {"id": "dsc-3921", "t": "林边绿水", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "115mm f/5 1/400s ISO 64", "color": "rgb(41 50 20)"},
      {"id": "dsc-4078", "t": "峡湾深谷", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "47mm f/9 1/200s ISO 64", "color": "rgb(96 100 99)"},
      {"id": "dsc-4092", "t": "山影下的船", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/7.1 1/800s ISO 64", "color": "rgb(56 63 78)"},
    ] },
    { id: "southern-sky", kind: "daily", title: "新西兰南岛的夜", date: "2025-12-22", place: "新西兰南岛", medium: "digital", photos: [
      {"id": "dsc-3747", "t": "星空下的小镇", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "24mm f/13 30s ISO 3200", "color": "rgb(44 41 25)"},
      {"id": "dsc-3143", "t": "银河与天文台", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "24mm f/4 30s ISO 4000", "color": "rgb(40 48 46)"},
      {"id": "dsc-3714", "t": "夜航", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/4 1/125s ISO 5600", "color": "rgb(36 40 52)"},
    ] },
    { id: "cook", kind: "work", title: "去库克山的路上", date: "2025-12-21", place: "新西兰南岛", medium: "digital", photos: [
      {"id": "dsc-3240", "t": "河谷与雪山", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "70mm f/16 1/4000s ISO 4000", "color": "rgb(97 109 119)"},
      {"id": "dsc-3165", "t": "碧蓝湖畔", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "73mm f/16 1/4000s ISO 4000", "color": "rgb(95 125 138)"},
      {"id": "dsc-3176", "t": "蜿蜒山路", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "91mm f/18 1/2000s ISO 4000", "color": "rgb(98 102 74)"},
      {"id": "dsc-3198", "t": "湖光山色", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "78mm f/18 1/5000s ISO 4000", "color": "rgb(95 123 143)"},
      {"id": "dsc-3264", "t": "直升机与雪山", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "83mm f/20 1/6400s ISO 4000", "color": "rgb(70 107 149)"},
      {"id": "dsc-3383", "t": "机窗外的冰川", "w": 1600, "h": 2400, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "55mm f/22 1/6400s ISO 4000", "color": "rgb(65 88 108)"},
    ] },
    { id: "tekapo", kind: "work", title: "蒂卡波湖", date: "2025-12-20", place: "新西兰南岛", medium: "digital", photos: [
      {"id": "dsc-3050", "t": "冰蓝湖与雪峰", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/6.3 1/640s ISO 64", "color": "rgb(102 120 132)"},
      {"id": "dsc-2869", "t": "鲁冰花田", "w": 1600, "h": 2400, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/10 1/1000s ISO 160", "color": "rgb(105 111 115)"},
      {"id": "dsc-3013", "t": "湖上白船", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/6.3 1/640s ISO 64", "color": "rgb(115 123 132)"},
    ] },
    { id: "sydney-2", kind: "work", title: "悉尼，日落前后", date: "2025-12-18", place: "悉尼", medium: "digital", photos: [
      {"id": "dsc-2637", "t": "港湾日落", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "44mm f/5.6 1/250s ISO 100", "color": "rgb(106 98 92)"},
      {"id": "dsc-2127", "t": "桥下帆船", "w": 1066, "h": 1600, "big": 1066, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/7.1 1/800s ISO 160", "color": "rgb(72 85 96)"},
      {"id": "dsc-2520", "t": "傍晚的海滩", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "89mm f/5.6 1/250s ISO 100", "color": "rgb(124 134 145)"},
      {"id": "dsc-2691", "t": "天际线", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "54mm f/5 1/100s ISO 160", "color": "rgb(100 93 86)"},
    ] },
    { id: "sydney-1", kind: "daily", title: "悉尼，环形码头", date: "2025-12-17", place: "悉尼", medium: "digital", photos: [
      {"id": "dsc-1905", "t": "环形码头站", "w": 1600, "h": 1066, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "87mm f/4 1/100s ISO 560", "color": "rgb(83 85 85)"},
      {"id": "img-1389", "t": "渡轮上看歌剧院", "w": 1600, "h": 899, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "80mm f/8 1/500s ISO 100", "color": "rgb(112 132 149)"},
      {"id": "dsc-1805", "t": "对岸", "w": 1066, "h": 1600, "big": 1066, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "86mm f/5.6 1/250s ISO 160", "color": "rgb(107 124 137)"},
      {"id": "dsc-1810", "t": "树下", "w": 1066, "h": 1600, "big": 1066, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "110mm f/5.6 1/250s ISO 140", "color": "rgb(41 47 44)"},
    ] },
    { id: "wheel", kind: "daily", title: "摩天轮之夜", date: "2025-11-30", place: "", medium: "digital", photos: [
      {"id": "dsc-0863", "t": "摩天轮之夜", "w": 1600, "h": 2400, "big": 1080, "cam": "Nikon Z 7II", "lens": "Nikkor Z 24-120mm f/4 S", "exp": "120mm f/4 1/125s ISO 8000", "color": "rgb(51 49 39)"},
    ] },
    { id: "shikotsu", kind: "work", title: "支笏湖", date: "2025-09-27", place: "北海道", medium: "digital", photos: [
      {"id": "img-9355", "t": "码头夕阳", "w": 1600, "h": 2844, "big": 1080, "cam": "iPhone 15 Pro Max", "exp": "f/1.8 1/568s ISO 64", "color": "rgb(134 141 141)"},
      {"id": "img-9232", "t": "湖山远眺", "w": 1600, "h": 900, "big": 1080, "cam": "iPhone 15 Pro Max", "exp": "f/1.8 1/5376s ISO 100", "color": "rgb(101 130 159)"},
    ] },
    { id: "tokyo-2", kind: "daily", title: "东京夜色", date: "2025-06-30", place: "东京", medium: "digital", photos: [
      {"id": "img-5551", "t": "东京夜色", "w": 1600, "h": 2850, "big": 1080, "cam": "Canon EOS M50", "lens": "EF-M 15-45mm f/3.5-6.3 IS STM", "exp": "45mm f/6.3 1/10s ISO 400", "color": "rgb(44 46 54)"},
    ] },
    { id: "tokyo-1", kind: "work", title: "东京", date: "2025-06-15", place: "东京", medium: "digital", photos: [
      {"id": "img-4759", "t": "涩谷十字路口", "w": 1600, "h": 2400, "big": 1080, "cam": "Canon EOS M50", "lens": "EF-M 15-45mm f/3.5-6.3 IS STM", "exp": "45mm f/6.3 1/500s", "color": "rgb(98 99 107)"},
      {"id": "img-4841", "t": "神社酒樽", "w": 1600, "h": 1066, "big": 1080, "cam": "Canon EOS M50", "lens": "EF-M 15-45mm f/3.5-6.3 IS STM", "exp": "45mm f/6.3 1/500s", "color": "rgb(60 58 49)"},
      {"id": "img-4880", "t": "巷口电车", "w": 1600, "h": 2400, "big": 1080, "cam": "Canon EOS M50", "lens": "EF-M 15-45mm f/3.5-6.3 IS STM", "exp": "45mm f/6.3 1/100s", "color": "rgb(96 107 115)"},
      {"id": "img-4899", "t": "飞机与高楼", "w": 1600, "h": 2400, "big": 1080, "cam": "Canon EOS M50", "lens": "EF-M 15-45mm f/3.5-6.3 IS STM", "exp": "45mm f/8 1/125s", "color": "rgb(75 102 127)"},
      {"id": "img-4907", "t": "电车与轿车", "w": 1600, "h": 2400, "big": 1080, "cam": "Canon EOS M50", "lens": "EF-M 15-45mm f/3.5-6.3 IS STM", "exp": "45mm f/6.3 1/80s", "color": "rgb(91 97 95)"},
    ] },
  ],
  shows: [
    {"id": "light", "name": "在路上", "wall": "white", "ids": ["valley-road", "dsc-2869", "dsc-3050", "dsc-3240", "dsc-2637", "img-9355", "img-4899", "dsc-0216", "dsc-4634"]},
    {"id": "after-dark", "name": "天黑以后", "wall": "dark", "ids": ["dsc-3143", "dsc-3747", "dsc-3714", "dsc-0863", "dsc-0185", "dsc-0187", "img-5551", "dsc-4700"]},
  ],
};
