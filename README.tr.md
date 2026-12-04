<div align="center">

# Yanıt Atölyesi

**Etkileşimli yapay zekâ tezgâhı: Three.js makinesi, beş deney ve 32 iki dilli kavramla bir sorunun model, kaynak ve araçlar arasındaki yolculuğunu keşfet.**

[English](README.md) | Türkçe

[![Deploy](https://github.com/ayberkaarda/TheAnswerWorkshop/actions/workflows/pages.yml/badge.svg)](https://github.com/ayberkaarda/TheAnswerWorkshop/actions/workflows/pages.yml)
[![Canlı demo](https://img.shields.io/badge/demo-GitHub%20Pages-2754bf)](https://ayberkaarda.github.io/TheAnswerWorkshop/)
[![Lisans: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Atölyeyi aç](https://ayberkaarda.github.io/TheAnswerWorkshop/)**

</div>

**Öne çıkanlar:**

- **Sistemin çalışmasını gör.** Girdi, kaynak, model, araç ve yanıt parçalarını incele. Hareketli sinyaller seçili deney adımını izler.
- **Kanıtı değiştir.** Müze saatini düzenle, bağlamı kaldır, araç hatası oluştur veya sıralı/paralel iş akışlarını karşılaştır.
- **Katmanlı öğren.** Tanımlar, benzetmeler, örnekler, teknik açıklamalar, yaygın yanlış anlamalar ve birincil kaynakları keşfet.
- **Model hesabı gerekmez.** Tüm deneyler tarayıcıda çalışan kurallı simülasyonlardır; API anahtarı, çıkarım ücreti veya sunucu gerekmez.

## Özellikler

- Beş deney: model bağlamı, RAG, ajan/araçlar, MCP, skill/hook/orkestrasyon.
- Dört kategoride 32 aranabilir kavram ve ilişkili kavram bağlantıları.
- Deney durumunu koruyan Türkçe/İngilizce arayüz.
- Saklanan açık/koyu tema ve genel animasyon anahtarı.
- Canvas alternatifli Three.js sahnesi, klavye erişimi ve azaltılmış hareket desteği.
- Mobil düzen, yerel fontlar, özel sekme ikonu ve GitHub Pages yayını.

## Mimari

```mermaid
flowchart LR
    Pages[GitHub Pages] --> UI[React arayüzü]
    UI --> Engine[Yerel simülasyon motoru]
    Engine --> Trace[İşlem izi]
    Engine --> Scene[Three.js / canvas alternatifi]
    Content[İki dilli içerik] --> UI
    UI --> Preferences[Tarayıcı localStorage]
```

Ayarları alan `simulate()` çevrilmiş adımlar üretir. İşlem izi ve makine aynı etkin adımı kullanır. Kavram verisi simülasyon ve görselleştirmeden ayrıdır. Hash bağlantıları sunucu yönlendirmesi gerektirmez.

## Teknolojiler

| Katman | Teknoloji |
| --- | --- |
| Arayüz | React 19, TypeScript, Motion, Lucide |
| 3B | Three.js, React Three Fiber, Drei |
| Derleme ve test | Vite, Vitest |
| Yayın | GitHub Pages ve GitHub Actions |
| Fontlar | Barlow Condensed, Atkinson Hyperlegible Next |

## Hızlı başlangıç

Node.js 22+ ve npm gerekir.

```sh
git clone https://github.com/ayberkaarda/TheAnswerWorkshop.git
cd TheAnswerWorkshop
npm ci
npm run dev
```

Vite’ın yazdırdığı yerel adresi aç.

## Test ve kalite kontrolleri

```sh
npm test
npm run build
npm run preview
```

Testler kaynak değişimini, eksik bağlamı, araç hatasını, isteğe bağlı hook’u, paralel akışı, geçersiz saati, diller arası tutarlılığı ve içerik bütünlüğünü kapsar. Üretim derlemesinde TypeScript kontrol edilir. Pages iş akışı yayından önce test ve derleme yapar.

## Proje durumu

Müze verileri kurgusaldır. Eğitim simülasyonları gerçek model veya MCP sunucusu çalıştırmaz. İşlem izleri modelin gizli düşüncelerini değil, uygulama olaylarını gösterir. Bilgi erişimi ve model davranışı öğretim için sadeleştirilmiştir.

## Proje yapısı

```text
src/App.tsx               Arayüz, gezinme ve tercihler
src/WorkshopScene.tsx     Three.js makinesi ve canvas alternatifi
src/content.ts            İki dilli kavramlar ve kaynaklar
src/simulation.ts         Yerel deney motoru
src/simulation.test.ts    Davranış ve içerik denetimleri
src/style.css             Uyarlanabilir açık/koyu tasarım
public/favicon.svg        Atölye logosu
.github/workflows/        Pages yayını
```

## Yayın

Canlı site: **https://ayberkaarda.github.io/TheAnswerWorkshop/**

Pages, GitHub Actions kullanır. `main` dalına gönderim veya elle başlatılan iş akışı `dist` klasörünü yayınlar. Göreli dosya yolları repo alt dizinini destekler. Uygulama ortam değişkeni veya gizli anahtar gerektirmez.

## İçerik ve kaynaklar

Kavramlar Hugging Face, Anthropic, MCP, Agent Skills ve Google’ın birincil belgelerine bağlanır. Değişikliklerde iki dili birlikte güncelle. Ürüne özgü terimler zamanla değişebilir.

## Katkı

Hata bildirimleri ve öneriler için issue açabilirsin. Değişiklikleri açıkla, ilgili metinleri iki dilde güncelle, pull request öncesinde testleri ve derlemeyi çalıştır.

## Lisans

[MIT Lisansı](LICENSE) ile yayınlanmıştır. Bağımlılıklar ve fontlar kendi lisanslarını korur.
