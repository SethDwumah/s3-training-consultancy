# Deploy the S3 website from GitHub to Render

This Blueprint provisions a paid Starter web service and a 1 GB persistent disk. Review the charges displayed by Render before confirming. The disk keeps enquiry records across deploys. This setup uses one running service instance.

1. Extract the ZIP on Windows. Open the extracted folder. You should see public, handler.mjs, server.mjs and render.yaml together.
2. In GitHub choose New repository. Name it s3-training-consultancy, choose Private and create it. Choose uploading an existing file. Drag the contents of the extracted folder into the upload area, including the public folder. Commit. Verify render.yaml appears at the repository root and public contains index.html and the two course images.
3. In Resend verify a sending domain you own and create a sending API key. Use the key only in Render's secret field.
4. In the Render dashboard choose New > Blueprint. Connect GitHub and select this repository. Supply RESEND_API_KEY and ENQUIRY_FROM (for example, S3 Training <enquiries@your-verified-domain>). The business recipient is configured in render.yaml.
5. Review the service and disk charges. When ready, apply the Blueprint. Wait for Live and open the onrender.com URL shown for the web service.
6. Submit one training enquiry with a unique test phrase. Compare its on-screen reference to the email in sethdwumah9@gmail.com. Reply should address the visitor. Repeat for project delivery and consultancy. The server checks the pending folder every minute. Provider acceptance moves a record to sent; check Gmail for inbox delivery.
7. If mail is missing, check Render Logs and Resend events. Enquiries still pending after 23 hours move to /var/data/s3/failed for staff review. Check the delivery history before manually resending.

Optional local preview: in the extracted folder, enter powershell in the File Explorer address bar. With Node.js 22 installed, run node server.mjs and visit http://localhost:3000. Without mail settings, local submissions stay in local-data/pending. Press Ctrl+C to stop. Keep local-data and secrets out of GitHub.
