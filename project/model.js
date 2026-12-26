/* Logistic regression fitted from training examples using gradient descent and L2 regularization. */
(function(g){
const features=[
 {key:'tenure',label:'Tenure',unit:'months',min:1,max:72,step:1,default:18,desc:'How long the subscriber has used the service.'},
 {key:'bill',label:'Monthly bill',unit:'₹ / month',min:199,max:2499,step:1,default:1099,desc:'Amount billed each month.'},
 {key:'tickets',label:'Support tickets',unit:'last 90 days',min:0,max:12,step:1,default:3,desc:'Number of reported service issues in 90 days.'},
 {key:'late',label:'Late payments',unit:'last 90 days',min:0,max:3,step:1,default:1,desc:'Number of overdue monthly bills in 90 days.'},
 {key:'monthly',label:'Contract',unit:'',min:0,max:1,step:1,default:1,desc:'Monthly (1) or annual (0) contract.'}
];
const sig=z=>1/(1+Math.exp(-Math.max(-35,Math.min(35,z))));
const threshold=.5, epochs=1500, rate=.08, lambda=.02;
function fit(train){
 const means=features.map(f=>train.reduce((s,r)=>s+r[f.key],0)/train.length);
 const stds=features.map((f,j)=>Math.sqrt(train.reduce((s,r)=>s+(r[f.key]-means[j])**2,0)/train.length)||1);
 const inputs=train.map(r=>features.map((f,j)=>(r[f.key]-means[j])/stds[j]));
 let w=features.map(()=>0),b=0;
 for(let t=0;t<epochs;t++){
  let db=0,dw=w.map(()=>0);
  for(let i=0;i<train.length;i++){
   let err=sig(b+inputs[i].reduce((s,x,j)=>s+x*w[j],0))-train[i].churn;
   db+=err;dw=dw.map((v,j)=>v+err*inputs[i][j]);
  }
  b-=rate*db/train.length;w=w.map((x,j)=>x-rate*(dw[j]/train.length+lambda*x));
 }
 const coef=w.map((v,j)=>v/stds[j]),intercept=b-coef.reduce((s,v,j)=>s+v*means[j],0);
 const probability=row=>sig(intercept+features.reduce((s,f,j)=>s+coef[j]*row[f.key],0));
 return {means,stds,w,b,coef,intercept,probability,predict:r=>probability(r)>=threshold?1:0};
}
function evaluate(model,rows){
 let tp=0,tn=0,fp=0,fn=0;
 const points=rows.map(r=>{
  const p=model.probability(r),pred=p>=threshold?1:0;
  if(r.churn===1&&pred===1)tp++;else if(r.churn===0&&pred===0)tn++;else if(r.churn===0&&pred===1)fp++;else fn++;
  return {...r,prob:p,pred};
 });
 const safe=(n,d)=>d?n/d:0;
 const precision=safe(tp,tp+fp),recall=safe(tp,tp+fn);
 return {tp,tn,fp,fn,accuracy:safe(tp+tn,rows.length),precision,recall,f1:safe(2*precision*recall,precision+recall),points};
}
function train(data=g.RetainData||(typeof module!=='undefined'?require('./data.js'):[])){
 const tr=data.filter(r=>r.split==='Train'),te=data.filter(r=>r.split==='Test'),model=fit(tr);
 return {data,tr,te,model,metrics:evaluate(model,te)};
}
function validate(row){return features.every(f=>Number.isFinite(row[f.key])&&row[f.key]>=f.min&&row[f.key]<=f.max&&Number.isInteger(row[f.key]));}
function ranking(data,model){return data.map(r=>({...r,prob:model.probability(r),pred:model.predict(r)})).sort((a,b)=>a.prob-b.prob)}
g.RetainML={features,fit,evaluate,train,validate,ranking,threshold,epochs,rate,lambda};
if(typeof module!=='undefined')module.exports=g.RetainML;
})(typeof window!=='undefined'?window:globalThis);
