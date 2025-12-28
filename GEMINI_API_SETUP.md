# Gemini API Setup Instructions

## Overview
The MBU Auto Booking Platform uses Google's Gemini 2.5 Flash AI model to extract timetable and holiday information from uploaded images and PDFs.

## API Integration Status

✅ **Good News**: The Gemini API is already integrated and configured!

The application uses a pre-configured API endpoint that handles authentication automatically:
- **Endpoint**: `https://api-integrations.appmedo.com/app-8jbyerrqc64h/api-pLVzJnE6NKDL/v1beta/models/gemini-2.5-flash:streamGenerateContent`
- **Authentication**: Handled by the platform
- **No API key needed**: The integration is managed through the platform's API gateway

## How It Works

1. **Timetable Extraction**:
   - Student uploads timetable image/PDF
   - Edge Function `extract-timetable` processes the file
   - Gemini AI extracts class timings
   - Data is saved to database

2. **Holiday Extraction**:
   - Student uploads academic calendar
   - Edge Function `extract-holidays` processes the file
   - Gemini AI identifies holiday dates
   - Holidays are saved to database

## Testing the Integration

### Test Timetable Upload:
1. Sign in as a student
2. Go to "Timetable & Auto-Booking" page
3. Click "Timetable" tab
4. Upload a timetable image
5. Wait for AI extraction (may take 10-30 seconds)
6. Verify extracted timings are displayed

### Test Holiday Upload:
1. Go to "Holidays" tab
2. Upload academic calendar image
3. Wait for AI extraction
4. Verify holidays are listed

## Troubleshooting

### If extraction fails:

1. **Check file format**:
   - Supported: PNG, JPG, JPEG, PDF
   - Max size: 10MB
   - Clear, readable images work best

2. **Check browser console**:
   - Open Developer Tools (F12)
   - Look for error messages
   - Check Network tab for API calls

3. **Common issues**:
   - **Timeout**: Large files may take longer, wait up to 30 seconds
   - **Poor image quality**: Use clear, high-resolution images
   - **Complex layouts**: Simple table formats work best

## API Limits

The Gemini API integration has the following limits:
- **Rate limit**: Standard API rate limits apply
- **File size**: Maximum 10MB per upload
- **Response time**: First token may take up to 30 seconds

## Alternative: Manual Entry

If AI extraction doesn't work for your timetable:
1. You can manually enter class timings
2. Go to Settings tab
3. Configure morning and evening offsets
4. Enable auto-booking

## Support

If you encounter issues:
1. Check the browser console for errors
2. Verify the uploaded image is clear and readable
3. Try with a different image format
4. Contact support with error details

---

**Note**: The Gemini API integration is fully managed by the platform. No additional API key configuration is required from your end.
