# Datary

Data analitikası öyrədən platformanın işləyən demosu: SQL, Excel, Python və Power BI.

Canlı demo: https://datary-kappa.vercel.app

## Nə var

- 20 qısa dərs: ürəklər, seriya, xal və həftəlik reytinq
- 49 praktiki tapşırıq, onlardan 25-i SQL
- Hər səhv cavab üçün ayrıca izah
- 8 vaxtlı yarış (tam ekran)
- Hesab yaratma və profil: hər kəs 0 xaldan başlayır
- Hədəflər, nişanlar, icma, mentor və paketlər səhifələri
- İşıqlı və qaranlıq rejim, telefona uyğun görünüş

## İşə salmaq

Quraşdırma lazım deyil. `index.html` faylını brauzerdə aç, ya da qovluqda bunu işlət:

```
python3 -m http.server 8000
```

Sonra http://localhost:8000 ünvanına keç.

## Fayllar

- `index.html`: səhifənin karkası
- `css/style.css`: dizayn
- `js/content.js`: dərslər, tapşırıqlar və digər məzmun
- `js/why.js`: səhv cavabların izahları
- `js/sql.js`: SQL sorğularının yoxlanması və səhvlərin izahı
- `vendor/sql-asm.js`: SQL mühərriki (sql.js 1.10.3, MIT lisenziyası)
- `js/app.js`: səhifələr və məntiq
- `js/account.js`: hesab, giriş və profil

## Hələ demo olan hissələr

- Hesablar və nəticələr yalnız istifadəçinin öz brauzerində saxlanır, başqa cihazda görünmür
- Real ödəniş və ortaq verilənlər bazası yoxdur
- İstifadəçilər, mentorlar və qiymətlər nümunədir
- Python və Power BI tapşırıqları simulyasiyadır
