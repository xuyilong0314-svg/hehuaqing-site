import {ITEMS,PRODUCTS,esc,stageName,today,addDays,validDate,validStage,stageDays,stageSchedule,firstPlanDates,keepsFollowupSchedule} from './core.js?v=20261126-paper-entry-1';
import {paperEntryFields} from './paper-entry.js?v=20261201-form-guide-1';
import {formGuideButton,withFormGuide} from './form-guide.js?v=20261201-form-guide-1';
import {discomfortFields, followupReceipt, quickFollowupContext, readDiscomfort} from './followup.js?v=20261130-followup-1';

// Printed constants from the six-page A-form V1.1. Quantities/frequency stay blank.
export const PRODUCT_TABLE=Object.freeze([
 {element:'金',organs:'肺、大肠',name:'人参双茅饮',time:'07:00-09:00',unit:'袋'},
 {element:'木',organs:'肝、胆',name:'人参葛根饮',time:'17:00-19:00',unit:'袋'},
 {element:'火·必用',organs:'心、小肠',name:'黄精枸杞饮',time:'11:00-13:00',unit:'袋'},
 {element:'土',organs:'脾、胃',name:'陈皮四季饮',time:'07:00-09:00',unit:'袋'},
 {element:'水',organs:'肾、膀胱',name:'康美铁玛',time:'17:00-19:00',unit:'粒'},
 {element:'调和',name:'灵芝孢子油',time:'晨起、睡前',unit:'粒'}
].map(Object.freeze));
export const PRODUCT_PLAN_TIMES=Object.freeze(Object.fromEntries(PRODUCT_TABLE.map(p=>[p.name,p.time])));
export const productTemplate=name=>PRODUCT_TABLE.find(p=>p.name===name);
export function productElementLabel(product){
 const fixed=productTemplate(product.name);
 if((fixed?.element||product.element)==='火·必用')return '火 心 小肠';
 if(!fixed)return product.element||'';
 if(fixed.element==='调和')return '五脏调和';
 return fixed.element+' · '+fixed.organs;
}
export function productWithPlanTime(product,scope='plan'){
 const fixed=productTemplate(product.name);
 if(scope!=='plan'||!fixed)return {...product};
 const time=typeof product.time==='string'?product.time:fixed.time;
 return {...product,element:fixed.element,time:time.replace(/[—–]/g,'-')===fixed.time?fixed.time:time,unit:product.unit||fixed.unit};
}
export function paperPlanRows(rows=[]){
 return [...PRODUCT_TABLE.map(p=>productWithPlanTime(rows.find(r=>r.name===p.name)||{name:p.name,useStatus:'待填写'})),...rows.filter(p=>!productTemplate(p.name)).map(p=>({...p}))];
}
export function choiceGroup(label,name,value,options,{required=false,example=''}={}){
 const choices=options.map(option=>{
  const [v,l]=Array.isArray(option)?option:[option,option];
  return '<label><input type="radio" name="'+esc(name)+'" value="'+esc(v)+'"'+(v===value?' checked':'')+(required?' required':'')+'><span>'+esc(l)+'</span></label>';
 }).join('');
 return '<fieldset class="paper-choice"><legend>'+withFormGuide(label,example)+'</legend><div class="paper-options">'+choices+'</div></fieldset>';
}
export const AXIS_OPTIONS=['火扶正','土水固本','金木起势','待定'];
export function axisValues(value){
 const values=[...new Set((Array.isArray(value)?value:String(value??'').split(/[、,，]/)).map(x=>String(x).trim()).filter(Boolean))];
 return values.length>1?values.filter(x=>x!=='待定'):values;
}
export const readAxis=f=>axisValues(f.getAll('axis')).join('、');
export function axisChoices(value='待定',example=''){
 const selected=axisValues(value),options=[...new Set([...AXIS_OPTIONS,...selected])];
 return '<fieldset class="paper-choice"><legend>'+withFormGuide('本次主轴（可多选）',example)+'</legend><div class="paper-options">'+options.map(x=>'<label><input type="checkbox" name="axis" value="'+esc(x)+'"'+(selected.includes(x)?' checked':'')+'><span>'+esc(x)+'</span></label>').join('')+'</div></fieldset>';
}
export function syncAxisChoices(form,changed){
 if(!changed.checked)return;
 for(const input of form.querySelectorAll('input[name="axis"]')){
  if(input!==changed&&(changed.value==='待定'||input.value==='待定'))input.checked=false;
 }
}
export function shapeControls(t,field,example=()=> ''){
 const selected=t.elements||[...String(t.form||'')].filter(x=>['金','木','土','水'].includes(x));
 return '<fieldset class="paper-choice"><legend>'+withFormGuide('整体形态（可多选）',example('shape_elements','整体形态'))+'</legend><div class="paper-options">'+['金','木','土','水'].map(x=>'<label><input type="checkbox" name="shape_elements" value="'+x+'"'+(selected.includes(x)?' checked':'')+'><span>'+x+'</span></label>').join('')+'</div></fieldset>'+field('组合','form',t.form||'','text','maxlength="80" placeholder="按本次观察填写组合"')+'<div class="shape-presets"><span>常用组合</span>'+['金木','木土','土水'].map(x=>'<button type="button" class="btn tiny secondary" data-shape-combo="'+x+'">'+x+'</button>').join('')+example('shape_presets','常用组合')+'</div>';
}

