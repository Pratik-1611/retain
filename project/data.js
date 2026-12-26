/* Fictional customer profiles; labels are manually assigned for an educational example.
 * Gender/name are display-only and never used as predictors. No real customer data. */
(function(g){
 const rows=[
 ['Aarav Desai','Male',60,499,0,0,0,0,'Train'],
 ['Ananya Shah','Female',48,699,0,0,0,0,'Train'],
 ['Rohan Patel','Male',36,899,1,0,0,0,'Train'],
 ['Meera Joshi','Female',42,999,1,0,0,0,'Test'],
 ['Dev Parmar','Male',24,599,0,1,0,0,'Train'],
 ['Riya Mehta','Female',18,799,1,0,1,0,'Train'],
 ['Krish Solanki','Male',30,1099,2,0,0,0,'Train'],
 ['Nisha Rana','Female',12,1099,3,1,1,0,'Test'],
 ['Vivaan Trivedi','Male',20,899,1,1,0,0,'Train'],
 ['Isha Vyas','Female',10,699,1,1,1,0,'Train'],
 ['Yash Bhatt','Male',15,1099,3,1,1,1,'Train'],
 ['Diya Shah','Female',8,999,4,2,1,1,'Train'],
 ['Arjun Patel','Male',5,1299,4,1,1,1,'Test'],
 ['Kavya Desai','Female',9,1399,3,2,1,1,'Train'],
 ['Ved Mehta','Male',4,1199,5,2,1,1,'Train'],
 ['Kiara Dave','Female',14,1499,2,2,1,1,'Test'],
 ['Dhruv Rana','Male',2,1699,6,3,1,1,'Train'],
 ['Myra Parmar','Female',6,1599,5,2,1,1,'Train'],
 ['Ishaan Shah','Male',3,1499,6,3,1,1,'Train'],
 ['Aditi Solanki','Female',1,1799,7,3,1,1,'Train']
 ];
 g.RetainData=rows.map((r,i)=>({id:'CUS-'+String(i+1).padStart(2,'0'),name:r[0],gender:r[1],tenure:r[2],bill:r[3],tickets:r[4],late:r[5],monthly:r[6],churn:r[7],split:r[8]}));
 if(typeof module!=='undefined')module.exports=g.RetainData;
})(typeof window!=='undefined'?window:globalThis);
