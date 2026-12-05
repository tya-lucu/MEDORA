# Security Specification — MEDORA Firestore Rules

## 1. Data Invariants
1. **Strict PII Isolation**: Dokumen `/users/{userId}` dan `/bookings/{bookingId}` berisi PII (`email`, `phone`, `address`, `notes`). Hanya pemilik (`request.auth.uid`) atau Admin terverifikasi yang dapat membaca atau memperbaruinya.
2. **Prevent Self-Assigned Roles**: Saat membuat dokumen di `/users/{userId}`, pengguna non-admin wajib memiliki `role == 'patient'` dan tidak boleh mengubah `role` pada pembaruan profil.
3. **Atomic Double-Booking Lock**: Pembuatan `/bookings/{bookingId}` wajib disertai pembuatan `/slotLocks/{lockId}` dalam transaksi/batch atomik (`existsAfter`) dan gagal jika `slotLocks/{lockId}` sudah ada.
4. **Terminal State Locking**: Booking yang sudah berstatus `'Selesai'` atau `'Dibatalkan'` tidak boleh dimodifikasi lagi oleh pasien (hanya Admin yang dapat melakukan koreksi).
5. **Strict Server Timestamps & Immutable Ownership**: `createdAt == request.time` pada `create`, `updatedAt == request.time` pada `update`, dan field identitas (`uid`, `patientId`, `bookingCode`, `lockId`) bersifat immutable.

## 2. Dirty Dozen Payloads (Adversarial Tests)
1. Shadow field injection (`isAdmin: true`) pada `users` create/update -> `PERMISSION_DENIED`.
2. Privilege escalation (`role: 'admin'`) saat registrasi pasien di `/users/{uid}` -> `PERMISSION_DENIED`.
3. Cross-user PII read (`get` atau `list` pada `/users/{otherUid}` atau `/bookings` milik pasien lain) -> `PERMISSION_DENIED`.
4. Email spoofing (`email: 'nengtiafitria@gmail.com'`, `email_verified: false`) -> `PERMISSION_DENIED`.
5. Unauthenticated booking creation -> `PERMISSION_DENIED`.
6. Booking spoofing (`patientId` milik orang lain) -> `PERMISSION_DENIED`.
7. Double booking (`create` di `/slotLocks/{lockId}` yang sudah ada) -> `PERMISSION_DENIED`.
8. Orphan booking tanpa `slotLocks/{lockId}` (`existsAfter` gagal) -> `PERMISSION_DENIED`.
9. Status shortcutting oleh pasien (mengubah status langsung menjadi `'Dikonfirmasi'` atau `'Selesai'`) -> `PERMISSION_DENIED`.
10. Post-terminal mutation oleh pasien (mengubah booking `'Dibatalkan'` kembali aktif) -> `PERMISSION_DENIED`.
11. Resource poisoning (mengirim string > 128 karakter sebagai ID dokumen atau field teks melebihi batas `maxLength`) -> `PERMISSION_DENIED`.
12. Client-spoofed timestamp (`createdAt` bukan `request.time`) -> `PERMISSION_DENIED`.
