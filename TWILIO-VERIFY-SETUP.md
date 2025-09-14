# Twilio Verify Service Setup Guide

This guide provides step-by-step instructions for configuring Twilio Verify service for SMS OTP verification in SecureDelivery.

## Prerequisites

- Twilio account (sign up at https://www.twilio.com)
- Supabase project with Edge Functions deployed
- Admin access to both Twilio Console and Supabase Dashboard

## Step 1: Twilio Account Setup

### 1.1 Create Twilio Account
1. Go to https://www.twilio.com
2. Sign up for a new account or log in to existing account
3. Complete phone verification and account setup

### 1.2 Get Account Credentials
1. Go to Twilio Console Dashboard
2. Find and copy your **Account SID** (starts with "AC...")
3. Find and copy your **Auth Token** (click to reveal)

## Step 2: Create Verify Service

### 2.1 Navigate to Verify Services
1. In Twilio Console, go to **Develop** → **Verify** → **Services**
2. Click **Create new Service**

### 2.2 Configure Service Settings

#### Basic Configuration:
```
Service Friendly Name: SecureDelivery OTP
```

#### Code Settings:
```
Code Length: 6
Code Expiry: 600 seconds (10 minutes)
Lookup: Enabled
```

#### Security Settings:
```
Max Check Attempts: 5
Max Send Attempts: 5
Rate Limits:
  - Max verifications per number: 5 per hour
  - Max verification attempts: 5 per verification
```

#### Advanced Settings (Optional):
```
PSD2 Compliance: Disabled (unless required)
DTMF Input Required: Disabled
Custom Code Generator: Disabled
```

### 2.3 Save and Get Service SID
1. Click **Create** to create the service
2. Copy the **Service SID** (starts with "VA...")

## Step 3: Configure Webhooks (Optional but Recommended)

### 3.1 Status Callback Configuration
```
Webhook URL: https://your-project-id.supabase.co/functions/v1/sms-status-callback
Event Types: delivered, failed, canceled
HTTP Method: POST
```

### 3.2 Webhook Security
- Enable **Webhook Authentication** for security
- Copy the **Webhook URL** for use in your status callback handler

## Step 4: Supabase Environment Variables

### 4.1 Navigate to Supabase Settings
1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **API** → **Environment Variables**

### 4.2 Add Environment Variables
Add the following three variables:

#### Variable 1:
```
Name: TWILIO_ACCOUNT_SID
Value: ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### Variable 2:
```
Name: TWILIO_AUTH_TOKEN
Value: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### Variable 3:
```
Name: TWILIO_VERIFY_SERVICE_SID
Value: VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 4.3 Save Configuration
1. Click **Add variable** for each one
2. **Save** the configuration

## Step 5: Testing Configuration

### 5.1 Test OTP Sending
1. Use your application to generate an OTP
2. Check that SMS is received on the test phone number
3. Verify the OTP code works for verification

### 5.2 Check Twilio Logs
1. Go to Twilio Console → **Monitor** → **Logs** → **Verify**
2. Check that verification requests appear
3. Verify delivery status shows as "delivered"

### 5.3 Check Supabase Function Logs
1. Go to Supabase Dashboard → **Edge Functions** → **send-sms-otp**
2. Check function logs for successful Twilio API calls
3. Verify no error messages appear

## Step 6: Production Considerations

### 6.1 Phone Number Validation
- Enable **Lookup** in your Verify service for phone validation
- Consider implementing client-side phone format validation

### 6.2 Rate Limiting
- Configure appropriate rate limits based on your usage patterns
- Monitor for potential abuse or unusual patterns

### 6.3 Cost Monitoring
- Set up Twilio usage alerts
- Monitor verification costs and success rates
- Consider implementing daily/monthly spending limits

### 6.4 International Support
- Test with international phone numbers if needed
- Review Twilio's international SMS coverage
- Consider costs for international SMS delivery

## Configuration Summary

After completing all steps, you should have:

✅ **Twilio Account**: Active account with valid credentials  
✅ **Verify Service**: Configured service with appropriate settings  
✅ **Environment Variables**: All three variables set in Supabase  
✅ **Testing**: Confirmed OTP sending and verification works  
✅ **Monitoring**: Logs show successful API communication  

## Troubleshooting

### Common Issues:

#### "Twilio credentials not found"
- Check that environment variables are set correctly in Supabase
- Verify variable names match exactly (case-sensitive)

#### "Invalid phone number"
- Ensure phone numbers include country code (e.g., +1234567890)
- Enable Lookup service for phone validation

#### "Service SID not found"
- Verify the Verify Service SID is correct
- Check that the service is active in Twilio Console

#### "Rate limit exceeded"
- Check rate limit settings in Verify service configuration
- Implement client-side rate limiting if needed

### Support Resources:
- **Twilio Documentation**: https://www.twilio.com/docs/verify
- **Supabase Edge Functions**: https://supabase.com/docs/guides/functions
- **SMS Best Practices**: https://www.twilio.com/docs/messaging/guides

---

**Your Twilio Verify service is now ready for production SMS OTP verification!**
