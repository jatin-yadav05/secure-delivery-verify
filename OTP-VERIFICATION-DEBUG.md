# 🔍 OTP Verification Troubleshooting Guide

You're receiving the OTP via SMS but getting "Invalid or expired OTP" during verification. Here's how to debug this specific issue.

## 🚨 Common Causes of "Invalid or expired OTP"

### 1. **Timing Issues**
- **OTP Expiry**: Twilio Verify OTPs expire in 10 minutes by default
- **Multiple Requests**: Each new OTP invalidates the previous one
- **Delayed Entry**: Check if you're entering the OTP quickly enough

### 2. **Phone Number Mismatch**
- **Different Format**: OTP sent to one format, verification using another
- **Country Code**: Missing or different country code between send/verify
- **Spaces/Characters**: Extra spaces or characters in phone number

### 3. **Code Entry Issues**
- **Wrong Digits**: Double-check the 6-digit code
- **Leading/Trailing Spaces**: Extra spaces when copying
- **Similar Characters**: Confusing 0/O, 1/I, 5/S, etc.

## 🔧 Step-by-Step Debugging

### Step 1: Check the Logs
1. Go to Supabase Dashboard → Edge Functions → `verify-otp`
2. Look for these debug messages:

```
🔍 DEBUGGING - Verify OTP request:
- OTP Code: [your-code]
- OTP Length: 6
- OTP Type: string

🔍 DEBUGGING - Starting OTP Verification:
- Phone Number: +919781098370
- OTP Code: [your-code]
- Phone Format Valid: YES

📞 Making Twilio Verify API call...

🔍 DEBUGGING - Verify API Response:
- Status: 200 or 400

📊 DEBUGGING - Verify Result: {success: true/false, ...}
```

### Step 2: Check SMS Function Logs
1. Go to `send-sms-otp` function logs
2. Look for verification attempt:

```
🔍 VERIFYING OTP via Twilio Verify...
🔍 DEBUGGING - Twilio Verify Check:
- Phone Number: +919781098370
- Code: PROVIDED
- Code Length: 6

✅ SUCCESS or ❌ FAILED - OTP Verify Response
```

### Step 3: Verify Phone Number Consistency
Make sure the phone number is exactly the same for both:
- **OTP Sending**: The number used in `generate-otp`
- **OTP Verification**: The number used in `verify-otp`

Check your order in the database:
```sql
SELECT customer_phone FROM orders WHERE id = 'your-order-id';
```

## 🔍 Manual Verification Test

Test the verification directly with curl:

```bash
# Replace with your actual values
curl -X POST https://your-project-id.supabase.co/functions/v1/send-sms-otp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "phoneNumber": "+919781098370",
    "action": "verify",
    "otpCode": "123456"
  }'
```

## 🐛 Specific Error Analysis

### Error: "Invalid verification code"
**Possible Causes:**
- Wrong OTP digits entered
- OTP has expired (>10 minutes old)
- Phone number format mismatch
- Already used OTP (can only be used once)

**Debug Steps:**
1. Check exact OTP from SMS
2. Verify phone number matches exactly
3. Check if OTP was generated recently
4. Try requesting a new OTP

### Error: "Verification expired"
**Possible Causes:**
- More than 10 minutes passed since OTP was sent
- Multiple OTP requests (newer one invalidates older)

**Debug Steps:**
1. Request a fresh OTP
2. Enter it within 10 minutes
3. Don't request multiple OTPs

### Error: "Phone number not found"
**Possible Causes:**
- Different phone number format
- Country code missing or different

**Debug Steps:**
1. Check database phone format: `SELECT customer_phone FROM orders`
2. Ensure both send/verify use same format
3. Include country code: `+919781098370`

## 🔧 Quick Fixes

### Fix 1: Ensure Consistent Phone Format
Update your order phone number to include country code:
```sql
UPDATE orders 
SET customer_phone = '+919781098370' 
WHERE id = 'your-order-id';
```

### Fix 2: Request Fresh OTP
1. Go through the QR scan process again
2. Wait for new SMS
3. Enter the new 6-digit code immediately

### Fix 3: Check Code Carefully
- **From SMS**: `123456`
- **No spaces**: Not ` 123456` or `123456 `
- **All digits**: Not letters that look like numbers
- **Correct order**: Not backwards or mixed up

## 📱 Expected Working Flow

### Successful Logs Should Show:

#### Generate OTP:
```
✅ SMS OTP sent successfully!
✅ Database tracking record created
✅ SUCCESS - Returning response
```

#### Verify OTP:
```
🔍 DEBUGGING - Verify OTP request:
- OTP Code: 123456
- OTP Length: 6

✅ OTP verification successful!
💾 Updating database OTP record...
✅ Database OTP record updated
💾 Updating order status to verified...
✅ Order status updated to verified
🎉 OTP verification completed successfully
```

## 🆘 Still Having Issues?

### Check These Common Mistakes:

1. **Case Sensitivity**: OTP codes are numbers only, no letters
2. **Spaces**: Remove all spaces from the code
3. **Phone Format**: Must be exactly `+[country code][number]`
4. **Timing**: Enter within 10 minutes of receiving SMS
5. **Multiple Attempts**: Don't try the same code multiple times

### Advanced Debugging:

1. **Check Twilio Console**:
   - Go to Twilio Console → Monitor → Logs → Verify
   - Look for verification check attempts
   - Check success/failure status

2. **Test Different Phone**:
   - Try with a different phone number
   - Update order: `UPDATE orders SET customer_phone = '+1234567890'`

3. **Environment Check**:
   - Verify all Twilio credentials are set correctly
   - Check Verify Service is active in Twilio Console

---

**The detailed logs will show you exactly where the verification is failing!**

## 📞 Emergency Debug Command

Run this to see real-time debugging:

```bash
# Check function logs in real-time
npx supabase functions logs verify-otp --follow
```

Then try your verification and watch the logs scroll by to see exactly what's happening.

Remember: The enhanced debugging will show you step-by-step what's happening during verification. Check both `verify-otp` and `send-sms-otp` function logs to see the complete picture!
