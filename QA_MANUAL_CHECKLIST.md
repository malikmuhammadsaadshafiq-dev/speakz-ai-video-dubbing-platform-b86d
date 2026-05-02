# Speakz - Manual QA Checklist

## Test Scenario: Dub 30-Second YouTube Video (EN → ES)

### Pre-Test Setup
- [ ] Backend server running on `http://localhost:8080`
- [ ] Frontend application running on `http://localhost:3000`
- [ ] Test YouTube video prepared: 30-second English clip
  - Suggested: TED Talk or news clip with clear speech
  - URL: _________________ (record here)
- [ ] Test user account created and logged in
- [ ] Plan allows for minimum 1 minute of processing

---

## Section 1: Upload & Job Creation

### 1.1 Upload Video
- [ ] Navigate to `/upload` page
- [ ] Page loads with upload form
- [ ] Can select video file from local device
- [ ] Selected file appears in upload preview
- [ ] Source language selector shows "English" as default
- [ ] Target language selector shows "Spanish" available
- [ ] Select "Spanish" as target language
- [ ] Click "Upload" button
- [ ] Success message appears: "Video uploaded successfully"
- [ ] Redirected to job details page
- [ ] Job ID is displayed and visible
- [ ] Job status shows "queued"

### 1.2 Job Queuing Verification
- [ ] Backend API creates job with status `queued`
- [ ] Database entry contains:
  - [ ] job_id (UUID)
  - [ ] user_id (authenticated user)
  - [ ] source_language: "en"
  - [ ] target_languages: ["es"]
  - [ ] video_s3_url (uploaded file location)
  - [ ] created_at timestamp

---

## Section 2: Pipeline Processing

### 2.1 Transcription Phase
- [ ] Job status changes to "transcribing"
- [ ] Transcription begins within 10 seconds of queuing
- [ ] Frontend shows: "Transcribing audio..."
- [ ] WebSocket update received: `agent_status: transcribing`
- [ ] Whisper API processes audio correctly
- [ ] Segments are extracted with accurate timestamps:
  - [ ] Start time: 0.0 - 2.5s
  - [ ] End time: 27.5 - 30.0s
  - [ ] Text is intelligible English

### 2.2 Translation Phase
- [ ] Job status changes to "translating"
- [ ] Frontend shows: "Translating content..."
- [ ] NIM API receives translation request
- [ ] Translated text appears in correct language (Spanish)
- [ ] Translation preserves meaning:
  - [ ] No content loss
  - [ ] Punctuation intact
  - [ ] Numbers/dates preserved
- [ ] Timestamps remain unchanged from transcription:
  - [ ] Each segment maintains original start/end times
  - [ ] Segment order preserved
  - [ ] No temporal gaps introduced

### 2.3 Synthesis (TTS) Phase
- [ ] Job status changes to "synthesizing"
- [ ] Frontend shows: "Synthesizing audio..."
- [ ] TTS service generates audio for Spanish text
- [ ] Generated audio duration matches video:
  - [ ] Each segment audio duration ≈ segment end - start time
  - [ ] Total audio ≈ 30 seconds
- [ ] Audio quality is intelligible:
  - [ ] No artifacts or distortion
  - [ ] Natural speech rate
  - [ ] Clear pronunciation

### 2.4 Muxing Phase
- [ ] Job status changes to "muxing"
- [ ] FFmpeg combines original video with Spanish audio
- [ ] Output file created in S3
- [ ] Output file size reasonable:
  - [ ] At least 80% of original file size
  - [ ] Not more than 200% of original file size
- [ ] Output S3 URL is accessible

### 2.5 Completion
- [ ] Job status changes to "done"
- [ ] Frontend shows: "Video ready!"
- [ ] Entire pipeline completes within 5 minutes
- [ ] "Watch Video" button appears
- [ ] Download option becomes available

---

## Section 3: Watch & Playback

### 3.1 Video Display
- [ ] Click "Watch Video" button
- [ ] Redirected to `/watch/[job-id]` page
- [ ] Video player loads and displays original video
- [ ] Video duration shows as "0:30" or "30s"
- [ ] Playback controls visible:
  - [ ] Play/Pause
  - [ ] Progress bar
  - [ ] Volume control
  - [ ] Fullscreen button

### 3.2 Audio Language Selector
- [ ] Language selector visible below video player
- [ ] Shows available audio tracks:
  - [ ] English (original) - marked as default or highlighted
  - [ ] Spanish (dubbed)
