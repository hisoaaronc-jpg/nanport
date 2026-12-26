# n8n / Make / Zapier — generic HTTP, no official app claimed

1. **HTTP Request (submit)** — `POST https://api.aaronalphax.com/v1/videos`,
   header `Authorization: Bearer {{$env.NANHAI_API_KEY}}`, JSON body
   `{"model":"wan3.0-video","prompt":"...","duration":4,"resolution":"720p"}`.
   Turn **off** automatic retry on this node: a retried submit is a second charged job.
2. **Wait** 10s → **HTTP Request (poll)** `GET /v1/videos/{id}` → **IF** status is
   completed / failed, else loop back to Wait. Cap the loop; a job without a deadline is a leak.
3. Failed-job billing treatment and statement fields follow the signed Order Form and are verified during onboarding tests.

The example uses a catalogue-listed route: wan3.0-video. The other listed IDs are wan3.0-video-prime, wan2.7-image-pro and Xing4.1-Preview. Authorization, callable access, upstream terms, data flow, pricing and any paid-pilot scope require written confirmation and actual test. Image-to-video is not represented as available here.
Measured data: https://aaronalphax.com/data/
