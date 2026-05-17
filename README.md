# Akademik Başvuru Sistemi

Öğrencilerin akademik başvuru yapabildiği, akademisyenlerin bu başvuruları inceleyip onaylayabildiği full-stack bir web uygulaması.

## Mimari

```
[Next.js Frontend :3000]
        |
        |── Ory Kratos [:4433]   → Kimlik doğrulama
        |── FastAPI Backend [:7001] → Başvuru & dosya API'si
                |
                |── MinIO [:9000]      → Belge depolama
                └── PostgreSQL [:5433] → Veritabanı
```

## Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend | FastAPI (Python) |
| Kimlik | Ory Kratos |
| Dosya Depolama | MinIO (S3-uyumlu) |
| Veritabanı | PostgreSQL 15 |
| Altyapı | Docker Compose |

## Özellikler

- **Öğrenci:** Kayıt ol, giriş yap, başvuru formu doldur, belge yükle, başvuruyu gönder
- **Akademisyen:** Gelen başvuruları listele, yüklenen belgeleri görüntüle, onayla / reddet
- Rol tabanlı erişim kontrolü (student / academic)
- MinIO presigned URL ile güvenli belge erişimi
- Email doğrulama (MailSlurper ile geliştirme ortamında)

## Kurulum

### Gereksinimler

- [Docker](https://www.docker.com/) ve Docker Compose
- [Node.js](https://nodejs.org/) 18+

### 1. Repoyu klonla

```bash
git clone https://github.com/kullanici-adi/akademik-basvuru-sistemi.git
cd akademik-basvuru-sistemi
```

### 2. Ortam değişkenlerini ayarla

```bash
cp .env.example .env
# .env dosyasını açıp şifreleri değiştir
```

### 3. Backend servislerini başlat

```bash
docker compose up -d
```

### 4. Frontend'i başlat

```bash
cd frontend
npm install
npm run dev
```

### 5. Uygulamayı aç

| Servis | URL |
|--------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:7001 |
| Kratos (Public) | http://localhost:4433 |
| MinIO Konsol | http://localhost:9001 |
| MailSlurper | http://localhost:4436 |

## Kullanım

1. `http://localhost:3000/register` adresinden hesap oluştur
2. Rolünü seç: **Öğrenci** veya **Akademisyen**
3. `http://localhost:3000/login` adresinden giriş yap
4. Rol bazlı dashboard'a yönlendirilirsin

## Notlar

- `.env` dosyası Git'e eklenmez, `.env.example` şablonu kullanılır
- Production ortamında `kratos/kratos.yml` içindeki secret değerlerini mutlaka değiştir
- Backend şu an in-memory `fake_db` kullanıyor; production için PostgreSQL entegrasyonu tamamlanmalı
