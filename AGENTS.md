# Arbeitsregeln für Agenten

## Übernahme eines fremden PR: Label `eos-halt` (EHS-2506)

Entscheidung von Ehsan, 07.12.2026. Gilt für jede Sitzung und jeden Agenten.

- Wer einen PR übernimmt, den jemand anderes angelegt hat (EOS-Worker oder andere Sitzung), setzt zuerst das Label `eos-halt`, noch vor der ersten Änderung.
- Solange das Label hängt, mergt, überarbeitet oder bündelt EOS diesen PR nicht.
- Dieselbe Sitzung entfernt das Label wieder, sobald sie fertig ist (gemergt, geschlossen oder zurückgegeben).
- EOS entfernt das Label nie selbst. Hängt es 24 Stunden ohne Push oder Kommentar, bekommt Ehsan eine Erinnerung.
- Ist der letzte Produktions-Deploy auf `main` rot, mergt EOS in diesem Repo nichts automatisch, bis `main` wieder grün ist.