export const FOUR_ACTIONS=[['diet','饮食有节'],['movement','运动有度'],['emotion','情志有恒'],['rest','起居有常']];
export const STAGE_FLOW={
 d1:{page:'A-01 / A-02',title:'首次观察与第一套方案',plan:'第一套产品方案 · 第1—7天',from:0,to:6,next:2,nextTitle:'第3天联系',execution:false},
 d3:{page:'A-03',title:'第3天反馈',next:6,nextTitle:'第7天复看',execution:true,previous:'第一套方案'},
 d7:{page:'A-04',title:'第7天跟进与第二套方案',plan:'第二套产品方案 · 第8—14天',from:7,to:13,next:13,nextTitle:'第14天复看',execution:true,previous:'第一套方案'},
 d14:{page:'A-05',title:'第14天跟进与第三套方案',plan:'第三套产品方案 · 第15—21天',from:14,to:20,next:20,nextTitle:'第21天总结',execution:true,previous:'第二套方案'},
 d21:{page:'A-06',title:'第21天复盘与后续服务',plan:'第四套产品方案 · 第22—28天',from:21,to:27,next:null,nextTitle:'下次约定',execution:true,previous:'第三套方案'}
};
export function stageFlow(stage){
 if(STAGE_FLOW[stage])return STAGE_FLOW[stage];
 if(!validStage(stage))return STAGE_FLOW.d21;
 const n=Number(stage.slice(1));
 return {page:'持续服务',title:'第'+n+'天回访与下一周安排',plan:'持续服务方案 · 第'+(n+1)+'—'+(n+7)+'天',from:n,to:n+6,next:n+6,nextTitle:'下次约定',execution:true,previous:'上次实际安排'};
}
export function readProductRows(f,scope='actual'){
 const prefix=scope==='plan'?'plan_product_':'product_';
 const indices=f.getAll(prefix+'index');
 if(scope==='plan')indices.sort((a,b)=>Number(a)-Number(b));
 return indices.map(i=>({name:String(f.get(prefix+'name_'+i)||''),time:String(f.get(prefix+'time_'+i)||''),amount:String(f.get(prefix+'amount_'+i)||''),unit:String(f.get(prefix+'unit_'+i)||''),perDay:String(f.get(prefix+'times_'+i)||''),note:String(f.get(prefix+'note_'+i)||''),useStatus:String(f.get(prefix+'status_'+i)||'待核对'),element:productTemplate(String(f.get(prefix+'name_'+i)||''))?.element||'',unused:['未使用','不安排'].includes(f.get(prefix+'status_'+i))}));
}
export function readWorkflow(f,stage,previous={},caseRecord){
 const flow=stageFlow(stage);
 const actions=Object.fromEntries(FOUR_ACTIONS.map(([key])=>[key,{agreed:f.has('action_agree_'+key),agreement:String(f.get('action_agreement_'+key)||''),frequency:String(f.get('action_frequency_'+key)||''),status:flow.execution?String(f.get('action_status_'+key)||'未核对'):'尚未开始',feedback:flow.execution?String(f.get('action_feedback_'+key)||''):''}]));
 const result={actions,observationNote:String(f.get('observationNote')||''),recordedBy:String(f.get('recordedBy')||''),photoStatus:String(f.get('photoStatus')||''),photoReference:String(f.get('photoReference')||'')};
 const discomfort=readDiscomfort(f);
 if(discomfort)result.discomfort=discomfort;
 if(flow.plan){const plan={...(previous.plan||{}),title:flow.plan};for(const key of ['basis','decision','startDate','endDate','note'])plan[key]=String(f.get('plan_'+key)||'');plan.products=readProductRows(f,'plan');
  const anchor=firstPlanDates(caseRecord,stage);
  if(anchor&&f.has('plan_date_anchor')){
   if(f.has('plan_custom_dates'))plan.manualDateAnchor=anchor.startDate;
   else delete plan.manualDateAnchor;
  }
  if(plan.startDate&&plan.endDate&&plan.startDate>plan.endDate)throw Error('方案结束日期不能早于开始日期。');result.plan=plan;}
 return result;
}
export const TONGUE_COMPARE_FIELDS=['光泽','力度','苔象完整度','整体形态'];
export function activeTongueReview(data={}){
 const stage=data.weekComparison?.reference;
 const comparison=data.weekComparison?.byStage?.[stage];
 return comparison&&validStage(stage)?{stage,on:comparison.on,ratings:comparison.ratings}:{stage:'d1',ratings:data.compare};
}
export const DETAIL_COLUMNS=['首次服务需求','当下体感','最希望记录或改善','目前具体怎样','过敏情况','在用药或产品','本人建档补充','本次记录人','光泽','力度','力度来源','苔象完整度','三判结果','整体形态','本次主轴','观察依据','方案名称','方案依据','方案处理','计划开始','计划结束','计划产品明细','方案补充','实际执行状态','日常行动执行','执行变化说明','实际产品明细',...FOUR_ACTIONS.flatMap(([,name])=>[name+'已约定',name+'具体约定',name+'频次',name+'执行情况',name+'反馈调整']),'本次处理','处理原因','联系方法','下次重点','生活体感变化','舌象变化','伙伴复盘','后续服务','建档记录同意','拍摄保存同意','本次舌象拍摄','手记照片编号','整体形态单项','光泽较首次','力度较首次','苔象完整度较首次','整体形态较首次','舌象回访对照','录入方式','纸上约定的下次日期','纸上记录的后续服务'];
const productText=rows=>(rows||[]).map(p=>[productElementLabel(p),p.name,p.useStatus||(p.unused?'未使用':''),p.time,p.amount,p.unit,p.perDay?'每日'+p.perDay+'次':'',p.note].filter(Boolean).join('；')).join('\n');
export function detailValues(c,o){const b=c.baseline||{},d=o.data||{},t=d.tongue||{},p=d.plan?{...d.plan,...firstPlanDates(c,o.stage,d.plan)}:{};
 const comparison=activeTongueReview(d);
 const followupTongue=comparison.stage==='d1'?'':[
  stageName(comparison.stage),comparison.on,...TONGUE_COMPARE_FIELDS.map((label,i)=>label+' '+(comparison.ratings?.[i]||'未评'))
 ].filter(Boolean).join(' · ');
 return [(b.needs||[]).join('、'),(b.feelings||[]).join('、'),b.wish,b.detail,b.allergy,b.meds,b.extra,d.recordedBy,t.gloss,t.strength,t.source,t.coating,t.yinyang,t.form,axisValues(t.axis).join('、'),d.observationNote,p.title,p.basis,p.decision,p.startDate,p.endDate,productText(p.products),p.note,d.usage,d.action,d.usageNote,productText(d.products),...FOUR_ACTIONS.flatMap(([key])=>{const a=d.actions?.[key]||{};return [a.agreed?'是':'未约定',a.agreement,a.frequency,a.status,a.feedback];}),d.handling,d.handlingReason,d.nextMethod,d.nextFocus,d.lifeChange,d.tongueChange,d.partnerReview,d.nextService,c.consent_record?'同意':'未同意',c.consent_photo?'同意':'未同意',d.photoStatus,d.photoReference,(t.elements||[]).join('、'),...[0,1,2,3].map(i=>d.compare?.[i]||'未评'),followupTongue,o.id?(d.entrySource==='paper'?'纸质补录':'电子录入'):'',d.paperNextDate,d.paperNextService].map(v=>v??'');}
