# Korea Cosmetics Termiz — frontend

Ikki ilova: **Telegram Mini App** (xaridor) va **boshqaruv paneli** (admin va operator). Backend:
https://api.cosmetics.memortech.uz (Swagger — `/docs`), hujjatlar:
https://github.com/bahodirbekqosimov/Korea-cosmetics-Termiz/tree/main/docs (API.md, FRONTEND.md, SPEC.md).
Mini App dizayni mcosmetic.uz ga o'xshatilgan: joylashuv, o'lchamlar, Montserrat shrifti, kartochka va tugmalar. Nom,
logotip, matn va rasmlar o'zimizniki, ranglar do'kon logotipidan olingan. Logotip `shared/Logo.tsx` da SVG qilib qayta
chizilgan; asl fayli (SVG yoki katta PNG) bo'lsa, shu bilan almashtiriladi.

## Tuzilma

```
shared/        ikkala ilova uchun: api.ts (so'rov, xato), types.ts, format.ts (pul, sana, telefon),
               store.ts, theme.css (ranglar, shrift), Logo.tsx, ErrorScreen.tsx (xato ekrani),
               MadeBy.tsx ("Designed & Developed by Memor Tech" yozuvi)
miniapp/       Telegram Mini App (faqat o'zbekcha)
  src/api/       TanStack Query hook'lari: catalog, shop (savat, buyurtma), user
  src/lib/       telegram.ts (WebApp), session.ts (kirish, ro'yxatdan o'tish), client.ts (kesh), params.ts
  src/i18n/      uz.ts — interfeys matnlari bir joyda
  src/components/, src/pages/
admin/         boshqaruv paneli (o'zbekcha)
  src/lib/       auth.ts (login, 12 soatlik token), client.ts (sahifalab o'qish, o'zgartirish), files.ts (yuklash, Excel)
  src/components/, src/pages/
```

Stack: React 19, TypeScript, Tailwind 4, Vite 8, React Router, TanStack Query, Leaflet (xarita, OpenStreetMap),
hls.js light (video), Montserrat (oʻ/gʻ dagi ʻ belgisi tekshirilgan). Har bir fayl ≤ 300 qator.

## Ishga tushirish

```
npm install
npm run dev          # Mini App:  http://localhost:5670
npm run dev:admin    # panel:     http://localhost:5671
npm run build        # ikkalasi: dist/miniapp va dist/admin
npm test             # pul, sana (Toshkent vaqti), telefon, filtr havolalari, bot havolalari testlari
```

Dev-serverlar `/api` va `/media` ni backend'ga proxy qiladi (backend CORS'i faqat joylangan manzillarga ochiq).
Mini App brauzerda **mehmon rejimida** ochiladi: katalog, qidiruv, mahsulot ishlaydi; like, savat, buyurtma va profil
uchun Telegram kerak. Panelga xodim login-paroli bilan kiriladi.

## Memortech serveriga joylash (backend dasturchi uchun)

1. `npm run build` → `dist/miniapp/` va `dist/admin/` ni serverga ko'chiring.
2. nginx — har bir ilova o'z manzilida, barcha yo'llar `index.html` ga (React Router), `assets/` uzoq keshlanadi:

```nginx
server {
    server_name shop.cosmetics.memortech.uz;     # Mini App (HTTPS shart)
    root /var/www/kct-miniapp;
    location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; }
    location / { try_files $uri /index.html; add_header Cache-Control "no-cache"; }
}
server {
    server_name admin.cosmetics.memortech.uz;    # boshqaruv paneli
    root /var/www/kct-admin;
    location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; }
    location / { try_files $uri /index.html; add_header Cache-Control "no-cache"; }
}
```

3. Backend `.env`: `WEBAPP_URL=https://shop.cosmetics.memortech.uz`, `ADMIN_PANEL_URL=https://admin.cosmetics.memortech.uz`
   (CORS; botdagi "🛍 Do'konni ochish" tugmasi; guruhdagi buyurtma havolasi panelning `/orders/{id}` sahifasini ochadi).
4. BotFather → Bot Settings → Configure Mini App: Mini App manzili (`t.me/KoreaCosmeticsTermizBot?startapp=p_12` uchun).

API manzili `.env` dagi `VITE_API_URL` da (sir emas).

## Vercel'ga joylash

Bitta repo'dan ikkita Vercel loyihasi (Framework: Vite). `vercel.json` ikkalasiga ham ishlaydi: barcha yo'llar
`index.html` ga (sahifa yangilanganda 404 chiqmaydi), `assets/` uzoq keshlanadi.

| Loyiha | Build Command | Output Directory |
|---|---|---|
| Mini App | `npm run build:miniapp` | `dist/miniapp` |
| Admin panel | `npm run build:admin` | `dist/admin` |

Keyin backend `.env`ga Vercel manzillari: `WEBAPP_URL` (Mini App) va `ADMIN_PANEL_URL` (panel) — usiz CORS
so'rovlarni to'xtatadi; BotFather'dagi Mini App manzili ham Vercel manzili bo'ladi.

## Boshqaruv paneli

