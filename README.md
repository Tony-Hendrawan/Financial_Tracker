# DompetKu — Simple Financial Tracker

Aplikasi web **Financial Tracker** sederhana untuk mencatat pemasukan (*income*) dan pengeluaran (*expense*) dengan fitur CRUD penuh, autentikasi JWT, dan keamanan dasar.

## Tech Stack
- **Backend:** NestJS (TypeScript), TypeORM, Passport JWT, `bcrypt`, `helmet`, `@nestjs/throttler`, `class-validator`
- **Frontend:** React + Vite (TypeScript), Lucide Icons
- **Database:** PostgreSQL

---

## Cara Menjalankan Aplikasi

### 1. Jalankan Database PostgreSQL
Menggunakan Docker Compose (direkomendasikan):
```bash
docker compose up -d
```
Atau jika menggunakan PostgreSQL lokal, buat database bernama `financial_tracker` dan sesuaikan kredensial di `backend/.env`.

### 2. Jalankan Backend (NestJS)
```bash
cd backend
npm install
npm run start:dev
```
Backend akan berjalan di `http://localhost:3000`.

### 3. Jalankan Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Frontend akan berjalan di `http://localhost:5173`.

---

## Endpoint API

### Auth (Publik & Privat)
| Method | Endpoint | Keterangan | Proteksi |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Registrasi user baru (password di-hash dengan `bcrypt`) | Rate limit (5 req/menit) |
| `POST` | `/auth/login` | Login & penerbitan JWT `accessToken` | Rate limit (5 req/menit) |
| `GET` | `/auth/me` | Mengambil profil user yang sedang login | `JwtAuthGuard` (`Authorization: Bearer <token>`) |

### Transactions (Resource CRUD — Semua Privat)
Semua endpoint di bawah wajib menyertakan header `Authorization: Bearer <token>`. Request tanpa token atau dengan token tidak valid akan ditolak dengan status **`401 Unauthorized`**.
| Method | Endpoint | Keterangan |
| --- | --- | --- |
| `GET` | `/transactions` | Ambil daftar transaksi milik user + ringkasan saldo (mendukung query `?type=`, `?category=`, `?search=`) |
| `GET` | `/transactions/:id` | Ambil detail satu transaksi milik user |
| `POST` | `/transactions` | Tambah transaksi baru |
| `PATCH` | `/transactions/:id` | Ubah data transaksi milik user |
| `DELETE` | `/transactions/:id` | Hapus transaksi milik user |

---

## Implementasi Keamanan & Mitigasi Ancaman

1. **Password Hashing (`bcrypt`)**: Password tidak pernah disimpan dalam bentuk *plaintext*; saat registrasi password di-hash dengan `bcrypt.hash(password, 10)` dan diverifikasi saat login menggunakan `bcrypt.compare()`.
2. **JWT Authentication & `JwtAuthGuard`**: Token diterbitkan saat login berhasil dan wajib dikirim pada header `Authorization: Bearer <token>`. `JwtAuthGuard` memvalidasi signature dan masa berlaku token di setiap endpoint privat.
3. **Security Headers (`helmet`) & Rate Limiting (`@nestjs/throttler`)**:
   - `helmet()` menambahkan header keamanan HTTP seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Strict-Transport-Security`.
   - `@Throttle({ default: { limit: 5, ttl: 60000 } })` membatasi percobaan login/registrasi maksimal 5 kali per menit per IP untuk mencegah serangan *brute-force*.
4. **Mitigasi SQL Injection, XSS, & CSRF**:
   - **SQL Injection:** Seluruh query database menggunakan **TypeORM** dengan *parameterized queries* (`:userId`, `:type`, `:search`) dan validasi UUID (`ParseUUIDPipe`) serta DTO `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`, sehingga input pengguna tidak pernah digabung langsung ke string SQL.
   - **XSS (Cross-Site Scripting):** Frontend React secara otomatis melakukan *escaping* pada seluruh data teks yang dirender ke DOM (tanpa `dangerouslySetInnerHTML`), dan `helmet` menambahkan header proteksi tambahan di sisi server.
   - **CSRF (Cross-Site Request Forgery):** Autentikasi API menggunakan **JWT di header `Authorization: Bearer <token>`** (bukan cookie sesi yang otomatis dikirim browser pada request lintas-situs), ditambah konfigurasi **CORS** yang membatasi origin yang diizinkan (`http://localhost:5173`).