export function syncActualDateFields(form){
 const actual=form.elements.actual_date,initial=actual?.dataset.initialDate;if(!initial||!actual.value)return;
 const delta=Math.round((Date.parse(actual.value)-Date.parse(initial))/86400000);if(!Number.isFinite(delta))return;
 for(const name of ['nextDate','plan_startDate','plan_endDate']){const input=form.elements[name];if(input?.dataset.initialDate&&!input.disabled&&!input.readOnly&&input.dataset.dateTouched!=='true')input.value=addDays(input.dataset.initialDate,delta);}
}
const PLAN_PRODUCT_VIEWS=[
 ['metal-wood','金木起势',['金','火·必用','木','调和']],
 ['earth-water','土水固本',['土','火·必用','水','调和']],
 ['all','全部产品',[]]
];
export function setPlanProductView(editor,view){
 const option=PLAN_PRODUCT_VIEWS.find(([key])=>key===view);
 const list=editor.querySelector('#plan-product-rows');
 if(!option||!list)return;
 const ranks=new Map(option[2].map((element,index)=>[element,index]));
 const rows=[...list.children].map(row=>({
  row,index:Number(row.dataset.index),rank:ranks.get(row.dataset.planElement)??ranks.size
 }));
 rows.sort((a,b)=>a.rank-b.rank||a.index-b.index);
 for(const {row,rank} of rows)row.hidden=Boolean(ranks.size&&row.dataset.planElement&&rank===ranks.size);
 list.append(...rows.map(({row})=>row));
 editor.dataset.planProductView=view;
 for(const control of (editor.closest('form')||editor).querySelectorAll('[data-plan-product-group]')){
  control.setAttribute('aria-pressed',String(control.dataset.planProductGroup===view));
 }
}
function planProductButtons(example=''){
 const buttons=PLAN_PRODUCT_VIEWS.map(([view,label])=>'<button type="button" class="btn tiny secondary" data-action="plan-product-view" data-plan-product-group="'+view+
  '" aria-pressed="'+(view==='all')+'" aria-controls="plan-product-rows">'+label+'</button>').join('');
 return '<div class="plan-product-buttons" role="group" aria-label="切换方案产品组">'+buttons+example+'</div>';
}
export function renderStageForm(c,o,stage,ctx,h){
 const flow=stageFlow(stage),d=o?.data||{},t=d.tongue||{},plan=d.plan||{},first=stage==='d1';
 const {ratingControls,productsHTML,icon}=h;
 const showExamples=ctx.isOwner;
 const followupGuideKeys={actual_date:'followup_date',quote:'followup_quote',plan_decision:'followup_plan_decision',save_options:'save_later_visit'};
 const example=(key,label,caption)=>showExamples
  ? formGuideButton(key,label,caption,first?key:(followupGuideKeys[key]||key))
  : '';
 const field=(label,name,value,type,attrs)=>h.field(label,name,value,type,attrs,example(name,label));
 const area=(label,name,value,placeholder)=>h.area(label,name,value,placeholder,example(name,label));
 const select=(label,name,value,options)=>h.select(label,name,value,options,example(name,label));
 const optionGroup=(label,name,value,options,settings)=>choiceGroup(label,name,value,options,{...settings,example:example(name,label)});
 const quick=stage==='d3';
 const actual=o?.actual_date||today(),day=Number(stage.slice(1)),nextDay=stageDays(c,ctx.observations||[]).find(n=>n>day),scheduled=stageSchedule(c,ctx.observations||[]);
 const paperOnly=keepsFollowupSchedule(d);
 const scheduledNext=scheduled['d'+nextDay];
 const savedDraftDate=quick&&!paperOnly&&o?.status==='draft'&&d.nextDateSetAt&&d.nextDate;
 const pastAppointment=quick&&!paperOnly&&!savedDraftDate&&o?.status!=='submitted'&&
  validDate(scheduledNext)&&scheduledNext<actual;
 const suggestedNext=nextDay?addDays(actual,nextDay-day):'';
 const nextDate=nextDay?(pastAppointment?suggestedNext:savedDraftDate||
  (paperOnly||quick||c.progress?.dates?.['d'+nextDay]?scheduledNext:d.nextDate)||suggestedNext):d.nextDate||'';
 const anchor=firstPlanDates(c,stage);
 const planDates=firstPlanDates(c,stage,plan);
 const planStart=planDates?.startDate??plan.startDate??addDays(actual,first?0:1);
 const planEnd=planDates?.endDate??plan.endDate??addDays(actual,first?6:7);
 const planDateField=(label,key,value)=>field(label,'plan_'+key,value,'date',
  planDates?'readonly':anchor||typeof plan[key]==='string'?'':'data-initial-date="'+esc(value)+'"');
 const planDatesTools=(anchor?'<input type="hidden" name="plan_date_anchor" value="'+esc(anchor.startDate)+'">'+
  withFormGuide('<label class="service-shift"><input type="checkbox" name="plan_custom_dates" data-start="'+esc(anchor.startDate)+'" data-end="'+esc(anchor.endDate)+'"'+(!planDates?' checked':'')+'> 自定本套方案日期</label>',example('plan_custom_dates','自定本套方案日期')):'')+
  (ctx.isOwner?'<button type="button" class="text-btn" data-recalculate-plan-dates data-first="'+first+'"'+(planDates?' hidden':'')+'>按本次实际日期重填方案日期</button>':'');
 const productEditor=(rows,scope)=>{
  const isPlan=scope==='plan';
  const choices=isPlan?PRODUCTS.filter(name=>!productTemplate(name)):PRODUCTS;
  const selectId=(isPlan?'plan-':'')+'product-select';
  const addLabel=isPlan?'添加其他产品':'添加实际使用产品';
  const title=isPlan?'<h3 id="plan-product-heading" tabindex="-1">逐项填写产品方案</h3>'+
   (ctx.isOwner?planProductButtons(example('product_group','产品分组')):'')+
   '<p class="small muted">使用时间可按实际约定修改。每次量和每日次数按本次安排填写，未用项选「未用」。</p>':'';
  return '<div class="product-editor"'+(isPlan?' id="plan-product-editor" data-plan-product-view="all"':'')+'>'+title+productsHTML(rows,scope,showExamples)+'<div class="product-add">'+withFormGuide('<label class="label" for="'+selectId+'">'+addLabel+'</label>',example(isPlan?'add_plan_product':'add_actual_product',addLabel))+'<div class="row"><select id="'+selectId+'">'+choices.map(p=>'<option>'+esc(p)+'</option>').join('')+'<option value="other">其他产品（手填）</option></select><button type="button" class="btn tiny secondary" data-action="add-product" data-scope="'+scope+'">添加</button></div>'+
   (isPlan?'':'<button type="button" class="text-btn" data-action="add-product-template" data-scope="'+scope+'">展开原表六项产品清单</button>')+'</div></div>';
 };
 const overallAction=optionGroup('日常行动','action',d.action||'未核对',['已落实','部分落实','未落实','未核对']);
 const usage=optionGroup(quick?'产品实际怎么用':'实际使用','usage',d.usage||'未核对',
  [['按原记录',quick?'按原方案':'按'+flow.previous],'有变化','未使用','未核对']);
 const changes=area(quick?'哪一项有变化':'体感与执行','usageNote',d.usageNote,
  quick?'例如，哪一项没有用，或使用时间有变化。':'按哪套方案执行？有没有漏用、变化或未落实的地方？');
 const productDetails='<p class="small muted">这里只记录已发生的使用情况。</p>'+productEditor(d.products||[],'actual');
 const discomfort=flow.execution?discomfortFields(d,{field,area,choiceGroup:optionGroup}):'';
 const discomfortSection=quick?'<details class="followup-disclosure"'+(d.discomfort?.status==='有'?' open':'')+
  '><summary>不适情况</summary><div class="followup-disclosure-body">'+discomfort+'</div></details>':discomfort;
 const execution=flow.execution?(quick?
  '<section class="followup-section followup-usage" aria-label="实际使用">'+usage+
  '<details class="followup-disclosure" data-followup-product-detail'+(d.usage==='有变化'||d.usageNote||d.products?.length?' open':'')+
  '><summary>补充使用变化与明细</summary><div class="followup-disclosure-body">'+changes+productDetails+'</div></details>'+
  discomfortSection+'</section>':
  '<section class="form-section"><h3>执行核对 · 回看'+flow.previous+'</h3><div class="record-select-grid">'+usage+
  overallAction+'</div>'+changes+'<details class="record-detail"'+(d.products?.length?' open':'')+
  '><summary>补充实际产品使用明细</summary>'+productDetails+'</details>'+discomfort+'</section>'):'';
 const photos='<section class="form-section"><h3>本次舌象</h3>'+optionGroup('拍摄情况','photoStatus',d.photoStatus||(ctx.photoNumbers?.length?'已拍':''),['已拍','未拍'])+field('编号','photoReference',d.photoReference||ctx.photoNumbers?.join(' / ')||'','text','maxlength="240" placeholder="上传后自动编号；外部照片可填写原编号"')+'<p class="small muted">尽量同一时段、自然光、同一角度，不美颜、不滤镜。</p><div class="photo-grid">'+ctx.photosHTML+'</div>'+(c.consent_photo?'<div class="upload">'+icon('camera')+'<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn tiny secondary" data-action="pick-photo">选择舌象照片</button><button type="button" class="btn tiny soft" data-action="take-photo">拍摄舌象</button>'+example('photo_input','舌象照片')+'</div><p>每次最多3张 · JPG / PNG / WebP · 单张≤10MB<br>选择照片后自动保存记录并上传；看到“已保存”才表示完成。</p><div id="upload-status">'+(ctx.uploadHTML||'')+'</div><input id="photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden><input id="camera-input" type="file" accept="image/*" capture="environment" hidden></div>':'<div class="well"><p>本档案尚未同意保存照片，可继续填写文字记录。</p>'+(ctx.isOwner?'<a class="small" href="#/edit/'+esc(c.id)+'">编辑拍照授权 ↗</a>':'')+'</div>')+'</section>';
 const tongue='<section id="tongue-observation" class="record-detail paper-section" tabindex="-1"><h3>舌象观察与判断</h3><div class="record-select-grid">'+optionGroup('光泽','gloss',t.gloss||'待定',['好','不好','待定'])+optionGroup('力度','strength',t.strength||'待定',['好','不好','待定'])+select('力度观察来源','source',t.source||'未观察',['未观察','现场动作观察','本人描述'])+optionGroup('苔象完整度','coating',t.coating||'待定',['好','不好','待定'])+optionGroup('三判结果','yinyang',t.yinyang||'待定',['阳舌','阴舌','待定'])+'</div>'+shapeControls(t,field,example)+axisChoices(t.axis,example('axis','本次主轴'))+'<div class="paper-guidance"><p>三项明确后再取二；两好为阳、两不好为阴；不清楚选待定。</p><p>力度看伸出、保持、收回；苔象看缺、凹、齿痕；整体形态另记。</p></div>'+area('观察补充与判断依据','observationNote',d.observationNote,'把观察到的细节写清楚；不清楚的项目保留待定。')+(!first&&!ctx.weekReviewHTML?'<h3>与首次观察比较</h3><div class="record-select-grid">'+TONGUE_COMPARE_FIELDS.map((x,i)=>optionGroup(x+'与首次相比','compare_'+i,d.compare?.[i]||'未评',[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'])).join('')+'</div><p class="small muted">同条件观察；未观察或看不清选“未评”。</p>':'')+'<p class="small muted">静态图片无法判断动作力度；没有观察动作时请保留“待定”。</p></section>';
 const planSection=flow.plan?'<section id="week-plan-form" class="record-detail plan-section paper-section" tabindex="-1"><h3>'+flow.plan+'</h3>'+(ctx.isOwner?'<button type="button" class="text-btn" data-jump-tongue-observation aria-controls="tongue-observation">回到舌象观察 ↑</button>':'')+(ctx.weekReviewHTML&&ctx.isOwner?'<button type="button" class="text-btn" data-jump-week-review aria-controls="week-review">查看上周对照 ↑</button>':'')+'<p class="small muted">'+(first?'首次填写准备执行的方案；实际执行情况从第3天再核对。':'先记录本次反馈，再填写接下来这一阶段的方案。')+'</p>'+area('方案依据与本阶段重点','plan_basis',plan.basis,'根据本次诉求、观察与反馈，写明为什么这样安排。')+optionGroup('方案处理','plan_decision',plan.decision||'待填写',first?['待填写','拟定','暂不安排','专业咨询']:['待填写','沿用','调整','暂停','专业咨询'])+'<div class="record-select-grid">'+planDateField('方案开始日期','startDate',planStart)+planDateField('方案结束日期','endDate',planEnd)+'</div>'+planDatesTools+productEditor(plan.products||[],'plan')+area('方案补充说明','plan_note',plan.note,'填写需要交代的具体安排、注意事项或暂不安排的原因。')+'<p class="small muted">实际使用按产品标签及个人情况核对。</p><button type="button" class="btn plan-saved-entry" data-action="plan-image-save">保存并生成方案图片</button> <a class="btn secondary plan-saved-entry" href="#/case/'+esc(c.id)+'/plans?stage='+stage+'">查看已保存方案 · 可截图 →</a>'+example('plan_image','方案保存与出图')+'</section>':'';
 const hasActionAgreements=FOUR_ACTIONS.some(([key])=>{
  const action=d.actions?.[key];
  return action?.agreed||action?.agreement||action?.frequency;
 });
 const openActions=!quick&&(!first||hasActionAgreements);
 const actions='<details class="'+(quick?'followup-disclosure':'record-detail')+' four-actions"'+(openActions?' open':'')+
  '><summary>四有行动'+(first?'约定':quick?'':' · 执行核对与下次约定')+'</summary><div'+
  (quick?' class="followup-disclosure-body"':'')+'><p class="small muted">'+
  (first?'和本人一起商定能做到的具体行动，写清楚怎样做、何时做。':quick?'已带入上次约定。可以补记整体情况，也可以打开某一项具体填写。':
   '先如实核对执行，再写下一阶段继续或调整的具体行动。')+'</p>'+
  (quick?'<details class="followup-disclosure"><summary>整体执行情况</summary><div class="followup-disclosure-body">'+
   overallAction+'</div></details>':'')+FOUR_ACTIONS.map(([key,label])=>{
    const a=d.actions?.[key]||{};
    const content=h.checkbox('action_agree_'+key,'已与本人约定',a.agreed,'',example('action_agree_'+key,label+' · 已与本人约定'))+
     h.area('具体约定','action_agreement_'+key,a.agreement,'写清楚本人准备怎么做，不只勾选。',example('action_agreement_'+key,label+' · 具体约定'))+
     h.field('执行频次 / 时间','action_frequency_'+key,a.frequency||'','text','maxlength="120" placeholder="按本人实际约定填写"',example('action_frequency_'+key,label+' · 执行频次 / 时间'))+
     (flow.execution?select('本阶段执行情况','action_status_'+key,a.status||'未核对',['未核对','已落实','部分落实','未落实'])+
     area('执行反馈 / 调整','action_feedback_'+key,a.feedback,'做到了什么？有什么困难？下一步怎样调整？'):'');
    return quick?'<details class="followup-disclosure"><summary>'+label+'</summary><div class="followup-disclosure-body">'+
     content+'</div></details>':'<section class="action-agreement"><h3>'+label+'</h3>'+content+'</section>';
   }).join('')+'</div></details>';
 const quote=area(quick?'本人怎么说':first?'本人补充（选填）':'客户原话','quote',d.quote,
  first?'补充本人当前的感受与期待。':'尽量按本人原话记录感受。');
 const handling=optionGroup('本次处理','handling',d.handling||'待定',['待定','维持','复核','调整','暂停','咨询'])+
  area('原因与行动','handlingReason',d.handlingReason);
 const contact='<div class="'+(quick?'followup-schedule-fields':'record-select-grid')+'"><div data-active-followup'+(paperOnly?' hidden':'')+'>'+
  field(first||quick?'下次联系日期':flow.nextTitle,'nextDate',nextDate,'date',
   (paperOnly?'disabled ':'')+(anchor||quick?'':'data-initial-date="'+esc(nextDate)+'"'))+'</div>'+
  optionGroup('联系方法','nextMethod',d.nextMethod??(quick?ctx.previous?.data?.nextMethod:'')??'',['微信','电话','面访'])+'</div>';
 const suggestDate=nextDay?'<button type="button" class="text-btn" data-action="suggest-next-date" data-active-followup data-gap="'+
  (nextDay-day)+'"'+(paperOnly?' hidden':'')+'>按本次实际日期建议下次回访（间隔'+(nextDay-day)+'天）</button>':'';
 const nextFocus=area('下次联系重点','nextFocus',d.nextFocus,'写清下次要核对的照片、体感、方案或行动。');
 const review='<section class="form-section"><h3>'+(first?'第3天联系':'本人反馈、本次处理与下次约定')+
  '</h3>'+(!first?quote+handling:'')+contact+(nextDay?suggestDate:
  '<p class="small muted">完成本次记录后，可在表单末尾选择“继续服务7天”，新增下一次回访。</p>')+nextFocus+'</section>';
 const recap=Number(stage.slice(1))>=21?'<details class="record-detail" open><summary>'+ (stage==='d21'?'21天复盘与后续服务':'本周复盘与后续服务') +'</summary><div class="record-select-grid">'+optionGroup('生活体感','lifeChange',d.lifeChange||'未评',[['主观感觉改善','好转'],'不变',['主观感觉变差','变差'],'未评'])+optionGroup('舌象变化','tongueChange',d.tongueChange||'未评',[['主观感觉改善','向好'],'不变',['主观感觉变差','变差'],'未评'])+'</div>'+area('伙伴复盘','partnerReview',d.partnerReview,'回顾本阶段的实际执行、照片、体感、困难与后续关注。')+optionGroup('后续服务','nextService',(paperOnly?d.paperNextService:d.nextService)||'',['继续服务','结束本阶段','专业咨询'])+'</details>':'';
 const advanceLabel=nextDay?'进入'+stageName('d'+nextDay):'继续服务7天';
 const status=o?.id?(o.status==='submitted'?'已提交':'草稿待提交')+(d.entrySource==='paper'?' · 纸质补录':''):'本次尚未记录';
 const ratingProgress='已评 '+ITEMS.filter(([key])=>Number(d.ratings?.[key])>0).length+' / 5 项';
 const guide=first?'':`<div class="flow-guide">
  <strong>${esc(flow.page)} · ${flow.title}</strong>
  <p id="observation-progress">${ratingProgress}</p>
  ${ctx.isOwner?'<button type="button" class="text-btn" data-open-paper-entry aria-controls="entry-source">补录纸质记录</button>':''}
  ${ctx.isOwner&&flow.plan?'<button type="button" class="text-btn" data-jump-week-plan aria-controls="week-plan-form">'+(day>=21?'填写下一周产品方案':'直接填写产品方案')+' ↓</button>':''}
  ${ctx.isOwner?'<button type="button" class="text-btn observation-save-jump" data-observation-save-jump aria-controls="observation-save">去保存或提交 ↓</button>':''}
 </div>`;
 const recordingDate=field(first?'首次观察日期':quick?'本次联系日期':'实际回访日期','actual_date',actual,'date',
  'required max="'+today()+'" data-initial-date="'+actual+'"');
 const recordingSource=paperEntryFields(d,example)+field('本次记录人','recordedBy',d.recordedBy||ctx.profile.display_name||c.partner_name||'',
  'text','maxlength="60"');
 const disabledFields='<fieldset class="observation-fields"'+(!ctx.isOwner?' disabled':'')+'>';
 const ratingScale='<p class="scale-label">请本人评分：1 差 · 2 偏差 · 3 一般 · 4 较好 · 5 很好</p>'+ratingControls(d.ratings,example);
 const followupNotice='<p class="small muted" data-followup-summary>'+ (paperOnly?'本次补录保留现有回访安排。':
  pastAppointment?'原约定日期已过，已带出建议日期，可以修改。':
  quick?'完成回访时保存这里的下次约定。':'后续未完成节点按实际回访日期或所填下次约定调整。')+'</p>';
 if(quick){
  const feedback='<section class="followup-section" aria-labelledby="followup-feedback-title"><h3 id="followup-feedback-title">这几天怎么样</h3>'+
   '<p class="followup-source" id="followup-self-source" data-followup-self-source'+(d.clientSelfId?'':' hidden')+'>已收到客户自评</p>'+
   quote+'<details class="followup-disclosure"><summary>五项评分与客户自评</summary><div class="followup-disclosure-body">'+
   ratingScale+'<details class="followup-disclosure"><summary>客户自评与链接</summary><div class="followup-disclosure-body">'+
   (ctx.selfPanelHTML||'')+'</div></details></div></details></section>';
  const schedule='<section class="followup-section" aria-labelledby="followup-next-title"><h3 id="followup-next-title">下次联系</h3>'+
   contact+followupNotice+'</section>';
  const fromPaper=d.entrySource==='paper'?' open':'';
  const extra='<details id="followup-record-details" class="followup-disclosure"'+fromPaper+
   '><summary>补充行动、舌象与记录</summary><div class="followup-disclosure-body">'+
   recordingDate+actions+'<details class="followup-disclosure"><summary>本次处理与下次联系重点</summary><div class="followup-disclosure-body">'+
   handling+nextFocus+suggestDate+'</div></details>'+
   '<details id="followup-photo-details" class="followup-disclosure"'+fromPaper+
   '><summary>舌象、照片与录入方式</summary><div class="followup-disclosure-body">'+
   recordingSource+photos+tongue+'</div></details></div></details>';
  const finish=ctx.isOwner?'<div id="observation-save" class="savebar followup-save" tabindex="-1" role="group" aria-label="保存回访">'+
   '<div id="form-error" tabindex="-1"></div><p id="save-state" role="status">'+esc(status)+'</p>'+
   example('finish_followup','保存回访')+'<div class="observation-save-actions">'+
   (o?.status==='submitted'?'':'<button type="submit" name="intent" value="draft" class="btn secondary">暂存草稿</button>')+
   '<button type="submit" name="intent" value="finish-followup" class="btn">完成本次回访</button>'+
   '</div></div>':'<p class="small muted">这是学员保存的原始记录。评语可在「老师整理」填写。</p>';
  return '<form id="observation-form" class="panel observation-sheet quick-followup" data-id="'+esc(o?.id||'')+'"'+(showExamples?' data-observation-guides':'')+'>'+
   '<p id="stage-arrival" class="stage-arrival" role="status" tabindex="-1" hidden></p>'+
   '<header class="followup-heading"><div><h2 id="observation-entry">第 3 天回访</h2><p>'+esc(c.name)+' · '+esc(status)+'</p></div>'+
   (ctx.isOwner?'<button type="button" class="text-btn" data-open-paper-entry aria-controls="followup-record-details">补录纸质记录</button>':'')+
   '</header>'+followupReceipt(c,o,scheduledNext)+quickFollowupContext(c,ctx.previous)+disabledFields+
   feedback+execution+schedule+extra+'</fieldset>'+finish+'</form>';
 }
 const shortcuts=!first&&flow.plan&&ctx.isOwner?'<div class="plan-product-quick"><strong>产品分组</strong>'+planProductButtons()+'</div>':'';
 const firstLinks=first&&ctx.isOwner?'<div class="row">'+
  '<button type="button" class="text-btn" data-jump-week-plan aria-controls="week-plan-form">直接填写产品方案 ↓</button>'+
  '<button type="button" class="text-btn" data-open-paper-entry aria-controls="first-record-details">补录纸质记录</button></div>':'';
 const firstRecordDetails='<details id="first-record-details" class="record-detail"'+(d.entrySource==='paper'?' open':'')+
  '><summary>记录人和录入方式</summary>'+recordingSource+'</details>';
 const scoreHeader=first?'<p class="small muted" id="observation-progress" role="status">'+ratingProgress+'</p>':'';
 const ratingSection='<section class="form-section"><h3>'+(first?'首次体感评分 · A-01':'本次体感评分')+'</h3>'+
  scoreHeader+ratingScale+(first?quote:'')+'</section>';
 const observationFields=first?ratingSection+firstRecordDetails:recordingSource+execution+ratingSection;
 const finishActions=`<div id="observation-save" class="savebar" tabindex="-1" role="group" aria-label="保存与提交">
  <div id="form-error"></div>
  <small id="save-state" role="status">${ctx.demo?'体验模式，未上传云端':status}</small>
  <p class="small muted">${withFormGuide('暂存草稿可下次继续填写。填完后请提交。',example('save_options','保存与提交'))}</p>
  ${ctx.weekReviewHTML?'<button type="button" class="text-btn" data-jump-week-review aria-controls="week-review">查看上周对照 ↑</button>':''}
  <div class="observation-save-actions">
   <button type="submit" name="intent" value="draft" class="btn secondary">暂存草稿</button>
   <button type="submit" name="intent" value="submitted" class="btn secondary">提交并查看对照</button>
   <button type="submit" name="intent" value="continue" class="btn" data-advance-label="${advanceLabel}">提交并${advanceLabel}</button>
  </div>
 </div>`;
 return '<form id="observation-form" class="panel observation-sheet" data-id="'+esc(o?.id||'')+'"'+(showExamples?' data-observation-guides':'')+'>'+
  '<p id="stage-arrival" class="stage-arrival" role="status" tabindex="-1" hidden></p>'+guide+shortcuts+
  '<div class="form-top"><div><h2 id="observation-entry">'+stageName(stage)+'</h2><p>'+esc(c.name)+' · '+esc(c.code)+'<br>'+status+'</p></div>'+
  recordingDate+'</div>'+firstLinks+disabledFields+observationFields+
  photos+tongue+(ctx.weekReviewHTML?'</fieldset>'+ctx.weekReviewHTML+disabledFields:'')+
  planSection+actions+review+recap+'</fieldset>'+
  (ctx.isOwner?followupNotice+finishActions:
   '<div class="notice">正在查看学员的原始记录。请在“老师整理”中填写评语。</div>')+'</form>';
}
