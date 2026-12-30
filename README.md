# UdhaarSaathi

UdhaarSaathi is a React + Vite MVP for shop credit tracking and local, rule-based credit recommendations. Customer and transaction records are stored in the browser's local storage; this is a demo, not a production lending system.

## Run locally

```sh
npm install
npm run dev
```

Credit scoring and recommendations run locally in the browser in `src/creditAssessment.js`. No API key, serverless function, external AI service, or paid service is required for credit assessment. The same static Vite build works locally and after deployment.

The credit assessment customer selector can be searched by customer name or mobile number.

## Deploy to Vercel

1. Push the project to a Git provider and import it into Vercel.
2. Keep the framework preset as Vite and the build command as `npm run build`.
3. Deploy and open the Credit Assessment page.

## Guided onboarding

First-time visitors see a welcome dialog and can start or skip the five-step product tour. The tour highlights the dashboard, customer list, transaction entry, credit assessment, and a customer profile; its completion or skip status is saved in browser local storage. To replay it, open **Settings** and select **Restart Product Tour**.

## Rule-based assessment

The assessment is recalculated from the selected customer's stored record and matching transactions whenever either changes. The score is a weighted total of:

- Repayment history (35%): recorded repayments divided by repayments plus current outstanding.
- Payment timeliness (25%): on-time payments divided by all on-time, late, and missed payments, using existing customer payment counts plus recorded repayment commitments. A repayment can be given or edited a commitment date in the customer profile; its transaction date is compared with that date and the score recalculates from the transaction itself.
- Outstanding balance (15%): lower outstanding relative to the current credit limit (or recorded credit issued when no limit is set) scores higher.
- Purchase consistency (15%): the share of calendar months in the observed purchase period with a recorded purchase.
- Customer relationship (10%): up to 12 months of customer tenure combined with purchase activity during the relationship.

Risk bands are Low Risk (85–100), Moderate Risk (70–84), High Risk (50–69), and Very High Risk (0–49). A score and recommendation are withheld until there are at least three valid customer transactions, including a credit purchase and repayment, at least two dated purchases, and recorded payment-timeliness data. The shop's maximum additional-credit policy and remaining customer credit limit cap every recommendation. Late or missed payments invoke the configured shop policy; any outstanding balance alongside missed payments blocks an automatic additional-credit recommendation.

Generated explanations and score breakdowns use the same local records as the calculation. This remains decision support, not a lending decision; review the source transactions and customer data before acting.

## MVP limitations

- Browser local storage is not encrypted or shared across devices. Do not enter real customer information in the demo.
- Existing seeded customer and transaction records and the monthly report chart are sample data.
- This prototype has no authentication, shared database, or production credit-decision controls.
