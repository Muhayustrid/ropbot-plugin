---
name: ropbot-monitoring-3stage-work-order
description: "Gunakan untuk memantau status, bottleneck, material transfer, dan keterlambatan 3 tahap Work Order produksi SFG di pabrik."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Monitoring Progres 3-Stage Work Order

## Langkah Eksekusi
1. Baca `Work Order` dengan status `Not Started`, `In Process`, dan `Stopped` pada Company JURI, serta periksa **`Handover Box Plan`** (`production_app`) untuk rencana serah terima boks SFG ke gudang.
2. Kelompokkan per tahap produksi (Tahap 1 Mixing/Adonan -> Tahap 2 Dividing/Filling -> Tahap 3 Frozen Packing & QR Batch `50x20`/`50x30 mm`).
3. Bandingkan `material_transferred_for_manufacturing` vs `qty` vs `produced_qty` serta `expected_delivery_date`.
4. Identifikasi bottleneck (bahan baku belum ditransfer, WIP menumpuk di tahap tengah, atau `Quality Inspection` belum lulus).
5. Tampilkan daftar WO berisiko telat beserta tautan `https://ropi.co.id/desk/work-order/...` dan rekomendasi aksi supervisor.
