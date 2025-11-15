import React, { useState, useEffect, useRef } from 'react';

const translations = {
  fr: {app: 'Food Cal', sub: 'Nutrition IA', profile: 'Profil', today: "Aujourd'hui", noMeals: 'Aucun repas', analyzing: 'Analyse...', takePhoto: 'Prendre une photo', yourProfile: 'Ton profil', sex: 'Sexe', male: 'Homme', female: 'Femme', age: 'Âge (ans)', weight: 'Poids (kg)', height: 'Taille (cm)', goal: 'Objectif', lose: 'Perdre 1kg', maintain: 'Maintenir', gain: 'Prendre 1kg', duration: 'Durée', week: 'semaine', weeks: 'semaines', fast: 'rapide', slow: 'lent', cancel: 'Annuler', calculate: 'Calculer', validation: 'Validation', autoCalc: 'Calculs auto', bmr: 'Métabolisme base', tdee: 'Dépense totale', adjustment: 'Ajustement', perDay: 'jour', yourGoals: 'Tes objectifs', editable: '(modifiables)', calories: 'Calories', protein: 'Protéines', carbs: 'Glucides', fat: 'Lipides', back: 'Retour', validate: 'Valider', in: 'en', loseIn: 'Perdre 1kg en', gainIn: 'Prendre 1kg en', fillFields: 'Remplis tous les champs !'},
  ar: {app: 'Food Cal', sub: 'التغذية بالذكاء', profile: 'الملف', today: 'اليوم', noMeals: 'لا توجد وجبات', analyzing: 'جاري التحليل...', takePhoto: 'التقط صورة', yourProfile: 'ملفك', sex: 'الجنس', male: 'رجل', female: 'امرأة', age: 'العمر', weight: 'الوزن (كجم)', height: 'الطول (سم)', goal: 'الهدف', lose: 'فقدان 1كجم', maintain: 'المحافظة', gain: 'اكتساب 1كجم', duration: 'المدة', week: 'أسبوع', weeks: 'أسابيع', fast: 'سريع', slow: 'بطيء', cancel: 'إلغاء', calculate: 'حساب', validation: 'التحقق', autoCalc: 'الحسابات', bmr: 'الأيض الأساسي', tdee: 'الإنفاق', adjustment: 'التعديل', perDay: 'يوم', yourGoals: 'أهدافك', editable: '(قابلة للتعديل)', calories: 'السعرات', protein: 'البروتين', carbs: 'الكربوهيدرات', fat: 'الدهون', back: 'رجوع', validate: 'تأكيد', in: 'في', loseIn: 'فقدان 1كجم في', gainIn: 'اكتساب 1كجم في', fillFields: 'املأ الحقول!'},
  en: {app: 'Food Cal', sub: 'AI Nutrition', profile: 'Profile', today: 'Today', noMeals: 'No meals', analyzing: 'Analyzing...', takePhoto: 'Take photo', yourProfile: 'Your profile', sex: 'Sex', male: 'Male', female: 'Female', age: 'Age (years)', weight: 'Weight (kg)', height: 'Height (cm)', goal: 'Goal', lose: 'Lose 1kg', maintain: 'Maintain', gain: 'Gain 1kg', duration: 'Duration', week: 'week', weeks: 'weeks', fast: 'fast', slow: 'slow', cancel: 'Cancel', calculate: 'Calculate', validation: 'Validation', autoCalc: 'Auto calc', bmr: 'Basal rate', tdee: 'Total expenditure', adjustment: 'Adjustment', perDay: 'day', yourGoals: 'Your goals', editable: '(editable)', calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', back: 'Back', validate: 'Validate', in: 'in', loseIn: 'Lose 1kg in', gainIn: 'Gain 1kg in', fillFields: 'Fill all fields!'}
};

const Logo = ({s=48}) => <svg width={s} height={s} viewBox="0 0 100 100" style={{borderRadius:'12px',boxShadow:'0 4px 6px rgba(0,0,0,0.1)'}}><defs><linearGradient id="g"><stop offset="0%" stopColor="#4f46e5"/><stop offset="100%" stopColor="#7c3aed"/></linearGradient></defs><rect width="100" height="100" rx="20" fill="url(#g)"/><path d="M50 25L35 40L50 55L65 40ZM50 45L35 60L50 75L65 60Z" fill="#fbbf24"/><circle cx="50" cy="35" r="8" fill="#ef4444"/></svg>;

export default function FoodCal() {
  const [lang, setLang] = useState('fr');
  const [prof, setProf] = useState(null);
  const [modal, setModal] = useState(false);
  const [step, setStep] = useState(1);
  const [goalConfirmed, setGoalConfirmed] = useState(false);
  const [form, setForm] = useState({age:'',weight:'',height:'',gender:'male',goal:'maintain',weeks:'1'});
  const [calc, setCalc] = useState(null);
  const [eGoals, setEGoals] = useState({calories:2000,protein:150,carbs:250,fat:65});
  const [goals, setGoals] = useState({calories:2000,protein:150,carbs:250,fat:65});
  const [meals, setMeals] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [load, setLoad] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const fileRef = useRef(null);
  const t = translations[lang];

  useEffect(() => {loadData();}, [date]);
  useEffect(() => {if(!prof && !load){setModal(true);setStep(1);setGoalConfirmed(false);}}, [prof,load]);

  const loadData = async () => {
    setLoad(true);
    try {
      const l = await window.storage.get('language');
      if(l) setLang(l.value);
      const p = await window.storage.get('profile');
      if(p){const pf=JSON.parse(p.value);setProf(pf);setForm(pf);}
      const g = await window.storage.get('goals');
      if(g){const sg=JSON.parse(g.value);setGoals(sg);setEGoals(sg);}
      const m = await window.storage.get(`meals-${date}`);
      setMeals(m?JSON.parse(m.value):[]);
    }catch(e){setMeals([]);}
    setLoad(false);
  };

  const changeLang = async (nl) => {
    setLang(nl);
    try{await window.storage.set('language',nl);}catch(e){}
  };

  const calculate = (f) => {
    const {age,weight,height,gender,goal,weeks} = f;
    let bmr = gender==='male'?(10*weight)+(6.25*height)-(5*age)+5:(10*weight)+(6.25*height)-(5*age)-161;
    let tdee = bmr*1.55;
    let cal = tdee;
    let adj = 0;
    if(goal!=='maintain'){
      adj = Math.round(7700/(parseInt(weeks)*7));
      cal = goal==='lose'?tdee-adj:tdee+adj;
    }
    cal = Math.round(cal);
    const protein = Math.round(weight*2);
    const fat = Math.round((cal*0.27)/9);
    const carbs = Math.round((cal-(protein*4)-(fat*9))/4);
    return {calories:cal,protein,carbs,fat,bmr:Math.round(bmr),tdee:Math.round(tdee),adj};
  };

  const validate = () => {
    if(!form.age||!form.weight||!form.height){alert(t.fillFields);return;}
    const p = {age:parseInt(form.age),weight:parseFloat(form.weight),height:parseFloat(form.height),gender:form.gender,goal:form.goal,weeks:form.weeks};
    const calculated = calculate(p);
    setCalc(calculated);
    setEGoals({calories:calculated.calories,protein:calculated.protein,carbs:calculated.carbs,fat:calculated.fat});
    setStep(2);
  };

  const save = async () => {
    const p = {age:parseInt(form.age),weight:parseFloat(form.weight),height:parseFloat(form.height),gender:form.gender,goal:form.goal,weeks:form.weeks};
    try{
      await window.storage.set('profile',JSON.stringify(p));
      await window.storage.set('goals',JSON.stringify(eGoals));
      setProf(p);
      setGoals(eGoals);
      setModal(false);
      setStep(1);
    }catch(e){alert('Error');}
  };

  const analyze = async (file) => {
    setAnalyzing(true);
    try{
      const b64 = await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(file);});
      const resp = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          messages:[{role:"user",content:[
            {type:"image",source:{type:"base64",media_type:file.type,data:b64}},
            {type:"text",text:'Analyze food, respond JSON only: {"name":"dish","calories":int,"protein":int,"carbs":int,"fat":int,"fiber":int}'}
          ]}]
        })
      });
      const data = await resp.json();
      let txt = data.content.filter(i=>i.type==="text").map(i=>i.text).join("").replace(/```json\n?/g,'').replace(/```\n?/g,'').trim();
      const res = JSON.parse(txt);
      if(res.calories>0){
        const newM = {...res,id:Date.now(),time:new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),photo:true};
        const upd = [...meals,newM];
        setMeals(upd);
        await window.storage.set(`meals-${date}`,JSON.stringify(upd));
      }else alert("No food");
    }catch(e){alert("Error");}
    setAnalyzing(false);
  };

  const del = async (id) => {
    const upd = meals.filter(m=>m.id!==id);
    setMeals(upd);
    try{upd.length>0?await window.storage.set(`meals-${date}`,JSON.stringify(upd)):await window.storage.delete(`meals-${date}`);}catch(e){}
  };

  const tots = {calories:meals.reduce((s,m)=>s+m.calories,0),protein:meals.reduce((s,m)=>s+(m.protein||0),0),carbs:meals.reduce((s,m)=>s+(m.carbs||0),0),fat:meals.reduce((s,m)=>s+(m.fat||0),0)};
  const today = date===new Date().toISOString().split('T')[0];
  const goalTxt = (g,w) => {
    const wTxt = w==='1'?`1 ${t.week}`:`${w} ${t.weeks}`;
    return g==='lose'?`${t.loseIn} ${wTxt}`:g==='gain'?`${t.gainIn} ${wTxt}`:t.maintain;
  };
  const rtl = lang==='ar';

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4" dir={rtl?'rtl':'ltr'}>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Logo s={56}/>
              <div><h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{t.app}</h1><p className="text-gray-500 text-sm">{t.sub}</p></div>
            </div>
            <div className="flex gap-2">
              <select value={lang} onChange={(e)=>changeLang(e.target.value)} className="px-3 py-2 bg-gray-100 rounded-xl text-sm font-semibold">
                <option value="fr">🇫🇷</option>
                <option value="ar">🇸🇦</option>
                <option value="en">🇬🇧</option>
              </select>
              <button onClick={()=>{setModal(true);setStep(1);}} className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-xl hover:shadow-lg">
                👤 {t.profile}
              </button>
            </div>
          </div>

          {prof && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl mb-4">
              <div className="font-semibold text-gray-800">{goalTxt(prof.goal,prof.weeks)}</div>
              <div className="text-sm text-gray-600">{prof.weight}kg • {prof.height}cm • {prof.age}ans</div>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <span className="text-indigo-600">📅</span>
            <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} className="flex-1 px-4 py-2 border-2 border-indigo-200 rounded-xl focus:outline-none focus:border-indigo-600"/>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {k:'calories',l:t.calories,c:'orange',u:'cal'},
              {k:'protein',l:t.protein,c:'pink',u:'g'},
              {k:'carbs',l:t.carbs,c:'yellow',u:'g'},
              {k:'fat',l:t.fat,c:'blue',u:'g'}
            ].map(({k,l,c,u})=>(
              <div key={k} className={`bg-gradient-to-br from-${c}-50 to-${c}-100 p-4 rounded-2xl`}>
                <div className="text-sm text-gray-600 mb-2">{l}</div>
                <div className={`text-2xl font-bold text-${c}-700`}>{tots[k]}{u}</div>
                <div className="text-xs text-gray-600">/ {goals[k]}{u}</div>
                <div className={`w-full bg-${c}-200 h-2 rounded-full mt-2`}>
                  <div className={`bg-gradient-to-r from-${c}-500 to-${c}-600 h-2 rounded-full`} style={{width:`${Math.min((tots[k]/goals[k])*100,100)}%`}}/>
                </div>
              </div>
            ))}
          </div>
        </div>

        {today && (
          <div className="mb-6">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={(e)=>e.target.files?.[0]&&analyze(e.target.files[0])} className="hidden"/>
            <button onClick={()=>fileRef.current?.click()} disabled={analyzing} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-2xl hover:shadow-xl flex items-center justify-center gap-3 font-semibold text-lg disabled:opacity-50">
              {analyzing?<>{t.analyzing}</>:<>📸 {t.takePhoto}</>}
            </button>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-2xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">{today?t.today:new Date(date+'T12:00').toLocaleDateString()}</h2>
          {load?<div className="text-center py-8">{t.analyzing}</div>:meals.length===0?<div className="text-center text-gray-500 py-12">{t.noMeals}</div>:(
            <div className="space-y-3">
              {meals.map(m=>(
                <div key={m.id} className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl">
                  <div className="flex justify-between mb-3">
                    <div><div className="font-semibold text-gray-800">{m.name}</div><div className="text-sm text-gray-500">{m.time}</div></div>
                    <button onClick={()=>del(m.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">✕</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white px-3 py-2 rounded-xl"><span className="font-bold text-sm">{m.calories} cal</span></div>
                    <div className="bg-white px-3 py-2 rounded-xl"><span className="font-bold text-sm">{m.protein}g</span></div>
                    <div className="bg-white px-3 py-2 rounded-xl"><span className="font-bold text-sm">{m.carbs}g</span></div>
                    <div className="bg-white px-3 py-2 rounded-xl"><span className="font-bold text-sm">{m.fat}g</span></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            {step===1?(
              <>
                <h2 className="text-2xl font-bold mb-4">{t.yourProfile}</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">{t.sex}</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['male','female'].map(g=>(
                        <button key={g} onClick={()=>setForm({...form,gender:g})} className={`py-3 rounded-xl font-semibold ${form.gender===g?'bg-indigo-600 text-white':'bg-gray-100'}`}>
                          {g==='male'?`👨 ${t.male}`:` 👩 ${t.female}`}
                        </button>
                      ))}
                    </div>
                  </div>
                  {[{k:'age',l:t.age,p:'25'},{k:'weight',l:t.weight,p:'70'},{k:'height',l:t.height,p:'175'}].map(({k,l,p})=>(
                    <div key={k}>
                      <label className="block text-sm font-semibold mb-2">{l}</label>
                      <input type="number" step={k==='weight'?'0.1':'1'} value={form[k]} onChange={(e)=>setForm({...form,[k]:e.target.value})} placeholder={p} className="w-full px-4 py-3 border-2 rounded-xl focus:border-indigo-600"/>
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-semibold mb-2">{t.goal}</label>
                    {[{k:'lose',l:`📉 ${t.lose}`},{k:'maintain',l:`➖ ${t.maintain}`},{k:'gain',l:`📈 ${t.gain}`}].map(({k,l})=>(
                      <button key={k} onClick={()=>{setForm({...form,goal:k});setGoalConfirmed(false);}} className={`w-full p-3 rounded-xl font-semibold mb-2 ${form.goal===k?'bg-indigo-600 text-white':'bg-gray-100'}`}>{l}</button>
                    ))}
                  </div>
                  {form.goal!=='maintain'&&(
                    <div>
                      <label className="block text-sm font-semibold mb-2">{t.duration}</label>
                      <select value={form.weeks} onChange={(e)=>setForm({...form,weeks:e.target.value})} className="w-full px-4 py-3 border-2 rounded-xl">
                        <option value="1">1 {t.week} ({t.fast})</option>
                        <option value="2">2 {t.weeks}</option>
                        <option value="4">4 {t.weeks} ({t.slow})</option>
                        <option value="8">8 {t.weeks}</option>
                      </select>
                    </div>
                  )}
                  {form.goal!=='maintain'&&(
                    <div className="bg-orange-50 border-2 border-orange-200 p-4 rounded-2xl">
                      <div className="font-semibold text-orange-800 mb-2">⚠️ {lang==='fr'?'Confirme ton objectif':lang==='ar'?'أكد هدفك':'Confirm your goal'}</div>
                      <div className="text-sm text-orange-700 mb-3">{goalTxt(form.goal,form.weeks)}</div>
                      <button onClick={()=>setGoalConfirmed(true)} className={`w-full py-3 rounded-xl font-semibold ${goalConfirmed?'bg-green-600 text-white':'bg-orange-500 text-white hover:bg-orange-600'}`}>
                        {goalConfirmed?'✅ '+t.validate:'👉 '+t.validate}
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex gap-3 mt-6">
                  {prof&&<button onClick={()=>setModal(false)} className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold">{t.cancel}</button>}
                  <button onClick={validate} className={`${prof?'flex-1':'w-full'} bg-indigo-600 text-white py-3 rounded-xl font-semibold`}>{t.calculate}</button>
                </div>
              </>
            ):(
              <>
                <h2 className="text-2xl font-bold mb-4">✅ {t.validation}</h2>
                <div className="bg-indigo-50 p-4 rounded-2xl mb-4">
                  <div className="font-semibold mb-2">{t.yourProfile}</div>
                  <div className="text-sm">👤 {form.gender==='male'?t.male:t.female}, {form.age}ans</div>
                  <div className="text-sm">⚖️ {form.weight}kg, {form.height}cm</div>
                  <div className="text-sm mt-2">🎯 {goalTxt(form.goal,form.weeks)}</div>
                </div>
                <div className="bg-green-50 p-4 rounded-2xl mb-4">
                  <div className="font-semibold mb-2">📊 {t.autoCalc}</div>
                  <div className="text-sm">{t.bmr}: {calc.bmr} cal/{t.perDay}</div>
                  <div className="text-sm">{t.tdee}: {calc.tdee} cal/{t.perDay}</div>
                  {form.goal!=='maintain'&&<div className="text-sm font-semibold text-green-700 mt-2">{t.adjustment}: {form.goal==='lose'?'-':'+'}{calc.adj} cal/{t.perDay}</div>}
                </div>
                <div className="bg-yellow-50 p-4 rounded-2xl mb-4">
                  <div className="font-semibold mb-3">🍽️ {t.yourGoals} {t.editable}</div>
                  <div className="space-y-3">
                    {[
                      {k:'calories',l:`🔥 ${t.calories}`,u:'cal'},
                      {k:'protein',l:`🥩 ${t.protein}`,u:'g'},
                      {k:'carbs',l:`🌾 ${t.carbs}`,u:'g'},
                      {k:'fat',l:`💧 ${t.fat}`,u:'g'}
                    ].map(({k,l,u})=>(
                      <div key={k}>
                        <label className="block text-xs font-semibold mb-1">{l}</label>
                        <input type="number" value={eGoals[k]} onChange={(e)=>setEGoals({...eGoals,[k]:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border-2 rounded-xl focus:border-indigo-600 font-semibold"/>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={()=>setStep(1)} className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold">{t.back}</button>
                  <button onClick={save} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold">✅ {t.validate}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}