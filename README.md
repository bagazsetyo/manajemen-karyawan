# Manajemen Karyawan

Dibangun dengan Angular 22 dan NG-ZORRO 22 sebagai UI library.

## Environment

Node.js 22.22.3 atau 24.22.3, dan npm 10.9.8 (versi yang dipakai proyek).

## Install dan jalankan

```bash
npm ci
npm start
```

Buka http://localhost:4200/login.

## Akun demo

- Username: `admin`
- Password: `Admin123!`

## Build dan test

```bash
npm run build
npm test -- --watch=false
```

Data karyawan adalah data dummy yang disimpan di `localStorage` browser. Untuk kembali ke 100 data awal, hapus key `manajemen-karyawan-employees` di DevTools lalu refresh halaman.
