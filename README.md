# Referral Intake Agent

AI-powered referral intake tool for mobile veterinary surgeons.

## Setup

1. Clone the repo and install dependencies:
   ```
   npm install
   ```

2. Create `.env.local` in the project root:
   ```
   ANTHROPIC_API_KEY=your_key_here
   ```
   Get your API key from console.anthropic.com

3. Start the development server:
   ```
   npm run dev
   ```

4. Open http://localhost:3000

## Usage

- Paste a referral email or upload PDF/image files
- Optionally fill in quick entry fields
- Click "Analyse Referral"
- Review the five output panels
- Copy the draft email and edit as needed

## Demo

Click "Load Sample Referral" to run a pre-built test case showing a Labrador CCL referral with intentionally incomplete information.

## Disclaimer

This tool supports referral intake organisation only. It does not replace veterinarian judgment, establish a diagnosis, or autonomously approve cases.
