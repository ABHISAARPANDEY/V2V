# Default Admin Credentials

## 🔐 Login to Admin Panel

Use these credentials to login:

```
Email:    admin@v2v.com
Password: admin123
```

## 📋 Setup Instructions

1. **Make sure backend is running** and seeded:
   ```bash
   cd backend
   npm run prisma:seed
   ```

2. **Start the admin web panel**:
   ```bash
   cd admin-web
   npm run dev
   ```

3. **Open** `http://localhost:3000` in your browser

4. **Login** with the credentials above

## ⚠️ Important

- These are **default development credentials**
- **Change the password in production!**
- The admin user is created by running `npm run prisma:seed` in the backend

## 🔄 Reset Password

To reset the admin password, run the seed script again in the backend:

```bash
cd backend
npm run prisma:seed
```

This will reset the password to `admin123`.

