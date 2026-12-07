# Authentication & Settings Error Troubleshooting Guide

## ❌ 401 (Unauthorized) Error Solution

### 🔍 **Quick Fix (Recommended)**

1. **Run the Fix Tool:**
   ```bash
   fix-auth.bat
   ```
   This will automatically start both servers and open the auth check page.

2. **Clear Browser Data:**
   - Open browser console (F12)
   - Type: `localStorage.clear()`
   - Press Enter
   - Refresh the page

3. **Check Authentication:**
   - Go to: `http://localhost:3000/check-auth.html`
   - This will show your authentication status

### 🔍 **Manual Fix Steps**

#### **Step 1: Clear Authentication Data**
```javascript
// In browser console (F12)
localStorage.clear();
sessionStorage.clear();
```

#### **Step 2: Start Backend Server**
```bash
cd "BACKEND"
npm install
npm start
```

#### **Step 3: Start Frontend Server**
```bash
cd "FRONTEND"
node server.js
```

#### **Step 4: Login Again**
1. Go to: `http://localhost:3000/login.html`
2. Login with your credentials
3. Check if token is saved: `localStorage.getItem('token')`

#### **Step 5: Test Authentication**
1. Go to: `http://localhost:3000/check-auth.html`
2. Should show "✅ Authenticated"

## ❌ "Failed to save settings" Error Solution

### 🔍 **Step 1: Check Backend Server**

1. **Start Backend Server:**
   ```bash
   cd "BACKEND"
   npm install
   npm start
   ```

2. **Check if server is running:**
   - Open browser and go to: `http://localhost:5000`
   - Should see: "🎉 MEODA-17 Backend is Running"

### 🔍 **Step 2: Check Authentication**

1. **Make sure you're logged in:**
   - Go to: `http://localhost:3000/login.html`
   - Login with your credentials
   - Check browser console for token

2. **Verify token exists:**
   - Open browser console (F12)
   - Type: `localStorage.getItem('token')`
   - Should return a long string

### 🔍 **Step 3: Test Settings Save**

1. **Use Test Button:**
   - Go to: `http://localhost:3000/settings.html`
   - Click "Test Save" button
   - Check browser console for detailed logs

2. **Check Console Logs:**
   - Open browser console (F12)
   - Look for error messages
   - Check network tab for API calls

### 🔍 **Step 4: Common Issues**

#### Issue 1: Backend not running
**Solution:** Start backend server first

#### Issue 2: Not logged in
**Solution:** Login first, then try saving settings

#### Issue 3: CORS error
**Solution:** Backend has CORS enabled, should work

#### Issue 4: Database connection error
**Solution:** Make sure MongoDB is running

### 🔍 **Step 5: Manual Testing**

1. **Test API directly:**
   ```javascript
   // In browser console
   fetch('http://localhost:5000/api/settings/save-all', {
     method: 'POST',
     headers: {
       'Authorization': 'Bearer YOUR_TOKEN_HERE',
       'Content-Type': 'application/json'
     },
     body: JSON.stringify({
       gameSettings: { gameVolume: 80 },
       visualSettings: { theme: 'dark' }
     })
   }).then(r => r.json()).then(console.log)
   ```

### 🔍 **Step 6: Quick Fix**

If backend is not available:
1. Settings will be saved to localStorage only
2. You'll see: "⚠️ Backend not available. Settings saved locally only."
3. This is a fallback feature

### 📞 **Need Help?**

1. Check browser console for error messages
2. Make sure both servers are running
3. Try the test button first
4. Check if you're logged in

### 🚀 **Quick Start Commands**

```bash
# Terminal 1 - Backend
cd "BACKEND"
npm install
npm start

# Terminal 2 - Frontend  
cd "FRONTEND"
node server.js
```

Then visit: `http://localhost:3000/settings.html` 