- [ ] Current language displayed: "English"
- [ ] Language switching buttons are clickable

### 3.3 Spanish Audio Playback
- [ ] Click on "Spanish" language button
- [ ] Language button highlights/shows as selected
- [ ] Audio track switches to Spanish:
  - [ ] No audible pop or glitch
  - [ ] Audio continues from current playback position
  - [ ] No silence gap
- [ ] Spanish audio plays clearly and intelligibly
- [ ] Audio volume remains consistent with original

### 3.4 Lipsync Verification
#### Critical: Lipsync Drift Must Be < 500ms

- [ ] Play Spanish audio from beginning
- [ ] Watch speaker's lips vs. Spanish audio sync
- [ ] For each major speech segment:
  - [ ] Measure drift between lip movement and audio:
    - Duration: _______ ms
    - Duration: _______ ms
    - Duration: _______ ms
    - Duration: _______ ms
- [ ] **Maximum drift observed: _______ ms**
- [ ] **✓ PASS** if all < 500ms
- [ ] **✗ FAIL** if any ≥ 500ms
- [ ] No progressive drift (doesn't get worse over time)

### 3.5 Audio Levels
- [ ] Spanish audio level similar to original:
  - [ ] Not too quiet (requiring volume increase)
  - [ ] Not too loud (causing distortion)
  - [ ] Peak levels appear similar on waveform
- [ ] Compare by:
  - [ ] Listening to volume relative to video playback
  - [ ] Visual inspection of waveform (if available)
  - [ ] Consistent loudness throughout video
- [ ] **Audio levels balanced: ______ (Yes/No)**

### 3.6 Language Switching Reliability
- [ ] Switch from English → Spanish
  - [ ] Takes < 2 seconds
  - [ ] Playback continues smoothly
- [ ] Switch from Spanish → English
  - [ ] Takes < 2 seconds
  - [ ] Original audio plays
- [ ] Switch multiple times (5+ times):
  - [ ] All switches successful
  - [ ] No errors or crashes
  - [ ] Playback position maintained

### 3.7 Playback Position Preservation
- [ ] Play video to 15 seconds mark
- [ ] Switch language to Spanish
- [ ] Playback continues at ~15 second position (±1s)
- [ ] Play video to 25 seconds mark
- [ ] Switch back to English
- [ ] Playback continues at ~25 second position (±1s)

---

## Section 4: Edge Cases & Error Handling

### 4.1 Extended Playback
- [ ] Play entire video in English (0:00 - 0:30)
  - [ ] No freezing or buffering
  - [ ] Audio stays in sync with video
  - [ ] Completes without errors
- [ ] Play entire video in Spanish (0:00 - 0:30)
  - [ ] No freezing or buffering
  - [ ] Audio stays in sync with video
  - [ ] Completes without errors
  - [ ] Lipsync maintained throughout (< 500ms drift)

### 4.2 Rapid Language Switching
- [ ] Switch language every 3 seconds:
  - [ ] EN → ES → EN → ES → EN
  - [ ] Each switch completes without error
  - [ ] Video continues playing
  - [ ] No memory leaks or slowdown detected

### 4.3 Seek/Scrub Testing
- [ ] In Spanish audio, scrub to random positions:
  - [ ] 5 seconds: Audio plays correctly
  - [ ] 15 seconds: Audio plays correctly
  - [ ] 27 seconds: Audio plays correctly
- [ ] Seek backward:
  - [ ] From 25s to 10s: Audio correct
  - [ ] From 20s to 2s: Audio correct
- [ ] No audio glitches on seek

### 4.4 Network Interruption Simulation (Optional)
- [ ] Open DevTools Network tab
- [ ] Throttle network to "Slow 4G"
- [ ] Try language switch
  - [ ] Shows loading state
  - [ ] Completes switch within 10 seconds
  - [ ] Falls back gracefully if timeout

---

## Section 5: Download & Share

### 5.1 Download Spanish-Dubbed Video
- [ ] Click "Download" button on watch page
- [ ] File download starts
- [ ] Downloaded file named correctly: `speakz_[job-id]_es.mp4`
- [ ] File size reasonable (within original ±30%)
- [ ] File is playable:
  - [ ] Open in local video player
  - [ ] Spanish audio plays
  - [ ] Duration correct: 30 seconds
  - [ ] Lipsync preserved: < 500ms drift

### 5.2 Share Link
- [ ] Click "Share" button
- [ ] Share dialog appears with link
- [ ] Copy link to clipboard
- [ ] Link format: `https://speakz.app/watch/[job-id]`
- [ ] Open shared link in incognito/private window
  - [ ] Page loads (may require login if not public)
  - [ ] Video plays correctly
  - [ ] Both audio tracks available

---

## Section 6: API Integration Tests

### 6.1 Job Status Polling
- [ ] Call `GET /api/jobs/[job-id]` while processing:
  - [ ] Status updates in real-time
  - [ ] Timestamps accurate
  - [ ] No data corruption
- [ ] Call after completion:
  - [ ] Status: `done`
  - [ ] output_url populated (S3 URL)
  - [ ] All metadata present

### 6.2 List Jobs Endpoint
- [ ] Call `GET /api/jobs` (authenticated)
- [ ] Returns all user's jobs:
  - [ ] Includes the test job
  - [ ] Status accurate
  - [ ] Sorted by created_at (newest first)
- [ ] Pagination works if >10 jobs exist

### 6.3 Error Handling
- [ ] Call `GET /api/jobs/invalid-id`
  - [ ] Returns 404
  - [ ] Error message clear
- [ ] Call without auth header
  - [ ] Returns 401
  - [ ] Redirects to login

---

## Section 7: Performance & Stability

### 7.1 Pipeline Duration
- **Test Duration**: Start to finish measurement
  - [ ] Transcription: _______ seconds
  - [ ] Translation: _______ seconds
  - [ ] Synthesis: _______ seconds
  - [ ] Muxing: _______ seconds
  - **Total: _______ seconds (Target: < 300s)**

### 7.2 Database Consistency
- [ ] Verify database after pipeline completion:
  - [ ] Job record exists with status `done`
  - [ ] All fields populated correctly
  - [ ] No orphaned or corrupted records
  - [ ] Timestamps logical (created < updated)

### 7.3 S3 Upload Verification
- [ ] Check S3 bucket for output file:
  - [ ] File exists: `videos/[job-id]-es.mp4`
  - [ ] File size > 0
  - [ ] File is accessible (public or signed URL works)
  - [ ] File metadata correct (Content-Type: video/mp4)

### 7.4 Frontend Responsiveness
- [ ] Watch page loads within 3 seconds
- [ ] Video player responsive:
  - [ ] Fullscreen works
  - [ ] Responsive on mobile (if applicable)
  - [ ] Touch controls work (if mobile)
- [ ] No console errors (DevTools)
- [ ] No memory leaks detected (DevTools)

---

## Section 8: Data Validation

### 8.1 Transcription Accuracy
- [ ] English transcription contains key words/phrases from video:
  - Word 1: ________________
  - Word 2: ________________
  - Word 3: ________________
- [ ] Transcription is not halted/truncated:
  - [ ] Starts at 0.0s
  - [ ] Ends at ~30.0s
  - [ ] No missing segments

### 8.2 Translation Accuracy
- [ ] Spanish translation is accurate:
  - [ ] Key terms correctly translated
  - [ ] Grammar is correct
  - [ ] No obvious errors or hallucinations
- [ ] Translation captures original meaning:
  - [ ] Names/proper nouns preserved (if applicable)
  - [ ] Numbers/quantities correct
  - [ ] Tone maintained

### 8.3 Audio-Video Sync
- [ ] Watch complete video with eyes closed
  - [ ] Speakers' voices sound natural
  - [ ] No echo or doubling
  - [ ] Pacing sounds right for content
- [ ] Cross-check with subtitles (if available):
  - [ ] Subtitle timing matches audio timing
  - [ ] Text matches audio content

---

## Final Sign-Off

### Overall Assessment
- **All lipsync tests passed (< 500ms drift)**: ☐ Yes ☐ No
- **All audio levels balanced**: ☐ Yes ☐ No
- **All API tests passed**: ☐ Yes ☐ No
- **No console errors or crashes**: ☐ Yes ☐ No
- **Pipeline completed within 5 minutes**: ☐ Yes ☐ No

### Defects Found
- [ ] No defects
- [ ] Minor issues (non-critical):
  1. _________________________________________
  2. _________________________________________
  3. _________________________________________
- [ ] Major issues (blocking):
  1. _________________________________________
  2. _________________________________________

### Tester Information
- **Tester Name**: _________________________
- **Test Date**: __________________________
- **Test Environment**: Local / Staging / Production
- **Browser/Device**: _____________________

### Sign-Off
- [ ] **PASS** - Ready for release
- [ ] **FAIL** - Needs fixes before release

**Tester Signature**: _____________________ **Date**: _________