| Bo'lim | Kim | Nima bor |
|---|---|---|
| Bosh sahifa | admin, operator | yangi / tasdiqlangan / yo'ldagi buyurtmalar, bugungi tushum, so'nggi buyurtmalar; admin uchun 30 kunlik tushum grafigi |
| Buyurtmalar | admin, operator | holat, sana, `#1001`/telefon bo'yicha qidiruv, 30 soniyada yangilanadi; `/orders/{id}` — tasdiqlash → yo'lga → yetkazildi (naqd/karta, summa), sabab bilan bekor qilish, izoh va kuryer |
| Mijozlar, sharhlar | admin, operator | qidiruv, bloklash; sharhni yashirish va o'chirish |
| Katalog | admin | mahsulot (ranglar va qoldiq, rasm/video yuklash foiz bilan, video tayyor bo'lishini kutish, galereya tartibi va rangga bog'lash), kategoriya daraxti, brendlar |
| Vitrina | admin | to'plamlar (mahsulot tanlash va tartiblash, muddat), bannerlar (4:5 rasm, havola turi) |
| Hisobotlar, Excel, audit | admin | sotuv, TOP, tugayotgan qoldiq, qidiruvlar; mahsulot va buyurtma eksporti, narx/qoldiq importi (avval tekshiruv) |
| Xodimlar, bot | admin | xodim qo'shish va o'chirish; bot adminlari, e'lon yuborish va to'xtatish |

## Backend dasturchiga so'rovlar

| # | Nima | Nima uchun |
|---|---|---|
| 1 | `/media/` javoblarida Mini App manzili uchun `Access-Control-Allow-Origin` | Android va Telegram Desktop videoni hls.js bilan `fetch` orqali o'qiydi; CORS bo'lmasa video ochilmaydi (iOS'da muammo yo'q) |
| 2 | CORS `expose_headers` ga `Retry-After` | 429 da qancha kutishni frontend o'qiy olishi uchun (hozir faqat `Content-Disposition`) |
| 3 | ProductCard'ga `colors` (2–4 ta hex) va `default_variant_id` | Kartochkada rang doirachalari; "+" bir bosishda savatga (hozir frontend avval mahsulotni o'qiydi, bu TOP'ga +1 ko'rish qo'shadi) |
| 4 | ReviewOut `photos` — `[{id, url}]` | Sharhni tahrirlashda rasmlar saqlanishi uchun id kerak (hozir URL'dan `/images/{id}/` olinadi) |
| 5 | `GET /me/purchased` — yetkazilgan buyurtmalardagi mahsulotlar | Sevimlilardagi "Xaridlarim" tabi hozir oxirgi 10 ta buyurtmani bittalab o'qib yig'iladi |
| 6 | Bekor qilish sabablari ro'yxatini API'da berish (`CANCEL_REASONS`) | Panel hozir o'z tayyor sabablarini ko'rsatadi; guruh tugmalaridagi bilan bir xil bo'lishi uchun |
| 7 | Bir nechta mahsulotni id bo'yicha olish (`GET /admin/products?ids=`) | To'plam va banner tanlovida nomlar hozir har bir mahsulot uchun alohida so'raladi |
| 8 | (taklif) Like va savat uchun ro'yxatdan o'tish shart bo'lmasin, faqat buyurtma va sharhda | Xaridor mahsulot qo'shganda forma chiqmaydi; frontend ikkala holatda ham ishlaydi |
| 9 | (taklif) Kirillcha qidiruvda c/k, x/ks ni bir xil ko'rish | "косркс" hozir COSRX'ni topmaydi |
| 10 | Rus tili kerak emas: bot matnlari va mijoz tili (`users.language`) faqat `uz` bo'lsin | Mini App faqat o'zbekcha, til tanlash yo'q va har so'rovda `Accept-Language: uz` yuboradi. Telegram'i ruscha mijozga bot xabarlari ruscha ketmasligi uchun |

Admin uchun eslatma: banner rasmi 4:5 (masalan 1200×1500); to'plamga rasm yoki tugash vaqti berilsa, u Mini App bosh
sahifasida katta "aksiya" bloki bo'lib chiqadi.

## Tekshirilgan

- `tsc -b`, ikkala `vite build` va `npm test` (20 ta test) toza; Mini App asosiy bundle 143 KB gz (xarita 44 KB, video 115 KB alohida), panel 141 KB gz; API ulanishi sahifa yuklanayotganda oldindan ochiladi (`preconnect`).
- Mini App yorug' va qorong'i rejimda, 360 px kenglikda: hech qaysi sahifada matn kesilmaydi va ekrandan chiqmaydi.
- Yangi versiya joylanganda ochiq turgan ilova eski faylni so'rasa, sahifa bir marta o'zi qayta yuklanadi; boshqa
  xatolarda (yoki takror bo'lsa) o'zbekcha xato ekrani va "Qayta yuklash" tugmasi chiqadi (production build'da sinalgan).
- Panel telefonda: buyurtmalar kartochka ko'rinishida, buyurtma sahifasida holat tugmalari va mijoz birinchi, menyu yon tomondan ochiladi.
- Mini App haqiqiy API bilan (proxy orqali): bosh sahifa, katalog, kategoriya ro'yxati, filtr, saralash, qidiruv, mahsulot.
- Telegram yoki xodim logini kerak bo'lgan ekranlar soxta javoblar bilan ko'rib chiqildi: Mini App'da ro'yxatdan o'tish,
  savat, rasmiylashtirish, buyurtma, sevimlilar tablari; panelning barcha sahifalari (admin va operator roli),
  buyurtma holatlari zanjiri. Haqiqiy oqim joylangandan keyin Telegram'da va haqiqiy login bilan sinab ko'riladi.
