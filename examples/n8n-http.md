# n8n / Make / Zapier — generic HTTP, no official app claimed

1. **HTTP Request (submit)** — `POST https://api.aaronalphax.com/v1/videos`,
   header `Authorization: Bearer {{$env.NANHAI_API_KEY}}`, JSON body
   `{"model":"wan3.0-video","prompt":"...","duration":4,"resolution":"720p"}`.
   Turn **off** automatic retry on this node: a retried submit is a second charged job.
2. **Wait** 10s → **HTTP Request (poll)** `GET /v1/videos/{id}` → **IF** status is
   completed / failed, else loop back to Wait. Cap the loop; a job without a deadline is a leak.
3. Failed jobs are refunded and both lines appear in the statement.

Four models live: wan3.0-video, wan3.0-video-prime, wan2.7-image-pro, Xing4.1-Preview.
Image-to-video is not open. Enterprise minimum, confirmed in writing, upstream enterprise contract.
Measured data: https://aaronalphax.com/data/
