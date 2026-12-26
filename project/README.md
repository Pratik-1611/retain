# RetainIQ - Customer Churn Prediction System
Independent college ML internship project. It uses 20 manually assigned fictional subscription customer examples (10 female, 10 male; 10 churn, 10 stay) with a fixed stratified 16/4 train/test split. Names and gender are not model inputs. All data are synthetic.

## Run offline
Extract ALL files and open index.html in Chrome or Edge. Windows users can double-click START_RETAINIQ.bat. No login, internet, Node, Python, npm, server or API key is needed.

Optional commands in extracted folder:
- Windows CMD: start "" index.html
- If Python is installed: py -m http.server 8000 --bind 127.0.0.1 ; visit http://127.0.0.1:8000. Stop with Ctrl+C.
- If Node.js is installed: node test-model.cjs

## Technology
HTML, CSS and JS. Logistic regression models a binary label, sigmoid maps scores to probabilities, gradient descent fits weights. 1,500 epochs, learning rate .08, L2 penalty .02. Training features only are standardized. The 0.5 classification threshold is fixed.

## Results (four fictional test rows only)
Accuracy 75%; precision 66.7%; recall 100%; F1 80%; TN 1, FP 1, FN 0, TP 2. The small synthetic test set is not evidence of real-world performance. Nisha Rana is the false positive.

## Demo:
1. Overview, then Dataset and explain five features.
2. Demo Customers -> select Diya Shah. Probability 91.1%. Change support tickets from 4 to 1 and click Predict, keeping other fields fixed. New estimate 63.4%. This is a hypothetical model response, not proof of cause and effect.
3. Model Evaluation -> confusion matrix and 4 held-out predictions. Explain Nisha Rana false positive.
4. Project Report and Viva Preparation.
5. CSV export. All calculations run in the browser.

## GitHub Pages
Upload the extracted source files to the root of a new repository; then Settings > Pages > Deploy from a branch > main > /(root). Normal offline usage does not require GitHub.
