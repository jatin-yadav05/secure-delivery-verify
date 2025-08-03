# Twilio Verify Configuration Quick Reference

## Required Credentials

| Variable Name | Description | Example Value | Location |
|---------------|-------------|---------------|----------|
| `TWILIO_ACCOUNT_SID` | Twilio Account SID | `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` | Twilio Console Dashboard |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` | Twilio Console Dashboard |
| `TWILIO_VERIFY_SERVICE_SID` | Verify Service SID | `VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` | Twilio Console → Verify → Services |

## Recommended Verify Service Settings

| Setting | Recommended Value | Purpose |
|---------|------------------|---------|
| **Service Name** | SecureDelivery OTP | Identification |
| **Code Length** | 6 digits | Standard OTP length |
| **Code Expiry** | 600 seconds (10 minutes) | Security vs usability |
| **Max Check Attempts** | 5 attempts | Prevent brute force |
| **Max Send Attempts** | 5 attempts | Prevent spam |
| **Lookup** | Enabled | Phone validation |
| **Rate Limit** | 5 per hour per number | Abuse prevention |

## URLs and Endpoints

| Purpose | URL Format | Example |
|---------|------------|---------|
| **Twilio Console** | https://console.twilio.com | - |
| **Verify Services** | https://console.twilio.com/develop/verify/services | - |
| **Supabase Dashboard** | https://supabase.com/dashboard/project/[PROJECT_ID] | Replace [PROJECT_ID] |
| **Environment Variables** | https://supabase.com/dashboard/project/[PROJECT_ID]/settings/api | Replace [PROJECT_ID] |
| **Edge Functions** | https://supabase.com/dashboard/project/[PROJECT_ID]/functions | Replace [PROJECT_ID] |

## API Endpoints Used

| Function | Twilio API Endpoint | Purpose |
|----------|-------------------|---------|
| **Send OTP** | `POST /v2/Services/{ServiceSid}/Verifications` | Initiate verification |
| **Verify OTP** | `POST /v2/Services/{ServiceSid}/VerificationChecks` | Check verification code |

## Environment Variable Commands

### Supabase CLI (if using CLI):
```bash
supabase secrets set TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
supabase secrets set TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  
supabase secrets set TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Environment File (.env.local for local development):
```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## Testing Checklist

- [ ] Twilio account created and verified
- [ ] Account SID and Auth Token obtained
- [ ] Verify service created with recommended settings
- [ ] Service SID copied
- [ ] All three environment variables set in Supabase
- [ ] Edge functions deployed (`send-sms-otp`, `generate-otp`, `verify-otp`)
- [ ] Test SMS OTP sending works
- [ ] Test OTP verification works
- [ ] Check Twilio logs show successful delivery
- [ ] Check Supabase function logs show no errors

## Cost Estimation

| Item | Approximate Cost (USD) | Notes |
|------|----------------------|-------|
| **Verification (US/Canada)** | $0.05 per verification | Includes SMS delivery |
| **Verification (International)** | $0.05-$0.15 per verification | Varies by country |
| **Failed Attempts** | No charge | Only successful verifications billed |

## Support and Documentation

- **Twilio Verify Docs**: https://www.twilio.com/docs/verify/api
- **Supabase Edge Functions**: https://supabase.com/docs/guides/functions
- **SMS Best Practices**: https://www.twilio.com/docs/messaging/guides/opt-out-and-opt-in
- **Phone Number Formats**: https://www.twilio.com/docs/glossary/what-e164

---

**Keep this reference handy during setup and troubleshooting!**
