'use strict';
const M=window.RetainML,D=window.RetainData,F=M.features,$=id=>document.getElementById(id);
let run=M.train(D),active='overview',selected=null,last=null,history=[],query='',filter='all',toastTimer;
let inputs=Object.fromEntries(F.map(f=>[f.key,f.default]));
const names={overview:'Overview',predict:'New prediction',customers:'Demo customers',dataset:'Dataset',evaluation:'Model evaluation',report:'Project report',viva:'Viva preparation'};
const pct=p=>(p*100).toFixed(1)+'%', metricPct=p=>(p*100).toFixed(1)+'%', risk=p=>p>=M.threshold?'Likely churn':'Likely stay';
const label=n=>n===1?'Churn':'Stay',contract=n=>n?'Monthly':'Annual', money=n=>'₹'+Number(n).toLocaleString('en-IN');
const pill=n=>'<span class="pill '+(n?'risk':'')+'">'+label(n)+'</span>';
const button=(name,page,secondary=false)=>'<a class="button '+(secondary?'secondary':'')+'" href="#'+page+'">'+name+'</a>';
const head=(title,description,action='')=>'<div class="page-head"><div><h1>'+title+'</h1><p>'+description+'</p></div>'+action+'</div>';
const metric=(name,value,detail,icon)=>'<div class="metric"><div class="metric-top">'+name+'<span class="metric-icon">'+icon+'</span></div><div class="metric-value">'+value+'</div><div class="metric-note">'+detail+'</div></div>';
const notice=(title,body,warn=false)=>'<div class="notice '+(warn?'warning':'')+'"><strong>'+title+'</strong>'+body+'</div>';
const bar=(label,value,display,riskColor=false)=>'<div class="bar-row"><div class="bar-label"><span>'+label+'</span><b>'+display+'</b></div><div class="bar '+(riskColor?'risk':'')+'"><span style="width:'+Math.max(0,Math.min(100,value))+'%"></span></div></div>';
const line=(a,b)=>'<div class="summary-line"><span>'+a+'</span><b>'+b+'</b></div>';
const table=(h,rows)=>'<div class="table-wrap"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200)}
function csv(file,headers,rows){const s=[headers,...rows].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');let u=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);toast('CSV downloaded')}
function metricCards(){let m=run.metrics;return '<div class="metric-grid">'+metric('Customer records',D.length,'20 fictional profiles','▤')+metric('Churn labels',D.filter(r=>r.churn).length,'Actual demo labels','◎')+metric('Test accuracy',metricPct(m.accuracy),'3 of 4 held-out records','⌁')+metric('Model evaluation',run.te.length,'20% held-out test data','✓')+'</div>'}
function overview(){
 let demoP=run.model.probability(Object.fromEntries(F.map(f=>[f.key,f.default]))),rank=M.ranking(D,run.model),churn=rank.filter(r=>r.pred).length;
 return head('Customer churn overview','Understand renewal risk, explore predictions and evaluate the classifier.',button('New prediction','predict'))+
 '<section class="hero"><div><h2>Which customers may leave?</h2><p>Explore how five customer indicators relate to predicted subscription cancellation risk using a trained logistic regression classifier.</p>'+button('Start prediction','predict')+button('View demo customers','customers',true)+'</div><div class="hero-visual"><div class="label">EXAMPLE CHURN PROBABILITY</div><div class="large">'+pct(demoP)+'</div><svg viewBox="0 0 320 100" role="img" aria-label="Example churn probability against the 50 percent threshold"><rect x="10" y="38" width="300" height="16" rx="8" fill="#eee6f3"/><rect x="10" y="38" width="'+(300*demoP).toFixed(1)+'" height="16" rx="8" fill="#9a6bd2"/><line x1="160" y1="27" x2="160" y2="65" stroke="#593a7b" stroke-dasharray="4 3"/><text x="10" y="82" fill="#6c6276" font-size="12">0%</text><text x="160" y="19" fill="#6c6276" text-anchor="middle" font-size="12">50% threshold</text><text x="310" y="82" fill="#6c6276" text-anchor="end" font-size="12">100%</text></svg><small>Example profile · five service factors</small></div></section>'+
 metricCards()+
 '<div class="two-col wide-narrow"><section class="card"><div class="card-head"><h2>Customer label and prediction count</h2>'+button('Dataset','dataset',true)+'</div><p class="caption">Actual fictional labels versus predicted classifications for all 20 examples.</p>'+bar('Actual stay',50,'10 customers')+bar('Actual churn',50,'10 customers',true)+bar('Predicted stay',(20-churn)*5,(20-churn)+' customers')+bar('Predicted churn',churn*5,churn+' customers',true)+'</section><section class="card"><h2>Risk probability distribution</h2><p class="caption">Predictions for all records, including training rows.</p>'+[[0,.25,'0–24.9%'],[.25,.5,'25–49.9%'],[.5,.75,'50–74.9%'],[.75,1.01,'75–100%']].map(([l,h,n],i)=>{let c=rank.filter(r=>r.prob>=l&&r.prob<h).length;return bar(n,c*5,c+' customers',i>=2)}).join('')+'</section></div>'+
 '<div class="card section"><div class="card-head"><h2>Recent predictions</h2>'+button('Create prediction','predict',true)+'</div>'+historyView()+'</div>'+
 notice('Educational data, not a real customer decision','All 20 customer records are fictional. Four are reserved for testing. Predictive results and suggested retention actions are illustrative only; the probabilities are not calibrated real-world risks.');
}
function historyView(){return history.length?table(['Customer','Tenure','Monthly bill','Churn probability','Prediction'],history.slice().reverse().map((r,i)=>[r.name||'New profile '+(history.length-i),r.input.tenure+' months',money(r.input.bill),pct(r.p),pill(r.p>=.5?1:0)]))+'<div class="controls"><button id="clear-history" class="button secondary small">Clear session</button><button id="export-history" class="button secondary small">Export CSV</button></div>':'<div class="history-empty">New predictions will appear here during this session.</div>'}
function predictPage(){
 return head('New prediction','Enter customer factors and calculate an illustrative churn probability.',button('Model evaluation','evaluation',true))+
 '<div class="two-col wide-narrow"><section class="card"><div class="card-head"><h2>'+(selected?selected.name+' (fictional)':'Customer profile')+'</h2><button class="button secondary small" id="reset">Reset</button></div><p class="caption">No personal information is required for prediction.</p><form id="predict-form">'+F.map(f=>f.key==='monthly'?'<div class="field"><div class="field-top"><label for="num-monthly">Contract type</label><select id="num-monthly"><option value="0" '+(inputs.monthly===0?'selected':'')+'>Annual</option><option value="1" '+(inputs.monthly===1?'selected':'')+'>Monthly</option></select></div><p class="field-description">'+f.desc+'</p></div>':'<div class="field"><div class="field-top"><label for="num-'+f.key+'">'+f.label+' <span class="caption">('+f.unit+')</span></label><input id="num-'+f.key+'" type="number" value="'+inputs[f.key]+'" min="'+f.min+'" max="'+f.max+'" step="1" required></div><p class="field-description">'+f.desc+'</p><input type="range" aria-label="'+f.label+'" id="range-'+f.key+'" min="'+f.min+'" max="'+f.max+'" step="1" value="'+inputs[f.key]+'"></div>').join('')+
 '<button type="submit" class="button full">Predict churn probability</button></form><div class="controls"><button class="button secondary small" id="low-preset">Low risk example</button><button class="button secondary small" id="high-preset">High risk example</button></div></section><section id="result" class="card score-card">'+resultView()+'</section></div>'+
 '<div class="two-col"><section class="card" id="recommendations">'+recommendationView()+'</section><section class="card" id="whatif">'+whatIfView()+'</section></div>'+notice('Responsible use','A probability is not a guarantee. These simulated scenarios do not establish causation or support actual customer decisions.');
}
function resultView(){
 if(!last)return '<h2>Estimated churn probability</h2><p>Calculated after submitting the profile.</p><div class="score-ring"><div class="score-inner"><strong>—</strong><small>Waiting for input</small></div></div><div class="score-caption">Ready to predict</div><p>Enter five service-related features.</p>';
 let p=last.p,high=p>=.5;
 return '<h2>Estimated churn probability</h2><p>Logistic regression output</p><div class="score-ring" style="background:conic-gradient('+(high?'#ce674c':'#32916b')+' '+p*360+'deg,#eee7f4 0deg)"><div class="score-inner"><strong>'+pct(p)+'</strong><small>Model probability</small></div></div><div class="score-caption '+(high?'risk-color':'safe-color')+'">'+risk(p)+'</div><p>Classification threshold: 50%. This is a model estimate, not a guaranteed outcome.</p><div class="score-meta"><div><small>Prediction class</small><strong>'+label(high?1:0)+'</strong></div><div><small>Test accuracy</small><strong>'+metricPct(run.metrics.accuracy)+'</strong></div></div>';
}
function recommendationView(){
 if(!last)return '<h2>Suggested retention actions</h2><p>Generic suggestions appear after prediction.</p>';
 const a=last.input,rec=[];
 if(a.tickets>=3)rec.push(['Resolve service issues','A support review can address repeated problems.']);
 if(a.late>=1)rec.push(['Review payment experience','Discuss suitable billing reminders or payment options.']);
 if(a.bill>=1000)rec.push(['Review plan suitability','Compare available plans and customer needs.']);
 if(a.monthly)rec.push(['Clarify renewal options','Explain terms for monthly and annual subscriptions.']);
 if(a.tenure<12)rec.push(['Improve onboarding','Share service guidance and ask about the customer experience.']);
 if(!rec.length)rec.push(['Maintain service quality','Continue transparent communication and support.']);
 return '<h2>Suggested retention actions</h2><p>Generic suggestions based on the submitted profile.</p>'+rec.slice(0,4).map((r,i)=>'<div class="recommendation"><span class="dot-num">'+(i+1)+'</span><div><b>'+r[0]+'</b><p>'+r[1]+'</p></div></div>').join('');
}
function whatIfView(){
 if(!last)return '<h2>What-if analysis</h2><p>Compare model probabilities after changing one feature.</p>';
 const a=last.input,p=last.p,scenarios=[['Support tickets −2','tickets',Math.max(0,a.tickets-2)],['Late payments −1','late',Math.max(0,a.late-1)],['Monthly bill −₹200','bill',Math.max(199,a.bill-200)],['Annual contract','monthly',0]];
 return '<h2>What-if analysis</h2><p>Change one input while holding the others fixed.</p>'+scenarios.map(([n,k,v])=>{let q=run.model.probability({...a,[k]:v}),delta=(q-p)*100;return '<div class="bar-row"><div class="bar-label"><span>'+n+'</span><b class="'+(delta<=0?'safe-color':'risk-color')+'">'+(delta>0?'+':'')+delta.toFixed(1)+' pts</b></div><div class="bar"><span style="width:'+q*100+'%"></span></div><small class="caption">New estimate '+pct(q)+'</small></div>'}).join('')+'<p class="caption">These are model scenarios, not proven effects.</p>';
}
function customers(){
 const rows=M.ranking(D,run.model),lo=rows[0],hi=rows[rows.length-1],display=rows.filter(r=>filter==='all'||(filter==='churn'?r.pred===1:r.pred===0));
 return head('Demo customers','20 named fictional customer profiles, ordered from lowest to highest churn probability.','<button class="button" id="export-predictions">Download predictions CSV</button>')+
 '<div class="metric-grid">'+metric('Customers',rows.length,'10 female and 10 male customers','▤')+metric('Lowest risk',pct(lo.prob),lo.name,'◎')+metric('Highest risk',pct(hi.prob),hi.name,'◎')+metric('Train / test','16 / 4','Fixed split','⌁')+'</div>'+
 '<section class="card"><div class="card-head"><div><h2>Customer risk ranking</h2><p class="caption">Click Predict to load a profile. Names and gender are display labels.</p></div><select id="risk-filter" aria-label="Prediction filter"><option value="all" '+(filter==='all'?'selected':'')+'>All predictions</option><option value="stay" '+(filter==='stay'?'selected':'')+'>Likely stay</option><option value="churn" '+(filter==='churn'?'selected':'')+'>Likely churn</option></select></div>'+
 table(['Rank','Customer','Gender','Tenure','Bill','Tickets','Late','Contract','Actual','Probability','Predicted','Split','Action'],display.map(r=>[rows.indexOf(r)+1,'<b>'+r.name+'</b>',r.gender,r.tenure+' mo',money(r.bill),r.tickets,r.late,contract(r.monthly),pill(r.churn),'<b>'+pct(r.prob)+'</b>',pill(r.pred),'<span class="pill neutral">'+r.split+'</span>','<button class="button secondary small load-profile" data-id="'+r.id+'">Predict</button>']))+'</section>'+notice('Actual vs predicted','The actual label is a fictional outcome assigned in the dataset. Predicted class comes from the trained model. Only test records provide an evaluation outside training.');
}
function dataset(){
 return head('Customer dataset','Inspect the fixed synthetic dataset used for supervised learning.','<button class="button" id="export-dataset">Download dataset CSV</button>')+
 '<div class="metric-grid">'+metric('Total records',D.length,'10 female, 10 male','▤')+metric('Training records',run.tr.length,'80% model fitting','⌁')+metric('Test records',run.te.length,'20% evaluation','✓')+metric('Input features',F.length,'1 binary target','◎')+'</div>'+
 '<div class="card"><div class="card-head"><div><h2>Customer records</h2><p class="caption">10 stay labels and 10 churn labels. All fictional.</p></div><input id="search" type="search" placeholder="Search name or ID" aria-label="Search customers"></div><div id="dataset-table">'+datasetTable()+'</div></div><section class="card section"><h2>Data dictionary</h2><div class="info-grid">'+F.map(f=>'<div class="info-box"><strong>'+f.label+'</strong><br>'+f.desc+'</div>').join('')+'<div class="info-box"><strong>Churn label</strong><br>1 = cancelled subscription; 0 = stayed. Fictional target.</div></div></section>';
}
function datasetTable(){
 let rows=D.filter(r=>(r.name+' '+r.id+' '+r.gender).toLowerCase().includes(query.toLowerCase()));
 return rows.length?table(['ID','Customer','Gender','Tenure','Monthly bill','Support tickets','Late payments','Contract','Target','Split'],rows.map(r=>[r.id,'<b>'+r.name+'</b>',r.gender,r.tenure,money(r.bill),r.tickets,r.late,contract(r.monthly),pill(r.churn),'<span class="pill neutral">'+r.split+'</span>'])):'<div class="history-empty">No matching customers.</div>';
}
function confusion(m){
 return '<div class="confusion"><div></div><div class="axis">Predicted stay</div><div class="axis">Predicted churn</div><div class="axis">Actual stay</div><div class="cell good"><b>'+m.tn+'</b><small>True negatives</small></div><div class="cell"><b>'+m.fp+'</b><small>False positives</small></div><div class="axis">Actual churn</div><div class="cell"><b>'+m.fn+'</b><small>False negatives</small></div><div class="cell good"><b>'+m.tp+'</b><small>True positives</small></div></div>';
}
function evalPage(){
 let m=run.metrics,max=Math.max(...run.model.w.map(Math.abs));
 return head('Model evaluation','Inspect held-out classification performance.','<button class="button" id="retrain">Retrain model</button>')+
 '<div class="metric-grid">'+metric('Accuracy',metricPct(m.accuracy),'Correct test predictions','✓')+metric('Precision',metricPct(m.precision),'Churn predictions that are correct','◎')+metric('Recall',metricPct(m.recall),'Actual churn cases detected','⌁')+metric('F1 score',metricPct(m.f1),'Balance of precision and recall','▤')+'</div>'+
 '<div class="two-col"><section class="card"><h2>Confusion matrix</h2><p class="caption">Four held-out fictional customers only.</p>'+confusion(m)+'</section><section class="card"><h2>Standardized feature weights</h2><p class="caption">Magnitude of learned log-odds weight; not causal evidence.</p>'+F.map((f,j)=>bar(f.label,Math.abs(run.model.w[j])/max*100,(run.model.w[j]>0?'+':'')+run.model.w[j].toFixed(3),run.model.w[j]>0)).join('')+'</section></div>'+
 '<div class="card section"><h2>Held-out predictions</h2>'+table(['Customer','Actual','Churn probability','Predicted','Result'],m.points.map(r=>[r.name,pill(r.churn),pct(r.prob),pill(r.pred),'<span class="pill '+(r.pred!==r.churn?'risk':'')+'">'+(r.pred===r.churn?'Correct':(r.churn===0?'False positive':'False negative'))+'</span>']))+'</div>'+
 '<div class="two-col"><section class="card"><h2>Model configuration</h2>'+line('Algorithm','Logistic regression')+line('Training method','Gradient descent')+line('Epochs',M.epochs.toLocaleString())+line('Learning rate',M.rate)+line('L2 penalty',M.lambda)+line('Threshold','0.50')+'</section><section class="card"><h2>How to interpret results</h2><p>Accuracy = (TP + TN) / total.</p><p>Precision = TP / (TP + FP).</p><p>Recall = TP / (TP + FN).</p><p>F1 = harmonic mean of precision and recall.</p><p>False positive: a staying customer is incorrectly predicted to churn.</p></section></div>'+notice('Small synthetic test set','The test contains only four fictional profiles. Report the measured metrics as educational demonstration results, not evidence of reliable real-world accuracy.',true);
}
function report(){
 let m=run.metrics;
 return head('Internship project report','Customer Churn Prediction System using Machine Learning.','<button class="button" id="print-report">Print / save PDF</button>')+
 '<article class="card report"><h2>Abstract</h2><p>RetainIQ is a browser-based machine learning demonstration that estimates whether a subscription customer may churn. It uses a logistic regression classifier fitted on 16 of 20 fictional customer records and evaluated on four held-out records. The project provides probability predictions, customer ranking, what-if scenarios and evaluation metrics.</p><h2>Problem statement</h2><p>Subscription businesses may wish to understand which patterns are associated with cancellation. RetainIQ explores a reproducible classification workflow using tenure, monthly bill, support tickets, late payments and contract type.</p><h2>Objectives</h2><ul><li>Train a binary classification model using five numeric features.</li><li>Display a probability estimate and a churn or stay class.</li><li>Evaluate on records excluded from training and explain incorrect predictions.</li><li>Provide interactive data browsing and CSV export.</li></ul><h2>System architecture</h2><div class="pipeline"><div class="pipe">Dataset<small>20 fictional labeled records</small></div><div class="pipe">Preprocessing<small>Fixed split and training-only scaling</small></div><div class="pipe">ML training<small>Logistic regression, gradient descent</small></div><div class="pipe">Prediction<small>Probability, class, evaluation</small></div></div><h2>Technology stack</h2><p>HTML, CSS, JavaScript and SVG charts. No external library, API key, database or server is needed. Data and model operate inside the browser.</p><h2>Methodology</h2><p>Binary labels: 1 for churn and 0 for stay. The 80/20 split contains 16 training and four testing rows. The training features are standardized by training means and standard deviations. Logistic regression learns an intercept and five weights using '+M.epochs+' gradient-descent epochs, learning rate '+M.rate+' and L2 regularization '+M.lambda+'. Test examples are excluded from fitting. The fitted score is converted to a probability by the sigmoid function and classified at 0.50.</p><div class="formula">z = b₀ + b₁×tenure + b₂×bill + b₃×tickets + b₄×late + b₅×monthly\np = 1 / (1 + exp(-z))\nPredicted churn = 1 if p ≥ 0.5; otherwise 0\n\nIntercept: '+run.model.intercept.toFixed(5)+'\n'+F.map((f,j)=>f.label+': '+run.model.coef[j].toFixed(5)).join('\n')+'</div><h2>Evaluation</h2>'+table(['Metric','Value'],[['Accuracy',metricPct(m.accuracy)],['Precision',metricPct(m.precision)],['Recall',metricPct(m.recall)],['F1',metricPct(m.f1)],['Confusion matrix','TN '+m.tn+' / FP '+m.fp+' / FN '+m.fn+' / TP '+m.tp]])+'<p>These values are measured only on four fictional held-out examples. Incorrect predictions reveal limitations in the classifier. The model has not been tested on real-world customer data.</p><h2>Limitations and future scope</h2><p>The dataset is small, manually labeled and fictional, probabilities are not calibrated, and feature associations do not establish causal effects. Improve with consented anonymized customer data, larger independent validation sets, calibration, fairness assessment and model comparison. Do not use this demonstration for real customer decisions.</p><h2>How to run</h2><p>Download the source ZIP and extract it. Open index.html in a modern browser. There are no internet dependencies.</p></article>';
}
const qas=[
['What is the title and goal of the project?','RetainIQ — Customer Churn Prediction System. It estimates the probability that a subscription customer may cancel.'],
['What does churn mean?','Churn means a customer stops or cancels the service. Stay means the customer continues.'],
['Which machine learning algorithm did you use?','Logistic regression, trained with gradient descent and a small L2 penalty.'],
['Why logistic regression instead of linear regression?','Our target has two classes, churn or stay. Logistic regression converts a learned score into a probability between zero and one.'],
['What is the dataset?','There are 20 named fictional customers, 10 female and 10 male customers, with 10 churn and 10 stay labels. No real customer data was collected.'],
['What are the input features?','Tenure in months, monthly bill, number of support tickets, number of late payments and monthly or annual contract.'],
['What is the target?','The binary churn label, 1 means churn and 0 means stay.'],
['How do you split the dataset?','16 records train the model and 4 are held out for independent demonstration testing.'],
['What is the sigmoid function?','It transforms any real-valued model score into a value between zero and one.'],
['How does the model classify?','If predicted probability is at least 0.50, the predicted class is churn; otherwise stay.'],
['Why standardize features?','The inputs have different units and ranges. Standardization uses training-set means and standard deviations to help optimization.'],
['What is gradient descent?','An iterative method that adjusts model parameters to reduce training loss.'],
['What is L2 regularization?','A penalty on large weights that can reduce overfitting.'],
['What is a confusion matrix?','A table comparing actual and predicted classes: true positive, true negative, false positive and false negative.'],
['What were the test results?','Accuracy 75%, precision 66.7%, recall 100%, F1 80%. This means three out of four fictional held-out records were correct.'],
['What is a false positive?','The model predicts churn, but the actual fictional label is stay. Nisha Rana is our example.'],
['What is what-if analysis?','Change one input and compare model probabilities while keeping all other inputs fixed. It does not prove causation.'],
['What technologies did you use?','HTML, CSS and JavaScript. The model is fitted and executed in browser memory.'],
['Does the model use customer names or gender?','No. They are fictional display labels, not model inputs.'],
['Is the model ready for business use?','No. It is a synthetic educational demonstration, not a validated real-world prediction tool.'],
['How can you improve the project?','Use appropriately consented anonymized data, larger independent testing, calibration, alternative models and fairness evaluation.']
];
function viva(){return head('Viva preparation','Learn the project through concise questions and answers.','<button class="button secondary" id="expand">Expand all</button>')+
 notice('60-second introduction','My project is RetainIQ, a Customer Churn Prediction System using logistic regression. The objective is to estimate the probability of a fictional customer cancelling a subscription from five service indicators. The dataset contains 20 synthetic records, with 16 for training and 4 for testing. The model uses gradient descent and a sigmoid function to predict a probability, then classifies it as churn or stay. The application also includes a confusion matrix, model metrics, what-if analysis and CSV exports. It is an educational demonstration, not a real customer decision system.')+
 qas.map(([q,a])=>'<details class="question"><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
}
function render(){
 const h=location.hash.slice(1);active=names[h]?h:'overview';$('breadcrumb').textContent=names[active];document.querySelectorAll('nav a[data-page]').forEach(a=>{a.classList.toggle('active',a.dataset.page===active);a.setAttribute('aria-current',a.dataset.page===active?'page':'false')});
 $('content').innerHTML=({overview,predict:predictPage,customers,dataset,evaluation:evalPage,report,viva})[active]();bind();window.scrollTo(0,0);
}
function submit(e){
 e.preventDefault();const row=Object.fromEntries(F.map(f=>[f.key,Number($('num-'+f.key).value)]));
 if(F.some(f=>$('num-'+f.key).value==='')||!M.validate(row)){toast('Please enter valid values within each range.');return}
 inputs={...row};last={input:row,p:run.model.probability(row),name:selected?.name||null};history.push(last);
 $('result').innerHTML=resultView();$('recommendations').innerHTML=recommendationView();$('whatif').innerHTML=whatIfView();toast('Prediction calculated');
}
function bind(){
 if(active==='predict'){
  F.forEach(f=>{let num=$('num-'+f.key);if(f.key!=='monthly'){let range=$('range-'+f.key);range.addEventListener('input',()=>num.value=range.value);num.addEventListener('input',()=>{if(num.value!==''&&Number.isFinite(+num.value))range.value=num.value})}});
  $('predict-form').onsubmit=submit;
  $('reset').onclick=()=>{selected=null;last=null;inputs=Object.fromEntries(F.map(f=>[f.key,f.default]));render()};
  $('low-preset').onclick=()=>{selected=null;last=null;inputs={tenure:36,bill:499,tickets:0,late:0,monthly:0};render()};
  $('high-preset').onclick=()=>{selected=null;last=null;inputs={tenure:5,bill:1499,tickets:5,late:2,monthly:1};render()};
 }
 if(active==='customers'){
  $('risk-filter').onchange=e=>{filter=e.target.value;render()};
  document.querySelectorAll('.load-profile').forEach(b=>b.onclick=()=>{selected=D.find(r=>r.id===b.dataset.id);inputs=Object.fromEntries(F.map(f=>[f.key,selected[f.key]]));last={input:{...inputs},p:run.model.probability(inputs),name:selected.name};history.push(last);location.hash='predict'});
  $('export-predictions').onclick=()=>csv('retainiq_predictions.csv',['rank','id','name','gender','tenure_months','monthly_bill_inr','support_tickets','late_payments','contract','actual_churn','probability_percent','predicted_churn','split'],M.ranking(D,run.model).map((r,i)=>[i+1,r.id,r.name,r.gender,r.tenure,r.bill,r.tickets,r.late,contract(r.monthly),r.churn,(r.prob*100).toFixed(4),r.pred,r.split]));
 }
 if(active==='dataset'){$('search').value=query;$('search').oninput=e=>{query=e.target.value;$('dataset-table').innerHTML=datasetTable()};$('export-dataset').onclick=()=>csv('retainiq_dataset.csv',['id','name','gender','tenure_months','monthly_bill_inr','support_tickets','late_payments','monthly_contract','churn','split'],D.map(r=>[r.id,r.name,r.gender,r.tenure,r.bill,r.tickets,r.late,r.monthly,r.churn,r.split]))}
 if(active==='evaluation')$('retrain').onclick=()=>{run=M.train(D);history=[];last=null;selected=null;render();toast('Retrained on the same 16 records')};
 if(active==='report')$('print-report').onclick=()=>window.print();
 if(active==='viva')$('expand').onclick=()=>{const ds=[...document.querySelectorAll('details.question')],open=ds.some(x=>!x.open);ds.forEach(x=>x.open=open);$('expand').textContent=open?'Collapse all':'Expand all'};
 if(active==='overview'&&history.length){$('clear-history').onclick=()=>{history=[];render()};$('export-history').onclick=()=>csv('retainiq_session.csv',['customer',...F.map(f=>f.key),'probability_percent','predicted_churn'],history.map(r=>[r.name||'anonymous',...F.map(f=>r.input[f.key]),(r.p*100).toFixed(4),r.p>=.5?1:0]))}
}
$('download-source').onclick=()=>{if(location.protocol==='file:'){toast('You already have the extracted source.');return;}let a=document.createElement('a');a.href='retainiq-source.zip';a.download='retainiq-source.zip';a.click()};
window.addEventListener('hashchange',render);render();
