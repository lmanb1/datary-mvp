# Datary

Data analitikası öyrədən platforma: SQL, Excel, Python və Power BI.

Canlı sayt: https://datary-kappa.vercel.app

## Nə var

- 20 qısa dərs: ürəklər, seriya, xal və həftəlik liqa
- 49 praktiki tapşırıq, onlardan 25-i SQL
- Hər səhv cavab üçün ayrıca izah
- 8 vaxtlı yarış (tam ekran)
- Profil və istəyə bağlı hesab, hər kəs 0 xaldan başlayır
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

## Növbəti addımlar

- Hesabları və nəticələri serverdə saxlamaq (indi istifadəçinin brauzerindədir)
- Ödəniş sistemini qoşmaq
- İcma paylaşımlarını və mentor sessiyalarını serverə bağlamaq
- Python və Power BI tapşırıqlarında kodu real icra etmək
