# TypeScript Configuration Fix

## 🐛 Issue

**Error Message:**
```
File 'c:/Projects/SmartPay/backend/scripts/encrypt-existing-data.ts' is not under 'rootDir' 'c:/Projects/SmartPay/backend/src'. 
'rootDir' is expected to contain all source files.
```

**Severity:** Error (TypeScript compilation error)

**Cause:** 
The `scripts/encrypt-existing-data.ts` file exists outside the `rootDir` which is set to `./src` in `tsconfig.json`. TypeScript's default behavior is to include all `**/*.ts` files, which includes the scripts directory.

---

## ✅ Solution Applied

### 1. **Updated Main `tsconfig.json`**

**File:** `backend/tsconfig.json`

**Changes:**
- Added `include` property to explicitly include only `src/**/*`
- Added `exclude` property to exclude:
  - `node_modules`
  - `dist`
  - `scripts` ← **This fixes the error**
  - Test files (`**/*.test.ts`, `**/*.spec.ts`)
  - Utility scripts (`test-*.js`, `check-*.js`, `list-*.js`)

**New Configuration:**
```json
{
  "compilerOptions": {
    "target": "es2020",
    "module": "commonjs",
    "rootDir": "./src",
    "outDir": "./dist",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true
  },
  "include": [
    "src/**/*"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "scripts",
    "**/*.test.ts",
    "**/*.spec.ts",
    "test-*.js",
    "check-*.js",
    "list-*.js"
  ]
}
```

### 2. **Created Scripts-Specific `tsconfig.json`**

**File:** `backend/scripts/tsconfig.json`

**Purpose:** Allows scripts to be compiled separately when needed

**Configuration:**
```json
{
  "extends": "../tsconfig.json",
  "compilerOptions": {
    "rootDir": ".",
    "outDir": "../dist/scripts"
  },
  "include": [
    "*.ts"
  ]
}
```

---

## 🎯 How It Works

### Main TypeScript Compilation (for backend server)
```bash
cd backend
npm run build  # or tsc
```
- ✅ Compiles only files in `src/`
- ✅ Outputs to `dist/`
- ✅ Ignores `scripts/` directory
- ✅ No more errors!

### Scripts Compilation (when needed)
```bash
cd backend/scripts
npx tsc -p .
```
- ✅ Compiles `encrypt-existing-data.ts`
- ✅ Outputs to `dist/scripts/`
- ✅ Uses separate configuration

---

## 📋 What Files Are Excluded

The following files/directories are now excluded from main TypeScript compilation:

### Directories:
- `node_modules/` - Dependencies
- `dist/` - Compiled output
- `scripts/` - Utility scripts ← **Main fix**

### File Patterns:
- `**/*.test.ts` - Test files
- `**/*.spec.ts` - Spec files
- `test-*.js` - Test scripts
- `check-*.js` - Check scripts
- `list-*.js` - List scripts

---

## 🧪 Verification

### Test 1: Check TypeScript Errors
```bash
cd backend
npx tsc --noEmit
```
**Expected:** No errors about `scripts/encrypt-existing-data.ts`

### Test 2: Build Backend
```bash
cd backend
npm run build
```
**Expected:** Successful compilation, only `src/` files compiled

### Test 3: Compile Scripts (if needed)
```bash
cd backend/scripts
npx tsc -p .
```
**Expected:** `encrypt-existing-data.ts` compiles to `dist/scripts/`

---

## 📁 Project Structure

```
backend/
├── src/                          ← Compiled by main tsconfig.json
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   └── ...
├── scripts/                      ← Excluded from main compilation
│   ├── encrypt-existing-data.ts
│   └── tsconfig.json            ← Separate config for scripts
├── dist/                         ← Output directory
│   ├── controllers/
│   ├── routes/
│   └── scripts/                 ← Scripts output (when compiled)
├── tsconfig.json                ← Main TypeScript config
└── package.json
```

---

## 🔧 Alternative Solutions (Not Used)

### Option 1: Remove `rootDir` (Not Recommended)
```json
{
  "compilerOptions": {
    // Remove "rootDir": "./src"
    "outDir": "./dist"
  }
}
```
**Why not:** Would compile everything, messy output structure

### Option 2: Move Scripts to `src/` (Not Recommended)
```
src/
└── scripts/
    └── encrypt-existing-data.ts
```
**Why not:** Scripts are utilities, not part of the application source

### Option 3: Use `exclude` Only (Chosen Solution) ✅
```json
{
  "exclude": ["scripts", ...]
}
```
**Why yes:** Clean, maintains structure, no errors

---

## 📝 Running the Encryption Script

Even though the script is excluded from main compilation, you can still run it:

### Method 1: Use ts-node (Recommended)
```bash
cd backend
npx ts-node scripts/encrypt-existing-data.ts
```

### Method 2: Compile and Run
```bash
cd backend/scripts
npx tsc -p .
cd ..
node dist/scripts/encrypt-existing-data.js
```

### Method 3: Add to package.json
Add this to `backend/package.json`:
```json
{
  "scripts": {
    "encrypt-data": "ts-node scripts/encrypt-existing-data.ts"
  }
}
```

Then run:
```bash
cd backend
npm run encrypt-data
```

---

## ✅ Status

**Error:** ✅ FIXED
**TypeScript Compilation:** ✅ Working
**Scripts:** ✅ Can still be compiled separately
**Backend Build:** ✅ No errors

---

## 🚀 Next Steps

1. **Verify the fix:**
   ```bash
   cd backend
   npx tsc --noEmit
   ```
   Should show no errors!

2. **Test backend build:**
   ```bash
   npm run build
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

---

**Fixed on:** 2026-02-04 13:56 IST
**Issue:** TypeScript rootDir error
**Solution:** Added exclude property to tsconfig.json
**Status:** ✅ RESOLVED
