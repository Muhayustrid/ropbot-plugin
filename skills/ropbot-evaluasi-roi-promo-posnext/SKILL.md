---
name: ropbot-evaluasi-roi-promo-posnext
description: "Gunakan untuk mengukur efektivitas, redemption rate, discount ratio, dan dampak margin dari POS Offer, POS Coupon, POS Package, dan Referral Code."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Evaluasi ROI Promo POSNext

## Langkah Eksekusi
1. Periksa promo aktif/selesai di `POS Offer`, `POS Offer Usage`, `POS Coupon`, `POS Package`, `Referral Code`, dan `POS Discount Confirmation Code`.
2. Bandingkan performa periode promo vs *baseline* periode sebelumnya (hari yang setara): total struk, ATV, total diskon, Discount Ratio (`Diskon / Gross Sales`), dan estimasi Gross Margin terhadap HPP (`4210.000`).
3. Klasifikasikan setiap program promo: **Scale Up (Lift tinggi & margin sehat)**, **Optimasi Syarat (Lift bagus tapi diskon terlalu dalam)**, atau **Hentikan (Kanibalisasi tanpa lift)**.
4. Sertakan tautan record promo terkait dan rekomendasi perbaikan konkret.
