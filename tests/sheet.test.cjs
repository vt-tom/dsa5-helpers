const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const root=path.resolve(__dirname,'..');
const dataRoot=process.env.FOUNDRY_DATA_PATH || 'D:/FoundryVTT/user-data-paths/v14/Data';
const app=process.env.FOUNDRY_APP_PATH || 'D:/FoundryVTT/foundry-nodejs-v14';
const targetGeneration=JSON.parse(fs.readFileSync(path.join(app,'package.json'),'utf8')).release.generation;
const req=createRequire(path.join(app,'package.json'));
const H=req('handlebars').create();
const postcss=req('postcss');
const {parseDocument}=req('htmlparser2');
const dom=req('domutils');
// Zeilenenden vereinheitlichen: mit core.autocrlf checkt Git unter Windows CRLF aus, die Muster unten erwarten LF
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');
const lookup=(o,p)=>p.split('.').reduce((v,k)=>v?.[k],o);
const de=JSON.parse(fs.readFileSync(path.join(dataRoot,'systems/dsa5/lang/de.json')));
const own=JSON.parse(read('lang/de.json'));
// System-JS: bis DSA5 8.1.x Einzeldateien unter modules/, ab 8.2.0 ein gebündeltes bundle/modules/dsa5.js
const systemBundle=path.join(dataRoot,'systems/dsa5/bundle/modules/dsa5.js');
const systemJs=paths=>fs.existsSync(systemBundle)?[fs.readFileSync(systemBundle,'utf8')]:paths.map(p=>fs.readFileSync(path.join(dataRoot,'systems/dsa5/modules',p),'utf8'));
const missing=new Set();
const localize=key=>{if(typeof key!=='string')return '';const value=lookup(own,key)??lookup(de,key);if(value===undefined && !key.startsWith('TYPES.Item.'))missing.add(key);return value??key;};
// Wie Foundrys {{localize}}: Hash-Argumente ersetzen {platzhalter} (game.i18n.format).
H.registerHelper('localize',(key,options)=>{const text=localize(key);const hash=options?.hash??{};return Object.keys(hash).length?String(text).replace(/\{(\w+)\}/g,(m,k)=>hash[k]??m):text;});
H.registerHelper('getAttr',(a,b,c)=>a.system.characteristics[b][c]);
H.registerHelper('attrAbbr',ch=>localize('CHARAbbrev.'+ch.toUpperCase()));
H.registerHelper('concat',(...args)=>args.slice(0,-1).join(''));
H.registerHelper('concatUp',(...args)=>args.slice(0,-1).join('').toUpperCase().replace(/^CHARABBREV/,'CHARAbbrev'));
const magicTraditionIcons=['animisten','druiden','elfen','geoden','gildenmagier','hexen','magiedilettanten','scharlatane','zauberalchimisten','zauberbarden','zaubertaenzer','zibiljas'];
const godIcons=['Achaz','Angrosch','Aves','Boron','Brazoragh','Chrssirssr','Efferd','Ferkina','Firun','Fjarninger','Gjalsker','Gravesh','Hesinde','Hszint','Ifirn','Ingerimm','Kor','Namenloser','Nandus','Nivesen','Peraine','Phex','Praios','Rahja','Rikai','Rondra','Shinxir','Swafnir','Tahaya','Tairach','Travia','Trollzacker','Tsa','Zsahh','levthan','marbo','numinoru'];
const findTraditionIcon=(text,names,folder)=>{if(!text)return '';const lower=String(text).toLowerCase();const hit=names.find(n=>lower.includes(n.toLowerCase()));return hit?`systems/dsa5/icons/${folder}/${hit}.webp`:'';};
for(const [key,fn]of Object.entries({eq:(a,b)=>a===b,ne:(a,b)=>a!==b,gt:(a,b)=>a>b,gte:(a,b)=>a>=b,lte:(a,b)=>a<=b,not:a=>!a,and:(...a)=>a.slice(0,-1).every(Boolean),or:(...a)=>a.slice(0,-1).some(Boolean),ifThen:(c,a,b)=>c?a:b,roman:()=>'',joinStr:(separator,values)=>(values??[]).join(separator),specCategoryHelp:()=>'',dsa5hFormatNum:v=>String(v??0),dsa5hInitial:t=>String(t??'').trim().charAt(0).toUpperCase(),dsa5hPercent:(v,m)=>m?Math.max(0,Math.min(100,v/m*100)):0,dsa5hCharacteristics:i=>[1,2,3].map(n=>i.system['characteristic'+n]?.value).filter(Boolean),dsa5hTraditionIcon:(text,kind)=>findTraditionIcon(text,kind==='religion'?godIcons:magicTraditionIcons,kind==='religion'?'months':'traditionen')}))H.registerHelper(key,fn);
H.registerHelper('formInput',(field,options)=>{
 assert(field?.path,'formInput received an undefined schema field');
 const {value,disabled}=options.hash;return new H.SafeString('<input name="'+field.path+'" value="'+H.escapeExpression(value??'')+'"'+(disabled?' disabled':'')+'>');
});
H.registerHelper('selectOptions',()=>new H.SafeString('<option>Test</option>'));
const modulePaths=['templates/actors/dsa5-helpers-character-sheet.hbs',...fs.readdirSync(path.join(root,'templates/actors/parts')).filter(f=>f.endsWith('.hbs')).map(f=>'templates/actors/parts/'+f)];
for(const p of modulePaths)H.registerPartial('modules/dsa5-helpers/'+p,read(p));
for(const p of [...(targetGeneration>=14?['companions/actor-companion','companions/companion-card','parts/member-card-header']:[]),'parts/horse']) H.registerPartial('systems/dsa5/templates/actors/'+p+'.hbs',fs.readFileSync(path.join(dataRoot,'systems/dsa5/templates/actors/'+p+'.hbs'),'utf8'));
const render=H.compile(read(modulePaths[0]));
const valueField=v=>({value:v});
function item(id,type='skill') {return {_id:id,id,name:'Test '+id,img:'icons/svg/d20.svg',type,attack:13,parry:8,damagedie:'1d6',damageAdd:'+2',structureMax:10,structureCurrent:7,system:{characteristic1:valueField('mu'),characteristic2:valueField('ge'),characteristic3:valueField('kk'),talentValue:valueField(7),burden:valueField('yes'),quantity:valueField(2),preparedWeight:1,step:valueField(1),maxRank:valueField(3),max:valueField(3),guidevalue:valueField('ge'),weapontype:valueField(0),attack:valueField(12),parry:valueField(6),combatskill:valueField('Swords'),reach:valueField('medium'),AsPCost:valueField('4'),castingTime:valueField('2'),range:valueField('8'),equipmentType:valueField('tools'),worn:valueField(true),protection:valueField(3),calculatedEncumbrance:1,capacity:15,bagweight:2,talent:{value:'Test skill',value2:'Other',value3:'Third'},interval:valueField('1 h'),usedTestCount:valueField(1),allowedTestCount:valueField(7),cummulatedQS:valueField(3)}};}
function fixture() {
 const skills=[item('skill')],spell=item('spell','spell'),weapon=item('weapon','meleeweapon'),armor=item('armor','armor'),bag=item('bag','equipment');bag.children=[item('bag-child','equipment')];bag.children[0].system.weight=valueField(0.75);bag.system.equipmentType.value='bags';bag.system.capacity=10;
 const tradition=item('tradition','specialability');tradition.name='Tradition (Gildenmagier)';tradition.system.category={value:'magical'};
 // Foundry's EmbeddedCollection is a Map with Array-style helpers — find() is what the sheet uses.
 const items=Object.assign(new Map([skills[0],spell,weapon,armor,bag,tradition,...bag.children].map(i=>[i._id,i])),{filter(fn){return [...this.values()].filter(fn);},find(fn){return [...this.values()].find(fn);}});
 const status=Object.fromEntries(['wounds','astralenergy','karmaenergy','fatePoints','soulpower','toughness','dodge','initiative','speed'].map(k=>[k,{value:10,current:10,max:20,modifier:0,advances:0,initial:5}]));status.size=valueField('average');
 const system={status,characteristics:Object.fromEntries(['mu','kl','in','ch','ff','ge','ko','kk'].map(k=>[k,valueField(13)])),sheetLocked:valueField(false),details:{experience:{current:100,total:1000,spent:900},biography:valueField('Public biography'),notes:{value:'Notes',ownerdescription:'OWNER_SECRET',gmdescription:'GM_SECRET'}},temperature:{coldProtection:0,heatProtection:0},repeatingEffects:{startOfRound:{},disabled:{}}};
 const prepare={allSkillsLeft:{body:skills,social:[],nature:[]},allSkillsRight:{knowledge:[],trade:[]},sortedSpecs:{general:['general'],combat:['Combat'],magical:[],clerical:[]},specAbs:{general:[item('general','specialability')],Combat:[item('combat','specialability')]},advantages:[],disadvantages:[],mentalAttrs:['mu','kl','in','ch'],bodyAttrs:['ff','ge','ko','kk'],canAdvance:true,sheetLocked:false,schips:[{value:1,cssClass:''}],magic:{hasSpells:true,hasPrayers:true,spellList:[spell],ritualList:[],liturgy:[item('liturgy','liturgy')],ceremony:[]},wornMeleeWeapons:[weapon],wornRangedWeapons:[],wornArmor:[armor],combatskills:[item('combatskill','combatskill')],brawling:{attack:12,parry:6},inventory:{bags:{show:true,items:[bag]},tools:{show:true,dataType:'equipment',items:[item('tool','equipment')]}},money:{coins:[item('coin','money')]},aggregatedtests:[item('aggregate','aggregatedTest')],diseases:[item('disease','disease')],itemModifiers:{Attack:{value:1,sources:['Test source']}}};
 const context={prepare,document:{name:'Test Hero',img:'icons/svg/mystery-man.svg',system},owner:true,editable:true,isGM:true,conditions:[{_id:'effect',name:'CONDITION.inpain',value:1,img:'icons/svg/aura.svg',editable:true,manual:1}],cumulativeConditions:[],transferedConditions:[],manualConditions:[],enrichedBiography:'Public biography',enrichedOwnerdescription:'OWNER_SECRET',enrichedGmdescription:'GM_SECRET',companionSections:[],hasCompanions:false};
 context.fields={name:{path:'name'}};context.systemFields={};
 // Explicit paths are cross-checked against the installed system templates in a separate test.
 for(const source of modulePaths.map(read))for(const match of source.matchAll(/systemFields\.([\w.]+)/g)) {const parts=match[1].split('.');let target=context.systemFields;for(const p of parts)target=target[p]??={};target.path='system.'+parts.filter(p=>p!=='fields').join('.');}
 const actor={system,items,isOwner:true,flags:{favorites:['skill','weapon','missing']},getFlag(_scope,key){return this.flags[key];},async setFlag(scope,key,value){this.saved={scope,key,value};}};
 return {context,actor};
}
let Sheet, createSheet;
// data:-URLs, weil die Modul-.js hier sonst als CommonJS gälten; der eine relative Import wird mit ersetzt.
const runtimeUrl='data:text/javascript;base64,'+Buffer.from(read('scripts/compat/runtime.js')).toString('base64');
const dataUrl=code=>'data:text/javascript;base64,'+Buffer.from(code.replace(/['"](?:\.\.\/|\.\/)compat\/runtime\.js['"]/g,JSON.stringify(runtimeUrl))).toString('base64');
// Hausregeln: rules.js importiert wound-check.js und help-action.js relativ — alles als data:-URL.
// help-action.js importiert maneuvers.js relativ (hideModifierRows).
function helpActionUrl(){return dataUrl(read('scripts/house-rules/help-action.js').replace("'./maneuvers.js'",JSON.stringify(dataUrl(read('scripts/house-rules/maneuvers.js')))));}
function suggestionsUrl(){return dataUrl(read('scripts/skill-suggestions/context.js').replace("'./score.js'",JSON.stringify(dataUrl(read('scripts/skill-suggestions/score.js')))));}
function houseRulesUrl(){return dataUrl(read('scripts/house-rules/rules.js').replace("'./wound-check.js'",JSON.stringify(dataUrl(read('scripts/house-rules/wound-check.js')))).replace("'./help-action.js'",JSON.stringify(helpActionUrl())).replace("'./system-sheet.js'",JSON.stringify(dataUrl(read('scripts/house-rules/system-sheet.js')))).replace("'./maneuvers.js'",JSON.stringify(dataUrl(read('scripts/house-rules/maneuvers.js')))).replace("'./hit-consequences.js'",JSON.stringify(dataUrl(read('scripts/house-rules/hit-consequences.js')))).replace("'./passive-defense.js'",JSON.stringify(dataUrl(read('scripts/house-rules/passive-defense.js')))).replace("'./session-schips.js'",JSON.stringify(dataUrl(read('scripts/house-rules/session-schips.js')))).replace("'./bound-ap.js'",JSON.stringify(dataUrl(read('scripts/house-rules/bound-ap.js')))));}
function houseRulesAppUrl(){return dataUrl(read('scripts/apps/house-rules.js').replace("'../house-rules/rules.js'",JSON.stringify(houseRulesUrl())));}
// Echter Anzeigehelfer aus der installierten Rüstkammer II, keine nachgebaute Berechnung.
function energyZonesUrl(){const dir=path.join(dataRoot,'modules/dsa5-armory2/modules');if(!fs.existsSync(path.join(dir,'energyzones.js')))return 'file:///unavailable-armory-test-module.js';return dataUrl(fs.readFileSync(path.join(dir,'energyzones.js'),'utf8').replace(/['"]\.\/hitlocation\.js['"]/,JSON.stringify(dataUrl(fs.readFileSync(path.join(dir,'hitlocation.js'),'utf8')))));}
async function loadSheet(){if(Sheet)return Sheet;global.ResizeObserver??=class{observe(){}};global.document??={fonts:{ready:Promise.resolve()}};global.game={release:{generation:targetGeneration},i18n:{localize,has:key=>(lookup(own,key)??lookup(de,key))!==undefined},settings:{get:()=> 'light'}};global.dsa5={sheets:{ActorSheetdsa5Character:class{tabGroups={};_getHeaderControls(){return [{action:'system'}];}async _prepareContext(){return this.context;}showLimited(){return !!this.limited;}async prepareCompanionTab(){this.companionPrepared=true;}}}};if(targetGeneration===13)delete global.dsa5.sheets.ActorSheetdsa5Character.prototype.prepareCompanionTab;({Dsa5HelpersCharacterSheet:Sheet,createCharacterSheet:createSheet}=await import(dataUrl(read('scripts/sheets/dsa5-helpers-character-sheet.js').replace("'../compat/powersource-dialog.js'",JSON.stringify(dataUrl(read('scripts/compat/powersource-dialog.js')))).replace("'../apps/wallet.js'",JSON.stringify(dataUrl(read('scripts/apps/wallet.js')))).replace("foundry.utils.getRoute('modules/dsa5-armory2/modules/energyzones.js')",JSON.stringify(energyZonesUrl())).replace("'../skill-suggestions/context.js'",JSON.stringify(suggestionsUrl())).replace("'../compat/steigerungsplaner.js'",JSON.stringify(dataUrl(read('scripts/compat/steigerungsplaner.js')))).replace("'../house-rules/rules.js'",JSON.stringify(houseRulesUrl())).replace("'./almanac.js'",JSON.stringify(dataUrl(read('scripts/sheets/almanac.js')))).replace("'./god-schips.js'",JSON.stringify(dataUrl(read('scripts/sheets/god-schips.js')))).replace("'./item-tooltips.js'",JSON.stringify(dataUrl(read('scripts/sheets/item-tooltips.js')))).replace("'../banner-upload.js'",JSON.stringify(dataUrl(read('scripts/banner-upload.js')))).replace("'../apps/house-rules.js'",JSON.stringify(houseRulesAppUrl())))));return Sheet;}
async function prepare(){const C=await loadSheet(),f=fixture(),sheet=new C();Object.assign(sheet,{context:f.context,actor:f.actor,isEditable:true});return {sheet,context:await sheet._prepareContext({}),actor:f.actor};}
function elements(html,predicate){return dom.findAll(predicate,parseDocument(html).children);}
test('all templates and CSS parse',()=>{for(const p of modulePaths)H.precompile(read(p));postcss.parse(read('styles/dsa5-helpers-character-sheet.css'));});
// #63 Layout A: Probendialoge des Moduls auch am Desktop (480 px), abschaltbar je Gerät; CSS in eigener Datei, auch für v13.
test('roll dialogs (#63): desktop uses the mobile layout, own CSS file scoped to body.dsa5h-rd-*, client setting',()=>{
 assert(JSON.parse(read('module.json')).styles.includes('styles/dsa5-helpers-roll-dialog.css'));
 const loose=[];postcss.parse(read('styles/dsa5-helpers-roll-dialog.css')).walkRules(r=>{for(const s of r.selectors)if(!/^body\.dsa5h-(rd-on|rd-desktop|tablet)\b/.test(s.trim()))loose.push(s);});
 assert.deepEqual(loose,[],'Probendialog-Regeln nur hinter body.dsa5h-rd-on/-desktop');
 assert(!read('styles/dsa5-helpers-mobile.css').includes('.dsa5h-rd-head'),'Regeln nicht doppelt im Mobil-CSS');
 const src=read('scripts/mobile/roll-dialog.js'),main=read('scripts/dsa5-helpers.js');
 assert(/register\(MODULE_ID, 'rollDialogDesktopStyle', \{[^}]*scope: 'world', config: false, restricted: true, type: String, default: 'module'/.test(src),'Welt-Einstellung der SL (2026-11-02)');
 assert(src.includes("get(MODULE_ID, 'rollDialogDesktopStyle') !== 'module') return;"));
 assert(src.includes("document.body.classList.add('dsa5h-rd-on', 'dsa5h-rd-desktop')")&&src.includes("document.body.classList.add('dsa5h-rd-on');"));
 assert(/initMobile\(\);\n[^\n]*\n\s*initRollDialogs\(mobileMode\);/.test(main),'nach initMobile, damit mobileMode feststeht');
 assert(src.includes('const DESKTOP_WIDTH = 480;'));
 for(const l of [own,JSON.parse(read('lang/en.json'))])for(const k of ['Name','Hint','Module','System'])assert.equal(typeof l.DSA5HELPERS.Settings.RollDialogDesktop[k],'string');
});
test('mobile: CSS loaded and scoped, all texts localized',()=>{
 assert(JSON.parse(read('module.json')).styles.includes('styles/dsa5-helpers-mobile.css'));
 const loose=[];postcss.parse(read('styles/dsa5-helpers-mobile.css')).walkRules(r=>{if(r.parent.type==='atrule'&&r.parent.name==='keyframes')return;for(const s of r.selectors)if(!/body\.dsa5h-|^#dsa5h-m-shell|^\.dsa5h-m-/.test(s.trim()))loose.push(s);});
 assert.deepEqual(loose,[],'mobile selectors must stay behind body.dsa5h-mobile / own classes');
 const en=JSON.parse(read('lang/en.json'));const get=(o,k)=>k.split('.').reduce((a,x)=>a?.[x],o);
 const src=['mobile','shell','canvas-touch','touch-context','roll-dialog','roll-result'].map(f=>read(`scripts/mobile/${f}.js`)).join('\n');
 const used=new Set([...src.matchAll(/DSA5HELPERS\.Mobile\.([A-Za-z.]*[A-Za-z])/g)].map(m=>m[1]));for(const m of src.matchAll(/L\('([A-Za-z.]+)'\)/g))used.add(m[1]);
 for(const k of ['auto','phone','tablet','foundry'])used.add(`Mode.${k}`);for(const k of ['chat','journal','settings','combat'])used.add(`Panel.${k}`);
 used.delete('Mode');used.delete('Panel'); // nur als Präfix `…Mode.${m}`, Einzelwerte oben ergänzt
 for(const k of used){assert.equal(typeof get(own.DSA5HELPERS.Mobile,k),'string','de: Mobile.'+k);assert.equal(typeof get(en.DSA5HELPERS.Mobile,k),'string','en: Mobile.'+k);}
});
// #65 Variante B: Anzahl in der Ausrüstung öffnet mobil das Zahlenfeld der LeP-Kugeln (Untergrenze 0 wie das System), „⋮“ 44 px.
test('mobile (#65): quantity opens the number field, ⋮ has a 44 px hit area',()=>{
 const src=read('scripts/mobile/mobile.js');
 assert.equal((src.match(/quantityPopOnTap\(el, app\);/g)||[]).length,2,'Smartphone und Tablet');
 assert(src.includes(`'.dsa5h-content [data-action="quantityClick"]'`));
 assert(read('templates/actors/parts/inventory-row.hbs').includes('data-action="quantityClick"'));
 assert(/write: next => item\.update\(\{ 'system\.quantity\.value': next \}\)/.test(src));
 assert(/save\(Math\.max\(0, Math\.min\(max\(\)/.test(src),'nie unter 0');
 const css=read('styles/dsa5-helpers-mobile.css');assert(/\.dsa5h-inventory-row \[data-action="itemContextMenu"\] \{[^}]*min-width: 44px/.test(css));
});
// #64 Variante A: eigene Würfe als Blatt von unten, Smartphone immer, Tablet per Client-Einstellung.
test('mobile (#64): own rolls as a bottom sheet, tablet setting, card buttons forwarded to the chat log',()=>{
 const src=read('scripts/mobile/roll-result.js'),mob=read('scripts/mobile/mobile.js');
 assert(mob.includes("initRollResult(mode);"));
 assert(/register\(MODULE_ID, 'rollResultTablet', \{[^}]*scope: 'client'[^}]*type: Boolean, default: true/.test(mob));
 assert(src.includes('message.isAuthor && message.visible'),'nur eigene, sichtbare Würfe');
 assert(src.includes("mobile === 'phone' || game.settings.get(MODULE_ID, 'rollResultTablet')"));
 assert(src.includes("document.body.dataset.dsa5hPanel === 'chat'"),'bei offenem Chat nicht');
 assert(src.includes('message.renderHTML()'),'echte Chatkarte');
 assert(src.includes('target.dispatchEvent(new MouseEvent'),'Knöpfe an die Karte im Chat-Log weiterreichen');
 for(const l of ['de','en']){const m=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Mobile;assert(m.Settings.RollResult.Name&&m.Settings.RollResult.Hint&&m.RollResult.Title,l);}
 assert(read('styles/dsa5-helpers-mobile.css').includes(':is(#chat, #chat-notifications, .dsa5h-m-roll-card) .chat-message {'),'Kartenstil wie im Chat');
});
// Issue #7: Hover-Effekte nur in @media (hover: hover), damit sie auf Touch-Geräten nicht hängen bleiben (Modul und Click-Dummy).
test('click dummy: every page loads the page menu and is listed there, with every link pointing at an existing page',()=>{const dir=path.join(root,'clickdummy');const pages=fs.readdirSync(dir,{recursive:true}).map(p=>p.split(path.sep).join('/')).filter(p=>p.endsWith('.html')&&!p.endsWith('.dc.html')&&!p.includes('vendor/'));const menu=read('clickdummy/pages.js');const listed=new Set([...menu.matchAll(/"([\w/.-]+\.html)[?#"]/g)].map(m=>m[1]));for(const p of pages){assert.match(read('clickdummy/'+p),/<script src="(\.\.\/)?pages\.js(\?v=\d+)?"><\/script>/,p+' does not load pages.js');assert(listed.has(p),p+' missing in pages.js');}for(const p of listed)assert(pages.includes(p),'pages.js lists missing page '+p);});
test('every :hover rule sits inside @media (hover: hover)',()=>{for(const file of ['styles/dsa5-helpers-character-sheet.css','styles/dsa5-helpers-roll-dialog.css','clickdummy/style.css']){const bad=[];postcss.parse(read(file)).walkRules(rule=>{if(!/:hover\b/.test(rule.selector))return;let ok=false;for(let p=rule.parent;p&&p.type==='atrule';p=p.parent)if(p.name==='media'&&/\(\s*hover\s*:\s*hover\s*\)/.test(p.params))ok=true;if(!ok)bad.push(rule.selector.replace(/\s+/g,' '));});assert.deepEqual(bad,[],file+': :hover outside @media (hover: hover)');}});
test('full hero renders all ten tabs, real item bindings and no duplicate form names',async()=>{const {context}=await prepare();const html=render(context);const panels=elements(html,el=>el.attribs?.['data-tab-panel']);assert.equal(panels.length,targetGeneration===13?9:10);assert(html.includes('data-action="rollAggregatedProbe"'));assert(html.includes('data-which="3"'));assert(!html.includes('data-item-id="bag-child"'),'bag contents belong to the DSA5 item sheet, not a sheet-side dialog');assert(html.includes('OWNER_SECRET'));assert(html.includes('GM_SECRET'));const names=elements(html,el=>el.attribs?.name).map(el=>el.attribs.name);assert.equal(names.length,new Set(names).size,'duplicate form field names');assert(!html.includes('TabInProgress'));});
test('limited rendering excludes private actor data',async()=>{const {sheet}=await prepare();sheet.limited=true;const context=await sheet._prepareContext({});const html=render(context);assert(!html.includes('OWNER_SECRET'));assert(!html.includes('GM_SECRET'));assert(!html.includes('data-tab-panel'));assert(html.includes('Public biography'));assert.equal(Sheet.LIMITEDPARTS,Sheet.PARTS);});
test('observer and player views exclude GM and owner notes appropriately',async()=>{const {context}=await prepare();context.isGM=false;let html=render(context);assert(!html.includes('GM_SECRET'));assert(html.includes('OWNER_SECRET'));context.owner=false;context.editable=false;context.dsa5h.editMode=false;html=render(context);assert(!html.includes('OWNER_SECRET'));assert(!html.includes('GM_SECRET'));assert(!html.includes('data-action="dsa5hFavorite"'));});
test('Heldenname (#25): Tooltip im Spielmodus, Schrift wird bis 22px eingepasst, danach „…“',async()=>{
 const {sheet,context}=await prepare();const h1=html=>elements(html,el=>el.attribs?.class==='dsa5h-name')[0];
 context.dsa5h.editMode=false;assert(h1(render(context)).attribs['data-tooltip']);context.dsa5h.editMode=true;assert(!('data-tooltip' in h1(render(context)).attribs));
 assert(/\.dsa5h-name input \{[^}]*text-overflow: ellipsis/.test(read('styles/dsa5-helpers-character-sheet.css')));
 const savedStyle=global.getComputedStyle;sheet._nameCanvas={getContext:()=>({measureText:text=>({width:text.length*20})})};global.getComputedStyle=()=>({fontSize:'39px',fontWeight:'400',fontFamily:'Andalus'});
 const fit=(value,clientWidth)=>{let size;const heading={style:{removeProperty(){size=undefined;},set fontSize(v){size=v;}},querySelector:()=>({value,placeholder:'',clientWidth})};sheet.element={querySelector:()=>heading};sheet._fitName();return size;};
 try{assert.equal(fit('Kurz',400),undefined,'short name keeps the CSS size');assert.equal(fit('x'.repeat(20),300),'29px');assert.equal(fit('x'.repeat(30),300),'22px','never below 22px');}
 finally{global.getComputedStyle=savedStyle;}
});
test('personal details are the first, default notes sub-tab (issue #26)',async()=>{const {sheet,context}=await prepare();const html=render(context);assert.deepEqual(context.dsa5h.subnav.find(n=>n.tab==='notes').items.slice(0,3).map(i=>i.id),['details','biography','notes']);assert.equal(sheet._subtabs.notes,'details');assert(!html.includes('dsa5h-notes-layout'));const panel=id=>elements(html,el=>el.attribs?.['data-sub-panel']==='notes:'+id)[0];assert(panel('details')&&!('hidden' in panel('details').attribs));assert(!('hidden' in panel('biography').attribs),'all notes sections stacked (#32)');assert.equal(elements(html,el=>el.name==='input'&&/^system\.details\.(gender|family|age|height|weight|Home|socialstate|haircolor|eyecolor|distinguishingmark)\.value$/.test(el.attribs?.name||'')).length,10);});
test('notes editors and coin inputs follow the real ApplicationV2 context flag "editable"',async()=>{const {context}=await prepare();delete context.isEditable;context.editable=true;let html=render(context);const coin=()=>elements(html,el=>el.attribs?.class==='money-change')[0];const editors=()=>elements(html,el=>['system.details.biography.value','system.details.notes.value','system.details.notes.ownerdescription','system.details.notes.gmdescription'].includes(el.attribs?.name));assert(coin());assert(!('disabled' in coin().attribs));assert.equal(editors().length,4);assert(editors().every(el=>!('disabled' in el.attribs)));context.editable=false;html=render(context);assert('disabled' in coin().attribs);assert(editors().every(el=>'disabled' in el.attribs));});
test('three modes (#34): lock closed = play, open = advance or edit (actor flag), edit can be reserved for the GM',async()=>{
 const {sheet,actor}=await prepare();const saved=global.game;
 try {
  const ctx=async()=>(await sheet._prepareContext({})).dsa5h;
  assert.equal((await ctx()).mode,'edit','unlocked without flag: edit as before');
  actor.flags.sheetMode='advance';let d=await ctx();assert.equal(d.mode,'advance');assert(d.advanceMode&&!d.editMode);
  let html=render(await sheet._prepareContext({}));
  assert(html.includes('data-fct="_advanceItem"'),'advance: AP steppers');assert(elements(html,el=>el.attribs?.class==='skill-advances').every(el=>Object.hasOwn(el.attribs,'disabled')),'advance: no direct FW input');
  assert(elements(html,el=>String(el.attribs?.['data-fct']).includes('Advance')||el.attribs?.['data-fct']==='_advanceItem').every(el=>!String(el.attribs.class??'').includes('dsa5h-edit-only')),'steppers are adv-only, not edit-only');
  actor.flags.sheetMode='edit';sheet.context.prepare.sheetLocked=true;assert.equal((await ctx()).mode,'play');sheet.context.prepare.sheetLocked=false;
  global.game={...saved,user:{isGM:false},settings:{get:(m,k)=>k==='playersMayEdit'?false:'light'}};
  assert.equal((await ctx()).mode,'advance','players without edit right fall back to advance');assert.equal(sheet._mayEdit(),false);
  global.game={...saved,user:{isGM:true},settings:{get:(m,k)=>k==='playersMayEdit'?false:'light'}};assert.equal((await ctx()).mode,'edit','GM may always edit');
  // Spielmodus: nichts Neues lernen per Drag & Drop, Ausrüstung schon
  let notified=null;global.game={...saved,user:{isGM:true}};global.ui={notifications:{info:k=>{notified=k;},warn:k=>{notified=k;}}};
  sheet.context.prepare.sheetLocked=true;actor.system.sheetLocked.value=true;
  actor.uuid='Actor.hero';await sheet._onDropItem({}, {type:'specialability',parent:null});assert.equal(notified,'DSA5HELPERS.Mode.dropLocked');
 } finally { global.game=saved;delete actor.flags.sheetMode;actor.system.sheetLocked.value=false;sheet.context.prepare.sheetLocked=false; }
});
test('banner upload (#46): hints without folder or GM, the GM client uploads for owners only and sets the flag',async()=>{
 const saved={game:global.game,ui:global.ui,foundry:global.foundry,fetch:global.fetch,File:global.File};
 const B=await import(dataUrl(read('scripts/banner-upload.js')));
 // #87: Apostroph u. a. im Dateinamen dürfen url('…') im style-Attribut nicht beenden
 assert.equal(B.cssUrlPath("worlds/x/Al'Anfa (2) bild.webp"),'worlds/x/Al%27Anfa%20%282%29%20bild.webp');
 assert.equal(B.cssUrlPath('worlds/x/held%20eins.webp'),'worlds/x/held%20eins.webp','schon kodierte Pfade bleiben');assert.equal(B.cssUrlPath(undefined),'');
 assert(/banner: cssUrlPath\(/.test(read('scripts/sheets/dsa5-helpers-character-sheet.js')),'Bogen setzt den Bannerpfad CSS-sicher ein');
 const notes=[];let handler=null;const emitted=[];const uploads=[];let flag=null;
 const actor={id:'a1',name:'Wulf',testUserPermission:(u,l)=>u.id==='owner'&&l==='OWNER',setFlag:async(m,k,v)=>{flag=[m,k,v];}};
 let path='';const gm={id:'gm',isGM:true};
 try {
  global.ui={notifications:{warn:k=>notes.push(k),error:k=>notes.push(k),info:k=>notes.push(k)}};
  global.game={user:{id:'p',isGM:false,can:()=>false},users:{activeGM:null,get:id=>({id})},actors:{get:()=>actor},settings:{get:()=>path},socket:{on:(n,f)=>{handler=f;},emit:(n,m)=>emitted.push(m)}};
  assert.equal(B.canBrowseFiles(),false);assert.equal(B.canBrowseFiles(gm),true);assert.equal(B.canBrowseFiles({can:k=>k==='FILES_BROWSE'}),true);
  await B.uploadBannerFromComputer(actor);assert.equal(notes.pop(),'DSA5HELPERS.Banner.NoPath','no folder: player is told to ask the GM');
  path='worlds/dsa5/banner/';assert.equal(B.bannerPath(),'worlds/dsa5/banner','trailing slash removed');
  await B.uploadBannerFromComputer(actor);assert.equal(notes.pop(),'DSA5HELPERS.Banner.NoGM','no GM online');
  // SL-Client: lädt hoch und setzt das Flag, aber nur für Besitzer
  B.initBannerSocket();global.game.user=gm;global.game.users.activeGM=gm;
  global.fetch=async()=>({blob:async()=>({type:'image/webp'})});global.File=class{constructor(parts,name,o){this.name=name;this.type=o.type;}};
  global.foundry={applications:{apps:{FilePicker:{implementation:{createDirectory:async()=>{},upload:async(src,dir,file)=>{uploads.push([src,dir,file.name]);return {path:dir+'/'+file.name};}}}}}};
  await handler({type:'bannerUpload',requestId:'r1',userId:'owner',actorId:'a1',fileName:'wulf.webp',dataUrl:'data:'});
  assert.deepEqual(uploads[0],['data','worlds/dsa5/banner','wulf.webp']);assert.deepEqual(flag,['dsa5-helpers','bannerImg','worlds/dsa5/banner/wulf.webp']);assert.equal(emitted.pop().ok,true);
  flag=null;await handler({type:'bannerUpload',requestId:'r2',userId:'stranger',actorId:'a1',fileName:'x.webp',dataUrl:'data:'});
  assert.equal(flag,null);assert.equal(emitted.pop().error,'DSA5HELPERS.Banner.NoPermission');
  global.game.user={id:'gm2',isGM:true};flag=null;await handler({type:'bannerUpload',requestId:'r3',userId:'owner',actorId:'a1',fileName:'y.webp',dataUrl:'data:'});assert.equal(flag,null,'only the active GM handles requests');
 } finally { Object.assign(global,saved); }
});
test('house rules in the system sheet (#44): every rule names its entries, system sheets get the heart and the header entries, ours are left alone',async()=>{
 const {rules}=await houseRuleModules();const S=await import(dataUrl(read('scripts/house-rules/system-sheet.js')));
 for(const rule of rules.HOUSE_RULES){assert(Array.isArray(rule.entries)&&rule.entries.length,rule.id+' names its entries');assert(rule.entries.some(e=>e.sheet),rule.id+': module sheet');assert(rule.entries.some(e=>['skill','header','dialog'].includes(e.system)),rule.id+': system sheet');
  for(const e of rule.entries.filter(e=>['skill','header'].includes(e.system)))assert.equal(typeof e.run,'function',rule.id+' entry runs');}
 const app=(type,classes)=>({actor:{type},options:{classes}});
 assert(S.isSystemSheet(app('character',['dsa5','actor'])));assert(S.isSystemSheet(app('npc',['dsa5','actor'])));
 assert(!S.isSystemSheet(app('creature',['dsa5','actor'])),'no creatures');assert(!S.isSystemSheet(app('character',['dsa5','dsa5-helpers-sheet'])),'not our sheet');
 const on=id=>id==='helpAction';
 // Helfen läuft im Systembogen über den Probendialog (Nutzer 2026-10-21), nicht mehr über das Kopfmenü.
 assert.deepEqual(S.activeEntries('header',rules.HOUSE_RULES,on),[],'help: no header entry');assert(rules.HOUSE_RULES.find(r=>r.id==='helpAction').entries.some(e=>e.system==='dialog'));assert.deepEqual(S.activeEntries('skill',rules.HOUSE_RULES,on),[],'inactive rule: no heart');
 assert.deepEqual(S.activeEntries('skill',rules.HOUSE_RULES,()=>true).map(x=>x.rule.id),['woundCheck']);
});
test('play mode disables FW correction, preserves rolls',async()=>{const {sheet}=await prepare();sheet.context.prepare.sheetLocked=true;sheet.context.prepare.canAdvance=false;const context=await sheet._prepareContext({});const html=render(context);const values=elements(html,el=>el.attribs?.class==='skill-advances');assert(values.length);assert(values.every(el=>Object.hasOwn(el.attribs,'disabled')));assert(html.includes('data-action="skillSelect"'));assert(!html.includes('data-fct="_advanceItem"'));});
test('favorites use actor flags, remove missing items and enforce ownership',async()=>{const {sheet,actor,context}=await prepare();assert.equal(context.dsa5h.favorites.missing,undefined);assert.equal(context.dsa5h.favoriteGroups.length,2);await Sheet.DEFAULT_OPTIONS.actions.dsa5hFavorite.call(sheet,{}, {dataset:{itemId:'skill'}});assert.deepEqual(actor.saved.value,['weapon']);delete actor.saved;sheet.isEditable=false;await Sheet.DEFAULT_OPTIONS.actions.dsa5hFavorite.call(sheet,{}, {dataset:{itemId:'spell'}});assert.equal(actor.saved,undefined);});
test('empty character still renders every tab',async()=>{const {sheet}=await prepare();sheet.context.prepare={};sheet.context.conditions=[];const html=render(await sheet._prepareContext({}));assert.equal(elements(html,el=>el.attribs?.['data-tab-panel']).length,targetGeneration===13?9:10);assert(html.includes(localize('DSA5HELPERS.NoFavorites')));});
test('companion context is prepared for the custom root',async()=>{const {sheet}=await prepare();assert.equal(!!sheet.companionPrepared,targetGeneration>=14);});
test('every static action exists in module, Foundry or DSA5 action tables',()=>{const sources=[read('scripts/sheets/dsa5-helpers-character-sheet.js'),read('scripts/sheets/dsa5-helpers-npc-sheet.js'),...systemJs(['actor/actor-sheet.js','actor/character-sheet.js',...(targetGeneration>=14?['actor/companions/companion-handler-class.js']:[])]),fs.readFileSync(path.join(app,'client/applications/api/document-sheet.mjs'),'utf8')].join('\n');for(const p of modulePaths)for(const [,action]of read(p).matchAll(/data-action="([\w-]+)"/g))assert(new RegExp('\\b'+action+'\\s*:').test(sources),action+' has no registered handler');});
test('form field paths are present in installed system templates',()=>{const gather=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?gather(path.join(dir,e.name)):e.name.endsWith('.hbs')?[fs.readFileSync(path.join(dir,e.name),'utf8')]:[]);const refs=gather(path.join(dataRoot,'systems/dsa5/templates')).join('\n');const bundle=fs.existsSync(systemBundle)?fs.readFileSync(systemBundle,'utf8'):'';const inSchema=field=>{if(field==='systemFields.happyTalents.fields.value')return /happyTalents:new \w+\(\{value:new \w+\(\{initial:""/.test(bundle);const m=field.match(/^systemFields\.(tradition|guidevalue|energyfactor|happyTalents)\.fields\.(magical|clerical)$/);return !!m&&new RegExp(m[1]+':new \\w+\\(\\{magical:new \\w+\\(\\{initial:[^}]*label:"'+m[1]+'"[^}]*\\}\\),clerical:').test(bundle);};for(const source of modulePaths.map(read))for(const [field]of source.matchAll(/systemFields\.[\w.]+/g))assert(refs.includes(field)||inSchema(field)||(/^systemFields\.(tradition|guidevalue|energyfactor|happyTalents)\./.test(field)&&source.includes(field.split('.').slice(0,2).join('.')+')}}')||source.includes(field.split('.').slice(0,2).join('.')+'}}')),'unverified system schema path: '+field);});
test('localization keys used by nonempty hero resolve',async()=>{missing.clear();const {context}=await prepare();render(context);const unresolved=[...missing].filter(k=>k && !['Swords','Test coin'].includes(k));assert.deepEqual(unresolved,[]);});

test('spell extensions are matched like SpellExtension.forSource (#84)',async()=>{
 const {sheet}=await prepare();
 const items=[{id:'s1',type:'spell',name:'Spell A'},{id:'l1',type:'liturgy',name:'Spell A'},
  {id:'e1',type:'spellextension',name:'B ext',system:{source:'Spell A',category:'spell',talentValue:12,description:{value:'<p>b</p>'}}},
  {id:'e2',type:'spellextension',name:'A ext',system:{source:'Spell A',category:'spell',talentValue:8,description:{value:'<p>a</p>'}}},
  {id:'e3',type:'spellextension',name:'Lit ext',system:{source:'Spell A',category:'liturgy',description:{value:''}}},
  {id:'e4',type:'spellextension',name:'Other',system:{source:'Spell B',category:'spell',description:{value:''}}}];
 const ext=await sheet._spellExtensions.call({actor:{isOwner:true,items}});
 assert.deepEqual(ext.s1.map(e=>e.id),['e2','e1'],'nach FW-Voraussetzung sortiert, nur passende Kategorie');
 assert.deepEqual(ext.l1.map(e=>e.id),['e3']);assert.equal(Object.keys(ext).length,2);
 assert.deepEqual(await sheet._spellExtensions.call({actor:{isOwner:true,items:[items[0]]}}),{});
});
test('ranged weapons, charged magic, tradition items and companions render populated',async()=>{
 const {sheet}=await prepare();const p=sheet.context.prepare;
 const ranged=item('ranged','rangeweapon');ranged.LZ=3;ranged.progress=1;ranged.ammo=[{pickId:'ammo-id',name:'Bolts',selected:true}];p.wornMeleeWeapons=[];p.wornRangedWeapons=[ranged];
 const spell=p.magic.spellList[0];spell.LZ=2;spell.progress=1;spell.extensions='Test extension';sheet._spellExtensions=async()=>({[spell._id]:[{id:'ext-id',name:'Test extension',description:'<p>Extension text</p>'}]});
 p.magic.ritualList=[item('ritual','ritual')];p.magic.ceremony=[item('ceremony','ceremony')];
 const artifact=item('staff','specialability');artifact.system.artifact='staff';artifact.abilities=[{...item('ability','specialability'),AEpayable:true,OnUseEffect:true}];p.traditionArtifacts=[artifact];
 sheet.context.companionSections=[{visible:true,label:'COMPANIONS.Companion',contents:[{uuid:'Actor.companion',name:'Companion',img:'icons/svg/pawprint.svg',system:sheet.actor.system,prepareCompanion:{}}]}];sheet.context.hasCompanions=true;
 const html=render(await sheet._prepareContext({}));assert(html.includes(targetGeneration===13?'class="ammo-selector"':'data-ammo-id="ammo-id"'));assert(html.includes('data-action="chargeSpell"'));assert(html.includes('data-action="traditionPayCost"'));assert.equal(html.includes('data-action="memberCardLink"'),targetGeneration>=14);assert(html.includes('Test extension'));assert(html.includes('data-action="dsa5hToggleExtensions"'),'#84 Knopf');assert(html.includes('data-ext-list="'+spell._id+'"')&&html.includes('Extension text'),'#84 Liste mit Beschreibung');
});
test('body sub-tab: hands from worn weapons, a two-handed main weapon hides the off hand, figure flag and cast dialogs',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;
 const main=item('main','meleeweapon'),off=item('off','meleeweapon');main.system.worn={value:true,offHand:false};off.system.worn={value:true,offHand:true};
 p.wornMeleeWeapons=[main,off];p.wornRangedWeapons=[];actor.items.set('main',main);actor.items.set('off',off);
 let context=await sheet._prepareContext({});let html=render(context);
 assert(html.includes('data-sub-panel="combat:body"'));assert(context.dsa5h.subnav.find(n=>n.tab==='combat').items.some(i=>i.id==='body'));
 assert.equal(context.dsa5h.body.hands.length,2);assert.equal(context.dsa5h.body.freeSide,null,'both hands busy: no free side');assert(html.includes('data-dsa5h-hand="offhand"'));assert(html.includes('data-current="off"'));
 const offSelect=elements(html,el=>el.attribs?.['data-dsa5h-hand']==='offhand')[0];assert(!dom.findAll(el=>el.attribs?.value==='main'&&Object.hasOwn(el.attribs,'selected'),offSelect.children).length);
 assert.equal(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-hand-pill')).length,4,'AT/PA pills on both hands (Waffenkarte F, #40)');assert.equal(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-hand-card')).length,2);
 assert(html.includes('data-action="dsa5hBodyFigure"'),'figure switch in edit mode');assert(html.includes('data-cast-dialog="spell"'));
 main.wieldedTwoHand=true;context=await sheet._prepareContext({});html=render(context);
 assert.equal(context.dsa5h.body.hands.length,1);assert(context.dsa5h.body.single);assert(!html.includes('data-dsa5h-hand="offhand"'));
 // Schmaler Bogen (Issue #36): die von der beidhändigen Waffe belegte Seite nimmt die Rüstung auf (CSS über free-*).
 assert.equal(context.dsa5h.body.freeSide,'right');assert(html.includes('dsa5h-body-grid sides free-right'));
 const mainOptions=context.dsa5h.body.hands[0].options;assert(mainOptions.find(o=>o.id==='main').twoHanded);
 context.dsa5h.editMode=false;assert(!render(context).includes('data-action="dsa5hBodyFigure"'),'figure switch only in edit mode');
 assert(elements(html,el=>el.name==='img'&&String(el.attribs?.class??'').includes('dsa5h-body-figure')&&el.attribs.src===context.dsa5h.body.figure).length===1,'figure is a real img, not a CSS url() variable');assert(!html.includes('--figure'));
 const armor=n=>Array.from({length:n},(_,i)=>{const a=item('a'+i,'armor');a.system.protection={value:1};a.system.calculatedEncumbrance=0;return a;});
 // Rüstung mittig über der Figur (Issue #36, „Wappenschild“): Hauptrüstung = höchster RS, die übrigen Teile darunter;
 // zwischen den Händen; die Rüstungszeile gibt es nur noch auf dem Smartphone (eigene Sprungmarke, alle Teile als Kacheln).
 p.wornArmor=armor(4);p.wornArmor[2].system.protection.value=3;context=await sheet._prepareContext({});html=render(context);
 assert(!elements(html,el=>el.attribs?.class==='dsa5h-body-armor-row').length,'no armor row on desktop');
 assert.equal(context.dsa5h.body.mainArmor._id,'a2','highest RS is the main armor');assert.equal(context.dsa5h.body.zones,null,'no zones without the hit zone rule');
 const grid=elements(html,el=>String(el.attribs?.class??'').startsWith('dsa5h-body-grid'))[0];const gridKids=grid.children.filter(n=>n.type==='tag').map(n=>n.attribs.class);
 const centerAt=gridKids.findIndex(c=>c.includes('dsa5h-armor-center-crest'));assert(centerAt>0&&gridKids[centerAt-1].includes('left')&&gridKids[centerAt+1].includes('right'),'armor between the hands');
 const crestGroup=elements(html,el=>String(el.attribs?.class??'').startsWith('dsa5h-armor-crest-group'))[0];assert.equal(crestGroup.attribs['data-item-id'],'a2');
 assert.deepEqual(elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-armor-extra')).map(e=>e.attribs['data-item-id']),['a0','a1','a3'],'other pieces below the crest');
 assert(html.includes('data-action="dsa5hMainArmor"'),'edit mode: a click on another piece picks the main armor');
 context.dsa5h.editMode=false;assert(!render(context).includes('data-action="dsa5hMainArmor"'),'play mode: pieces open the item');context.dsa5h.editMode=true;
 actor.flags.mainArmor='a3';assert.equal((await sheet._prepareContext({})).dsa5h.body.mainArmor._id,'a3','flag picks the main armor');delete actor.flags.mainArmor;
 context.dsa5h.phone=true;const phoneHtml=render(context);context.dsa5h.phone=false;
 const armorRow=elements(phoneHtml,el=>el.attribs?.class==='dsa5h-body-armor-row')[0];assert(armorRow,'armor row on the phone');assert.equal(armorRow.attribs['data-sub-panel'],'combat:armor');
 assert.equal(dom.findAll(el=>String(el.attribs?.class??'').includes('dsa5h-body-armor-item'),armorRow.children).length,4,'phone: every piece as a tile');
 assert(!phoneHtml.includes('dsa5h-armor-center'),'phone: no armor in the middle');
 const top=elements(html,el=>el.attribs?.class==='dsa5h-body-top')[0];assert(top,'top bar');assert(dom.findAll(el=>el.attribs?.class==='dsa5h-body-ini',top.children).length===1,'initiative at the top');assert(dom.findAll(el=>el.attribs?.class==='dsa5h-quick-actions',top.children).length===1,'quick actions at the top');
 assert(!html.includes('dsa5h-figure-badge')&&!html.includes('dsa5h-figure-stats')&&!html.includes('dsa5h-body-armor-table'));
 const panelHtml=html.slice(html.indexOf('dsa5h-body-panel'));assert(panelHtml.indexOf('dsa5h-body-top')<panelHtml.indexOf('dsa5h-body-grid'),'quick actions above everything');
 // Übersicht entfällt (Issue #29): ihre Waffentabellen stehen im Körper-Reiter.
 assert(!html.includes('data-sub-panel="combat:combat"'));assert.deepEqual(context.dsa5h.subnav.find(n=>n.tab==='combat').items.map(i=>i.id),['body','skills']);assert.equal(sheet._subtabs.combat,'body');
 assert(!html.includes('dsa5h-weapon-row'),'no weapon tables any more');
 await Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hBodyFigure.call(sheet,{}, {dataset:{figure:'portrait'}});assert.deepEqual(actor.saved,{scope:'dsa5-helpers',key:'bodyFigure',value:'portrait'});
});
test('navigation rejects unknown tabs and preserves subtab selection',async()=>{
 const {sheet}=await prepare();const panel={dataset:{tabPanel:'combat'}};const sub={dataset:{subPanel:'combat:skills'}};const button={dataset:{parentTab:'combat',subtab:'skills'},classList:{toggle(_key,value){this.active=value;}},setAttribute(k,v){this[k]=v;}};
 sheet.element={dataset:{},querySelector(){return null;},querySelectorAll(selector){return selector==='[data-tab-panel]'?[panel]:selector==='[data-sub-panel]'?[sub]:selector==='[data-subtab]'?[button]:[];}};
 Sheet.DEFAULT_OPTIONS.actions.dsa5hSetTab.call(sheet,{}, {dataset:{tab:'invalid'}});assert.equal(sheet._currentTab,'cover');
 Sheet.DEFAULT_OPTIONS.actions.dsa5hSetTab.call(sheet,{}, {dataset:{tab:'combat'}});Sheet.DEFAULT_OPTIONS.actions.dsa5hSetSubTab.call(sheet,{},button);assert.equal(panel.hidden,false);assert(!sub.hidden,'sub-panels are never hidden (#32)');assert.equal(button['aria-pressed'],'true');await sheet._prepareContext({});assert.equal(sheet._subtabs.combat,'skills');
 Sheet.DEFAULT_OPTIONS.actions.dsa5hSetTab.call(sheet,{}, {dataset:{tab:'companion'}});assert.equal(sheet.tabGroups.sheet,'companion','inherited _onDropActor recognises the companion tab via tabGroups.sheet (#15)');
});
test('bags expose the category required by the inherited drop handler',async()=>{const {context}=await prepare();const html=render(context);const bag=elements(html,el=>el.attribs?.class==='item dsa5h-bag')[0];assert.equal(bag.attribs['data-category'],'bags');assert.equal(bag.attribs['data-item-id'],'bag');});
test('every item context-menu button has a .withContext target like the inherited _itemContextMenu expects',async()=>{const {context}=await prepare();const html=render(context);const hasWithContext=node=>(node.children??[]).some(c=>String(c.attribs?.class??'').split(/\s+/).includes('withContext')||hasWithContext(c));const buttons=elements(html,el=>el.attribs?.['data-action']==='itemContextMenu');assert(buttons.length);for(const el of buttons){let parent=el;while(parent&&!parent.attribs?.['data-item-id'])parent=parent.parent;assert(parent&&hasWithContext(parent),'itemContextMenu in item '+parent?.attribs?.['data-item-id']+' has no .withContext target');}});
test('rendered item actions resolve to an item or explicit advancement attribute',async()=>{const {context}=await prepare();const html=render(context);const actions=new Set(['itemEdit','itemContextMenu','skillSelect','chRollCombat','quantityClick','itemToggle','dsa5hEquip','rollAggregatedProbe','deleteItem','postItem','dsa5hFavorite']);for(const el of elements(html,el=>actions.has(el.attribs?.['data-action']))){let parent=el;while(parent&&!parent.attribs?.['data-item-id'])parent=parent.parent;assert(parent?.attribs?.['data-item-id'],el.attribs['data-action']+' has no item binding');}});
test('startup loads every referenced module partial and preserves inherited tab configuration',()=>{const entry=read('scripts/dsa5-helpers.js');for(const p of modulePaths)assert(entry.includes('modules/dsa5-helpers/'+p),p+' is not preloaded');assert(!/static TABS\s*=/.test(read('scripts/sheets/dsa5-helpers-character-sheet.js')));});
test('tradition pill opens the tradition special ability, bag tiles show a numeric fill level',async()=>{
 const {sheet,context}=await prepare();assert.deepEqual(context.dsa5h.traditionItems,{magical:'tradition',clerical:undefined});
 context.dsa5h.inventory[0].items[0].toggle=true;let html=render(context);assert(elements(html,el=>el.attribs?.['data-action']==='dsa5hEquip').length>0);assert.equal(Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hEquip.buttons.join(),'0,2');
 assert.deepEqual(context.dsa5h.bags[0].dsa5hFill,{weight:1.5,capacity:10,over:false});assert(html.includes('1.5 / 10'));assert(html.includes('width:15%'));
 sheet.context.prepare.sheetLocked=true;html=render(await sheet._prepareContext({}));
 const pill=elements(html,el=>String(el.attribs?.class??'')==='dsa5h-tradition-name')[0];assert.equal(pill.attribs['data-item-id'],'tradition');assert.equal(pill.attribs['data-action'],'itemEdit');
});
test('conditions get named +/− buttons on status and cover, minus reuses the system handler with right-click semantics',async()=>{
 const {sheet}=await prepare();sheet.context.conditions=[{_id:'effect',name:'CONDITION.inpain',value:1,img:'icons/svg/aura.svg',editable:4,manual:1,descriptor:'inpain'}];
 const html=render(await sheet._prepareContext({}));
 const downs=elements(html,el=>el.attribs?.['data-action']==='dsa5hConditionDown');const ups=elements(html,el=>el.attribs?.['data-action']==='conditionValue');
 assert.equal(downs.length,2);assert.equal(ups.length,2);
 const inDescriptor=node=>{for(let n=node.parent;n;n=n.parent)if(n.attribs?.['data-descriptor']==='inpain')return true;return false;};
 for(const b of [...downs,...ups]){assert(inDescriptor(b),'stepper needs a [data-descriptor] ancestor for _conditionValue');assert(b.attribs['aria-label']);assert.equal(b.attribs['aria-disabled'],undefined);}
 assert(Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hConditionDown);
 const calls=[];Sheet._conditionValue=function(ev,target){calls.push([this,ev.button,target]);};
 try{const target={};await Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hConditionDown.call(sheet,{button:0},target);assert.deepEqual(calls,[[sheet,2,target]]);}finally{delete Sheet._conditionValue;}
 sheet.context.conditions[0].manual=0;sheet.context.conditions[0].value=4;const capped=render(await sheet._prepareContext({}));
 for(const action of ['dsa5hConditionDown','conditionValue'])for(const b of elements(capped,el=>el.attribs?.['data-action']===action))assert.equal(b.attribs['aria-disabled'],'true');
});
test('talent search spans all groups without marking one, Sammelproben are part of the list, "only improved" hides FW 0, both render their controls',async()=>{
 const {sheet,context}=await prepare();const html=render(context);
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='dsa5hOnlyLearned' && el.attribs.role==='switch').length,1);
 assert.equal(elements(html,el=>el.attribs?.['data-talent-search-info']!==undefined).length,1);
 assert(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-skill-row item')).every(r=>r.attribs['data-fw']!==undefined));
 const row=(name,fw)=>({hidden:false,dataset:{fw:String(fw)},querySelector:()=>({textContent:name})});
 const grouped={};const mkPanel=(id,rows,inGroup=true)=>({hidden:true,dataset:{skillPanel:id},closest:()=>inGroup?grouped:null,querySelectorAll:()=>rows,querySelector:sel=>sel==='[data-only-learned-empty]'?(this_empty[id]??={hidden:true}):rows[0]});
 const this_empty={};
 const body=mkPanel('body',[row('Klettern',0),row('Fliegen',3)]),nature=mkPanel('nature',[row('Fährtensuchen',5)]),agg=mkPanel('aggregated',[],false);
 const info={hidden:true,querySelector:()=>info.text,text:{}};const filter={attrs:{},setAttribute(k,v){this.attrs[k]=v;},classList:{toggle(){}}};
 global.game.i18n.format=(k,d)=>k+':'+d.query;
 sheet.element={querySelectorAll:sel=>sel==='[data-skill-panel]'?[body,nature,agg]:[],querySelector:sel=>sel==='[data-talent-search-info]'?info:sel==='[data-action="dsa5hOnlyLearned"]'?filter:null};
 sheet._subtabs.skills='aggregated';sheet._search.talent='fähr';sheet._applyTalentSearch();
 assert.equal(body.hidden,true);assert.equal(nature.hidden,false);assert.equal(agg.hidden,true);assert.equal(info.hidden,false);
 sheet._search.talent='';sheet._subtabs.skills='body';Sheet.DEFAULT_OPTIONS.actions.dsa5hOnlyLearned.call(sheet);
 assert.equal(body.hidden,false);assert.equal(nature.hidden,false,'without a search all groups are listed');assert.deepEqual(body.querySelectorAll().map(r=>r.hidden),[true,false]);assert.equal(filter.attrs['aria-checked'],'true');assert.equal(info.hidden,true);assert.equal(agg.hidden,false,'Sammelproben follow the groups in the same scrolling list');
});
test('reload shows the system progress once, reset reuses the system handler with right-click semantics',async()=>{
 const {sheet}=await prepare();const p=sheet.context.prepare;
 const ranged=item('ranged','rangeweapon');ranged.LZ=3;ranged.progress='1/3';ranged.title='Ladestatus: 1/3';ranged.system.reloadTime={progress:1};p.wornMeleeWeapons=[];p.wornRangedWeapons=[ranged];
 const html=render(await sheet._prepareContext({}));
 const load=elements(html,el=>el.attribs?.['data-action']==='loadWeapon');assert.equal(load.length,1);
 assert(!/1\/3\s*\/\s*3/.test(html),'progress must not repeat LZ');
 const resets=elements(html,el=>el.attribs?.['data-action']==='dsa5hReloadReset');assert.equal(resets.length,1);assert(resets[0].attribs['aria-label']);
 const calls=[];Sheet._loadWeapon=function(ev,target){calls.push([this,ev.button,target]);};
 try{const target={};await Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hReloadReset.call(sheet,{button:0},target);assert.deepEqual(calls,[[sheet,2,target]]);}finally{delete Sheet._loadWeapon;}
 assert(Sheet.RIGHT_CLICK_ACTIONS.includes('[data-action="loadWeapon"]'));
 ranged.system.reloadTime.progress=0;assert.equal(elements(render(await sheet._prepareContext({})),el=>el.attribs?.['data-action']==='dsa5hReloadReset').length,0);
});
test('favorites render as grid cards with value, roll and star; weapon damage is a marked roll button everywhere',async()=>{
 const {context}=await prepare();const html=render(context);
 const cards=elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-fav-card'));assert.equal(cards.length,2);
 for(const card of cards){assert(card.attribs['data-item-id']);assert.equal(dom.findAll(el=>el.attribs?.['data-action']==='dsa5hFavorite',card.children).length,1);}
 const damage=elements(html,el=>el.attribs?.['data-mode']==='damage');assert(damage.length>=2);for(const b of damage)assert(String(b.attribs.class).includes('dsa5h-damage'));
});
test('god schips (#89, variant C): extra schips of other modules grouped per deity with count, overflow "+n" and overview',async()=>{
 const C=await loadSheet(),f=fixture(),sheet=new C();
 f.context.prepare.schips=[{value:1,cssClass:'fullSchip'}];
 const pip=(god,val,full)=>({val,path:`flags.dsa5.specialPoints.${god}.current`,tooltip:`GodsMenu.GodSchip.${god}.Description`,tooltipClass:'gods-rules-tooltip',cssClass:`${full?'fullSchip':'emptySchip'} gods-schip`,style:`background-image: url('${god}.webp');${full?'':' filter: grayscale(100%);'}`});
 f.context.prepare.extraSchips=[pip('Praios',1,true),pip('Praios',2,false),pip('Phex',1,false)];
 f.actor.flags={...(f.actor.flags??{}),dsa5:{specialPoints:{Praios:{value:2,current:1},Phex:{value:1,current:0}}}};
 Object.assign(sheet,{context:f.context,actor:f.actor,isEditable:true});
 const context=await sheet._prepareContext({});
 assert.deepEqual(context.dsa5h.godSchips.map(g=>[g.name,g.current,g.max,g.empty]),[['Praios',1,2,false],['Phex',0,1,true]]);
 const html=render(context);
 const gods=elements(html,el=>el.attribs?.['data-action']==='dsa5hGodSchip');assert.equal(gods.length,2,'one button per deity');
 assert.equal(gods[0].attribs['data-path'],'flags.dsa5.specialPoints.Praios.current');
 const text=n=>(n.children??[]).map(c=>c.data??text(c)).join('');assert.equal(text(gods[0]).trim(),'1/2');
 const icons=elements(html,el=>String(el.attribs?.class).includes('dsa5h-god-ico'));assert.doesNotMatch(icons[0].attribs.style,/grayscale/);assert.match(icons[1].attribs.style,/grayscale/,'empty image from the module');
 for(const b of gods)assert(String(b.parent.attribs.class).includes('dsa5h-fate-points'),'same row as the own schips');
 const more=elements(html,el=>el.attribs?.['data-action']==='dsa5hGodOverview');assert.equal(more.length,1);assert('hidden' in more[0].attribs,'"+n" only when space runs out');
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='extraSchipUpdate').length,0,'no single pips any more');
 const js=read('scripts/sheets/dsa5-helpers-character-sheet.js');assert.match(js,/dsa5hGodSchip: \{ handler: this\._godSchip, buttons: \[0, 2\] \}/);assert.match(js,/RIGHT_CLICK_ACTIONS = \['dsa5hGodSchip'/);
 const mod=read('scripts/sheets/god-schips.js');assert.match(mod,/export function fitGodSchips/);assert.match(mod,/scrollWidth > row\.clientWidth/);
 const none=render(await (async()=>{f.context.prepare.extraSchips=[];return sheet._prepareContext({});})());assert.equal(elements(none,el=>el.attribs?.['data-action']==='dsa5hGodOverview').length,0,'no "+n" without god schips');
});
test('attribute bar (#85): in play mode the attributes tab uses the same dice bar as all other tabs, tiles only when editing',async()=>{
 const {sheet,context}=await prepare();assert.equal(context.dsa5h.mode,'edit');
 const tiles=html=>elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-attr-tiles')).length;
 assert.equal(tiles(render(context)),1,'edit mode keeps the tiles with their advance buttons');
 sheet.context.prepare.sheetLocked=true;try{const play=await sheet._prepareContext({});assert.equal(play.dsa5h.mode,'play');assert.equal(tiles(render(play)),0);}finally{sheet.context.prepare.sheetLocked=false;}
 assert.match(read('scripts/sheets/dsa5-helpers-character-sheet.js'),/\[data-attr-overlay\]'\)\?\.toggleAttribute\('hidden', this\._currentTab === 'main' && root\.dataset\.mode !== 'play'\)/);
});
test('favorites for advantages, disadvantages and languages (#81, #82): stars on the chips, cover group with level, no roll',async()=>{
 const C=await loadSheet(),f=fixture(),sheet=new C();
 const adv=Object.assign(item('adv','advantage'),{name:'Dunkelsicht',system:{step:{value:2},max:{value:2}}});
 const dis=Object.assign(item('dis','disadvantage'),{name:'Pech',system:{step:{value:1},max:{value:3}}});
 const lang=Object.assign(item('lang','specialability'),{name:'Sprache (Garethi)',system:{step:{value:3},maxRank:{value:3},category:{value:'language'}}});
 f.context.prepare.advantages=[adv];f.context.prepare.disadvantages=[dis];f.context.prepare.specAbs={...f.context.prepare.specAbs,language:[lang]};
 for(const i of [adv,dis,lang])f.actor.items.set(i._id,i);
 f.actor.flags.favorites=['adv','lang'];Object.assign(sheet,{context:f.context,actor:f.actor,isEditable:true});
 const context=await sheet._prepareContext({});const groups=Object.fromEntries(context.dsa5h.favoriteGroups.map(g=>[g.label,g]));
 assert.deepEqual(groups['DSA5HELPERS.AdvantagesDisadvantages'].items.map(i=>i._id),['adv']);assert.equal(groups['DSA5HELPERS.AdvantagesDisadvantages'].rank,true);
 assert.deepEqual(groups['SpecCategory.language'].items.map(i=>i._id),['lang']);
 assert.equal(groups['DSA5HELPERS.SpecialAbilities']?.items.some(i=>i._id==='lang')??false,false,'languages are not doubled under special abilities');
 const html=render(context);
 for(const id of ['adv','dis','lang'])assert.equal(elements(html,el=>el.attribs?.['data-action']==='dsa5hFavorite'&&el.attribs['data-item-id']===id&&String(el.attribs.class).includes('dsa5h-chip-fav')).length,1,id);
 const card=id=>elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-fav-card')&&el.attribs['data-item-id']===id)[0];
 for(const [id,level] of [['adv','II'],['lang','III']]){const c=card(id);assert(c,id);const value=dom.findOne(el=>String(el.attribs?.class??'').includes('dsa5h-fav-card-value'),c.children);assert.equal(dom.textContent(value).trim(),level);
  assert.equal(dom.findAll(el=>['skillSelect','chRollCombat','dsa5hConsume'].includes(el.attribs?.['data-action']),c.children).length,0,'no roll on trait cards');}
});
test('favorites for equipment and special abilities (#30): stars on inventory rows and SF chips, consume via the system, names open the item sheet',async()=>{
 const C=await loadSheet(),f=fixture(),sheet=new C();
 const potion=item('potion','consumable');f.context.prepare.inventory.consumables={show:true,dataType:'consumable',items:[potion]};f.actor.items.set('potion',potion);for(const i of [f.context.prepare.inventory.tools.items[0],...Object.values(f.context.prepare.specAbs).flat()])f.actor.items.set(i._id,i);
 f.actor.flags.favorites=['tool','bag-child','potion','general','combat','weapon'];Object.assign(sheet,{context:f.context,actor:f.actor,isEditable:true});
 const context=await sheet._prepareContext({});const groups=Object.fromEntries(context.dsa5h.favoriteGroups.map(g=>[g.label,g.items.map(i=>i._id)]));
 assert.deepEqual(groups['DSA5HELPERS.Tabs.inventory'].sort(),['bag-child','potion','tool']);assert.deepEqual(groups['DSA5HELPERS.SpecialAbilities'].sort(),['combat','general']);assert.deepEqual(groups['DSA5HELPERS.Weapons'],['weapon']);
 const html=render(context);
 const rows=elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-inventory-row')&&el.name==='div'&&!String(el.attribs.class).includes('row-head'));assert.equal(rows.length,2);
 for(const row of rows)assert.equal(dom.findAll(el=>el.attribs?.['data-action']==='dsa5hFavorite',row.children).length,1);
 assert.equal(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-chip-fav')).length,2);
 const consume=elements(html,el=>el.attribs?.['data-action']==='dsa5hConsume');assert.equal(consume.length,1);
 const names=elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-fav-name')&&!(function inSuggest(n){return !!n&&(String(n.attribs?.class??'').includes('dsa5h-suggest-card')||inSuggest(n.parent));})(el));assert.equal(names.length,6);for(const n of names)assert.equal(n.attribs['data-action'],'itemEdit');
 let consumed;sheet.consumeItem=async i=>{consumed=i;};sheet._getItemId=()=>'potion';await Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hConsume.call(sheet,{},{});assert.equal(consumed,potion);
});
test('aggregated tests can be added in play mode',async()=>{
 const {sheet}=await prepare();sheet.context.prepare.sheetLocked=true;const ctx=await sheet._prepareContext({});assert.equal(ctx.dsa5h.editMode,false);
 assert.equal(elements(render(ctx),el=>el.attribs?.['data-action']==='itemCreate' && el.attribs['data-type']==='aggregatedTest').length,1);
});
test('ammo row: selection inside a dropdown incl. "no ammunition", magazine count with swap button',async()=>{
 const {sheet}=await prepare();const p=sheet.context.prepare;
 const ranged=item('ranged','rangeweapon');ranged.LZ=2;ranged.progress='0/2';ranged.system.reloadTime={progress:0};ranged.ammo=[{pickId:'mag-id',name:'Magazin',count:'2',selected:true}];ranged.selectedAmmo={pickId:'mag-id',img:'x.webp',tooltip:'Magazin',count:'2'};ranged.clearAmmo={pickId:'clear',selected:false};ranged.ammoCurrent=10;ranged.ammoMax=10;p.wornMeleeWeapons=[];p.wornRangedWeapons=[ranged];
 const html=render(await sheet._prepareContext({}));
 const picker=elements(html,el=>targetGeneration===13?el.name==='select'&&el.attribs?.class==='ammo-selector':el.name==='details'&&String(el.attribs?.class).includes('dsa5h-ammo-pick'));assert.equal(picker.length,1);
 if(targetGeneration>=14){const picks=dom.findAll(el=>el.attribs?.['data-action']==='selectAmmo',picker[0].children).map(el=>el.attribs['data-ammo-id']);assert.deepEqual(picks,['mag-id','clear']);}else{assert.equal(picker[0].attribs['data-item-id'],'ranged');assert(!picker[0].attribs.name,'system listener owns the update');}
 const swap=elements(html,el=>el.attribs?.['data-action']==='itemSwapMag');assert.equal(swap.length,1);assert.equal(swap[0].attribs['aria-disabled'],'true');assert(swap[0].attribs['aria-label']);
});
test('AP total/spent editable only in edit mode; combat skill search and two-column status render',async()=>{
 const {sheet,context}=await prepare();const html=render(context);
 const names=elements(html,el=>el.attribs?.name).map(el=>el.attribs.name);
 assert(names.includes('system.details.experience.total'));assert(names.includes('system.details.experience.spent'));
 assert.equal(elements(html,el=>String(el.attribs?.class).includes('combatSkillSearch')).length,1);
 assert(elements(html,el=>String(el.attribs?.class).split(' ').includes('dsa5h-two-col')).length>=3);
 sheet.context.prepare.sheetLocked=true;const play=render(await sheet._prepareContext({}));
 assert(!elements(play,el=>el.attribs?.name==='system.details.experience.total').length);
});
test('OnUse die button (issue #9): same system action on weapons, armor, body tab, chips, inventory and tradition items',async()=>{
 const {sheet}=await prepare();const p=sheet.context.prepare;
 const main=item('main','meleeweapon');main.OnUseEffect=true;main.system.worn={value:true,offHand:false};p.wornMeleeWeapons=[main];p.wornRangedWeapons=[];sheet.actor.items.set('main',main);
 const armor=item('armor2','armor');armor.OnUseEffect=true;armor.system.protection={value:1};p.wornArmor=[armor];
 p.specAbs.general[0].OnUseEffect=true;
 const html=render(await sheet._prepareContext({}));
 const buttons=elements(html,el=>el.attribs?.['data-action']==='onUseItem');
 for(const b of buttons){assert(String(b.attribs.class).includes('dsa5h-onuse'));assert(b.attribs['aria-label']);assert(!dom.textContent(b).includes('▶'));}
 const owners=new Set(buttons.map(b=>{let n=b.parent;while(n&&!n.attribs?.['data-item-id'])n=n.parent;return n?.attribs['data-item-id'];}));
 for(const id of ['main','armor2','general'])assert(owners.has(id),'onUse button inside [data-item-id='+id+']');
 assert(buttons.length>=3,'body armor, body hand, chip');
});
test('aim progress (issue #8) shows only once the weapon is aimed, with the system texts',async()=>{
 const {sheet}=await prepare();const p=sheet.context.prepare;
 const ranged=item('ranged','rangeweapon');ranged.LZ=2;ranged.progress='2/2';ranged.system.reloadTime={progress:2};ranged.system.aimTime={progress:0};p.wornMeleeWeapons=[];p.wornRangedWeapons=[ranged];
 let html=render(await sheet._prepareContext({}));assert(!html.includes('dsa5h-aim'));
 ranged.system.aimTime.progress=1;ranged.aimProgress='1/2';ranged.aimTitle='Zielen (1/2)';html=render(await sheet._prepareContext({}));
 const aim=elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-aim'));assert.equal(aim.length,1);assert(dom.textContent(aim[0]).includes('1/2'));assert.equal(aim[0].attribs['data-tooltip'],'Zielen (1/2)');assert(!aim[0].attribs.class.includes('dsa5h-aim-done'));
 ranged.system.aimTime.progress=2;html=render(await sheet._prepareContext({}));assert(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-aim-done')).length===1);
});
test('aggregated tests show dice and FW of the referenced skill and still roll via rollAggregatedProbe',async()=>{
 const {sheet}=await prepare();const p=sheet.context.prepare;
 const agg=item('agg','aggregatedTest');agg.system.talent={value:'Test skill',value2:'Unknown skill'};agg.system.interval=valueField('1h');agg.system.usedTestCount=valueField(1);agg.system.allowedTestCount=valueField(7);agg.system.cummulatedQS=valueField(3);p.aggregatedtests=[agg];
 const context=await sheet._prepareContext({});assert.equal(context.dsa5h.aggregated[0].talents.length,2);assert.equal(context.dsa5h.aggregated[0].talents[0].skill?._id,'skill');
 const html=render(context);const rolls=elements(html,el=>el.attribs?.['data-action']==='rollAggregatedProbe');assert.equal(rolls.length,2);
 assert.equal(rolls[0].attribs['data-which'],'');assert(String(rolls[0].attribs.class).includes('dsa5h-skill-probe'));assert.equal(dom.findAll(el=>String(el.attribs?.class??'').includes('dsa5h-probe-die'),rolls[0].children).length,3);
 assert.equal(rolls[1].attribs['data-which'],'2');assert(elements(html,el=>el.attribs?.class==='dsa5h-aggregated-fw').length===1);
 assert(Sheet.FOCUS_KEYS.includes('which'));
});
test('base values: dodge and initiative rows, every base value name carries the system formula tooltip',async()=>{
 const {context}=await prepare();const html=render(context);
 for(const key of ['wounds','astralenergy','karmaenergy','fatePoints','soulpower','toughness','coldProtection','heatProtection','speed','sizeCategory','dodge','initiative','initDie','initDieMod'])assert(html.includes(`data-tooltip="FORMULA.${key}"`),key);
 assert(html.includes('name="system.status.dodge.modifier"'));assert(html.includes('name="system.status.initiative.modifier"'));assert.equal(context.dsa5h.initiative,10);
 // Initiativewürfel + Würfel-Mod nur im Bearbeiten-Modus (Nutzer 2026-09-30): Zeilen tragen .dsa5h-edit-only.
 for(const name of ['system.status.initiative.die','system.status.initiative.diemodifier']){const input=elements(html,el=>el.attribs?.name===name);assert.equal(input.length,1,name);let row=input[0];while(row&&!String(row.attribs?.class??'').split(' ').includes('row'))row=row.parent;assert(String(row.attribs.class).includes('dsa5h-edit-only'),name);}
});
test('weapons link their combat technique with KtW; the ranged hand on the body tab shows reload and magazine',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;
 p.combatskills[0].name='Swords';
 const ranged=item('ranged','rangeweapon');ranged.LZ=2;ranged.progress='1/2';ranged.title='Ladestatus: 1/2';ranged.system.reloadTime={progress:1};ranged.system.aimTime={progress:0};ranged.system.worn={value:true,offHand:false};ranged.ammoCurrent=3;ranged.ammoMax=10;
 p.wornMeleeWeapons=[];p.wornRangedWeapons=[ranged];actor.items.set('ranged',ranged);
 let html=render(await sheet._prepareContext({}));
 const links=elements(html,el=>el.attribs?.['data-action']==='dsa5hJumpCombatSkill');
 assert.equal(links.length,1,'hand (the weapon tables are gone, #29)');assert(links.every(l=>l.attribs['data-skill-id']==='combatskill'&&dom.textContent(l).includes('7')&&l.attribs['aria-label']));
 assert.equal(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-hand-ranged')).length,1);
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='loadWeapon').length,1,'hand');
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='itemSwapMag').length,1,'hand');
 p.combatskills[0].name='Other';html=render(await sheet._prepareContext({}));
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='dsa5hJumpCombatSkill').length,0,'no jump link without a matching technique');
});
test('body tab: a free off hand renders compactly below the main hand, its tile is the weapon picker',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;
 const main=item('main','meleeweapon');main.system.worn={value:true,offHand:false};p.wornMeleeWeapons=[main];p.wornRangedWeapons=[];actor.items.set('main',main);
 let context=await sheet._prepareContext({});let html=render(context);
 assert(context.dsa5h.body.offFree);assert.equal(elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-body-side right off-free')).length,1,'free off hand on the right');
 const free=elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-hand-free'))[0];assert(free);
 const select=dom.findAll(el=>el.name==='select'&&el.attribs['data-dsa5h-hand']==='offhand',free.children);assert.equal(select.length,1);assert(select[0].attribs['aria-label']);
 const off=item('off','meleeweapon');off.system.worn={value:true,offHand:true};p.wornMeleeWeapons=[main,off];actor.items.set('off',off);
 context=await sheet._prepareContext({});html=render(context);assert(!context.dsa5h.body.offFree);assert(!html.includes('dsa5h-hand-free'));
});

test('body tab (#79): with ignored hand limits the hand shows the weapon chosen last, the other stays worn',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;
 const a=item('a','meleeweapon');a.system.worn={value:true,offHand:false};const b=item('b','rangeweapon');b.system.worn={value:true,offHand:false,requiresBothHands:true};
 p.wornMeleeWeapons=[a];p.wornRangedWeapons=[b];actor.items.set('a',a);actor.items.set('b',b);
 let body=(await sheet._prepareContext({})).dsa5h.body;assert.equal(body.hands[0].item._id,'a','without a choice the first worn weapon');
 actor.flags.handChoice={main:'b'};body=(await sheet._prepareContext({})).dsa5h.body;
 assert.equal(body.hands[0].item._id,'b','chosen weapon in the hand');assert(body.alsoWorn.some(w=>w.item._id==='a'),'previous weapon stays worn');
 actor.saved=undefined;actor._ignoresWeaponHandLimits=()=>false;await sheet._rememberHand('a','main');assert.equal(actor.saved,undefined,'nothing stored with normal hand limits');
 actor._ignoresWeaponHandLimits=()=>true;await sheet._rememberHand('a','offhand');assert.deepEqual(actor.saved.value,{main:'b',offhand:'a'});
 delete actor._ignoresWeaponHandLimits;actor.system.config={ignoreWeaponHandLimits:true};actor.saved=undefined;await sheet._rememberHand('c','main');assert.deepEqual(actor.saved?.value?.main,'c','DSA7 (v13): Einstellung ohne Hilfsmethode');
});
test('bag tiles open the bag on its content tab (#80)',async()=>{
 const {context}=await prepare();const html=render(context);const open=elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-bag-open'))[0];
 assert.equal(open.attribs['data-action'],'dsa5hOpenBag');const C=await loadSheet();assert.equal(typeof C.DEFAULT_OPTIONS.actions.dsa5hOpenBag,'function');
 let opened=0;const sheetStub={tabGroups:{},rendered:false};const self={actor:{items:new Map([['bag',{system:{isBagWithContents:true},sheet:sheetStub}]])},_getItemId:()=>'bag',constructor:{_itemEdit(){opened++;}}};
 C.DEFAULT_OPTIONS.actions.dsa5hOpenBag.call(self,{},{});assert.equal(sheetStub.tabGroups.sheet,'containerContent');assert.equal(opened,1);
});

test('character builder button replaces the species field only when the system allows building (issue #10)',async()=>{
 const {sheet}=await prepare();let html=render(await sheet._prepareContext({}));
 assert(!html.includes('data-action="startCharacterBuilder"'));assert(html.includes('name="system.details.species.value"'));
 sheet.context.prepare.canBuild=true;html=render(await sheet._prepareContext({}));
 assert(html.includes('data-action="startCharacterBuilder"'));assert(!html.includes('name="system.details.species.value"'));
 assert.equal(Sheet.DEFAULT_OPTIONS.ownerActions.startCharacterBuilder,Sheet._startCharacterBuilder);
});
test('frame listeners are re-attached when Foundry builds a new window element after close (drag via head)',async()=>{
 const {sheet,context}=await prepare();const base=Object.getPrototypeOf(Sheet.prototype);base._onRender??=async function(){};
 const frame=()=>{const types=[];return {types,dataset:{},classList:{toggle(){},add(){},remove(){},contains:()=>false},querySelector:()=>null,querySelectorAll:()=>[],addEventListener:t=>types.push(t)};};
 const first=frame();sheet.element=first;await sheet._onRender(context,{});await sheet._onRender(context,{});
 assert.equal(first.types.filter(t=>t==='pointerdown').length,1,'re-render of the same frame must not add listeners twice');
 const second=frame();sheet.element=second;await sheet._onRender(context,{});
 assert(second.types.includes('pointerdown'),'new frame after close/reopen lost the head drag listener');assert(second.types.includes('dblclick'),'double-click on the head minimizes like the system sheet');
});
test('patrons (own list prepare.patrons since DSA5 8.1.8) render on the magic tab only when present',async()=>{
 const {sheet}=await prepare();let html=render(await sheet._prepareContext({}));assert(!html.includes(localize('TYPES.Item.patron')));
 sheet.context.prepare.patrons=[{_id:'patron-1',name:'Katzenpatron',img:'icons/svg/cat.svg',system:{}}];html=render(await sheet._prepareContext({}));
 const chip=elements(html,el=>el.attribs?.['data-item-id']==='patron-1')[0];assert(chip,'patron chip missing');
 let panel=chip;while(panel&&!panel.attribs?.['data-tab-panel'])panel=panel.parent;assert.equal(panel?.attribs['data-tab-panel'],'magic');
});
const importChangelog=()=>import('data:text/javascript;base64,'+Buffer.from(read('scripts/apps/changelog.js')).toString('base64'));
// Vereinfachtes foundry.utils.isNewerVersion für reine x.y.z-Versionen.
const isNewer=(a,b)=>{const pa=a.split('.').map(Number),pb=b.split('.').map(Number);for(let i=0;i<3;i++)if((pa[i]||0)!==(pb[i]||0))return (pa[i]||0)>(pb[i]||0);return false;};
test('changelog splits the shipped CHANGELOG.md per version and filters unseen sections (issues #11/#12)',async()=>{
 const {parseChangelog,sectionsSince}=await importChangelog();
 const sections=parseChangelog(read('CHANGELOG.md'));const versions=sections.map(s=>s.version);
 assert(versions.includes('0.2.0')&&versions.includes('0.1.0'));assert(sections.every(s=>/^\d+\.\d+\.\d+$/.test(s.version)),'every heading is a version: '+versions);
 assert(!sections.some(s=>/^\[[^\]]+\]:/m.test(s.body)),'compare-link definitions are stripped');assert.equal(sections.find(s=>s.version==='0.2.0').date,'2026-09-30');
 const md='# Changelog\n\n## [0.3.0] — unveröffentlicht\n\n- c\n\n## [0.2.0] — 2026-09-30\n\n- b\n\n## [0.1.0] — 2026-09-29\n\n- a\n\n[0.2.0]: https://x\n';const all=parseChangelog(md);
 assert.deepEqual(sectionsSince(all,'0.1.0','0.2.0',isNewer).map(s=>s.version),['0.2.0'],'unreleased newer section stays hidden');
 assert.deepEqual(sectionsSince(all,'','0.2.0',isNewer).map(s=>s.version),['0.2.0','0.1.0'],'first install shows everything up to the installed version');
 assert.equal(all[2].body,'- a');
});
test('changelog window and settings: template, localization and registration order',()=>{
 missing.clear();const html=H.compile(read('templates/changelog.hbs'))({filtered:true,installed:'0.3.0',sections:[{version:'0.3.0',date:'2026-10-01',html:'<ul><li>x</li></ul>'}],url:'https://x'});
 assert(html.includes('data-action="showAll"'));assert(html.includes('<li>x</li>'));assert(!html.includes('data-action="jumpTo"'),'no version bar for a single section');
 const full=H.compile(read('templates/changelog.hbs'))({filtered:false,sections:[{version:'0.3.0',html:''},{version:'0.2.0',html:''}]});const details=elements(full,el=>el.name==='details');
 assert.equal(elements(full,el=>el.attribs?.['data-action']==='jumpTo').length,2);assert.deepEqual(details.map(d=>'open' in d.attribs),[true,false],'only the newest version starts open');assert.deepEqual([...missing],[]);
 const entry=read('scripts/dsa5-helpers.js');for(const key of ['defaultSheet','lastSeenVersion'])assert(entry.indexOf(`'${key}'`)<entry.indexOf('if (!Dsa5HelpersCharacterSheet)'),key+' must be registered even without the DSA5 sheet');
 assert(/makeDefault: game\.settings\.get\('dsa5-helpers', 'defaultSheet'\)/.test(entry));
assert(/types: \['creature'\], makeDefault: game\.settings\.get\('dsa5-helpers', 'defaultCreatureSheet'\)/.test(entry),'creature sheet default via setting');assert(entry.indexOf("'defaultCreatureSheet'")<entry.indexOf('registerSheet('),'defaultCreatureSheet registered before sheets');assert(/key: 'defaultCreatureSheet', kind: 'checkbox', when: \(\) => !isFoundry13\(\)/.test(read('scripts/apps/sheet-settings.js')),'creature default in sheet menu, v14 only');for(const lang of ['de','en']){const l=JSON.parse(read(`lang/${lang}.json`)).DSA5HELPERS;assert(l.Settings.DefaultCreatureSheet.Name&&l.Settings.DefaultCreatureSheet.Hint,lang+' DefaultCreatureSheet');}
 for(const lang of ['de','en']){const l=JSON.parse(read(`lang/${lang}.json`)).DSA5HELPERS;for(const k of ['Title','Open','Hint','Updated','ShowAll','OnGitHub','Missing','Versions'])assert(l.Changelog[k],lang+' Changelog.'+k);assert(l.Settings.DefaultSheet.Name&&l.Settings.DefaultSheet.Hint);}
});
test('Steigerungsplaner (#17): advanceWrapper is inherited, planner tab only with the planner module',async()=>{
 // Eigener ownerActions-Eintrag würde die Funktion vor dem libWrapper-Wrap des Planers festhalten (Shift-Klick steigert dann sofort).
 assert(!Object.hasOwn(Sheet.DEFAULT_OPTIONS.ownerActions,'advanceWrapper'));
 const {sheet,context}=await prepare();assert(!context.dsa5h.tabs.some(t=>t.id==='steigerungsplaner'));assert(!render(context).includes('steigerungsplaner-tab'));
 const plannerTemplate=path.join(dataRoot,'modules/dsa5-steigerungsplaner/templates/planner-tab.hbs');if(!fs.existsSync(plannerTemplate))return;
 // #121: Der Planer verschiebt seine Reiter-Datei zwischen Versionen (v14.1.0: scripts/sheet/tab.js); einer unserer Pfade muss passen.
 const plannerFiles=JSON.parse(read('scripts/compat/steigerungsplaner.js').match(/PLANNER_TAB_FILES = (\[[^\]]*\])/)[1].replace(/'/g,'"'));
 assert(plannerFiles.some(f=>fs.existsSync(path.join(dataRoot,'modules/dsa5-steigerungsplaner',f))),'installed planner has its tab file at one of PLANNER_TAB_FILES');
 const calls=[];const PlannerTab={async prepareContext(s,c){calls.push(s);c.plannerSections=[{label:'Körpertalente',cssClass:'body',groups:[{type:'item',key:'skill',label:'Test skill',icon:'x.webp',steps:[{id:'a',from:7,to:8,cost:2}]}]}];c.plannerTotalCost=2;c.plannerAvailableXP=100;return c;},attachListeners(){}};
 global.game.modules=new Map([['dsa5-steigerungsplaner',{active:true,api:{PlannerTab}}],['lib-wrapper',{active:true}]]);global.foundry={utils:{getRoute:p=>'/'+p},applications:{handlebars:{loadTemplates:async()=>{}}}};
 H.registerPartial('modules/dsa5-steigerungsplaner/templates/planner-tab.hbs',fs.readFileSync(plannerTemplate,'utf8'));
 try{
  await (await import(dataUrl(read('scripts/compat/steigerungsplaner.js')))).initSteigerungsplaner();
  const ctx=await sheet._prepareContext({});assert(ctx.dsa5h.tabs.some(t=>t.id==='steigerungsplaner'));assert.equal(calls[0],sheet);
  const html=render(ctx);const panel=elements(html,el=>el.attribs?.['data-tab-panel']==='steigerungsplaner')[0];assert(panel);
  assert(elements(html,el=>/\bsteigerungsplaner-tab\b/.test(el.attribs?.class??'')&&/\bactive\b/.test(el.attribs.class))[0],'planner template gets the active class');assert(html.includes('data-plan-apply'));assert(/<button[^>]*data-tab="steigerungsplaner"[^>]*><i class="fas fa-list-check"/.test(html),'planner tab shows the planner icon');
  sheet.actor.isOwner=false;assert(!(await sheet._prepareContext({})).dsa5h.tabs.some(t=>t.id==='steigerungsplaner'),'owners only');
 }finally{delete global.game.modules;delete global.foundry;}
});
test('Gefährten-Reiter (#21): je Held per Titelleisten-Menü aus-/einblendbar, nur für Owner',{skip:targetGeneration===13?'DSA7 has no companion system':false},async()=>{
 const {sheet,actor,context}=await prepare();assert(context.dsa5h.tabs.some(t=>t.id==='companion'));
 const control=()=>sheet._getHeaderControls().find(c=>c.action==='dsa5hToggleCompanionTab');
 assert.equal(sheet._getHeaderControls()[0].action,'system','system controls stay');assert.equal(control().label,'DSA5HELPERS.CompanionTab.Hide');assert(localize(control().label)!==control().label);assert(control().visible.call(sheet));
 await Sheet.DEFAULT_OPTIONS.actions.dsa5hToggleCompanionTab.call(sheet);assert.deepEqual(actor.saved,{scope:'dsa5-helpers',key:'hideCompanionTab',value:true});
 actor.flags.hideCompanionTab=true;sheet._currentTab='companion';const hidden=await sheet._prepareContext({});assert(!hidden.dsa5h.tabs.some(t=>t.id==='companion'));assert.equal(sheet._currentTab,'cover');
 assert.equal(control().label,'DSA5HELPERS.CompanionTab.Show');assert(localize(control().label)!==control().label);
 delete actor.saved;actor.isOwner=false;assert(!control().visible.call(sheet));await Sheet.DEFAULT_OPTIONS.actions.dsa5hToggleCompanionTab.call(sheet);assert.equal(actor.saved,undefined);
});
test('Fensterrahmen (#22): eigene Rahmengrafik eingebunden, Ziehen am oberen Rahmenband und an freien Kopfstellen',async()=>{
 const css=read('styles/dsa5-helpers-character-sheet.css');assert(fs.existsSync(path.join(root,'styles/dsa5-helpers-frame.svg')),'run node tools/gen-frame.cjs');
 assert(/border-image: url\('dsa5-helpers-frame\.svg'\) 24 16 16 16/.test(css));assert(!css.includes('backgrounds/actor.webp'));
 assert(read('styles/dsa5-helpers-frame.svg').includes('tools/gen-frame.cjs'),'generated file header');
 const {sheet}=await prepare();const el={getBoundingClientRect:()=>({top:100})};sheet.element=el;global.getComputedStyle=()=>({borderTopWidth:'24px'});
 const node=(head,excluded)=>({closest:sel=>sel==='.dsa5h-head'?head:excluded});
 try{
  assert(sheet._isDragHandle({target:el,clientY:110}),'top frame band');assert(!sheet._isDragHandle({target:el,clientY:130}),'side/bottom border below the top band');
  assert(sheet._isDragHandle({target:node(true,null),clientY:300}),'free spot in the head');assert(!sheet._isDragHandle({target:node(true,{}),clientY:300}),'buttons in the head');assert(!sheet._isDragHandle({target:node(null,null),clientY:300}),'outside the head');
 }finally{delete global.getComputedStyle;}
});
test('Traditions-Badge (#23): Name und Symbol aus der Sonderfertigkeit, sonst aus dem Freitextfeld',async()=>{
 const {sheet}=await prepare();sheet.actor.system.tradition={magical:'',clerical:'Praioskirche'};sheet.context.prepare.sheetLocked=true;
 const context=await sheet._prepareContext({});
 assert.deepEqual(context.dsa5h.tradition.magical,{name:'Gildenmagier',fromItem:'Gildenmagier',derived:false},'tradition SF wins like in the system');
 assert.deepEqual(context.dsa5h.tradition.clerical,{name:'Praioskirche',fromItem:'',derived:false},'free-text field without SF');
 const html=render(context);const names=elements(html,el=>el.attribs?.class==='dsa5h-tradition-name-text').map(el=>dom.textContent(el));
 assert.deepEqual(names,['Gildenmagier','Praioskirche']);
 const icons=elements(html,el=>el.attribs?.class==='dsa5h-tradition-icon').map(el=>el.attribs.src);
 assert(icons.includes('systems/dsa5/icons/traditionen/gildenmagier.webp'));assert(icons.includes('systems/dsa5/icons/months/Praios.webp'));
});
// DSA5 ab 8.2: genau eine Traditions-SF je Art gibt Name, Leiteigenschaft, Faktor und glückliche Talente vor
test('Traditionen aus der Sonderfertigkeit (DSA5 8.2): gesperrte Werte, glückliche Talente aus der SF, SF auch in der Liste',async()=>{
 const prev=globalThis.CONFIG;globalThis.CONFIG={...(prev??{}),Item:{dataModels:{specialability:{schema:{fields:{isTradition:{}}}}}}};
 try{
  const {sheet}=await prepare();
  const priest=sheet.actor.items.find(i=>i.name==='Tradition (Gildenmagier)');
  Object.assign(priest.system,{isTradition:true});
  const kor={...priest,_id:'kor',id:'kor',name:'Tradition (Korkirche)',system:{...priest.system,category:{value:'clerical'},isTradition:true,happyTalents:'Einschüchtern, Kraftakt'}};
  sheet.actor.items.push?sheet.actor.items.push(kor):sheet.actor.items.set(kor._id,kor);
  sheet.actor.system.happyTalents={value:'Alt, Veraltet, Weg'};
  sheet.context.prepare.traditionAbilities={magical:[priest],clerical:[kor]};
  sheet.context.prepare.sortedSpecs.clerical=['clerical'];sheet.context.prepare.sortedSpecs.magical=['magical'];
  const context=await sheet._prepareContext({});
  assert.equal(context.dsa5h.tradition.clerical.derived,true);assert.equal(context.dsa5h.tradition.clerical.happyTalents,'Einschüchtern, Kraftakt');
  assert.equal(context.dsa5h.happyTalentsCount,2,'count from the SF');
  assert(context.dsa5h.specs.clerical.some(g=>g.items.includes(kor)),'tradition SF listed again');
  context.dsa5h.editMode=true;const html=render(context);
  const named=n=>elements(html,el=>el.name==='select'||el.name==='input'||el.name==='textarea').filter(el=>el.attribs.name===n);
  for(const n of ['system.guidevalue.clerical','system.energyfactor.clerical','system.guidevalue.magical','system.energyfactor.magical','system.happyTalents.value'])assert(named(n).length&&named(n).every(el=>'disabled' in el.attribs),n+' locked');
  assert(!named('system.tradition.clerical').length&&!named('system.tradition.magical').length,'no free-text tradition with SF');
  assert(named('system.feature.clerical').every(el=>!('disabled' in el.attribs)),'feature stays editable');
 }finally{globalThis.CONFIG=prev;}
});
test('Titelleisten-Plakette (#24): kein eigenes ::before/::after an Foundrys Kopfknöpfen (dort zeichnet Font Awesome das Symbol)',()=>{
 const root=postcss.parse(read('styles/dsa5-helpers-character-sheet.css'));const bad=[];
 root.walkRules(rule=>{for(const sel of rule.selectors)if(/\.header-control[^,\s]*::?(before|after)/.test(sel))bad.push(sel);});
 assert.deepEqual(bad,[]);
});
// ---- Würfelstatistik (Issue #28) ----
const {pathToFileURL}=require('node:url');
const esm=p=>import(pathToFileURL(path.join(root,p)).href);
test('Würfelstatistik (#28): Chi-Quadrat-p-Werte gegen Tabellenwerte, Einstufung und Mindestanzahl',async()=>{
 const s=await esm('scripts/dice-stats/stats.js');
 for(const [chi2,df,p] of [[30.144,19,.05],[36.191,19,.01],[11.0705,5,.05],[3.8415,1,.05],[2,4,Math.exp(-1)*2]])assert(Math.abs(s.chiSquarePValue(chi2,df)-p)<5e-5,`chi2=${chi2} df=${df}`);
 assert.equal(s.evaluateDie(Array(6).fill(0)).verdict,'empty');
 const few=s.evaluateDie([5,5,5,5,5,4]);assert.equal(few.verdict,'few');assert.equal(few.minRolls,30);
 const fair=s.evaluateDie(Array(20).fill(10));assert.equal(fair.verdict,'normal');assert.equal(fair.mean,10.5);assert.equal(fair.p,1);
 // 100 Würfe W6, Abweichung so gewählt, dass chi² knapp über der 5-%- bzw. 1-%-Schwelle liegt (df=5: 11,07 bzw. 15,09).
 assert.equal(s.evaluateDie([30,10,14,14,16,16]).verdict,'slight');
 assert.equal(s.evaluateDie([32,10,12,14,16,16]).verdict,'strong');
 const ev=s.evaluateDie([2,1,1]);assert.equal(ev.n,4);assert.deepEqual(ev.deviations.map(d=>+d.toFixed(2)),[.5,-.25,-.25]);
});
test('Würfelstatistik (#28): Speicherformat je Tag bleibt klein, Zeitraum-Summen und Übernahme des alten Formats',async()=>{
 const s=await esm('scripts/dice-stats/stats.js');const NOW=new Date(2026,9,2,22).getTime();
 const w=(i,v,n=20)=>Array.from({length:n},(_,k)=>k===i?v:0);
 const a=s.mergeCounts(null,{'2026-10-01':{d:{20:w(0,1)}}},NOW);
 assert.deepEqual(a,{v:2,days:{'2026-10-01':{d:{20:w(0,1)},m:{}}}});
 const b=s.mergeCounts(a,{'2026-10-01':{d:{20:[1]},m:{6:[0,0,3,0,0,0]}},'2026-10-02':{d:{20:w(19,2)}}},NOW);
 assert.equal(b.days['2026-10-01'].d[20][0],2);assert.equal(b.days['2026-10-01'].d[20].length,20);assert.deepEqual(b.days['2026-10-01'].m[6],[0,0,3,0,0,0]);
 assert.equal(a.days['2026-10-01'].d[20][0],1,'Eingabe wird nicht verändert');
 assert.deepEqual(s.playDays([b,{v:2,days:{'2026-09-24':{d:{},m:{}}}}]),['2026-10-02','2026-10-01','2026-09-24'],'neueste zuerst');
 const all=s.sumCounts(b);assert.equal(all.d[20][0],2);assert.equal(all.d[20][19],2);
 const day=s.sumCounts(b,{from:'2026-10-02',to:'2026-10-02'});assert.equal(day.d[20][0],0);assert.equal(day.d[20][19],2);assert.deepEqual(day.m,{});
 assert.equal(s.sumCounts(b,{from:'2026-10-02'}).d[20][19],2);assert.equal(s.sumCounts(b,{to:'2026-10-01'}).d[20][19],0,'offene Grenzen');
 assert.deepEqual(s.dieTypes([all,{d:{6:[1,0,0,0,0,0],3:[0,0,0]}}],'d'),[20,6],'leere Zähler und fremde Würfelart zählen nicht; W20 vorn');
 // Ein Tag reicht bis 6 Uhr: 1 Uhr nachts zählt zum Vortag.
 assert.equal(s.dayKey(new Date(2026,9,3,1,30).getTime()),'2026-10-02');assert.equal(s.dayKey(new Date(2026,9,2,19,0).getTime()),'2026-10-02');
 // Version 1 (ein Topf) wird als ein Abend am Tag von since übernommen.
 const old={v:1,since:new Date(2026,9,1,20).getTime(),d:{6:[1,2,3,4,5,6]},m:{}};
 assert.deepEqual(s.normalizeStats(old),{v:2,days:{'2026-10-01':{d:{6:[1,2,3,4,5,6]},m:{}}}});
 assert.equal(s.mergeCounts(old,{'2026-10-02':{d:{6:[1,0,0,0,0,0]}}},NOW).days['2026-10-01'].d[6][5],6,'alte Daten bleiben erhalten');
 // Ein typischer Spielabend (W20, W6, W3) braucht gut 100 Byte.
 const evening=s.mergeCounts(null,{'2026-10-02':{d:{20:Array(20).fill(8),6:Array(6).fill(10),3:[3,3,4]}}},NOW);
 assert(JSON.stringify(evening.days['2026-10-02']).length<160,JSON.stringify(evening).length);
});
test('Würfelstatistik (#28): Erfassung nur mit Aktivierung + Zustimmung, ohne Mindest-/Höchstwerte, echte Würfel getrennt, gebündelt gespeichert',async()=>{
 class DiceTerm{constructor(faces,method){this.faces=faces;this.method=method;this.results=[];}async _evaluateAsync(options={}){for(const v of this.next)this.results.push({result:v,active:true});return this;}}
 class Die extends DiceTerm{} class Coin extends DiceTerm{}
 const updates=[];let flag;const timers=[];
 const saved={foundry:global.foundry,game:global.game,CONFIG:global.CONFIG,window:global.window,document:global.document,setTimeout:global.setTimeout};
 global.foundry={dice:{terms:{DiceTerm,Die}}};global.CONFIG={Dice:{fulfillment:{methods:{mersenne:{interactive:false},manual:{interactive:true}}}}};
 global.game={user:{getFlag:()=>flag,setFlag:async(scope,key,value)=>{updates.push(value);flag=value;}}};
 global.window={addEventListener(){}};global.document={addEventListener(){}};global.setTimeout=fn=>{timers.push(fn);return 1;};
 try{
  const r=await esm('scripts/dice-stats/recorder.js');let active=false;r.initRecorder(()=>active);
  const roll=async(term,values,options)=>{term.next=values;await term._evaluateAsync(options);};
  await roll(new Die(20),[1,20]);assert.equal(timers.length,0,'ohne Aktivierung/Zustimmung nichts erfasst');
  active=true;
  await roll(new Die(20),[20],{maximize:true});await roll(new Die(20),[1],{minimize:true});assert.equal(timers.length,0,'Mindest-/Höchstwerte sind keine Würfe');
  await roll(new Coin(2),[1]);assert.equal(timers.length,0,'Münzen zählen nicht');
  const t=new Die(6);t.results.push({result:6});await roll(t,[2,9]);
  await roll(new Die(20),[1,1,20]);await roll(new Die(20,'manual'),[5]);
  assert.equal(timers.length,1,'ein gebündelter Speichertermin');assert.equal(updates.length,0,'noch nichts gespeichert');
  await r.flush();
  assert.equal(updates.length,1,'ein einziges Update');
  const today=(await esm('scripts/dice-stats/stats.js')).dayKey();assert.deepEqual(Object.keys(flag.days),[today],'Topf des aktuellen Spielabends');
  const c=()=>flag.days[today];
  assert.deepEqual(c().d[6],[0,1,0,0,0,0],'nur neue Ergebnisse im gültigen Bereich');
  assert.equal(c().d[20][0],2);assert.equal(c().d[20][19],1);assert.equal(c().m[20][4],1,'echte Würfel getrennt');assert.equal(c().d[20][4],0);
  await roll(new Die(20),[7]);await r.flush();assert.equal(c().d[20][6],1);assert.equal(c().d[20][0],2,'weitergezählt');
 }finally{Object.assign(global,saved);}
});
test('Würfelstatistik (#28): manuelle Eingabe im RollResolver zählt als echte Würfel, von Foundry ergänzte als digital',async()=>{
 // Nachbau von Foundry 14.370: der RollResolver schreibt die Eingaben vor _evaluateAsync in term.results,
 // leere Eingaben und Schließen über X füllt er mit randomFace.
 class DiceTerm{constructor(faces){this.faces=faces;this.results=[];}randomFace(){return this.nextRandom.shift();}async _evaluateAsync(){for(const v of this.next??[])this.results.push({result:v,active:true});return this;}}
 class Die extends DiceTerm{}
 class RollResolver{constructor(roll,entries){this.roll=roll;this.entries=entries;}async awaitFulfillment(){for(const [term,values] of this.entries){term.method='manual';for(const v of values)term.results.push({result:v??term.randomFace(),active:true});}}}
 let flag;const saved={foundry:global.foundry,game:global.game,CONFIG:global.CONFIG,window:global.window,document:global.document,setTimeout:global.setTimeout};
 global.foundry={dice:{terms:{DiceTerm,Die}},applications:{dice:{RollResolver}}};global.CONFIG={Dice:{fulfillment:{methods:{manual:{interactive:true}}}}};
 global.game={user:{getFlag:()=>flag,setFlag:async(s,k,v)=>{flag=v;}}};global.window={addEventListener(){}};global.document={addEventListener(){}};global.setTimeout=()=>1;
 try{
  const r=await import(pathToFileURL(path.join(root,'scripts/dice-stats/recorder.js')).href+'?resolver');r.initRecorder(()=>true);
  const kept=new Die(20);kept.results.push({result:3,active:true});
  const a=new Die(20),b=new Die(20);b.nextRandom=[12];
  await new RollResolver({dice:[a,b,kept]},[[a,[7,7]],[b,[null,5]]]).awaitFulfillment();
  for(const t of [a,b,kept])await t._evaluateAsync({});
  await r.flush();const day=Object.values(flag.days)[0];
  assert.equal(day.m[20][6],2,'zwei eingegebene 7er');assert.equal(day.m[20][4],1,'eingegebene 5');
  assert.equal(day.d[20][11],1,'von Foundry ergänzte 12 ist digital');assert.equal(day.m[20][11],0);
  assert.equal(day.m[20].reduce((x,y)=>x+y)+day.d[20].reduce((x,y)=>x+y),4,'Ergebnis vor dem Resolver (3) zählt nicht');
 }finally{Object.assign(global,saved);}
});
test('Auswahlmenü im Bogen: Escape schließt nur das Menü, nicht alle Fenster',()=>{
 const src=read('scripts/sheets/dsa5-helpers-character-sheet.js');
 const menu=src.slice(src.indexOf('_popupMenu(target, ariaLabel, entries) {'),src.indexOf('static _openModeMenu'));
 assert(/const onKey = ev => \{[\s\S]*?ev\.preventDefault\(\);[\s\S]*?ev\.stopPropagation\(\);[\s\S]*?close\(\);/.test(menu),'Escape wird abgefangen, bevor Foundry am window alle Fenster schließt');
 assert(/addEventListener\('keydown', onKey, true\)/.test(menu),'in der Capture-Phase am document');
});
test('Würfelstatistik (#28): Einstellungen und Texte',()=>{
 const src=read('scripts/dice-stats/settings.js');
 assert(/'diceStatsEnabled'[\s\S]*?scope: 'world'[\s\S]*?restricted: true[\s\S]*?default: false/.test(src),'Welt-Einstellung nur SL, Standard aus');
 assert(/'diceStatsConsent'[\s\S]*?scope: 'user'[\s\S]*?default: 'undecided'/.test(src),'Zustimmung je Benutzer');
 assert(/userId !== game\.userId/.test(src),'Zustimmung nur vom eigenen Client spiegeln');
 for(const lang of ['de','en']){const l=JSON.parse(read(`lang/${lang}.json`)).DSA5HELPERS.DiceStats;
  for(const key of [...src.matchAll(/'DSA5HELPERS\.DiceStats\.([\w.]+)'/g)].map(m=>m[1]))assert(lookup(l,key),`${lang}: DiceStats.${key}`);}
});
test('body tab (#29): main hand left, off hand right; a two-handed weapon sits on the chosen side, moved only in edit mode',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;
 const main=item('main','meleeweapon'),off=item('off','meleeweapon');main.system.worn={value:true,offHand:false};off.system.worn={value:true,offHand:true};
 p.wornMeleeWeapons=[main,off];p.wornRangedWeapons=[];actor.items.set('main',main);actor.items.set('off',off);
 const side=(html,cls)=>elements(html,el=>String(el.attribs?.class??'').startsWith('dsa5h-body-side '+cls))[0];
 const selects=node=>dom.findAll(el=>el.name==='select',node.children).map(el=>el.attribs['data-dsa5h-hand']);
 let html=render(await sheet._prepareContext({}));
 assert.deepEqual(selects(side(html,'left')),['main']);assert.deepEqual(selects(side(html,'right')),['offhand']);
 assert(!html.includes('data-action="dsa5hTwoHandedSide"'),'no swap button for one-handed weapons');
 main.wieldedTwoHand=true;let context=await sheet._prepareContext({});html=render(context);
 assert.equal(context.dsa5h.body.twoHandedSide,'left');assert.deepEqual(selects(side(html,'left')),['main']);
 assert(dom.findAll(el=>el.attribs?.class==='dsa5h-hand-2h-note',side(html,'right').children).length===1,'note on the free side');
 const swap=elements(html,el=>el.attribs?.['data-action']==='dsa5hTwoHandedSide')[0];assert.equal(swap.attribs['data-side'],'right');assert(swap.attribs['aria-label']);
 context.dsa5h.editMode=false;assert(!render(context).includes('data-action="dsa5hTwoHandedSide"'),'swap only in edit mode');
 await Sheet.DEFAULT_OPTIONS.ownerActions.dsa5hTwoHandedSide.call(sheet,{},{dataset:{side:'right'}});assert.deepEqual(actor.saved,{scope:'dsa5-helpers',key:'twoHandedSide',value:'right'});
 actor.flags.twoHandedSide='right';
 context=await sheet._prepareContext({});html=render(context);
 assert.equal(context.dsa5h.body.twoHandedSide,'right');assert.deepEqual(selects(side(html,'right')),['main']);assert.deepEqual(selects(side(html,'left')),[]);
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='dsa5hTwoHandedSide')[0].attribs['data-side'],'left');
});
test('Würfelstatistik (#28): Fenster „Karten“ – Karten je Spieler, Diagramm, Tabelle nur aufgeklappt, Zurücksetzen nur für die SL',async()=>{
 const {buildCards}=await esm('scripts/apps/dice-stats.js');
 const w20=Array.from({length:20},(_,i)=>i===0?14:i===19?2:5);
 const players=[{id:'a',name:'Anna',color:'#3f7fbf',counts:{d:{20:w20,6:[1,1,1,1,1,1]},m:{}}},{id:'b',name:'Ben',color:'#b3473b',counts:{d:{6:[2,0,0,0,0,0]},m:{}}}];
 const cards=buildCards(players,20,'d',{open:new Set(['a'])});
 assert.equal(cards.length,1,'Spieler ohne Würfe dieses Typs erscheinen nicht');
 const [card]=cards;assert.equal(card.n,106);assert.equal(card.bars.length,20);assert(card.bars[0].key&&card.bars[19].key&&!card.bars[1].key,'1 und 20 hervorgehoben');
 assert.deepEqual(card.bars.filter(b=>b.label).map(b=>b.face),[1,5,10,15,20]);assert(card.bars[0].h>card.bars[1].h);
 assert.deepEqual(card.figures.map(f=>f.label),['n','mean','ones','twenties']);
 assert.deepEqual(buildCards(players,6,'d').map(c=>c.figures.length),[2,2],'1en/20en nur beim W20');
 const tpl=H.compile(read('templates/dice-stats.hbs'));
 const ctx=isGM=>({enabled:true,isGM,faces:20,method:'d',types:[{faces:20,active:true},{faces:6,active:false}],methods:[{id:'d',active:true,label:'DSA5HELPERS.DiceStats.Method.d'},{id:'m',active:false,label:'DSA5HELPERS.DiceStats.Method.m'}],ownConsent:'yes',ranges:[{value:'all',label:'Gesamt',selected:true},{value:'2026-10-02',label:'Spielabend 2.10.2026'},{value:'custom',label:'Eigener Zeitraum'}],custom:false,cards,hidden:isGM?'Eva':'',slight:'0,05',strong:'0,01',hist:{width:300,height:70,total:84,labelY:82}});
 missing.clear();let html=tpl(ctx(false));
 assert.deepEqual([...missing].filter(k=>k.startsWith('DSA5HELPERS')),[],'alle Texte lokalisiert');
 assert.equal(elements(html,el=>el.name==='section'&&el.attribs.class==='dsa5h-ds-card').length,1);
 assert.equal(elements(html,el=>el.name==='rect').length,20);assert.equal(elements(html,el=>el.name==='table').length,1,'Tabelle der aufgeklappten Karte');
 assert(!html.includes('data-action="reset"'),'kein Löschen für Spieler');assert(!html.includes('Eva'),'Spieler sehen nicht, wer nicht ausgewertet wird');
 assert.equal(elements(html,el=>el.name==='select'&&el.attribs.name==='range').length,1);assert(!html.includes('type="date"'),'Datumsfelder nur bei eigenem Zeitraum');
 html=tpl({...ctx(false),custom:true,from:'2026-10-01',to:'2026-10-02'});assert.equal(elements(html,el=>el.attribs?.type==='date').length,2);
 html=tpl(ctx(true));const resets=elements(html,el=>el.attribs?.['data-action']==='reset');assert.equal(resets.length,2,'je Karte + alle');assert(html.includes('Eva'));
 assert(resets.every(b=>dom.findAll(el=>String(el.attribs?.class??'').includes('fa-trash-can'),b.children).length),'Mülleimer statt Neu-laden-Pfeil');
 missing.clear();html=tpl({...ctx(false),cards:[],ownConsent:'no'});assert(html.includes(localize('DSA5HELPERS.DiceStats.NoConsent')));assert.deepEqual([...missing],[]);
 for(const lang of ['de','en']){const l=JSON.parse(read(`lang/${lang}.json`)).DSA5HELPERS.DiceStats;for(const v of ['normal','slight','strong','few','empty'])assert(l.Verdict[v],`${lang} Verdict.${v}`);for(const f of ['n','mean','ones','twenties'])assert(l.Figure[f]);}
 assert(/registerMenu\('dsa5-helpers', 'diceStats'[\s\S]*?restricted: false/.test(read('scripts/dsa5-helpers.js')),'für alle über die Moduleinstellungen erreichbar');
 assert(read('scripts/dsa5-helpers.js').includes('"modules/dsa5-helpers/templates/dice-stats.hbs"'));
});
test('body tab (#29/#36): armor crest with breakdown tooltip, ammo picker in the ranged hand, short list of other weapons and trait attacks',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;
 const armor=(id,rs,be,name)=>{const a=item(id,'armor');a.name=name;a.system.protection={value:rs};a.system.calculatedEncumbrance=be;return a;};
 p.wornArmor=[armor('a1',2,1,'Kettenhemd'),armor('a2',1,0,'Helm <b>')];p.armorSum=3;p.spellArmor=1;p.liturgyArmor=0;
 const ranged=item('ranged','rangeweapon');ranged.system.worn={value:true,offHand:false,requiresBothHands:false};ranged.ammo=[{pickId:'ammo-id',name:'Bolts',selected:true}];ranged.selectedAmmo={pickId:'ammo-id',img:'x.webp',tooltip:'Bolts',count:'5'};ranged.clearAmmo={pickId:'clear',selected:false};
 const dagger=item('dagger','meleeweapon');dagger.system.worn={value:true,offHand:true};dagger.wieldedTwoHand=false;
 const spare=item('spare','meleeweapon');spare.system.worn={value:true,offHand:true};
 const bite=item('bite','trait');bite.name='Biss';
 p.wornMeleeWeapons=[dagger,spare];p.wornRangedWeapons=[ranged];p.traits={meleeAttack:[bite],rangeAttack:[]};
 for(const w of [ranged,dagger,spare])actor.items.set(w._id,w);
 const context=await sheet._prepareContext({});const html=render(context);
 const shield=elements(html,el=>String(el.attribs?.class??'').startsWith('dsa5h-armor-crest withContext'))[0];assert(shield,'armor crest');
 assert(dom.textContent(shield).includes('3')&&dom.textContent(shield).includes('+1'),'RS sum and magic bonus');
 assert.equal(dom.textContent(elements(html,el=>el.attribs?.class==='dsa5h-armor-crest-name')[0]),'Kettenhemd','main armor named below the crest');
 const tip=shield.attribs['data-tooltip'];assert(tip.includes('Kettenhemd')&&tip.includes('Helm &amp;lt;b&amp;gt;')||tip.includes('Helm &lt;b&gt;'),'pieces listed, names escaped');assert(!tip.includes('<b>'));
 assert.equal(context.dsa5h.body.magicArmor,1);assert(shield.attribs['aria-label']);
 const hands=elements(html,el=>String(el.attribs?.class??'').startsWith('dsa5h-body-side'));
 assert.equal(dom.findAll(el=>targetGeneration===13?el.name==='select'&&el.attribs?.class==='ammo-selector':el.name==='details'&&String(el.attribs?.class).includes('dsa5h-ammo-pick'),hands[0].children).length,1,'ammo picker in the ranged main hand');
 const short=elements(html,el=>String(el.attribs?.class??'').split(' ').includes('dsa5h-short-weapon'));
 assert.deepEqual(short.map(r=>r.attribs['data-item-id']),['spare','bite'],'worn weapon outside the hands + trait attack');
 assert.equal(dom.findAll(el=>el.attribs?.['data-action']==='chRollCombat',short[1].children).length,3,'trait attack stays rollable (AT, PA, TP)');
 assert(dom.findAll(el=>String(el.attribs?.class??'').includes('withContext'),short[0].children).length,'context menu target');
});
test('body tab (#36): hit zone rule (Kompendium 1 + Rüstkammer 2) shows the zone cross with RS per zone',async()=>{
 const {sheet,actor}=await prepare();const p=sheet.context.prepare;const saved=global.game;
 const armor=(id,name,protection)=>{const a=item(id,'armor');a.name=name;a.system.protection={value:0,head:0,leftarm:0,rightarm:0,leftleg:0,rightleg:0,...protection};a.system.calculatedEncumbrance=1;return a;};
 p.wornArmor=[armor('k','Kettenhemd',{value:4,leftarm:2,rightarm:2}),armor('h','Helm <b>',{head:3}),armor('g','Gambeson',{value:1})];actor.system.totalArmor=1;actor.type='character';
 try {
  global.game={...saved,modules:{get:id=>['dsa5-compendium','dsa5-armory2'].includes(id)?{active:true}:undefined},settings:{get:(m,k)=>(m==='dsa5-compendium'&&k==='enableHitzones')||(m==='dsa5-armory2'&&k==='enableArmorZones')?true:'light'}};
  const context=await sheet._prepareContext({});const html=render(context);const zones=context.dsa5h.body.zones;
  assert.deepEqual(zones.map(z=>[z.key,z.rs]),[['head',4],['value',6],['rightarm',3],['leftarm',3],['rightleg',1],['leftleg',1]],'sum of the pieces per zone + totalArmor, like Rüstkammer 2');
  assert(zones[1].tooltip.includes('Kettenhemd')&&zones[1].tooltip.includes('Gambeson'));assert(zones[0].tooltip.includes('Helm &lt;b&gt;'),'names escaped');
  assert(html.includes('dsa5h-body-grid sides armor-zones'));assert(!html.includes('dsa5h-armor-crest'),'cross instead of the crest');
  const cells=elements(html,el=>String(el.attribs?.class??'').startsWith('dsa5h-armor-zone dsa5h-zone-'));assert.equal(cells.length,6);
  assert.equal(cells.filter(c=>c.name==='button').length,4,'zones with armor open the item');assert.equal(cells.find(c=>c.attribs.class.includes('zone-rightleg')).name,'div');
  assert.equal(cells[0].attribs['data-item-id'],'h');
  actor.type='npc';assert.equal((await sheet._prepareContext({})).dsa5h.body.zones,null,'characters only');actor.type='character';
  global.game.settings={get:()=>false};assert.equal((await sheet._prepareContext({})).dsa5h.body.zones,null,'rule off');
 } finally { global.game=saved; }
});
test('sub-tabs as jump marks in every tab (#32): all sections render, a sub-tab scrolls to its section, scrolling moves the mark',async()=>{
 const {sheet,context}=await prepare();const html=render(context);
 for(const [tab,ids] of [['combat',['body','skills']],['magic',['spells','equipment']],['religion',targetGeneration===13?['spells']:['spells','equipment']],['notes',['details','biography','notes']]]){
  for(const id of ids){const panel=elements(html,el=>el.attribs?.['data-sub-panel']===tab+':'+id)[0];assert(panel,tab+':'+id);assert(!('hidden' in panel.attribs),tab+':'+id+' visible');}
 }
 // Scroll-Mitführung und Sprung an einem nachgebauten Inhaltsbereich (Abschnitte bei 0/400/900 px, Fenster 300 px hoch).
 const mk=(id,top)=>({dataset:{subPanel:'magic:'+id},hidden:false,getBoundingClientRect:()=>({top:top-content.scrollTop})});
 const content={scrollTop:0,clientHeight:300,scrollHeight:1400,getBoundingClientRect:()=>({top:0}),scrollTo({top}){this.target=top;},querySelector:()=>null};
 const sections=[mk('spells',0),mk('equipment',400)];
 const buttons=[];sheet.element={dataset:{},querySelector:sel=>sel==='.dsa5h-content'?content:null,querySelectorAll:sel=>sel.startsWith('[data-tab-panel="magic"] [data-sub-panel^="magic:"]')?sections:sel==='[data-subtab]'?buttons:[]};
 sheet._currentTab='magic';sheet._subtabs.magic='spells';
 Sheet.DEFAULT_OPTIONS.actions.dsa5hSetSubTab.call(sheet,{},{dataset:{parentTab:'magic',subtab:'equipment'}});
 assert.equal(sheet._subtabs.magic,'equipment');assert.equal(content.target,396,'scrolls to the section top');assert(sheet._jumping,'mark frozen while jumping');
 sheet._jumping=false;content.scrollTop=380;sheet._onContentScroll();assert.equal(sheet._subtabs.magic,'equipment');
 content.scrollTop=100;sheet._onContentScroll();assert.equal(sheet._subtabs.magic,'spells','mark follows scrolling back');
 content.scrollTop=1100;sheet._onContentScroll();assert.equal(sheet._subtabs.magic,'equipment','bottom marks the last section');
});
test('Würfelstatistik (#28): Tage älter als 12 Monate werden zusammengefasst, Gesamtsumme bleibt richtig',async()=>{
 const s=await esm('scripts/dice-stats/stats.js');const NOW=new Date(2026,9,2,22).getTime();
 const w=(i,v)=>Array.from({length:6},(_,k)=>k===i?v:0);
 let st=s.mergeCounts(null,{'2025-09-01':{d:{6:w(0,2)}},'2025-10-01':{d:{6:w(1,3)}},'2025-10-10':{d:{6:w(2,4)}},'2026-10-01':{d:{6:w(3,5)}}},NOW);
 assert.deepEqual(Object.keys(st.days).sort(),['2025-10-10','2026-10-01'],'nur die letzten 12 Monate einzeln');
 assert.deepEqual(st.older.d[6],[2,3,0,0,0,0]);assert.equal(st.olderUntil,'2025-10-01');
 assert.deepEqual(s.sumCounts(st).d[6],[2,3,4,5,0,0],'Gesamt inkl. zusammengefasster Tage');
 assert.deepEqual(s.sumCounts(st,{from:'2025-10-10'}).d[6],[0,0,4,5,0,0],'Zeitraum mit Anfang ohne den Sammeltopf');
 assert.deepEqual(s.sumCounts(st,{to:'2026-01-01'}).d[6],[2,3,4,0,0,0],'ohne Anfang mit Sammeltopf');
 assert.deepEqual(s.playDays([st]),['2026-10-01','2025-10-10']);
 // Ein Jahr später rutscht der nächste Tag in den Sammeltopf, ohne dass etwas verloren geht.
 st=s.mergeCounts(st,{'2026-10-20':{d:{6:w(5,1)}}},new Date(2026,9,20,22).getTime());
 assert.deepEqual(Object.keys(st.days).sort(),['2026-10-01','2026-10-20']);assert.deepEqual(st.older.d[6],[2,3,4,0,0,0]);assert.equal(st.olderUntil,'2025-10-10');
 assert.deepEqual(s.sumCounts(st).d[6],[2,3,4,5,0,1]);
});
// Hausregelbuch (2026-10-05): relative Importe werden wie bei loadSheet() durch data:-URLs ersetzt.
const houseRuleModules=async()=>{const wound=dataUrl(read('scripts/house-rules/wound-check.js'));const help=helpActionUrl();const rules=houseRulesUrl();const app=dataUrl(read('scripts/apps/house-rules.js').replace("'../house-rules/rules.js'",JSON.stringify(rules)));return {wound:await import(wound),help:await import(help),rules:await import(rules),app:await import(app)};};
for(const p of ['templates/house-rules/toggle.hbs','templates/house-rules/wound-check.hbs','templates/house-rules/help-action.hbs','templates/house-rules/passive-defense.hbs','templates/house-rules/bound-ap.hbs','templates/house-rules/session-schips.hbs'])H.registerPartial('modules/dsa5-helpers/'+p,read(p));
test('Hausregel Wundeinschätzung: QS-Staffel und Veralten wie in Knigges World Script',async()=>{
 const {wound}=await houseRuleModules();const t=(k,d)=>d?k+':'+Object.values(d).join(','):k;const w=(qs,cur,max=40)=>wound.woundText(qs,cur,max,t);
 assert.equal(w(0,10),'Text.none');assert.equal(w(1,40),'Text.unhurt');assert.equal(w(1,39),'Text.hurt');
 assert.deepEqual([0,10,20,30,39,40].map(c=>w(2,c)),['Text.incapacitated','Text.critical','Text.severe','Text.marked','Text.light','Text.unhurt']);
 assert.equal(w(3,27),'Text.marked<br><small>Text.range:20–30</small>');assert.equal(w(4,27),'Text.marked<br><small>Text.range:25–30</small>');
 assert.equal(w(3,35),'Text.light<br><small>Text.range:30–40</small>');assert.equal(w(4,38,38),'Text.unhurt<br><small>Text.range:35–38</small>');
 assert.equal(w(6,10),'Text.critical<br><small>Text.about:10</small>');
 assert(wound.isFresh({lep:20},29,40),'Änderung unter einem Viertel bleibt gültig');assert(!wound.isFresh({lep:20},30,40),'ab einem Viertel veraltet');assert(!wound.isFresh(undefined,20,40));
 for(const key of ['none','unhurt','hurt','incapacitated','critical','severe','marked','light','range','about'])assert(lookup(own,'DSA5HELPERS.HouseRules.woundCheck.Text.'+key),key);
});
test('Grundmanöver (#45): Stufen, Waffenfilter, Modifikatoren im Probendialog, Zustände und Buchseite mit Einzelschaltern',async()=>{
 const saved=global.game;
 try {
  const M=await import(dataUrl(read('scripts/house-rules/maneuvers.js')));
  assert.deepEqual([10,12,13,14,15,16,17,20].map(M.paladoseTier),[0,0,1,1,2,2,3,3]);
  assert.equal(M.targetedMalus(-10,0,false),-10);assert.equal(M.targetedMalus(-10,1,true),-4,'erst halbieren, dann IN abziehen');assert.equal(M.targetedMalus(-4,3,true),-1,'nie besser als −1');
  const de={'LocalizedCTs.Schwerter':'Swords','LocalizedCTs.Fechtwaffen':'Fencing Weapons','LocalizedCTs.Bögen':'Bows','LocalizedCTs.Raufen':'Brawling','LocalizedCTs.Lanzen':'Lances','LocalizedCTs.Swords':'Swords'};
  const loc=k=>de[k]??k;
  global.game={...saved,i18n:{localize:k=>de[k]??k,format:(k,d)=>k+JSON.stringify(d)}};
  const w=(type,ct,mode='attack')=>({mode,source:{type,system:{combatskill:{value:ct}}}});
  assert.equal(M.techniqueKey(w('meleeweapon','Schwerter').source,loc),'Swords');assert.equal(M.techniqueKey(w('meleeweapon','Swords').source,loc),'Swords','englische Welt');
  assert(M.allowed('feint',w('meleeweapon','Schwerter'),loc));assert(!M.allowed('feint',w('meleeweapon','Lanzen'),loc));assert(!M.allowed('feint',w('meleeweapon','Schwerter','parry'),loc),'nur Angriff');
  assert(!M.allowed('mighty',w('meleeweapon','Fechtwaffen'),loc));assert(M.allowed('mighty',w('meleeweapon','Raufen'),loc));assert(!M.allowed('mighty',w('rangeweapon','Bögen'),loc));
  assert(M.allowed('stance',{source:{type:'dodge'}},loc));assert(M.allowed('stance',w('meleeweapon','Schwerter','parry'),loc));assert(!M.allowed('stance',w('meleeweapon','Lanzen','parry'),loc));
  assert(M.allowed('aim',w('rangeweapon','Bögen'),loc));assert(!M.allowed('aim',w('meleeweapon','Schwerter'),loc));assert(M.allowed('targeted',w('rangeweapon','Bögen'),loc));
  const actor={type:'character',items:[],system:{characteristics:{mu:{value:15},ge:{value:13},kk:{value:12},in:{value:17},ff:{value:15}}}};
  const all=M.MANEUVER_IDS;const none={advanceMalus:0,stance:false,aim:0};
  let mods=M.buildModifiers(actor,w('meleeweapon','Schwerter'),{enabled:all,st:none,t:k=>k,localize:loc});
  const ids=mods.map(m=>m.ref.id);
  assert.deepEqual(ids.filter(i=>i.startsWith('dsa5h:feint')),['dsa5h:feint:1','dsa5h:feint:2','dsa5h:feint:3','dsa5h:feint:4'],'GE 13: −1 … −4');
  const feint=mods.find(m=>m.ref.id==='dsa5h:feint:3');assert.equal(feint.value,-3);assert.equal(feint.dmmalus,-3,'Parade des Gegners um denselben Wert');assert.equal(feint.selected,false);
  const mighty=mods.find(m=>m.ref.id==='dsa5h:mighty:2');assert.equal(mighty.value,-2);assert.equal(mighty.damageBonus,2);assert(!mods.some(m=>m.ref.id==='dsa5h:mighty:3'),'KK 12: höchstens −2');
  assert.equal(mods.find(m=>m.ref.id.startsWith('dsa5h:advance')).value,4,'MU 15: +4');
  assert.equal(mods.filter(m=>M.maneuverGroup(m.ref.id)==='targeted').length,8,'acht Zonen');
  mods=M.buildModifiers(actor,w('meleeweapon','Schwerter'),{enabled:['feint'],st:none,t:k=>k,localize:loc});assert(mods.every(m=>M.maneuverGroup(m.ref.id)==='feint'),'abgeschaltete Manöver fehlen');
  mods=M.buildModifiers(actor,w('meleeweapon','Schwerter','parry'),{enabled:all,st:{advanceMalus:-2,stance:true,aim:0},t:k=>k,localize:loc});
  assert.deepEqual(mods.map(m=>[m.ref.id,m.value,m.selected]),[['dsa5h:advanceMalus',-2,true],['dsa5h:stance',8,true]],'Verteidigung: Vorstoß-Malus und Haltung (IN 17: +8) angehakt');
  mods=M.buildModifiers(actor,w('rangeweapon','Bögen'),{enabled:all,st:{...none,aim:3},t:k=>k,localize:loc});
  const aim=mods.find(m=>M.maneuverGroup(m.ref.id)==='aim');assert.deepEqual([aim.value,aim.damageBonus,aim.selected],[6,6,true],'FF 15: 3 Runden × +2/+2');
  assert.deepEqual(M.enabledManeuvers(()=>({feint:false})),all.filter(i=>i!=='feint'),'ohne Eintrag an');
  assert.equal(M.maneuverGroup('dsa5h:feint:2'),'feint');assert.equal(M.maneuverGroup('abc'),null);
  // Abschnitt im Probendialog: Zeilentitel/Stufentext aus dem Namen, Klick weiter (am Ende aus), Rechtsklick zurück.
  assert.deepEqual(M.splitModifierName({name:'Antäuschen (GE 14): AT −2, PA −2',value:-2}),{title:'Antäuschen (GE 14)',step:'AT −2, PA −2'});
  assert.deepEqual(M.splitModifierName({name:'Vorstoß: Malus aktiv',value:-2}),{title:'Vorstoß',step:'Malus aktiv -2'});
  assert.deepEqual([M.nextStep(-1,3),M.nextStep(2,3),M.nextStep(0,3,true),M.nextStep(-1,3,true)],[0,-1,-1,-1]);
  for(const l of ['de','en']){const m=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.HouseRules.maneuvers;for(const k of ['PanelHint','RowHint','RowHintSingle'])assert(m[k],l+' '+k);}
  // Buchseite: beide Sprachen mit je acht Einzelschaltern (#48: Schwachpunkte erkennen, #66: Stören und Ablenken).
  for(const l of ['de','en']){const page=read(`templates/house-rules/maneuvers-${l}.hbs`);assert.equal((page.match(/maneuver-toggle\.hbs/g)||[]).length,8,l);assert(/id="distract"/.test(page),l);}
  // Sprungleiste: jeder Knopf hat genau ein Ziel, beide Sprachen gleich (Nutzer 2026-10-21).
  const jumps=l=>{const page=read(`templates/house-rules/maneuvers-${l}.hbs`);const keys=[...page.matchAll(/data-jump="(\w+)"/g)].map(m=>m[1]);for(const k of keys)assert.equal(page.split(`data-jump-target="${k}"`).length,2,l+' Ziel '+k);return keys;};
  assert.deepEqual(jumps('de'),jumps('en'));assert(jumps('de').length>=10);
  assert(read('scripts/apps/house-rules.js').includes('jumpTo: this._jumpTo'),'Aktion jumpTo');
  const entry=read('scripts/dsa5-helpers.js');for(const p of ['maneuvers.hbs','maneuvers-de.hbs','maneuvers-en.hbs','maneuver-toggle.hbs'])assert(entry.includes('templates/house-rules/'+p),p+' wird geladen');
 } finally { global.game=saved; }
});
test('Stören und Ablenken (#66): Malus des Gegners bis Rundenende, Einstiege, Texte',async()=>{
 const saved=global.game;
 try {
  const M=await import(dataUrl(read('scripts/house-rules/maneuvers.js')));
  const loc=k=>({'LocalizedCTs.Schwerter':'Swords','LocalizedCTs.Bögen':'Bows','CHARAbbrev.AT':'AT','CHARAbbrev.PA':'PA','CHARAbbrev.AW':'AW','CHARAbbrev.damage':'TP'})[k]??k;
  global.game={...saved,i18n:{localize:loc,format:(k,d)=>k+JSON.stringify(d)}};
  assert(M.MANEUVER_IDS.includes('distract'));assert.equal(M.MANEUVERS.distract.attr,null,'keine Leiteigenschaft');
  // Gespeichert beim Ablenkenden je Ziel-Token, gilt nur in derselben Kampfrunde.
  const cur={combat:'c1',round:3};
  const by=(name,distract)=>({name,getFlag:()=>({distract})});
  const others=[by('Alrik',{tokX:{combat:'c1',round:3,name:'Ork'}}),by('Gerling',{tokY:{combat:'c1',round:2,name:'Wolf'}})];
  assert.deepEqual(M.distractedBy(['tokX'],others,cur),{by:'Alrik'});
  assert.equal(M.distractedBy(['tokY'],others,cur),null,'Vorrunde abgelaufen');
  assert.equal(M.distractedBy(['tokX'],others,{combat:'c2',round:3}),null,'anderer Kampf');
  assert.equal(M.distractedBy(['tokX'],others,null),null,'ohne Kampf');
  // Modifikatoren beim Gestörten, angehakt: Nahkampf AT −1 und TP −1, Fernkampf nur TP −1, PA und AW −1.
  const actor={type:'character',items:[],system:{characteristics:{mu:{value:12},ge:{value:12},kk:{value:12},in:{value:12},ff:{value:12}}}};
  const none={advanceMalus:0,stance:false,aim:0,weakness:[],distract:[]};
  const w=(type,ct,mode='attack')=>({mode,source:{type,system:{combatskill:{value:ct}}}});
  const pick=(ctx,o={})=>M.buildModifiers(actor,ctx,{enabled:['distract'],st:none,distracted:{by:'Alrik'},t:k=>k,localize:loc,...o}).map(m=>[m.ref.id,m.value,m.damageBonus??0,m.selected]);
  assert.deepEqual(pick(w('meleeweapon','Schwerter')),[['dsa5h:distracted',-1,-1,true]]);
  assert.deepEqual(pick(w('rangeweapon','Bögen')),[['dsa5h:distracted',-1,-1,true]],'FK −1 nach Nutzerentscheidung');
  assert.deepEqual(pick(w('meleeweapon','Schwerter','parry')),[['dsa5h:distracted',-1,0,true]]);
  assert.deepEqual(pick({source:{type:'dodge'}}),[['dsa5h:distracted',-1,0,true]]);
  assert.deepEqual(pick(w('meleeweapon','Schwerter'),{distracted:null}),[],'nicht abgelenkt');
  assert.deepEqual(pick(w('meleeweapon','Schwerter'),{enabled:[]}),[],'abgeschaltet');
  assert.deepEqual(pick({source:{type:'skill'}}),[],'Talentproben unberührt');
  // Einstiege: Kampf-Reiter, Menü ⋮ des Systembogens, DSA-Leiste.
  assert(read('templates/actors/parts/body.hbs').includes('data-action="dsa5hDistract"'));
  assert(read('scripts/sheets/dsa5-helpers-character-sheet.js').includes('dsa5hDistract: this._maneuverDistract'));
  assert(read('scripts/house-rules/rules.js').includes('maneuvers.distract.Button'));
  assert(read('scripts/hud.js').includes("case 'distract'"));
  for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;const d=j.HouseRules.maneuvers.distract;
   for(const k of ['Name','Button','ButtonHint','HudHint','Attr','Value','NoCombat','NoTarget','Self','NoSkill','Status','Modifier'])assert(d[k],l+' '+k);
   for(const k of ['Title','Intro','Throw','Intimidate'])assert(d.Dialog[k],l+' Dialog.'+k);for(const k of ['Success','Failure','Undead'])assert(d.Chat[k],l+' Chat.'+k);
   assert(j.Hud.Short.distract,l+' Kurzname');}
 } finally { global.game=saved; }
});
test('Grundmanöver Stufe 3 (#48): Schwachpunkte erkennen, gleichwertige SF, Folgen gezielter Treffer',async()=>{
 const saved=global.game;
 try {
  const M=await import(dataUrl(read('scripts/house-rules/maneuvers.js')));
  const loc=k=>({'LocalizedCTs.Schwerter':'Swords','LocalizedCTs.Bögen':'Bows'})[k]??k;
  global.game={...saved,i18n:{localize:loc,format:(k,d)=>k+JSON.stringify(d)}};
  const w=(type,ct,mode='attack')=>({mode,source:{type,system:{combatskill:{value:ct}}}});
  // Gegnerart → Talent; TP-Bonus nicht gegen Dämonen, Geister, Elementare.
  assert.deepEqual(M.foeKind(['DemonType'],'creature'),{kind:'demon',noArmor:true});
  assert.deepEqual(M.foeKind([],'npc'),{kind:'culture',noArmor:false},'NSC ohne Typ ist kulturschaffend');
  assert.deepEqual(M.foeKind(['IntelligentCreatureType'],'creature'),{kind:'culture',noArmor:false});
  assert.deepEqual(M.foeKind(['AnimalType'],'creature'),{kind:'animal',noArmor:false});
  assert.equal(M.foeKind(['GhostType'],'creature').noArmor,true);
  const hero={name:'Alrik',items:[{type:'skill',name:'Menschenkenntnis'},{type:'skill',name:'Sphärenkunde'}]};
  assert.equal(M.weaknessSkill(hero,'culture').name,'Menschenkenntnis');assert.equal(M.weaknessSkill(hero,'animal'),undefined,'ohne Tierkunde');
  // Gültigkeit: bis Kampfende; nach dem Mitteilen für alle nur bis Ende der nächsten Runde.
  const cur={combat:'c1',round:3};
  assert(M.weakPointValid({combat:'c1',sharedRound:null},{combat:'c1',round:9}));assert(!M.weakPointValid({combat:'c0',sharedRound:null},cur),'anderer Kampf');
  assert(M.weakPointValid({combat:'c1',sharedRound:2},cur));assert(!M.weakPointValid({combat:'c1',sharedRound:1},cur),'mitgeteilt: abgelaufen');
  const flag=weakness=>({getFlag:()=>({weakness})});
  const me=flag({tokA:{combat:'c1',name:'Ork',pa:1,tp:2,sharedRound:null}});
  assert.deepEqual(M.weakPointBonus(me,'tokA',cur),{name:'Ork',pa:1,tp:2});assert.equal(M.weakPointBonus(me,'tokB',cur),null);
  const ally={...flag({tokB:{combat:'c1',name:'Wolf',pa:0,tp:3,sharedRound:3}}),name:'Gerling'};const quiet=flag({tokB:{combat:'c1',name:'Wolf',pa:3,tp:0,sharedRound:null}});
  assert.deepEqual(M.weakPointBonus(me,'tokB',cur,[quiet,ally]),{name:'Wolf',pa:0,tp:3,from:'Gerling'},'nur Mitgeteiltes von Verbündeten');
  // Modifikatoren: TP angehakt beim Angriff, PA nur bei der Parade, nichts beim Ausweichen oder abgeschaltet.
  const actor={type:'character',items:[],system:{characteristics:{mu:{value:12},ge:{value:12},kk:{value:12},in:{value:12},ff:{value:12}}}};
  const none={advanceMalus:0,stance:false,aim:0,weakness:[]};const weak={name:'Ork',pa:1,tp:2};
  const pick=(ctx,o={})=>M.buildModifiers(actor,ctx,{enabled:['weakness'],st:none,weak,t:k=>k,localize:loc,...o});
  let mods=pick(w('meleeweapon','Schwerter'));assert.deepEqual(mods.map(m=>[m.ref.id,m.value,m.damageBonus,m.selected]),[['dsa5h:weakness',0,2,true]]);
  assert.deepEqual(pick(w('rangeweapon','Bögen')).map(m=>m.damageBonus),[2],'auch Fernkampf');
  assert.deepEqual(pick(w('meleeweapon','Schwerter','parry')).map(m=>[m.value,m.selected]),[[1,true]],'PA bei der Parade');
  assert.deepEqual(pick({source:{type:'dodge'}}),[],'nicht beim Ausweichen');assert.deepEqual(pick(w('meleeweapon','Schwerter'),{enabled:[]}),[],'abgeschaltet');
  assert.deepEqual(pick(w('meleeweapon','Schwerter'),{weak:null}),[]);
  assert.equal(M.maneuverGroup('dsa5h:weakness'),'weakness','eigene Zeile im Abschnitt Grundmanöver');
  // Gleichwertige SF nur ausblenden, wenn das Grundmanöver an ist.
  const all=M.MANEUVER_IDS;
  assert.deepEqual(['Finte','Feint','Wuchtschlag','Forceful Blow','Vorstoß','Verteidigungshaltung','Defensive Posture','Sturmangriff','Finte (Waffenlos)'].map(n=>M.replacedBy(n,all)),['feint','feint','mighty','mighty','advance','stance','stance',null,'feint']);
  assert.equal(M.replacedBy('Wuchtschlag',['feint']),null,'Mächtiger Angriff aus');assert.equal(M.replacedBy('Vorstoßen',all),null,'nur ganzes Wort');
  // Folgen gezielter Treffer (Tabelle Paladose; genau 5 bzw. 8 SP sind schon fatal).
  const H=await import(dataUrl(read('scripts/house-rules/hit-consequences.js')));
  assert.equal(H.targetedZone([{ref:{id:'dsa5h:feint:1'}},{selected:false,ref:{id:'dsa5h:targeted:eye'}},{ref:{id:'dsa5h:targeted:neck'}}]),'neck','nur angehakt');
  assert.equal(H.targetedZone([{name:'x'}]),null);
  assert.equal(H.hitConsequence('head',0),null,'ohne SP keine Folge');
  assert.deepEqual(H.hitConsequence('head',11).conditions,[{id:'stunned',value:2}]);assert.deepEqual(H.hitConsequence('head',4).conditions,[]);
  assert.equal(H.hitConsequence('torso',3).roll,'1d3+1');assert.deepEqual(H.hitConsequence('leg',1).conditions,[{id:'prone',value:1}]);
  assert.deepEqual([4,5].map(sp=>H.hitConsequence('eye',sp).conditions[0].id),['blind','dead']);
  assert.deepEqual([7,8].map(sp=>H.hitConsequence('neck',sp).conditions[0].id),['bleeding','dead']);
  assert.deepEqual([4,5].map(sp=>H.hitConsequence('hand',sp).conditions),[[],[{id:'inpain',value:1}]]);
  assert.deepEqual(H.hitConsequence('foot',10).conditions,[{id:'inpain',value:2}]);
  assert.deepEqual(['head','torso','arm','leg','eye','foot','neck','hand'].map(z=>H.hitConsequence(z,6).resist),['composure','composure','disturb','disturb','death','composure','firstAid','composure']);
  // Texte in beiden Sprachen.
  for(const l of ['de','en']){const m=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.HouseRules.maneuvers;
   for(const k of ['Name','Button','ButtonHint','HudHint','Attr','Value','NoCombat','NoTarget','Self','NoSkill','Share','Shared','NotOwner','Expired','Status','StatusShared','Dialog.Title','Dialog.Intro','Dialog.NoArmor','Dialog.MagicArmor','Dialog.Confirm','Chat.Success','Chat.Failure','Chat.Shared'])assert(k.split('.').reduce((o,p)=>o?.[p],m.weakness),l+' weakness.'+k);
   for(const k of ['Title','Resist','Roll','RollFlavor','NotOwner','Resists.composure','Resists.disturb','Resists.death','Resists.firstAid','Effect.head','Effect.headNone','Effect.torso','Effect.arm','Effect.leg','Effect.eye','Effect.eyeFatal','Effect.foot','Effect.footNone','Effect.neck','Effect.neckFatal','Effect.hand','Effect.handNone'])assert(k.split('.').reduce((o,p)=>o?.[p],m.hits),l+' hits.'+k);}
 } finally { global.game=saved; }
});
test('Hausregelbuch: Liste und Buch, Schalter nur für die SL, Urheber im Buch, Einstellung je Welt',async()=>{
 const settings={houseRules:{},theme:'light'};let isGM=true;
 global.game={i18n:{localize},settings:{get:(_m,k)=>settings[k],async set(_m,k,v){settings[k]=v;}},get user(){return {isGM};}};
 global.foundry={applications:{api:{ApplicationV2:class{async _prepareContext(){return {};}_onRender(){}render(){this.rendered=(this.rendered??0)+1;}},HandlebarsApplicationMixin:B=>B},instances:new Map()}};
 const {rules,app}=await houseRuleModules();const App=app.getHouseRulesApp();const tpl=H.compile(read('templates/house-rules.hbs'));
 assert.deepEqual(rules.HOUSE_RULES.map(r=>[r.id,r.credit]),[['woundCheck','Knigge'],['helpAction','VTTom'],['maneuvers','Paladose'],['passiveDefense','VTTom'],['boundAP','TWolli'],['sessionSchips','TWolli']]);
 const sheet=new App();missing.clear();let html=tpl(await sheet._prepareContext({}));
 assert.equal(elements(html,el=>el.attribs?.class?.split(' ').includes('dsa5h-hr-entry')).length,6);
 assert(html.includes('Idee: Knigge')&&html.includes('Idee: VTTom')&&html.includes('Idee: Paladose'),'Urheber je Regel');
 assert.equal(elements(html,el=>el.attribs?.role==='switch'&&el.attribs['data-action']==='toggleRule'&&el.attribs['aria-checked']==='false').length,6);
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='openPage').length,6);
 await App.DEFAULT_OPTIONS.actions.toggleRule.call(sheet,{},{dataset:{ruleId:'woundCheck'}});assert.deepEqual(settings.houseRules,{woundCheck:true});assert(rules.isRuleActive('woundCheck'));
 App.DEFAULT_OPTIONS.actions.setView.call(sheet,{},{dataset:{view:'book'}});html=tpl(await sheet._prepareContext({}));
 assert.equal(elements(html,el=>el.attribs?.class?.split(' ').includes('dsa5h-hr-toc')).length,1,'Buch beginnt mit dem Inhaltsverzeichnis');
 const tocLink=elements(html,el=>el.attribs?.['data-action']==='turnPage'&&el.attribs['data-page']==='1');assert(tocLink.length>=2,'Inhalt und Pfeil führen zu Seite 1');
 App.DEFAULT_OPTIONS.actions.turnPage.call(sheet,{},{dataset:{page:'1'}});assert.equal(sheet.state.turn,1,'Vorwärtsblättern merkt die Richtung für die Animation');
 App.DEFAULT_OPTIONS.actions.openPage.call(sheet,{},{dataset:{page:'1'}});html=tpl(await sheet._prepareContext({}));
 const top=elements(html,el=>el.attribs?.class==='dsa5h-hr-page-top')[0];assert(top&&dom.findAll(el=>el.attribs?.role==='switch',top.children).length===1,'Schalter oben rechts im Seitenkopf');
 assert(html.includes('Knigge'),'Urheber auf der Buchseite');assert.equal(elements(html,el=>el.name==='tr').length,7,'Kopf + 6 QS-Zeilen');
 assert(elements(html,el=>el.attribs?.role==='switch'&&el.attribs['aria-checked']==='true').length===1,'Schalter auch auf der Buchseite');assert(html.includes('Seite 2 von 7'));
 // Passive Verteidigung (#56): Buchseite erklärt die Wahl je Akteur, ohne eigene Schalter (Nutzer 2026-10-28).
 App.DEFAULT_OPTIONS.actions.openPage.call(sheet,{},{dataset:{page:'4'}});html=tpl(await sheet._prepareContext({}));
 assert(html.includes(own.DSA5HELPERS.HouseRules.passiveDefense.Page.Scope.slice(0,40)));assert.equal(elements(html,el=>el.attribs?.role==='switch').length,1,'nur der Regelschalter');
 // Sitzungs-Schips (#70): Knöpfe Sitzungsstart/Gruppen-Schip nur für die SL und nur bei aktiver Regel; Gebundene AP ohne Knöpfe.
 const pageActions=h=>elements(h,el=>['startSession','groupSchip'].includes(el.attribs?.['data-action'])).length;
 App.DEFAULT_OPTIONS.actions.openPage.call(sheet,{},{dataset:{page:'6'}});html=tpl(await sheet._prepareContext({}));assert.equal(pageActions(html),0,'Regel aus: keine Knöpfe');
 settings.houseRules={...settings.houseRules,sessionSchips:true};html=tpl(await sheet._prepareContext({}));assert.equal(pageActions(html),2,'SL: Sitzungsstart und Gruppen-Schip');
 isGM=false;html=tpl(await sheet._prepareContext({}));assert.equal(pageActions(html),0,'Spieler: keine Knöpfe');isGM=true;
 App.DEFAULT_OPTIONS.actions.openPage.call(sheet,{},{dataset:{page:'5'}});html=tpl(await sheet._prepareContext({}));assert(html.includes(own.DSA5HELPERS.HouseRules.boundAP.Page.Rule1.slice(0,40)));
 settings.houseRules={woundCheck:true};
 App.DEFAULT_OPTIONS.actions.openPage.call(sheet,{},{dataset:{page:'1'}});
 isGM=false;html=tpl(await sheet._prepareContext({}));assert.equal(elements(html,el=>el.attribs?.role==='switch').length,0);assert.equal(elements(html,el=>el.attribs?.class==='dsa5h-hr-state active').length,1);
 await App.DEFAULT_OPTIONS.actions.toggleRule.call(sheet,{},{dataset:{ruleId:'woundCheck'}});assert.deepEqual(settings.houseRules,{woundCheck:true},'Spieler schalten nichts um');
 assert.deepEqual([...missing].filter(k=>k.startsWith('DSA5HELPERS')),[]);
 const entry=read('scripts/dsa5-helpers.js');for(const p of ['templates/house-rules.hbs','templates/house-rules/toggle.hbs','templates/house-rules/wound-check.hbs'])assert(entry.includes('modules/dsa5-helpers/'+p),p+' wird geladen');
 assert(/registerMenu\('dsa5-helpers', 'houseRules'.*restricted: false/.test(entry),'Menü für alle lesbar');
 const en=JSON.parse(read('lang/en.json'));const keys=o=>Object.entries(o).flatMap(([k,v])=>typeof v==='object'?keys(v).map(x=>k+'.'+x):[k]);assert.deepEqual(keys(en.DSA5HELPERS.HouseRules).sort(),keys(own.DSA5HELPERS.HouseRules).sort());
});
test('Wundeinschätzung im Bogen: Hinweis am Talent Heilkunde Wunden nur bei aktiver Regel, ohne Ziel ein Tooltip, sonst der Probendialog',async()=>{
 const {sheet,actor}=await prepare();const skill=actor.items.get('skill');skill.name='Heilkunde Wunden';
 let active=false,tip=null,targets=[],setup=null;
 global.game={i18n:{localize},settings:{get:(_m,k)=>k==='houseRules'?{woundCheck:active}:'light'},tooltip:{activate:(el,o)=>{tip=o.text;},deactivate(){}},user:{targets:{first:()=>targets[0]}}};
 const hint=html=>elements(html,el=>el.attribs?.['data-action']==='dsa5hWoundCheck');
 assert.equal(hint(render(await sheet._prepareContext({}))).length,0,'Regel aus: kein Hinweis');
 active=true;const html=render(await sheet._prepareContext({}));const btn=hint(html);assert.equal(btn.length,2,'Talentzeile + Favoritenkarte (Heilkunde Wunden ist Favorit)');
 assert(btn.some(b=>{let p=b;while(p&&!String(p.attribs?.class??'').includes('dsa5h-fav-card'))p=p.parent;return !!p;}),'Herz auch bei den Favoriten');
 let row=btn.find(b=>{let p=b;while(p&&!String(p.attribs?.class??'').includes('dsa5h-skill-row'))p=p.parent;return !!p;});while(row&&row.attribs?.['data-item-id']!=='skill')row=row.parent;assert(row,'Hinweis steht in der Zeile von Heilkunde Wunden');
 const handler=Sheet.DEFAULT_OPTIONS.ownerRollActions.dsa5hWoundCheck;const target={addEventListener(){}};
 await handler.call(sheet,{},target);assert.equal(tip,localize('DSA5HELPERS.HouseRules.woundCheck.PickTarget'));
 targets=[{name:'Ork',actor:{id:'ork',system:{status:{wounds:{value:20,max:30}}}}}];skill.clone=()=>skill;actor.setupSkill=async(s,o)=>{setup={s,o};return null;};
 await handler.call(sheet,{},target);assert.equal(setup?.s,skill,'normaler Probendialog des Systems');assert.equal(setup.o.messageMode,'self');
 assert(!read('scripts/house-rules/wound-check.js').includes('renderTokenHUD'),'kein Knopf mehr im Token-HUD');
});
test('Titelblatt-Leiste Variante G (#27/#31): Reiter Zustände | Persönliche Daten, alle Zustände, nur ausgefüllte Daten, Regeneration neben den Schips',async()=>{
 await loadSheet();global.game={i18n:{localize},settings:{get:()=> 'light'},user:{targets:{first:()=>undefined}}};
 const {sheet,actor}=await prepare();actor.system.details.gender={value:'Weiblich'};actor.system.details.Home={value:'  '};actor.system.details.haircolor={value:'Silberblond'};
 sheet.context.conditions=Array.from({length:6},(_,i)=>({_id:'c'+i,name:'CONDITION.inpain',value:1,img:'x.svg',editable:4,manual:1}));
 const context=await sheet._prepareContext({});assert.deepEqual(context.dsa5h.personalDetails.map(f=>f.value),['Weiblich','Silberblond']);
 // Sozialstatus: Zahl aus den Choices des Schemas übersetzt (wie im Systembogen), 0 = „-“ = nicht ausgefüllt.
 const social=field=>{actor.system.details.socialstate={value:field};actor.system.schema={getField:path=>path==='details.socialstate.value'?{choices:{0:'-',1:'SOCIAL_CLASS.slave',2:'SOCIAL_CLASS.freeman'}}:undefined};};
 social(2);assert.deepEqual((await sheet._prepareContext({})).dsa5h.personalDetails.map(f=>f.value),['Weiblich','Frei','Silberblond']);
 social(0);assert.deepEqual((await sheet._prepareContext({})).dsa5h.personalDetails.map(f=>f.value),['Weiblich','Silberblond']);
 delete actor.system.schema;delete actor.system.details.socialstate;
 const html=render(context);const aside=elements(html,el=>el.name==='aside')[0];
 assert.deepEqual(dom.findAll(el=>el.attribs?.role==='tab',aside.children).map(t=>t.attribs['data-side-tab']),['conditions','details']);
 assert.equal(dom.findAll(el=>String(el.attribs?.class??'').includes('dsa5h-cover-condition'),aside.children).length,6,'alle Zustände, der Inhalt scrollt');
 assert.equal(dom.findAll(el=>el.name==='dd',aside.children).length,2);assert(dom.findAll(el=>el.attribs?.['data-action']==='dsa5hOpenDetails',aside.children).length===1);
 assert(dom.findAll(el=>el.attribs?.['data-cover-slot']==='regen',aside.children).length===1,'Platz für die Regeneration in der Schips-Zeile');
 assert(elements(html,el=>el.attribs?.['data-cover-move']==='regen'&&el.attribs['data-action']==='chRegenerate').length===1);
 assert(elements(html,el=>el.attribs?.['data-header-slot']==='regen').length===1,'Rückweg in den Kopf');
 Sheet.DEFAULT_OPTIONS.actions.dsa5hCoverSideTab.call(sheet,{},{dataset:{sideTab:'details'}});assert.equal(sheet._coverSideTab,'details');
 Sheet.DEFAULT_OPTIONS.actions.dsa5hCoverSideTab.call(sheet,{},{dataset:{sideTab:'x'}});assert.equal(sheet._coverSideTab,'conditions');
 for(const k of ['NoConditions','ConditionsToStatus','NoPersonalDetails','EditInNotes'])assert(lookup(own,'DSA5HELPERS.'+k),k);
});
test('Hausregel Helfen: Knopf in den Kampf-Schnellaktionen nur bei aktiver Regel, Talentwahl, Probe über das System mit Schalter „Als Hilfe würfeln“, QS aus der Chatnachricht',async()=>{
 const {help}=await houseRuleModules();const t=(k,d)=>d?k+':'+Object.values(d).join(','):k;
 assert.equal(help.helpMessage({helper:'Alrik',skill:'Einschüchtern',target:'Gerion',qs:2},t),'<strong>Title</strong><br>Chat.Success:Alrik,Einschüchtern,Chat.Target:Gerion,2<br><small>Chat.Manual</small>');
 assert.equal(help.helpMessage({helper:'Alrik',skill:'Einschüchtern',target:null,qs:0},t),'<strong>Title</strong><br>Chat.Failure:Alrik,Einschüchtern');
 const {sheet,actor}=await prepare();let active=false,chat=null,setup=null,dialog=null;
 const skill=actor.items.get('skill');skill.system.group={value:'social'};const other=item('other','skill');other.name='Klettern';other.system.group={value:'body'};actor.items.set('other',other);
 global.game={i18n:{localize,format:(k,d)=>localize(k).replace(/\{(\w+)\}/g,(m,x)=>d[x]??m),lang:'de'},settings:{get:(_m,k)=>k==='houseRules'?{helpAction:active}:'light'},user:{targets:{first:()=>({name:'Gerion'})}}};
 assert.deepEqual(help.skillOptions(actor).map(g=>[g.group,g.items.map(i=>i.id)]),[['body',['other']],['social',['skill']]],'Gruppen in Systemreihenfolge');
 const btn=html=>elements(html,el=>el.attribs?.['data-action']==='dsa5hHelpAction');
 assert.equal(btn(render(await sheet._prepareContext({}))).length,0,'Regel aus: kein Knopf');
 active=true;const html=render(await sheet._prepareContext({}));assert.equal(btn(html).length,1);
 let p=btn(html)[0];while(p&&!p.attribs?.['data-sub-panel'])p=p.parent;assert.equal(p?.attribs['data-sub-panel'],'combat:body','im Kampf-Reiter');
 global.foundry={utils:{escapeHTML:x=>String(x)},applications:{api:{DialogV2:{prompt:async o=>{dialog=o;return 'skill';}}}}};
 global.ChatMessage={getSpeaker:()=>({alias:'x'}),create:async m=>{chat=m;}};global.ui={notifications:{warn(){}}};
 let rolled=null;actor.setupSkill=async(s,o)=>{setup={s,o};return {testData:{},cardOptions:{}};};actor.basicTest=async d=>{rolled=d;};actor.name='Alrik';
 await Sheet.DEFAULT_OPTIONS.ownerRollActions.dsa5hHelpAction.call(sheet,{},{});
 assert(dialog.content.includes('<optgroup')&&dialog.content.includes('Gerion'),'Talentauswahl nach Gruppen, markiertes Ziel genannt');
 assert(dialog.content.includes('name="search"')&&typeof dialog.render==='function','Suchfeld im Dialog');
 // Suche ohne DOM: kleine Attrappe mit <option>/<optgroup>-Verhalten.
 const opt=(v,t)=>({value:v,textContent:t,hidden:false,scrollIntoView(){},get selected(){return sel.value===v;}});
 const g1={children:[opt('a','Klettern (6)'),opt('b','Kraftakt (2)')],hidden:false},g2={children:[opt('c','Einschüchtern (8)')],hidden:false};
 const listeners={},inputL={};const input={value:'',addEventListener:(t,f)=>{inputL[t]=f;}};
 const sel={value:'',options:[...g1.children,...g2.children],querySelectorAll:()=>[g1,g2],get selectedOptions(){return this.options.filter(o=>o.value===this.value);},addEventListener:(t,f)=>{listeners[t]=f;}};
 let ok=0;help.attachSkillSearch({querySelector:q=>q.includes('search')?input:q.includes('select')?sel:{click(){ok++;}}});
 assert.equal(sel.value,'a','ohne Auswahl der erste Eintrag');
 input.value='einsch';inputL.input();assert.equal(sel.value,'c');assert(g1.hidden&&!g2.hidden,'leere Gruppe ausgeblendet');
 input.value='kr';inputL.input();assert.equal(sel.value,'b');inputL.keydown({key:'ArrowUp',preventDefault(){}});assert.equal(sel.value,'b','nur sichtbare Treffer');
 listeners.dblclick();assert.equal(ok,1,'Doppelklick würfelt');
 assert.equal(setup.s,skill,'Probe über den Probendialog des Systems');assert.equal(rolled.testData.opposable,false,'nie vergleichend');
 // Die Chatnachricht entsteht nach dem Wurf aus dem Merker-Modifikator (Hook), QS nur bei Gelingen.
 assert.equal(help.HELP_REF,'dsa5h:help');assert.deepEqual([help.helpQS({successLevel:1,qualityStep:3}),help.helpQS({successLevel:-1,qualityStep:2}),help.helpQS(null)],[3,0,0]);
 for(const l of ['de','en']){const h=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.HouseRules.helpAction;for(const k of ['Toggle','ToggleHint'])assert(h[k],l+' '+k);}
});
test('Fokus in Eingabefeldern bleibt nach dem Neuzeichnen erhalten (Tab durch Notizen › Persönliche Daten)',async()=>{
 const {sheet}=await prepare();global.CSS??={escape:x=>String(x)};
 const field={dataset:{},id:'',name:'system.details.age.value',tagName:'INPUT',selectionStart:3,selectionEnd:3,closest(){return this;}};
 const prevDoc=global.document;global.document={...prevDoc,activeElement:field};
 sheet.element={contains:()=>true};const key=sheet._focusKey();
 assert.deepEqual(key,{selector:'INPUT[name="system.details.age.value"]',start:3,end:3},'auch Felder ohne data-action werden gemerkt');
 let focused=null,range=null;const fresh={focus(o){focused=o;},setSelectionRange(a,b){range=[a,b];}};
 global.document={...prevDoc,activeElement:null};sheet.element={querySelector:sel=>sel===key.selector?fresh:null};
 sheet._restoreFocus(key);assert(focused,'neues Feld fokussiert');assert.deepEqual(range,[3,3],'Cursorposition übernommen');
 const src=read('scripts/sheets/dsa5-helpers-character-sheet.js');assert(src.indexOf('this._applyCurrentTab();',src.indexOf('async _onRender'))<src.indexOf('this._restoreFocus(this._pendingFocus)'),'erst Reiter sichtbar machen, dann fokussieren');
 global.document=prevDoc;
});
test('Sammelproben (DSA5 8.1.9): Ziel-QS aus dem Item, 0 erlaubte Proben = unbegrenzt; ältere Systeme weiter „x / 10“',async()=>{
 const {sheet,actor,context}=await prepare();
 assert.deepEqual(context.dsa5h.aggregated.map(a=>[a.progress,a.allowed]),[['3 / 10',7]],'ohne neue Felder wie bisher');
 const doc={system:{targetQs:{value:5},cummulatedQS:{value:3},allowedTestCount:{value:0},get qsProgressLabel(){return `${this.cummulatedQS.value} / ${this.targetQs.value}`;}}};
 actor.items.set('aggregate',doc);const p=sheet._aggregatedProgress({_id:'aggregate',system:{allowedTestCount:{value:0}}});
 assert.equal(p.progress,'3 / 5');assert.equal(p.allowed,localize('GROUPCHECK.unlimited'));
 const html=render(await sheet._prepareContext({}));assert(html.includes('3 / 5'),'Anzeige im Talente-Reiter');
});
test('Zustand hinzufügen mit Suche (#37), Sonderfertigkeiten in Magie/Religion zweispaltig (#38)',async()=>{
 const {sheet,context}=await prepare();
 context.manualConditions=[{id:'blind',name:'CONDITION.blind',img:'icons/svg/blind.svg'},{id:'prone',name:'CONDITION.prone',img:'icons/svg/falling.svg'}];
 const html=render(context);
 assert(html.includes('class="dsa5h-condition-search"')&&html.includes(localize('DSA5HELPERS.SearchConditions')),'Suchfeld mit Platzhalter');
 assert(/dsa5h-condition-none" hidden/.test(html),'Hinweis „Keine Treffer“ zunächst aus');
 for(const t of ['magic','religion'])assert(read(`templates/actors/parts/${t}.hbs`).includes('<div class="dsa5h-panel-cols">'),`${t}: Chip-Panels im Raster`);
 const css=read('styles/dsa5-helpers-character-sheet.css');assert(css.includes('.dsa5h-condition-grid > [hidden]'),'ausgeblendete Treffer trotz display:flex weg');
 // Filterlogik ohne DOM: Knöpfe als Attrappen.
 const mk=t=>({textContent:t,hidden:false,clicks:0,click(){this.clicks++;}});const buttons=[mk('Blind'),mk('Liegend'),mk('Bewusstlos')];
 const L={},P={};const input={value:'',addEventListener:(t,f)=>{L[t]=f;},focus(){}};const none={hidden:true};
 const picker={open:false,addEventListener:(t,f)=>{P[t]=f;},querySelector:q=>q.includes('search')?input:q.includes('none')?none:{focus(){}},querySelectorAll:()=>buttons};
 sheet.element={querySelector:q=>q==='.dsa5h-condition-picker'?picker:null};global.window??={};window.matchMedia??=()=>({matches:false});
 sheet._attachConditionSearch();
 input.value='li';L.input();assert.deepEqual(buttons.map(b=>b.hidden),[false,false,true],'Teilstring, ohne Groß-/Kleinschreibung');
 input.value='lieg';L.input();L.keydown({key:'Enter',preventDefault(){}});assert.equal(buttons[1].clicks,1,'Enter fügt den einzigen Treffer hinzu');
 input.value='xyz';L.input();assert(!none.hidden,'Hinweis bei keinem Treffer');
 L.keydown({key:'Escape',preventDefault(){},stopPropagation(){}});assert.equal(input.value,'','Escape leert zuerst');
 picker.open=true;L.keydown({key:'Escape',preventDefault(){},stopPropagation(){}});assert.equal(picker.open,false,'dann schließt Escape');
});
test('Waffe aus einem Behälter: Plakette am Gegenstand, Anlegen nimmt sie heraus (2026-10-20)',async()=>{
 const {sheet}=await prepare();const updates=[];
 const bag={id:'bag1',name:'Beutel',img:'bag.webp'};const sword={id:'sw1',system:{parent_id:'bag1'},update:u=>updates.push(u)};const loose={id:'sw2',system:{parent_id:''},update:u=>updates.push(u)};
 const items=new Map([['bag1',bag],['sw1',sword],['sw2',loose]]);sheet.actor={...sheet.actor,items:{get:id=>items.get(id)}};
 assert.deepEqual(sheet._containerInfo(sword),{name:'Beutel',img:'bag.webp'});assert.equal(sheet._containerInfo(loose),null);
 assert.equal(sheet._containerOf({id:'x',system:{parent_id:'gone'}}),null,'nur, wenn es den Behälter gibt');
 await sheet._takeOutOfContainer('sw2');assert.equal(updates.length,0);await sheet._takeOutOfContainer('sw1');assert.deepEqual(updates,[{'system.parent_id':''}]);
 const html=H.compile(read('templates/actors/parts/weapon-short.hbs'))({item:{_id:'sw1',name:'Langschwert',img:'s.webp',system:{}},container:{name:'Beutel',img:'bag.webp'}});
 assert(html.includes('class="dsa5h-in-container" src="bag.webp"'),'Plakette mit Behälterbild');
 for(const l of ['de','en'])for(const k of ['InContainer','InContainerSuffix'])assert.equal(typeof JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS[k],'string',`${l}: ${k}`);
});
test('Eigenes HUD: Reiter in der DSA-Leiste, oben Einstellungen/Hausregelbuch, darunter aktive Hausregeln mit Zustand',async()=>{
 // Importe durch Attrappen ersetzen: hudEntries bekommt seine Abhängigkeiten ohnehin als Parameter.
 const src=read('scripts/hud.js').replace(/^import .*$/gm,'').replace(/^/,'const isRuleActive=()=>false,runWoundCheck=()=>{},findTreatWounds=()=>null,helpAction=()=>{},toggleStance=()=>{},aimRound=()=>{},recognizeWeakPoints=()=>{},enabledManeuvers=()=>[],maneuverSheetData=()=>null,defenseMode=()=>"manual",openDefenseDialog=()=>{},openHouseRules=()=>{},openDiceStats=()=>{},diceStatsEnabled=()=>false;\n');
 const H=await import(dataUrl(src));const hero={type:'character',isOwner:true};
 const list=(actor,o)=>H.hudEntries(actor,{active:()=>false,maneuvers:()=>[],diceStats:()=>false,treatWounds:()=>null,maneuverState:()=>({stance:{active:true},aim:{count:1,max:3}}),defense:()=>'best',...o});
 const ids=(actor,o)=>list(actor,o).map(e=>e.id);
 assert.deepEqual(ids(hero),['settings','houseRules'],'Einstellungen und Hausregelbuch immer, zuerst');
 const all=list(hero,{active:()=>true,maneuvers:()=>['stance','aim'],diceStats:()=>true,treatWounds:()=>({id:'x'})});
 assert.deepEqual(all.map(e=>e.id+':'+e.group),['settings:module','houseRules:module','diceStats:module','help:rules','woundCheck:rules','stance:rules','aim:rules','boundAP:rules','passiveDefense:rules']);
 assert(all.find(e=>e.id==='passiveDefense').on,'passive Verteidigung: automatische Wahl markiert');
 assert(all.find(e=>e.id==='stance').on,'Haltung aktiv markiert');assert.equal(all.find(e=>e.id==='aim').badge,'1/3','Zielen mit Stand');
 assert.deepEqual(ids(hero,{active:()=>true,maneuvers:()=>['feint']}),['settings','houseRules','help','boundAP','passiveDefense'],'ohne Heilkunde Wunden, ohne Haltung/Zielen');
 // Sitzungs-Schips (#70): Sitzungsstart und Gruppen-Schip nur für die SL (auch ohne Token), Bonus-Schip am Helden.
 assert.deepEqual(ids(hero,{active:id=>id==='sessionSchips'}),['settings','houseRules'],'Spieler sehen keine Schip-Knöpfe');
 assert.deepEqual(ids(hero,{active:id=>id==='sessionSchips',gm:()=>true}),['settings','houseRules','sessionStart','groupSchip','bonusSchip']);
 assert.deepEqual(ids(null,{active:id=>id==='sessionSchips',gm:()=>true}),['settings','houseRules','sessionStart','groupSchip'],'ohne Token kein Bonus-Schip');
 assert.deepEqual(ids({type:'npc'},{active:id=>id==='boundAP'}),['settings','houseRules'],'gebundene AP nur für Helden');
 assert.deepEqual(ids(null,{active:()=>true,diceStats:()=>true}),['settings','houseRules','diceStats'],'ohne Token keine Hausregel-Aktionen');
 assert.deepEqual(ids({type:'creature'},{active:()=>true}),['settings','houseRules','passiveDefense'],'Kreaturen nur mit der passiven Verteidigung (#56)');
 assert.equal(list(hero,{active:id=>id==='passiveDefense',defense:()=>'manual'})[2].on,false,'selbst würfeln = nicht markiert');
 assert(read('scripts/dsa5-helpers.js').includes('initHud()'));for(const l of ['de','en']){const h=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Hud;assert(h.Tab&&h.Settings&&h.Rules,l);}
});
test('Aufträge und Personen (#39): Almanach-Journale, Sichtbarkeit wie im System, Reiter abschaltbar, Klick öffnet den Almanach',async()=>{
 const {sheet}=await prepare();const A=await import(dataUrl(read('scripts/sheets/almanac.js')));const saved={game:global.game,fromUuid:global.fromUuid,fromUuidSync:global.fromUuidSync};
 try{
  const player={id:'p1',isGM:false},gm={id:'gm',isGM:true};
  assert(A.questVisible({visible:true},player)&&!A.questVisible({visible:false},player)&&A.questVisible({visible:false},gm),'freigegeben bzw. SL');
  assert(!A.questVisible({visible:true,audience:2},player)&&A.questVisible({visible:true,audience:1,playerOwners:['p1']},player)&&!A.questVisible({visible:true,audience:1,playerOwners:['x']},player),'Publikum');
  const quests={a:{title:'Erbe',priority:0,status:0,visible:true,location:'Gratenfels',objectives:{o2:{text:'Zwei',status:0,visible:true,sort:2},o1:{text:'Eins',status:1,visible:true,sort:1},o3:{text:'Geheim',status:0,visible:false,sort:3}}},
   b:{title:'Wölfe',priority:1,status:0,visible:true},c:{title:'Brücke',priority:1,status:1,visible:true},d:{title:'SL',priority:0,status:0,visible:false}};
  const personae={x:{name:'Baron',type:0,visible:true,important:true,actor_uuid:'Actor.b',faction:'Haus'},y:{name:'Wolf',type:1,visible:true,actor_uuid:'Actor.w'},z:{name:'Geheim',type:0,visible:false,actor_uuid:'Actor.g'},n:{name:'Ohne Akteur',type:0,visible:true}};
  const journals={'JournalEntry.q':{pages:[{type:'dsaquestlog',uuid:'Page.q',system:{quests}}]},'JournalEntry.p':{pages:[{type:'dsapersonaedramatis',uuid:'Page.p',system:{personae}}]}};
  let settings={};const vis={questlog:true,personae:true};
  global.game={...saved.game,user:player,i18n:{...saved.game.i18n,lang:'de'},settings:{get:(scope,key)=>scope==='dsa5'?(key==='questlogJournals'?{activated:[{uuid:'JournalEntry.q'}]}:key==='calendarActors'?{activated:[{uuid:'JournalEntry.p'}]}:key==='calendarFeatureVisibility'?vis:'light'):(key in settings?settings[key]:'light')}};
  global.fromUuid=async u=>journals[u]??null;global.fromUuidSync=u=>({name:u,img:'actor.webp'});
  const q=await A.loadQuests(player);
  assert.deepEqual(q.groups.map(g=>[g.priority,g.quests.map(x=>x.title)]),[[0,['Erbe']],[1,['Wölfe']]],'offene nach Priorität, SL-Auftrag fehlt');
  assert.deepEqual(q.closed.map(x=>x.title),['Brücke']);assert.deepEqual(q.groups[0].quests[0].objectives.map(o=>o.text),['Eins','Zwei'],'Ziele sortiert, verborgene fehlen');
  assert.equal(q.groups[0].quests[0].img,A.QUEST_PLACEHOLDER);assert.equal((await A.loadQuests(gm)).groups[0].quests.length,2,'SL sieht alles');
  const p=await A.loadPersonae(player);assert.deepEqual([p.dramatis.map(x=>x.name),p.bestiary.map(x=>x.name)],[['Baron'],['Wolf']],'freigegeben und mit Akteur');assert.equal(p.bestiary[0].img,'actor.webp','Bild vom Akteur');
  assert(A.almanacTabEnabled('quests',player)&&A.almanacTabEnabled('personae',player));
  vis.questlog=false;assert(!A.almanacTabEnabled('quests',player)&&A.almanacTabEnabled('quests',gm),'Almanach-Bereich für Spieler aus');vis.questlog=true;
  settings.personaeTab=false;assert(!A.almanacTabEnabled('personae',gm),'Moduleinstellung aus');settings={};
  // Bogen: beide Reiter, Karten mit Almanach-Aktion, Personen mit Unterreitern als Sprungmarken.
  const html=render(await sheet._prepareContext({}));
  for(const t of ['quests','personae'])assert.equal(elements(html,el=>el.attribs?.['data-tab-panel']===t).length,1,t);
  const cards=elements(html,el=>el.attribs?.['data-action']==='dsa5hOpenAlmanac'&&el.attribs['data-entry-key']);assert.deepEqual(cards.map(c=>c.attribs['data-entry-key']),['a','b','c','x','y']);
  assert(cards.every(c=>c.attribs.class.includes('dsa5h-almanac-tile')),'gleich große Kacheln');assert(!html.includes('Gratenfels'),'nur das Nötigste: kein Ort');assert(html.includes('dsa5h-persona-group-title')&&/>Haus <span/.test(html),'#91: Fraktion als Gruppenüberschrift');assert(html.includes('class="personaeSearch"')&&html.includes('data-action="dsa5hPersonaeFaction"')&&html.includes('data-persona-view-choice="list"'),'#91: Werkzeugleiste');assert(!html.includes('data-persona-filter="hidden"')||game.user.isGM,'#91: Verborgene nur für die SL');for(const a of ['dsa5hPersonaeFilter','dsa5hPersonaeFaction','dsa5hPersonaeView'])assert.equal(typeof Sheet.DEFAULT_OPTIONS.actions[a],'function',a);assert.deepEqual(A.groupPersonae([{name:'a',faction:'Z'},{name:'b'},{name:'c',faction:'A'},{name:'d',faction:'Z'}],true,'de').map(g=>[g.label,g.items.map(i=>i.name)]),[['A',['c']],['Z',['a','d']],['',['b']]],'#91: Fraktionen alphabetisch, ohne zuletzt');assert.deepEqual(A.groupPersonae([{name:'a',faction:'Z'}],false).map(g=>g.label),[''],'#91: ungeteilt');assert.deepEqual(A.groupPersonae([],false),[]);
  assert(html.includes('data-sub-panel="personae:dramatis"')&&html.includes('data-sub-panel="personae:bestiary"'));assert.equal(typeof Sheet.DEFAULT_OPTIONS.actions.dsa5hOpenAlmanac,'function');
  settings.questsTab=false;const off=render(await sheet._prepareContext({}));assert.equal(elements(off,el=>el.attribs?.['data-tab-panel']==='quests').length,0,'Reiter abgeschaltet');
  const st=read('scripts/apps/sheet-settings.js');assert(st.includes("'questsTab'")&&st.includes("'personaeTab'"),'im Untermenü Heldenbogen');
  for(const l of ['de','en']){const d=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;for(const k of ['QuestsTab','PersonaeTab'])assert(d.Settings[k]?.Name&&d.Settings[k]?.Hint,l+k);assert(d.Tabs.quests&&d.Tabs.personae&&d.Quests.Group2&&d.Personae.Bestiary,l);}
 } finally { Object.assign(global,saved); }
});


test('#50: only prepared source data with system capability; no source or limited view stays empty',async()=>{
 const {sheet}=await prepare();
 const charge=sheet.constructor._powersourceEdit;
 try {
  sheet.context.prepare.powersource={value:7,max:12,segments:[{label:'Test <source>',value:7,max:12,itemId:'i',effectId:'e'}]};
  assert.equal((await sheet._prepareContext({})).dsa5h.powerSources,null,'no inherited editor means no unsupported control');
  sheet.constructor._powersourceEdit=()=>{};
  const ctx=await sheet._prepareContext({});
  assert.equal(ctx.dsa5h.powerSources.value,7);assert.equal(ctx.dsa5h.powerSources.max,12);
  assert.equal(ctx.dsa5h.powerSources.segments[0].itemId,'i');
  assert(render(ctx).includes('data-action="dsa5hPowerSources"'));
  assert.equal(ctx.document.system.status.astralenergy.value,10,'personal AE stays separate');
  sheet.limited=true;assert.equal((await sheet._prepareContext({})).dsa5h.powerSources,null);sheet.limited=false;
  sheet.context.prepare.powersource.max=0;assert.equal((await sheet._prepareContext({})).dsa5h.powerSources,null);
  sheet.context.prepare.powersource.max=12;sheet.context.prepare.powersource.segments=[];
  assert.equal((await sheet._prepareContext({})).dsa5h.powerSources,null);
 } finally {if(charge)sheet.constructor._powersourceEdit=charge;else delete sheet.constructor._powersourceEdit;}
});

test('#47: real armory display data, capability gate, independent edit controls and observer display',{skip:!fs.existsSync(path.join(dataRoot,'modules/dsa5-armory2/modules/energyzones.js'))},async()=>{
 const {sheet,actor}=await prepare();const saved=global.game;actor.type='character';
 const savedFoundry=global.foundry;
 global.foundry={...global.foundry,utils:global.foundry?.utils??{},applications:{...global.foundry?.applications,handlebars:global.foundry?.applications?.handlebars??{}}};
 const keys=['head','value','rightarm','leftarm','rightleg','leftleg'];
 actor.system.status.energyZones=Object.fromEntries(keys.map(key=>[key,{value:2,max:4,failed:key==='rightarm',resistPenalty:key==='rightarm'?2:0}]));
 let enabled=true;
 // Rüstkammer II ab 8.2.3 nutzt das globale _loc (in Foundry vom Kompendium bereitgestellt).
 const savedLoc=globalThis._loc;globalThis._loc=key=>key;
 try {
  global.game={...saved,modules:{get:id=>id==='dsa5-compendium'?{active:true}:id==='dsa5-armory2'?{active:true,api:{isEnergyZonesActive:()=>enabled}}:undefined},settings:{get:(m,k)=>['enableHitzones','enableArmorZones'].includes(k)?true:'light'}};
  let ctx=await sheet._prepareContext({});
  assert.equal(ctx.dsa5h.body.zones[2].energy.failed,true);
  assert.equal(ctx.dsa5h.body.zones[2].energy.resistPenalty,2);
  let html=render(ctx);
  const controls=elements(html,el=>String(el.attribs?.class??'').includes('energyzone-zone-header'));
  assert.equal(controls.length,6);
  assert.equal(new Set(controls.map(el=>el.attribs.id)).size,6);
  assert.equal(elements(html,el=>el.name==='button'&&dom.findOne(child=>child.name==='button',el.children??[],true)).length,0,'no nested energy/item buttons');
  assert(controls.every(el=>el.name==='button'&&!el.attribs['data-action']),'system zone dialog hook, separate from itemEdit');
  assert(!html.includes('name="system.status.energyZones.'),'no extra named field or second actor.update path');
  actor.isOwner=false;ctx=await sheet._prepareContext({});html=render(ctx);
  assert.equal(elements(html,el=>String(el.attribs?.class??'').includes('energyzone-zone-header')).length,0,'observer cannot open writable armory dialog');
  assert.equal(ctx.dsa5h.body.zones[2].energy.value,2,'observer still sees prepared values');
  actor.system.status.wounds={value:20,max:32};
  for(const key of keys)actor.system.status.energyZones[key]={value:0,max:0,failed:false,resistPenalty:0};
  const stored=JSON.stringify(actor.system.status.energyZones);
  ctx=await sheet._prepareContext({});
  // Erstgebrauch: genau die Werte von Rüstkammer II (bis 8.2.5 volle Zone, ab 8.2.6 der gespeicherte Wert).
  const {default:RealZones}=await import(require('node:url').pathToFileURL(path.join(dataRoot,'modules/dsa5-armory2/modules/energyzones.js')).href);
  assert.equal(ctx.dsa5h.body.zones[0].energy.value,RealZones.getZoneDisplayData(actor).head.value,'first-use display matches the real zone editor');
  assert.equal(ctx.dsa5h.body.zones[0].energy.max,3,'capacity is provided by Rüstkammer II, not the stored zero');
  assert.equal(JSON.stringify(actor.system.status.energyZones),stored,'display never initializes or saves actor fields');
  actor.system.status.energyZones.head.value=1;
  ctx=await sheet._prepareContext({});
  assert.equal(ctx.dsa5h.body.zones[0].energy.value,1,'stored damage is preserved');
  assert.equal(ctx.dsa5h.body.zones[2].energy.value,0,'an empty zone stays empty after first initialization');
  enabled=false;ctx=await sheet._prepareContext({});assert(ctx.dsa5h.body.zones.every(zone=>zone.energy===null));
  assert(!render(ctx).includes('class="dsa5h-zone-energy'));
 } finally {global.game=saved;global.foundry=savedFoundry;globalThis._loc=savedLoc;}
});


test('#86: stacked power source items are named in a hint (one item counts as one store)',async()=>{
 const {stackedPowerSources}=await import(dataUrl(read('scripts/compat/powersource-dialog.js')));
 const items=new Map([['gems',{name:'Edelsteine',system:{quantity:{value:3}}}],['ring',{name:'Ring',system:{quantity:{value:1}}}]]);
 const actor={items};
 const segments=[{itemId:'gems',effectId:'a'},{itemId:'gems',effectId:'b'},{itemId:'ring',effectId:'c'},{itemId:'gone',effectId:'d'}];
 assert.deepEqual(stackedPowerSources(actor,segments),[{name:'Edelsteine',count:3}],'each stacked item once, single items and missing items ignored');
 assert.deepEqual(stackedPowerSources(actor,[]),[]);
 const de=JSON.parse(read('lang/de.json')).DSA5HELPERS.PowerSources.Stacked,en=JSON.parse(read('lang/en.json')).DSA5HELPERS.PowerSources.Stacked;
 for(const text of [de,en])assert(text.includes('{name}')&&text.includes('{count}'));
 const sheetJs=read('scripts/sheets/dsa5-helpers-character-sheet.js'),mobileJs=read('scripts/mobile/mobile.js');
 assert.match(sheetJs,/stackedPowerSources\(this\.actor, sources\.segments\)[\s\S]*?loc\('Stacked', entry\)/,'desktop radial shows the hint');
 assert.match(mobileJs,/stackedPowerSources\(actor, segments\)[\s\S]*?PowerSources\.Stacked/,'mobile sheet shows the hint');
});

test('#50: charge updates distinguish identical effect IDs on different items',async()=>{
 const {powerSourceUpdates}=await import(dataUrl(read('scripts/compat/powersource-dialog.js')));
 const sources=[{itemId:'first',effectId:'copied-effect',value:10,max:10},{itemId:'second',effectId:'copied-effect',value:10,max:10}];
 const plan=powerSourceUpdates(sources,['10','5']);
 assert.equal(plan.has('first'),false,'unchanged first source is untouched');
 assert.deepEqual(plan.get('second'),[{_id:'copied-effect','system.powersource.value':5}]);
 const both=powerSourceUpdates(sources,['3','7']);
 assert.equal(both.get('first')[0]['system.powersource.value'],3);
 assert.equal(both.get('second')[0]['system.powersource.value'],7);
 assert.equal(powerSourceUpdates(sources,['10','10']).size,0);
 assert.equal(powerSourceUpdates(sources,['-1','20']).get('first')[0]['system.powersource.value'],0);
 assert.throws(()=>powerSourceUpdates(sources,['5']),/Incomplete/,'missing fields must never silently clear a source');
});


test('#50: dialog compatibility uses the loaded runtime, never unbundled DSA5 source imports',()=>{
 const source=read('scripts/compat/powersource-dialog.js');
 assert(!/import\s*\(['"]\/systems\//.test(source),'would create a second DSA5 module graph beside the bundle');
 assert(source.includes('sheet.constructor._powersourceEdit.call(sheet)'),'open via inherited runtime action');
 const core=fs.readFileSync(path.join(app,'client/applications/api/application.mjs'),'utf8');
 assert(core.includes('this.options.actions[action]'),'Foundry reads handlers from the live application options');
 assert(!core.includes('Object.freeze(this.options.actions)'),'action table must remain mutable');
});

// v13-Verträge: echte ältere Quellen abgleichen; Rendern bleibt ein statischer Fixture-Test.
test('v13: factory resolves game.dsa5 after init and keeps existing sheet id, omits absent capabilities', async () => {
 await loadSheet();
 const savedGame=global.game,savedSystem=global.dsa5;
 const f=fixture();
 class LegacyBase {
  tabGroups={};
  async _prepareContext(){return this.context;}
  showLimited(){return false;}
  _getHeaderControls(){return [];}
  static _selectTraditionArtifact(){}
  static _deleteTraditionArtifact(){}
 }
 try {
  global.dsa5=undefined;
  global.game={...savedGame,release:{generation:13},dsa5:{sheets:{ActorSheetdsa5Character:LegacyBase}}};
  const C=createSheet();
  assert.equal(Object.getPrototypeOf(C),LegacyBase);
  assert.equal(C.name,'','stored sheet id must remain dsa5-helpers.');
  assert.equal(C.DEFAULT_OPTIONS.ownerActions.dsa5hWoundCheck,C._woundCheck);
  assert.equal(C.DEFAULT_OPTIONS.ownerActions.selectTraditionItem,LegacyBase._selectTraditionArtifact);
  const sheet=new C();Object.assign(sheet,{actor:f.actor,context:f.context,isEditable:true});
  const context=await sheet._prepareContext({});
  assert(context.dsa5h.legacySystem);
  assert(!context.dsa5h.supportsCompanions);
  assert(!context.dsa5h.tabs.some(t=>['companion','quests'].includes(t.id)));
  assert(!context.dsa5h.subnav.find(t=>t.tab==='religion').items.some(i=>i.id==='equipment'));
  const html=render(context);
  assert(!html.includes('data-tab-panel="companion"'));
  assert(!html.includes('specCategoryHelp'));
  assert(!html.includes('data-tradition-kind="ceremonial"'));
  assert.deepEqual(sheet._getHeaderControls(),[]);
 } finally {global.game=savedGame;global.dsa5=savedSystem;}
});

test('Schatz/Händler: Rückweg führt auf den vorherigen Bogen (#54)', async () => {
 const savedFoundry=global.foundry;
 const get=(o,k)=>k.split('.').reduce((a,p)=>a?.[p],o);
 const set=(o,k,v)=>{const ps=k.split('.');let a=o;for(const p of ps.slice(0,-1))a=a[p]??={};a[ps.at(-1)]=v;};
 class ForcedDeletion {}
 global.foundry={utils:{getProperty:get,setProperty:set,hasProperty:(o,k)=>get(o,k)!==undefined||k.split('.').slice(0,-1).reduce((a,p)=>a?.[p],o)?.hasOwnProperty(k.split('.').at(-1))},data:{operators:{ForcedDeletion}}};
 try {
  const {applyMerchantReturn}=await esm('scripts/compat/merchant-return.js');
  const actor=(type,core,stored)=>({type,getFlag:(scope,key)=>scope==='core'?core:(key==='sheetBeforeMerchant'?stored:undefined)});
  // Hinweg (dsa5-core „In Schatz umwandeln“): bisherigen Bogen merken, '' = Standard-Bogen
  let ch={flags:{core:{sheetClass:'dsa5.CreatureMerchantSheetDSA5'}},system:{merchant:{merchantType:'loot'}}};
  assert.equal(applyMerchantReturn(actor('creature','dsa5-helpers.Dsa5HelpersCreatureSheet'),ch),'remember');
  assert.equal(ch.flags['dsa5-helpers'].sheetBeforeMerchant,'dsa5-helpers.Dsa5HelpersCreatureSheet');
  ch={flags:{core:{sheetClass:'dsa5.CreatureMerchantSheetDSA5'}}};applyMerchantReturn(actor('creature',undefined),ch);assert.equal(ch.flags['dsa5-helpers'].sheetBeforeMerchant,'');
  // Rückweg: System setzt fest den Systembogen → gemerkter Bogen, Merkzettel gelöscht
  ch={flags:{core:{sheetClass:'dsa5.ActorSheetdsa5Creature'}},system:{merchant:{merchantType:'none'}}};
  assert.equal(applyMerchantReturn(actor('creature','dsa5.CreatureMerchantSheetDSA5','dsa5-helpers.Dsa5HelpersCreatureSheet'),ch),'restore');
  assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersCreatureSheet');assert(ch.flags['dsa5-helpers'].sheetBeforeMerchant instanceof ForcedDeletion);
  // Ohne Merkzettel: Standard-Bogen nur, wenn unserer Standard ist
  ch={flags:{core:{sheetClass:'dsa5.ActorSheetdsa5Creature'}}};assert.equal(applyMerchantReturn(actor('creature','dsa5.CreatureMerchantSheetDSA5'),ch,{},true),'restore');assert.equal(ch.flags.core.sheetClass,'');
  ch={flags:{core:{sheetClass:'dsa5.ActorSheetdsa5Creature'}}};assert.equal(applyMerchantReturn(actor('creature','dsa5.CreatureMerchantSheetDSA5'),ch,{},false),undefined);assert.equal(ch.flags.core.sheetClass,'dsa5.ActorSheetdsa5Creature');
  // Ausdrückliche Wahl über unseren Umschalter bleibt, Merkzettel wird trotzdem gelöscht
  ch={flags:{core:{sheetClass:'dsa5.ActorSheetdsa5Creature'}}};assert.equal(applyMerchantReturn(actor('creature','dsa5.CreatureMerchantSheetDSA5','x'),ch,{dsa5hSheetChoice:true}),undefined);
  assert.equal(ch.flags.core.sheetClass,'dsa5.ActorSheetdsa5Creature');assert(ch.flags['dsa5-helpers'].sheetBeforeMerchant instanceof ForcedDeletion);
  // Helden ebenso, andere Typen und Updates ohne Bogenwechsel nicht
  ch={flags:{core:{sheetClass:'dsa5.ActorSheetdsa5Character'}}};assert.equal(applyMerchantReturn(actor('character','dsa5.CharacterMerchantSheetDSA5',''),ch),'restore');assert.equal(ch.flags.core.sheetClass,'');
  // NSC (#53, eigener Bogen seit 13.11.2026) ebenso
  ch={flags:{core:{sheetClass:'dsa5.ActorSheetdsa5NPC'}}};assert.equal(applyMerchantReturn(actor('npc','dsa5.MerchantSheetDSA5','dsa5-helpers.Dsa5HelpersNpcSheet'),ch),'restore');assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersNpcSheet');
  assert.equal(applyMerchantReturn(actor('vehicle','x','y'),{flags:{core:{sheetClass:'dsa5.ActorSheetdsa5Vehicle'}}}),undefined);
  assert.equal(applyMerchantReturn(actor('creature','dsa5.CreatureMerchantSheetDSA5','x'),{name:'Wolf'}),undefined);
  // Systemvertrag DSA5 8.2.1 und dsa5-core: Klassennamen, Rückweg auf den Systembogen, Reihenfolge _preUpdate → Hook
  // Händler-Automatik erst ab DSA5 8 (v14); 7.x wählt den Händlerbogen nur von Hand.
  if(Number(JSON.parse(fs.readFileSync(path.join(dataRoot,'systems/dsa5/system.json'),'utf8')).version.split('.')[0])>=8){
   const bundle=fs.readFileSync(systemBundle,'utf8');
   assert(bundle.includes('creature:"CreatureMerchantSheetDSA5"')&&bundle.includes('creature:"ActorSheetdsa5Creature"'));
   assert(/applySheetClassToChange\(this,\w\),super\._preUpdate/.test(bundle),'System stellt den Bogen in Actor._preUpdate um');
   const loot=fs.readFileSync(path.join(dataRoot,'modules/dsa5-core/modules/loothelper.js'),'utf8');assert(loot.includes('"flags.core.sheetClass": `dsa5.${LootHelper.defaultSheetClasse[actor.type]}`'));
   const backend=fs.readFileSync(path.join(app,'client/data/client-backend.mjs'),'utf8');assert(/await doc\._preUpdate\(changes, options, user\)[\s\S]{0,120}Hooks\.call\(`preUpdate\$\{type\}`/.test(backend));
  }
  // Umschalter: keine Händlerbögen, ausdrückliche Wahl als Option
  const sw=read('scripts/sheet-switcher.js');assert(sw.includes('EXCLUDED = Object.values(MERCHANT_SHEETS)')&&sw.includes('{ dsa5hSheetChoice: true }'));
  assert(read('scripts/dsa5-helpers.js').includes('initMerchantReturn();'));
  // Hinweis im Helfer-Bogen bei Händler-/Schatzmodus (Nutzerentscheidung 2026-11-13): voller und eingeschränkter Bogen
  const sheetSrc=read('scripts/sheets/dsa5-helpers-character-sheet.js');assert(sheetSrc.includes('merchantNotice: this._merchantNotice()')&&/loot: 'MERCHANT\.typeLoot'/.test(sheetSrc));
  const tpl=read('templates/actors/dsa5-helpers-character-sheet.hbs');assert.equal((tpl.match(/<p class="dsa5h-notice" role="note">\{\{dsa5h\.merchantNotice\}\}<\/p>/g)||[]).length,2);
  assert(tpl.indexOf('dsa5h.merchantNotice',tpl.indexOf('dsa5h-attr-overlay'))<tpl.indexOf('dsa5h-tab-title'),'Hinweis nach den Eigenschaftswürfeln, vor dem Reiter-Titel');
  const sysLang=JSON.parse(fs.readFileSync(path.join(dataRoot,'systems/dsa5/lang/de.json'),'utf8'));for(const k of ['typeMerchant','typeLoot','typeEpic'])assert(sysLang.MERCHANT?.[k]??sysLang[`MERCHANT.${k}`],k);
  for(const l of ['de','en']){const n=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.MerchantNotice;assert(['{type}','{configure}','{sheet}'].every(k=>n.Owner.includes(k))&&n.Viewer.includes('{type}'),l);}
  const dummy=read('clickdummy/index.html');assert(dummy.includes('id="merchantModeToggle"')&&dummy.includes('id="merchantNotice"'));assert(read('clickdummy/pages.js').includes('["Händler/Schatz", "merchantModeToggle"]'));
 } finally {global.foundry=savedFoundry;}
});

test('v13: context menu adapter and flag deletion use real older core contracts', async () => {
 const {contextMenuEntries,clearCharacterBuilderFlag}=await import(runtimeUrl);
 const savedGame=global.game,savedFoundry=global.foundry;
 try {
  global.game={release:{generation:13}};
  let clicked;
  const entries=contextMenuEntries([{label:'Example',visible:false,onClick:(_event,target)=>{clicked=target;}}]);
  assert.equal(entries[0].name,'Example');assert.equal(entries[0].condition,false);
  entries[0].callback('target');assert.equal(clicked,'target');
  const oldCore=fs.readFileSync('D:/FoundryVTT/foundry-nodejs-v13/client/applications/ux/context-menu.mjs','utf8');
  assert(oldCore.includes('item.name')&&oldCore.includes('item?.callback')&&oldCore.includes('entry.condition'));
  const oldSystem=fs.readFileSync('D:/FoundryVTT/user-data-paths/v13/Data/systems/dsa5/modules/actor/actor-sheet.js','utf8');
  assert(oldSystem.includes('_selectTraditionArtifact(')&&oldSystem.includes('_deleteTraditionArtifact('));
  assert(!oldSystem.includes('prepareCompanionTab('));
  const paths={};global.foundry={utils:{setProperty:(_obj,key,value)=>{paths[key]=value;}}};
  const changes={flags:{'dsa5-helpers':{preChargenSheet:'old'}}};clearCharacterBuilderFlag(changes);
  assert.deepEqual(paths,{'flags.dsa5-helpers.-=preChargenSheet':null});
  assert(!('preChargenSheet' in changes.flags['dsa5-helpers']));
  global.game={release:{generation:14}};const modern=[{label:'Example'}];assert.equal(contextMenuEntries(modern),modern);
 } finally {global.game=savedGame;global.foundry=savedFoundry;}
});

test('v13: mobile init exits before settings, hooks or DOM mutations', async () => {
 const saved=global.game;
 const source=read('scripts/mobile/mobile.js').replace(/^import .*;\r?$/gm,'');
 const guarded=source.replace('export function initMobile()', 'function initMobile()');
 // Execute the real init body, with dependencies that throw if the guard is bypassed.
 const body=guarded.slice(guarded.indexOf('function initMobile()'));
 const vm=require('node:vm');
 const start=body.indexOf('{');let depth=1,end=start+1;
 while(depth&&end<body.length){if(body[end]==='{')depth++;if(body[end]==='}')depth--;end++;}
 let touched=false;
 vm.runInNewContext(body.slice(0,end)+'; initMobile();',{isFoundry13:()=>true,game:{settings:{register(){touched=true;throw Error('settings touched');}}}});
 assert(!touched);
 global.game=saved;
});

test('v13: wound check forces selfroll in setup and final card options', async () => {
 const {woundCheck}=await import(dataUrl(read('scripts/house-rules/wound-check.js')));
 const saved=global.game;
 try {
  const target={name:'Target',actor:{id:'target',system:{status:{wounds:{value:20,max:32}}}}};
  global.game={release:{generation:13},i18n:{localize,format:(_key,args)=>args.name},user:{targets:{first:()=>target}}};
  let options,submitted;
  const skill={type:'skill',name:'Heilkunde Wunden',clone:()=>({})};
  const viewer={items:[skill],getFlag:()=>undefined,setupSkill:async(_skill,data)=>{options=data;return {testData:{},cardOptions:{rollMode:'publicroll'}};},basicTest:async data=>{submitted=data;return {result:null};}};
  await woundCheck(viewer);
  assert.equal(options.rollMode,'selfroll');
  assert.equal(submitted.cardOptions.rollMode,'selfroll');
  assert(!('messageMode' in submitted.cardOptions));
 } finally {global.game=saved;}
});

test('v13: passive Verteidigung – Wartezustand DSA7 (flags.oppose) und DSA8 (flags.opposes)', async () => {
 const {isOpposePending,clearOpposedFor}=await import(runtimeUrl);
 const saved=global.game;
 try {
  assert(isOpposePending({flags:{opposes:{s1:{}}}},'s1'),'DSA8 je Startnachricht');
  assert(isOpposePending({flags:{oppose:{startMessageId:'s1'}}},'s1'),'DSA7 ein offener Angriff');
  assert(!isOpposePending({flags:{oppose:{startMessageId:'s2'}}},'s1'),'fremder Angriff zählt nicht');
  assert(!isOpposePending({flags:{}},'s1'));
  const calls=[];const Oppose={clearOpposed:(...args)=>calls.push(args)};
  global.game={release:{generation:13}};
  await clearOpposedFor(Oppose,{id:'a',flags:{oppose:{startMessageId:'s2'}}},'s1');
  assert.equal(calls.length,0,'DSA7: späteren Angriff eines anderen nicht löschen');
  const target={id:'a',flags:{oppose:{startMessageId:'s1'}}};
  await clearOpposedFor(Oppose,target,'s1');
  assert.deepEqual(calls.pop(),[target],'DSA7: clearOpposed(actor) ohne Optionen');
  global.game={release:{generation:14}};
  await clearOpposedFor(Oppose,target,'s1');
  assert.deepEqual(calls.pop(),[target,{startMessageId:'s1'}],'DSA8: je Startnachricht');
  const src=read('scripts/house-rules/passive-defense.js');
  assert(!/flags\?\.opposes/.test(src),'Wartezustand nur über isOpposePending');
  assert(!/OpposeDSA\.clearOpposed\(/.test(src),'Lösen nur über clearOpposedFor');
  const sys='D:/FoundryVTT/user-data-paths/v13/Data/systems/dsa5/modules/system/rolls/opposed-dsa5.js';
  if(fs.existsSync(sys)){const code=fs.readFileSync(sys,'utf8');for(const fn of ['resolveUndefended','handleOpposedTarget','clearOpposed','hideReactionButton'])assert(code.includes(`static async ${fn}(`),fn);}
 } finally {global.game=saved;}
});

test('v13: unsupported modifier integrations stay inactive even with existing world flags', async () => {
 const {availableHouseRules,isRuleActive,isRuleSupported}=await import(houseRulesUrl());
 const saved=global.game;
 try {
  global.game={release:{generation:13},settings:{get:()=>({woundCheck:true,helpAction:true,maneuvers:true,passiveDefense:true})}};
  assert.deepEqual(availableHouseRules().map(rule=>rule.id),['woundCheck','passiveDefense','boundAP','sessionSchips']);
  assert(isRuleActive('woundCheck'));assert(!isRuleActive('helpAction'));assert(!isRuleActive('maneuvers'));
  assert(isRuleActive('passiveDefense'),'passive Verteidigung läuft seit 0.6.3 auch unter DSA7');
  assert(!isRuleSupported('maneuvers'));
  const systemRoot='D:/FoundryVTT/user-data-paths/v13/Data/systems/dsa5/modules';
  const collect=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?collect(path.join(dir,e.name)):e.name.endsWith('.js')?[fs.readFileSync(path.join(dir,e.name),'utf8')]:[]);
  assert(!collect(systemRoot).some(source=>source.includes('dsa5.prepareRollSituationalModifiers')),'DSA7 cannot supply the hook required by these integrations');
  global.game.release.generation=14;
  assert(isRuleActive('helpAction'));assert(isRuleActive('maneuvers'));
 } finally {global.game=saved;}
});


test('legacy spell and ritual lists reach magic tab, favorites and combat dialog',async()=>{
 const {sheet,actor}=await prepare();
 const magic=sheet.context.prepare.magic;
 const spell=item('legacy-spell','spell'),ritual=item('legacy-ritual','ritual');
 delete magic.spellList;delete magic.ritualList;
 magic.spell=[spell];magic.ritual=[ritual];
 actor.items.set(spell._id,spell);actor.items.set(ritual._id,ritual);
 actor.flags.favorites=[spell._id,ritual._id];
 const context=await sheet._prepareContext({});
 assert.equal(context.prepare.magic.spellList,magic.spell);
 assert.equal(context.prepare.magic.ritualList,magic.ritual);
 assert.deepEqual(context.dsa5h.favoriteGroups.find(g=>g.label==='spells').items.map(i=>i._id),[spell._id,ritual._id]);
 const html=render(context);
 for(const id of [spell._id,ritual._id])assert(elements(html,el=>el.attribs?.['data-item-id']===id).length>=3,id+' missing from magic, favorites or cast dialog');
 magic.spellList=[];magic.ritualList=[];
 await sheet._prepareContext({});
 assert.deepEqual(magic.spellList,[],'existing modern list must take precedence');
 assert.deepEqual(magic.ritualList,[]);
 const systemSpells=fs.readFileSync(path.join(dataRoot,'systems/dsa5/templates/actors/parts/spells.hbs'),'utf8');
 assert(systemSpells.includes(targetGeneration===13?'prepare.magic.spell ':'prepare.magic.spellList'),'fixture contract matches installed system');
});


test('priest-only hero renders liturgies, ceremonies and blessings using installed system paths',async()=>{
 const {sheet,actor}=await prepare();
 const magic=sheet.context.prepare.magic;
 magic.hasSpells=false;magic.hasPrayers=true;
 magic.spellList=[];magic.ritualList=[];
 const liturgy=item('priest-liturgy','liturgy'),ceremony=item('priest-ceremony','ceremony'),blessing=item('priest-blessing','blessing');
 magic.liturgy=[liturgy];magic.ceremony=[ceremony];magic.blessing=[blessing];
 for(const entry of [liturgy,ceremony,blessing])actor.items.set(entry._id,entry);
 actor.flags.favorites=[liturgy._id,ceremony._id];
 sheet._currentTab='religion';
 const context=await sheet._prepareContext({});
 assert(context.dsa5h.tabs.some(t=>t.id==='religion'));
 assert(!context.dsa5h.tabs.some(t=>t.id==='magic'));
 const html=render(context);
 const panel=elements(html,el=>el.attribs?.['data-tab-panel']==='religion')[0];
 for(const entry of [liturgy,ceremony,blessing])assert(dom.findAll(el=>el.attribs?.['data-item-id']===entry._id,[panel]).length,entry.type+' missing in religion');
 for(const entry of [liturgy,ceremony])assert(elements(html,el=>el.attribs?.['data-item-id']===entry._id).length>=3,entry.type+' missing in favorites or cast dialog');
 const refs=fs.readFileSync(path.join(dataRoot,'systems/dsa5/templates/actors/parts/liturgies.hbs'),'utf8');
 for(const key of ['liturgy','ceremony'])assert(refs.includes('prepare.magic.'+key),'installed system path '+key);
});

// Talent-Vorschläge (2026-10-06): Bewertung ohne Foundry, Anfragen aus dem Chat, Karten auf dem Titelblatt.
const suggestionModules=async()=>{const score=await import(dataUrl(read('scripts/skill-suggestions/score.js')));const context=await import(suggestionsUrl());return {score,context};};
test('Vorschläge: Erfolgschance der 3W20-Probe exakt, inkl. Doppel-1 und Doppel-20',async()=>{
 const {score}=await suggestionModules();
 assert.equal(score.successChance([20,20,20],0),1-(1+3*19)/8000,'nur zwei/drei Zwanzigen misslingen');
 const low=score.successChance([1,1,1],0);assert.equal(low,(1+3*19)/8000,'nur zwei/drei Einsen gelingen');
 assert(score.successChance([14,14,14],10)>score.successChance([11,11,11],10));
 assert(score.successChance([12,12,12],5,2)>score.successChance([12,12,12],5),'Erleichterung hebt die Chance');
 const now=Date.now(),day=86400000;assert.equal(score.decay(4,now-14*day,now,14),2);
 const bumped=score.bumpUsage({s:2,t:now-14*day},now);assert.equal(bumped.s,2);assert.equal(bumped.t,now);
});
test('Vorschläge: Anfragen vorn, Favoriten raus, Nutzung/Spezialist/Kampf/Steigerung zählen, FW 0 nur bei Bedarf',async()=>{
 const {score}=await suggestionModules();const now=Date.now();
 const sk=(id,fw,a=12)=>({id,name:id,fw,attributes:[a,a,a]});
 const skills=[sk('Klettern',6),sk('Sinnesschärfe',8),sk('Zechen',3),sk('Reiten',4),sk('Tanzen',0,16),sk('Schwimmen',2),sk('Kraftakt',5),sk('Fliegen',0),sk('Lesen',10),sk('Malen',1)];
 const ranked=score.rankSuggestions({skills,now,requests:{Fliegen:{messageId:'m1',modifier:-2}},usage:{Zechen:{s:6,t:now}},advanced:{Malen:now},othersBest:{Reiten:2},inCombat:true,combatSkills:new Set(['Kraftakt']),classicSkills:new Set(['Sinnesschärfe']),favorites:new Set(['Lesen'])});
 assert.equal(ranked[0].id,'Fliegen');assert.equal(ranked[0].reason,'requested');assert.equal(ranked[0].messageId,'m1');assert.equal(ranked[0].modifier,-2);
 assert.equal(ranked.length,6);assert(!ranked.some(r=>r.id==='Lesen'),'Favoriten fallen heraus');assert(!ranked.some(r=>r.id==='Tanzen'),'FW 0 ohne Nutzung fällt heraus');
 const reason=id=>ranked.find(r=>r.id===id)?.reason;
 assert.equal(reason('Zechen'),'usage');assert.equal(reason('Reiten'),'specialist');assert.equal(reason('Kraftakt'),'combat');assert.equal(reason('Malen'),'advanced');
});
test('Vorschläge: offene Anfragen und @Rq-Links aus dem Chat',async()=>{
 const {context}=await suggestionModules();const now=Date.now();
 const previousQueries=global.dsa5.queries;global.dsa5.queries={RollRequestService:{triggerRollFromCard(){}}};
 assert.deepEqual(context.parseRequestLink('Klettern -1'),{name:'Klettern',modifier:-1});assert.deepEqual(context.parseRequestLink('Bekehren & Überzeugen'),{name:'Bekehren & Überzeugen',modifier:0});assert.deepEqual(context.parseRequestLink('Fliegen 2'),{name:'Fliegen',modifier:2});assert.deepEqual(context.parseRequestLink('Klettern -1 options={"attrs":"MU,GE,KK"}'),{name:'Klettern',modifier:-1});
 const req=(id,status,extra={})=>({id,timestamp:now,flags:{dsa5:{rollRequest:{category:'skill',name:'Klettern',modifier:1,finalized:false,recipients:[{actorId:'a1',status}],...extra}}}});
 const {requests,mentions}=context.chatRequests({id:'a1'},[req('m0','unowned',{name:'Fliegen'}),req('m1','pending'),{id:'m6',timestamp:now,content:'<p>@RQ[Bekehren &amp; Überzeugen&nbsp;-1]</p>'},{id:'m7',timestamp:now,content:'<p><a class="roll-button request-roll" data-type="skill" data-modifier="2" data-name="Fliegen">Fliegen +2</a></p>'},req('m2','success',{name:'Reiten'}),req('m3','pending',{name:'Zechen',finalized:true}),{id:'m4',timestamp:now,content:'Bitte @Rq[Schwimmen +2] würfeln'},{id:'m5',timestamp:now-20*60000,content:'@Rq[Tanzen]'}],now);
 assert.deepEqual(requests,{Fliegen:{messageId:'m0',modifier:1},Klettern:{messageId:'m1',modifier:1}},'auch ohne Spieler online (unowned)');global.dsa5.queries=previousQueries;assert.deepEqual(mentions,{'Bekehren & Überzeugen':{modifier:-1},Fliegen:{modifier:2},Schwimmen:{modifier:2}});
});
test('Vorschläge: sechs Karten im Titelblatt, würfelbar wie Favoriten, offene Anfrage über den RollRequestService',async()=>{
 await loadSheet();global.game={i18n:{localize},settings:{get:()=> 'light'},user:{targets:{first:()=>undefined}}};
 const {sheet,actor}=await prepare();
 assert.equal((await sheet._prepareContext({})).dsa5h.suggestions.length,0,'einziges Talent ist Favorit');
 actor.flags.favorites=['weapon'];const context=await sheet._prepareContext({});const list=context.dsa5h.suggestions;assert(context.owner);
 assert(list.length>0&&list.length<=6);for(const e of list)assert(e.reasonLabel&&!e.reasonLabel.startsWith('DSA5HELPERS'),e.reasonLabel);
 const html=render(context);const cover=elements(html,el=>el.attribs?.['data-tab-panel']==='cover')[0];
 const cards=dom.findAll(el=>String(el.attribs?.class??'').includes('dsa5h-suggest-card'),cover.children);assert.equal(cards.length,list.length);
 assert(dom.findAll(el=>el.attribs?.['data-action']==='skillSelect',cards).length===list.length);
 const stars=dom.findAll(el=>el.attribs?.['data-action']==='dsa5hFavorite',cards);assert.equal(stars.length,list.length,'Favoritenstern je Vorschlag');for(const st of stars)assert.equal(st.attribs['aria-pressed'],'false');
 const calls=[];const previousQueries=global.dsa5.queries;global.dsa5.queries={RollRequestService:{triggerRollFromCard:(m,a)=>calls.push([m,a])}};sheet.actor.isOwner=true;
 await Sheet.DEFAULT_OPTIONS.ownerRollActions.dsa5hAnswerRequest.call(sheet,{}, {dataset:{which:'msg1'}});assert.deepEqual(calls,[['msg1',sheet.actor.id]]);global.dsa5.queries=previousQueries;
});
test('Vorschläge: Anzahl aus der Benutzer-Einstellung (0 = aus, 2–12), Anfragen bleiben bei kleiner Anzahl vorn',async()=>{
 const {score}=await suggestionModules();const skills=['A','B','C','D','E'].map(n=>({id:n,name:n,fw:8,attributes:[12,12,12]}));
 assert.equal(score.rankSuggestions({skills,count:2}).length,2);
 const r=score.rankSuggestions({skills,count:2,requests:{E:{messageId:'m',modifier:0}}});assert.equal(r[0].id,'E');assert.equal(r.length,2);
 await loadSheet();const {sheet,actor}=await prepare();actor.flags.favorites=['weapon'];
 const withSetting=async value=>{global.game={i18n:{localize},settings:{get:(_m,key)=>key==='skillSuggestions'?value:'light'},user:{targets:{first:()=>undefined}}};return (await sheet._prepareContext({})).dsa5h.suggestions;};
 assert.equal((await withSetting(0)).length,0,'aus');
 const ctx=await sheet._prepareContext({});assert(!render(ctx).includes('dsa5h-suggest-grid'));
 assert((await withSetting(2)).length<=2);assert((await withSetting(12)).length>=1);
});
test('Vorschläge: Titel klappt ein/aus, Zustand aus der Benutzer-Einstellung, eingeklappt mit Hinweis auf offene Anfragen',async()=>{
 await loadSheet();const {sheet,actor}=await prepare();actor.flags.favorites=['weapon'];
 const ctxWith=async collapsed=>{global.game={i18n:{localize:(k,d)=>k==='DSA5HELPERS.Suggestions.RequestedCount'?`${d?.count} angefragt`:localize(k,d)},settings:{get:(_m,key)=>key==='skillSuggestionsCollapsed'?collapsed:'light'},user:{targets:{first:()=>undefined}}};return sheet._prepareContext({});};
 const open=await ctxWith(false);const html=render(open);
 const toggle=elements(html,el=>el.attribs?.['data-action']==='dsa5hToggleSuggestions')[0];assert(toggle,'Klappknopf');assert.equal(toggle.attribs['aria-expanded'],'true');
 const grid=elements(html,el=>String(el.attribs?.class??'').includes('dsa5h-suggest-grid'))[0];assert(!('hidden' in grid.attribs));
 const closed=await ctxWith(true);closed.dsa5h.suggestionsRequested=1;const html2=render(closed);
 assert.equal(elements(html2,el=>el.attribs?.['data-action']==='dsa5hToggleSuggestions')[0].attribs['aria-expanded'],'false');
 assert('hidden' in elements(html2,el=>String(el.attribs?.class??'').includes('dsa5h-suggest-grid'))[0].attribs);
 assert(elements(html2,el=>String(el.attribs?.class??'').includes('dsa5h-suggest-badge')).length===1);
});
test('Vorschläge: Anzahl im Bogen per − / + je Benutzer und Held (User-Flag), Einstellung als Standard, „Aus“ schlägt alles',async()=>{
 await loadSheet();const {sheet,actor}=await prepare();actor.flags.favorites=['weapon'];
 const user={flags:{},targets:{first:()=>undefined},getFlag(_m,k){return this.flags[k];},async setFlag(_m,k,v){this.flags[k]={...(this.flags[k]??{}),...v};}};
 let setting=6;global.game={i18n:{localize},settings:{get:(_m,key)=>key==='skillSuggestions'?setting:'light'},user};
 let ctx=await sheet._prepareContext({});assert.equal(ctx.dsa5h.suggestionsCount,6);
 const html=render(ctx);const steps=elements(html,el=>el.attribs?.['data-action']==='dsa5hSuggestionCount');assert.deepEqual(steps.map(b=>b.attribs['data-step']),['-2','2']);
 let rendered=0;sheet.render=()=>{rendered++;};
 const handler=Sheet.DEFAULT_OPTIONS.actions.dsa5hSuggestionCount;
 await handler.call(sheet,{},{dataset:{step:'2'}});assert.deepEqual(user.flags.suggestionCounts,{[actor.id]:8});assert.equal(rendered,1);
 for(let i=0;i<5;i++)await handler.call(sheet,{},{dataset:{step:'2'}});assert.equal(user.flags.suggestionCounts[actor.id],12,'höchstens 12');
 ctx=await sheet._prepareContext({});assert.equal(ctx.dsa5h.suggestionsCount,12);assert.equal(ctx.dsa5h.suggestionsMore,false);
 for(let i=0;i<8;i++)await handler.call(sheet,{},{dataset:{step:'-2'}});assert.equal(user.flags.suggestionCounts[actor.id],2,'mindestens 2');
 setting=0;ctx=await sheet._prepareContext({});assert.equal(ctx.dsa5h.suggestions.length,0,'Aus in der Einstellung schlägt die Wahl im Bogen');
});


test('Vorschläge: ohne System-Anfragedienst nur normale Talentwürfe, keine unbeantwortbaren Karten',async()=>{
 const {context}=await suggestionModules();const previous=global.dsa5.queries;const previousLegacy=global.game.dsa5;const previousSettings=global.game.settings;
 global.game.settings={get:(_m,k)=>k==='skillSuggestions'?6:'light'};
 try {
  delete global.dsa5.queries;delete global.game.dsa5;
  const requests=context.chatRequests({id:'hero'},[{id:'request',flags:{dsa5:{rollRequest:{category:'skill',name:'Klettern',recipients:[{actorId:'hero',status:'pending'}]}}}}]).requests;
  assert.deepEqual(requests,{});
  const {sheet,actor}=await prepare();actor.flags.favorites=['weapon'];
  let ctx=await sheet._prepareContext({});assert(ctx.dsa5h.suggestions.length);
  const html=render(ctx);assert(!html.includes('data-action="dsa5hAnswerRequest"'));
  sheet.limited=true;ctx=await sheet._prepareContext({});assert.deepEqual(ctx.dsa5h.suggestions,[]);
  sheet.limited=false;sheet.context.owner=false;ctx=await sheet._prepareContext({});assert.deepEqual(ctx.dsa5h.suggestions,[]);
 }finally{global.dsa5.queries=previous;global.game.dsa5=previousLegacy;global.game.settings=previousSettings;}
});

// Passive Verteidigung (#56, Variante B 2026-10-28): gelungene AT, dann W20 gegen V; Wahl je Akteur.
test('passive defense (#56): d20 against chosen or best defense, per-actor mode with type defaults',async()=>{
 const pd=await import(dataUrl(read('scripts/house-rules/passive-defense.js')));
 assert.deepEqual(pd.resolveDefense({successLevel:-1,roll:3,defense:6}),{outcome:'miss'});
 assert.equal(pd.resolveDefense({successLevel:1,roll:6,defense:6}).outcome,'defended','W20 ≤ V wehrt ab');
 assert.equal(pd.resolveDefense({successLevel:1,roll:7,defense:6}).outcome,'hit');
 assert.equal(pd.resolveDefense({successLevel:3,roll:2,defense:0}).outcome,'hit','ohne Verteidigung trifft jede gelungene AT außer bei einer 1');
 // 1 wehrt immer ab, 20 nie (Nutzer 2026-10-29).
 assert.equal(pd.resolveDefense({successLevel:1,roll:1,defense:0}).outcome,'defended','1 wehrt immer ab');
 assert.equal(pd.resolveDefense({successLevel:1,roll:20,defense:25}).outcome,'hit','20 wehrt nie ab');
 // Jede gelungene AT wird mit V/20 abgewehrt, unabhängig vom AT-Wurf (Rückmeldung zum W100-Entwurf).
 assert.equal(Array.from({length:20},(_,i)=>pd.resolveDefense({successLevel:1,roll:i+1,defense:6}).outcome).filter(o=>o==='defended').length,6);
 const opts=[{id:'sword',value:12},{id:'shield',value:14},{id:'dodge',value:8}];
 assert.deepEqual(pd.bestDefense(opts),{id:'shield',value:14},'highest, no sum or average');assert.equal(pd.bestDefense([]),null);
 assert.equal(pd.chooseDefense(opts,'dodge').id,'dodge','chosen option');assert.equal(pd.chooseDefense(opts,'best').id,'shield');
 assert.equal(pd.chooseDefense(opts,'gone').id,'shield','abgelegte Waffe: beste erlaubte');
 // Raufen gegen Waffen (#90): Hinweis mit Schadensknopf, wie OpposeDSA.#s/#t des Systems
 const brawlItem={type:'meleeweapon',system:{combatskill:{value:'brawl'}}},sword={type:'meleeweapon',system:{combatskill:{value:'swords'}}},isB=i=>i?.system?.combatskill?.value==='brawl';
 assert.equal(pd.brawlCase(sword,{id:'parryWeaponless',item:{type:'combatskill'}},isB),'parryHurts','waffenlose Parade gegen Schwert');
 assert.equal(pd.brawlCase(sword,{id:'x',item:brawlItem},isB),'parryHurts','Raufwaffe pariert Schwert');
 assert.equal(pd.brawlCase(sword,{id:'x',item:{...brawlItem,system:{...brawlItem.system,preventsBrawlParryDamage:true}}},isB),null,'Raufwaffe, die Waffen parieren darf');
 assert.equal(pd.brawlCase(brawlItem,{id:'s',item:sword},isB),'attackHurts','Raufen-AT gegen Schwert-PA');
 assert.equal(pd.brawlCase({...brawlItem,system:{...brawlItem.system,preventsBrawlAttackDamage:true}},{id:'s',item:sword},isB),null);
 assert.equal(pd.brawlCase(sword,{id:'s',item:sword},isB),null,'Waffe gegen Waffe');
 assert.equal(pd.brawlCase(brawlItem,{id:'dodge',item:{type:'dodge'}},isB),null,'Ausweichen');
 assert.equal(pd.isBrawlWeapon(brawlItem,k=>k==='LocalizedCTs.brawl'?'Brawling':k),true);
 {// Zulässige Verteidigung (#90, Kodex des Schwertes): Größe des Angreifers, Kampftechnik-Besonderheiten
 const ct=i=>i?.ct??null,opt=(id,ct)=>({id,item:ct?{ct}:{type:'combatskill'}});
 const dodge=opt('dodge'),shield=opt('s','Shields'),swordOpt=opt('w','Swords'),dagger=opt('d','Daggers'),chain=opt('c','Chain Weapons'),whip=opt('p','Whips'),fist=opt('parryWeaponless');
 assert.equal(pd.blockedReason(dodge,{attackerSize:'giant'},ct),null,'Ausweichen geht immer');
 assert.equal(pd.blockedReason(shield,{attackerSize:'giant'},ct),'giant');assert.equal(pd.blockedReason(shield,{attackerSize:'big'},ct),null,'groß: Schild geht');
 assert.equal(pd.blockedReason(swordOpt,{attackerSize:'big'},ct),'big');assert.equal(pd.blockedReason(fist,{attackerSize:'big'},ct),'big');
 assert.equal(pd.blockedReason(swordOpt,{attackerSize:'average'},ct),null);
 assert.equal(pd.blockedReason(chain,{},ct),'noParry');assert.equal(pd.blockedReason(whip,{},ct),'noParry');
 assert.equal(pd.blockedReason(dagger,{attackTechnique:'Two-Handed Swords'},ct),'heavy');assert.equal(pd.blockedReason(dagger,{attackTechnique:'Swords'},ct),null);
 assert.equal(pd.blockedReason(opt('f','Fencing Weapons'),{attackTechnique:'Polearms'},ct),'heavy');
 assert.equal(pd.blockedReason(swordOpt,{ranged:true,attackerSize:'giant'},ct),null,'Fernkampf regelt baseOptions');
 // Hinweis auf der Karte auch bei „beste Verteidigung“ (Rückmeldung 2026-11-16)
 const sw={id:'w',name:'Schwert',value:14,blocked:'big'},dg={id:'dodge',name:'Ausweichen',value:8,blocked:null},sh={id:'s',name:'Schild',value:10,blocked:null};
 assert.deepEqual(pd.blockedNote([sw,dg],dg,'best'),{option:'Schwert',reason:'big',chosen:'Ausweichen'},'beste wäre gesperrt gewesen');
 assert.deepEqual(pd.blockedNote([sw,dg],dg,'w'),{option:'Schwert',reason:'big',chosen:'Ausweichen'},'fest gewählt und gesperrt');
 assert.equal(pd.blockedNote([sw,sh,dg],sh,'dodge'),null,'fest gewählte Option zulässig: kein Hinweis');
 assert.equal(pd.blockedNote([{...sw,value:6},sh,dg],sh,'best'),null,'beste war ohnehin zulässig');
 assert.equal(pd.blockedNote([sw,dg],null,'best'),null);
 const src=read('scripts/house-rules/passive-defense.js');assert(src.includes("type: 'passiveManual'")&&src.includes('opposeUpdateData'),'#90 B: Rücknahme über SL und Wartezustand des Systems');}
 const actor=(type,flag)=>({type,getFlag:(_m,k)=>k==='autoDefense'?flag:undefined});
 assert.deepEqual(['character','npc','creature'].map(t=>pd.defenseMode(actor(t))),['manual','best','best'],'Vorbelegung je Typ');
 assert.equal(pd.defenseMode(actor('character','best')),'best');assert.equal(pd.defenseMode(actor('npc','manual')),'manual');
 assert.deepEqual([actor('character'),actor('npc'),actor('creature','dodge'),actor('vehicle')].map(pd.appliesTo),[false,true,true,false]);
});
test('bag window (#72, #80): slots show their name, become draggable with system drag data, left click opens on click',async()=>{
 const template=fs.readFileSync(path.join(dataRoot,'systems/dsa5/templates/items/item-containercontent.hbs'),'utf8');
 assert.match(template,/class='slot[^']*'\s+data-item-id=/,'System renders bag contents as .slot[data-item-id]');
 let hook;const prevHooks=global.Hooks;global.Hooks={on:(name,fn)=>{if(name==='renderItemSheetV2')hook=fn;}};
 try{
  (await import(dataUrl(read('scripts/compat/bag-drag.js')))).initBagDrag();
  assert.equal(typeof hook,'function');
  const el=()=>{const l={};return {l,dataset:{},addEventListener:(t,f,c)=>{(l[t]??=[]).push({f,c});}};};
  const kids=[];const slot=Object.assign(el(),{dataset:{itemId:'i1',name:'Seil (10 Schritt)'},draggable:false,closest:sel=>sel.startsWith('.slot')?slot:null,querySelector:()=>kids[0]??null,append:k=>kids.push(k)});
  const bagsCls=new Set();const bags={classList:{add:c=>bagsCls.add(c)}};
  const root=Object.assign(el(),{querySelectorAll:sel=>sel==='.bags'?[bags]:[slot]});
  global.HTMLElement??=class{};
  let opened=0;const item={toDragData:()=>({type:'Item',uuid:'Actor.a.Item.i1'}),sheet:{render:()=>opened++}};
  const ours=class{static DEFAULT_OPTIONS={classes:['dsa5-helpers-sheet']}};
  const actor={isOwner:true,_getSheetClass:()=>ours,items:{get:id=>id==='i1'?item:null}};
  const prevDoc=global.document;global.document={querySelectorAll:()=>[],createElement:()=>({dataset:{}})};
  hook({item:{actor,system:{isBagWithContents:true}}},[root]);
  assert(bagsCls.has('dsa5h-bag-names'),'#80: bag list gets the name layout');
  assert.equal(kids.length,1);assert.equal(kids[0].className,'dsa5h-slot-name');assert.equal(kids[0].textContent,'Seil (10 Schritt)');
  hook({item:{actor,system:{isBagWithContents:true}}},[root]);assert.equal(kids.length,1,'re-render adds no second name');
  const css=read('styles/dsa5-helpers-character-sheet.css');
  assert.match(css,/\.bags\.dsa5h-bag-names \.dsa5h-slot-name \{[^}]*-webkit-line-clamp: 2;/,'#80: names are cut to two lines');
  assert.equal(slot.draggable,true);
  const data={};slot.l.dragstart[0].f({dataTransfer:{setData:(k,v)=>data[k]=v}});
  assert.deepEqual(JSON.parse(data['text/plain']),{type:'Item',uuid:'Actor.a.Item.i1'});
  let stopped=false;root.l.mousedown[0].f({button:0,target:slot,stopPropagation:()=>stopped=true});
  assert.equal(stopped,true,'system mousedown (opens at once) must not catch the drag');assert.equal(root.l.mousedown[0].c,true);
  stopped=false;root.l.mousedown[0].f({button:2,target:slot,stopPropagation:()=>stopped=true});
  assert.equal(stopped,false,'right click keeps the system take-out');
  root.l.click[0].f({target:slot});assert.equal(opened,1);
  const other=Object.assign(el(),{dataset:{itemId:'i1'},draggable:false});const root2=Object.assign(el(),{querySelectorAll:()=>[other]});
  hook({item:{actor:{...actor,_getSheetClass:()=>class{static DEFAULT_OPTIONS={classes:['dsa5']}}},system:{isBagWithContents:true}}},[root2]);
  assert.equal(other.draggable,false,'system sheet users keep the system behaviour');
  global.document=prevDoc;
 }finally{global.Hooks=prevHooks;}
});

test('DSA5-8.2-Designs: Bogen unabhängig von DSA-Design und Foundry-Thema (fest themed theme-light, ohne Drachenleder-Klasse)',async()=>{
 await loadSheet();
 // Wie DSA5Skin.applyImmersiveSheetTheme bei body.dsa5-immersive-v2: Themenklassen raus, Immersiv-Klassen rein.
 const Base=class{_initializeApplicationOptions(o){const classes=['dsa5','actor','character-sheet',...(o.classes??[])].filter(c=>!['themed','theme-light','theme-dark'].includes(c));return {...o,classes:[...classes,'dsa-immersive-sheet','themed','theme-dark']};}};
 const C=createSheet(Base);
 const {classes}=C.prototype._initializeApplicationOptions.call(Object.create(C.prototype),{classes:['dsa5-helpers-sheet']});
 assert.deepEqual(classes,['dsa5','actor','character-sheet','dsa5-helpers-sheet','themed','theme-light']);
 const Plain=class{_initializeApplicationOptions(o){return {...o,classes:['dsa5',...o.classes]};}};
 assert.deepEqual(createSheet(Plain).prototype._initializeApplicationOptions.call({},{classes:['x']}).classes,['dsa5','x','themed','theme-light'],'auch ohne Drachenleder fest hell, unabhängig vom Foundry-Thema');
 if(fs.existsSync(systemBundle)){
  const js=fs.readFileSync(systemBundle,'utf8');
  if(js.includes('dsa5-immersive-v2'))assert.match(js,/applyImmersiveSheetTheme\(e\)\{[^}]*"dsa-immersive-sheet"/,'System setzt die Drachenleder-Klasse noch unter diesem Namen');
 }
 const css=read('styles/dsa5-helpers-character-sheet.css');
 assert.match(css,/\.dsa5-helpers-sheet > \.window-header::before,[\s\S]*?content: none !important/,'Pseudo-Elemente des Systemrahmens sind abgeschaltet');
 assert.match(css,/:where\(body\.dsa5-modern, body\.dsa5-immersive\) \.dsa5-helpers-sheet \{[^}]*--color-text-primary: var\(--color-dark-2\)/,'Foundry-Farbvariablen gegen die DSA-Designs zurückgesetzt');
 assert.match(css,/:where\(body\.dsa5-modern\) \.dsa5-helpers-sheet :is\(input, select, textarea\)[^{]*\{[^}]*--input-background-color: rgba\(0, 0, 0, \.1\)/,'Eingabefelder wie Foundry hell');
 for(const app of ['dice-stats','house-rules'])assert.match(css,new RegExp(`\\.dsa5-helpers-${app} \\.window-content \\{[^}]*background: var\\(--paper\\) !important`),`${app}: Papier überlebt background:none des Skins`);
});

test('Talent-Vorschläge (#75): Einstellung unter „Heldenbogen einrichten“, Menü für alle offen',async()=>{
 const {SHEET_SETTINGS,DISPLAY_SETTINGS}=await import(dataUrl(read('scripts/apps/sheet-settings.js')));
 assert(SHEET_SETTINGS.some(s=>s.key==='skillSuggestions'),'im Menü Heldenbogen');
 assert(!DISPLAY_SETTINGS.some(s=>s.key==='skillSuggestions'),'nicht mehr unter Darstellung und Geräte');
 assert(/registerMenu\('dsa5-helpers', 'sheetSettings'.*restricted: false/.test(read('scripts/dsa5-helpers.js')),'Spieler erreichen ihre Benutzer-Einstellung');
});
test('Helle Kästen des Systems im dunklen Mobil-Thema (#117): dunkle Tinte nur in Kästen mit heller Fläche',()=>{
 const css=read('styles/dsa5-helpers-mobile.css');
 const rule=css.match(/body\.dsa5h-mobile\.dsa5h-m-dark \.dsa5h-m-window:not\(\.dsa5-helpers-sheet\) :is\((\.chatpaperfield[^)]*)\) \{([^}]*)\}/);
 assert(rule,'Regel vorhanden');
 assert(/--dsa5h-m-ink: #2b2721;/.test(rule[2])&&/--color-text-primary: var\(--dsa5h-m-ink\);/.test(rule[2]));
 const system=path.join(dataRoot,'systems/dsa5/styles/css/dsa5.css');
 if(fs.existsSync(system))for(const m of fs.readFileSync(system,'utf8').matchAll(/(?:^|\})\s*\.(\w+)\s*\{[^}]*border-image(?:-source)?:\s*url/g)){
  const frameOnly=['citefield','maskfield'].includes(m[1]); // durchsichtige Mitte: helle Schrift bleibt
  assert.equal(rule[1].split(', ').includes('.'+m[1]),!frameOnly,`Kasten des Systems: ${m[1]}`);
 }
});

test('Blätter von unten (#118): Anfasser schließt, jedes Blatt hat einen, Spielermenü mit ✕',async()=>{
 const js=read('scripts/mobile/sheet-drag.js');
 const {shouldClose}=await import(dataUrl(js));
 assert(shouldClose(120,0,700)&&shouldClose(60,0,200)&&shouldClose(30,.8,700),'weit, niedriges Blatt, schnell');
 assert(!shouldClose(60,.1,700)&&!shouldClose(10,2,700)&&!shouldClose(0,0,700),'kurz, Zittern, Tipp');
 assert(read('scripts/mobile/mobile.js').includes('initSheetDrag();'),'eingebunden');
 for(const f of ['shell','journal','journal-browser','mobile','roll-result']){
  const src=read(`scripts/mobile/${f}.js`);
  assert.equal(src.split('role="dialog"').length,src.split('class="dsa5h-m-grip"').length,`${f}: jedes Blatt mit Anfasser`);
 }
 assert(/dsa5h-m-me">[\s\S]*?data-do="close" aria-label=/.test(read('scripts/mobile/shell.js')),'✕ im Spielermenü');
});

test('Journal-Browser mobil (MOBILE.md 16): eingebunden, Texte vorhanden, nur Klassen und Systemknöpfe',()=>{
 assert(read('scripts/mobile/mobile.js').includes("import { initJournalBrowser } from './journal-browser.js';"),'Import');
 assert(/initJournal\(\);\s*initJournalBrowser\(\);/.test(read('scripts/mobile/mobile.js')),'Aufruf in initMobile');
 const js=read('scripts/mobile/journal-browser.js');
 assert(js.includes('MutationObserver'),'Zustand nach loadPage des Systems');
 assert(!/loadPage\s*=|prototype\.loadPage/.test(js),'Systemmethoden nicht überschreiben');
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`));const k=j.DSA5HELPERS.Mobile.JournalBrowser;for(const key of ['Contents','Prev','Next','More'])assert(k?.[key],`${l} ${key}`);}
 const css=read('styles/dsa5-helpers-mobile.css');
 assert(css.includes('14. Journal-Browser des Systems'),'Abschnitt im Inhaltsverzeichnis');
 assert(/body\.dsa5h-phone \.dsa5h-m-jbrowser\.dsa5h-m-jb-tocopen \.tocSidebar \{/.test(css),'Inhaltsverzeichnis als Ebene auf dem Smartphone');
});

test('Kreaturbogen (#54): Titelseite mit Angriffen und Talenten, Werte links, Kampfwerte, Notizen der Kreatur, ohne AP-Band und Sterne', async()=>{
 const {context}=await prepare();
 const bite=Object.assign(item('bite','trait'),{parry:null});
 context.document.system.creatureClass=valueField('Tier');
 context.dsa5h.creature={size:'mittel',count:'1',attacks:[{item:bite,ranged:false}],naturalArmor:[item('fur','trait')],simpleCombat:true,talents:context.dsa5h.skillGroups.flatMap(g=>g.items),spells:[],liturgies:[],
  values:[{short:'RS',label:'Rüstungsschutz',value:1}],defenseLabel:'Ausweichen',defense:7,armor:1,actions:1,speed:10,fatePoints:false,isAnimal:true};
 context.dsa5h.sideValues=context.dsa5h.creature.values;
 const html=render(context);
 for(const part of ['data-side-tab="values"','data-side-panel="values"','dsa5h-creature-stats','data-action="defenseToggle"','data-action="traitCompanionContextMenu"','name="system.creatureClass.value"','name="system.jagd.value"'])assert(html.includes(part),part);
 for(const id of ['description','behaviour','flight','specialRules','notes','ownernotes'])assert(html.includes(`data-sub-panel="notes:${id}"`),id);
 for(const part of ['data-side-tab="details"','dsa5h-ap-ribbon','data-action="dsa5hFavorite"','data-sub-panel="combat:body"','data-sub-panel="notes:biography"','GM_SECRET'])assert(!html.includes(part),part);
 // Biss ohne Parade: nur der AT-Würfel
 const row=html.slice(html.indexOf('data-item-id="bite"'));assert(!row.slice(0,row.indexOf('</div>')).includes('dsa5h-die-parry'));
 // Humanoid mit Waffen: Kampf-Reiter des Helden mit Kampfwerten darüber
 context.dsa5h.creature.simpleCombat=false;assert(render(context).includes('data-sub-panel="combat:body"'));
 // Registrierung, Vorlagen, Texte, Bogen-Umschalter
 const main=read('scripts/dsa5-helpers.js');assert(/registerSheet\([^)]*Dsa5HelpersCreatureSheet, \{ types: \['creature'\], makeDefault: game\.settings\.get\('dsa5-helpers', 'defaultCreatureSheet'\)/.test(main));
 for(const f of fs.readdirSync(path.join(root,'templates/actors/parts')).filter(f=>/^(creature-|attr-tiles|auto-defense)/.test(f)))assert(main.includes(`templates/actors/parts/${f}`),f);
 const src=read('scripts/sheets/dsa5-helpers-creature-sheet.js');assert(src.includes('ActorSheetdsa5Creature')&&src.includes("_coverSideTabs = ['values', 'conditions']"));assert(/get canLockSheet\(\) \{\s*return this\.actor\.isOwner;/.test(src),'Kreatur: Schloss (Spielen/Bearbeiten) auch ohne canAdvance');
 assert(/SWITCH_TYPES = \['character', 'npc', 'creature', 'group', 'vehicle'\]/.test(read('scripts/sheet-switcher.js')));
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(j.CreatureSheetLabel,l);for(const k of ['Attacks','NoAttacks','TalentsCount','Spells','Liturgies','CombatValues','NaturalArmor','Values','DefenseToggle','Size','Count'])assert(j.Creature[k],`${l} ${k}`);assert(j.Creature.Tabs.inventory,l);}
});

test('NSC-Bogen (#53): Titelseite mit Angriffen, Talenten (Anzahl − / +) und Favoriten, links Werte · Status · Person, ohne Erfahrung und AP-Band', async()=>{
 const {context}=await prepare();
 const skills=context.dsa5h.skillGroups.flatMap(g=>g.items);
 context.dsa5h.npc={attacks:[{item:item('sword','meleeweapon'),ranged:false}],fixedTalents:skills.slice(0,1),talents:skills,talentCount:6,talentsFewer:true,talentsMore:true};
 context.dsa5h.sideValues=[{short:'RS',label:'Rüstungsschutz',value:1}];
 context.dsa5h.suggestions=[];
 const html=render(context);
 for(const part of ['data-side-tab="values"','data-side-panel="values"','data-side-tab="details"','data-action="dsa5hNpcTalentCount"','data-action="dsa5hFavorite"',localize('DSA5HELPERS.Npc.SidePerson'),localize('DSA5HELPERS.Npc.SideStatus')])assert(html.includes(part),part);
 for(const part of ['dsa5h-ap-ribbon','xp-grid','dsa5h-suggest-grid'])assert(!html.includes(part),part);
 const main=read('scripts/dsa5-helpers.js');
 assert(/registerSheet\([^)]*Dsa5HelpersNpcSheet, \{ types: \['npc'\]/.test(main),'NSC registriert');
 assert(main.includes('templates/actors/parts/npc-cover.hbs'),'Vorlage geladen');
 const src=read('scripts/sheets/dsa5-helpers-npc-sheet.js');
 assert(src.includes('ActorSheetdsa5NPC')&&src.includes("_coverSideTabs = ['values', 'conditions', 'details']"));
 assert(/get canLockSheet\(\) \{\s*return this\.actor\.isOwner;/.test(src),'NSC: Schloss (Spielen/Bearbeiten)');
 assert(/MERCHANT_SHEETS = \{[^}]*npc: 'dsa5\.MerchantSheetDSA5'/.test(read('scripts/compat/runtime.js')),'Händlerbogen des NSC');
 assert(fs.existsSync(systemBundle)?fs.readFileSync(systemBundle,'utf8').includes('npc:"MerchantSheetDSA5"'):true,'Systemvertrag Händlerbogen NSC');
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(j.NpcSheetLabel,l);for(const k of ['SideStatus','SidePerson','NoWeapon','TalentCount','TalentsFewer','TalentsMore'])assert(j.Npc[k],`${l} ${k}`);}
});

test('Gruppenbogen (#55): Kacheln S/M/L, Rechte wie im System, Freigaben der SL, Aktionen des Systembogens', async()=>{
 const groupPaths=['templates/actors/dsa5-helpers-group-sheet.hbs',...fs.readdirSync(path.join(root,'templates/actors/group')).map(f=>'templates/actors/group/'+f)];
 for(const p of groupPaths)H.registerPartial('modules/dsa5-helpers/'+p,read(p));
 for(const f of ['group-inventory','group-travel'])H.registerPartial(`systems/dsa5/templates/actors/group/${f}.hbs`,fs.readFileSync(path.join(dataRoot,`systems/dsa5/templates/actors/group/${f}.hbs`),'utf8'));
 H.registerHelper('numberFormat',v=>String(v));
 const renderGroup=H.compile(read(groupPaths[0]));
 // memberView ohne die Fenster-Importe (dice-stats/house-rules brauchen Foundry)
 const stub=dataUrl('export const openDiceStats=()=>{};export const openHouseRules=()=>{};');
 const reqStub=dataUrl('export const openRequests=()=>[];export const pendingRequest=()=>null;export const sendRequestDialog=()=>{};export const executeRequest=()=>{};export const declineRequest=()=>{};');
 const savedGame=global.game;global.game={...(savedGame??{}),i18n:{localize,has:()=>true,lang:'de'},user:{isGM:false}};
 try {
  const G=await import(dataUrl(read('scripts/sheets/dsa5-helpers-group-sheet.js').replace("'../apps/dice-stats.js'",JSON.stringify(stub)).replace("'../apps/house-rules.js'",JSON.stringify(stub)).replace("'./group-requests.js'",JSON.stringify(reqStub)).replace("'./god-schips.js'",JSON.stringify(dataUrl(read('scripts/sheets/god-schips.js')))).replace("'./item-tooltips.js'",JSON.stringify(dataUrl(read('scripts/sheets/item-tooltips.js'))))));
  const raw=(own,identity)=>({key:'k'+own,uuid:'Actor.'+own,id:String(own),name:'Alrik Grimmwald',img:'x.webp',type:'character',ownerName:'Ben',canViewPrivateDetails:own,canViewForeignIdentity:identity,schips:[{value:1,cssClass:'fullSchip'}],system:{status:{wounds:{value:20,max:40},astralenergy:{value:5,max:10},karmaenergy:{value:0,max:0}},isMage:true,isPriest:false,details:{species:'Mensch',culture:identity?'Mittelreicher':'',career:identity?'Söldner':''}}});
  const vis={identity:true,lep:false,pools:false,cond:false};
  const mine=G.memberView(raw(true,true),vis,{effects:[{statuses:new Set(['inpain']),disabled:false,name:'Schmerz',getFlag:()=>2,img:'p.webp'}]});
  assert.equal(mine.lep.visible,true);assert.equal(mine.lep.pct,50);assert.equal(mine.extraPools.length,1,'AsP beim Zauberer, kein KaP');assert.equal(mine.conditionText,'Schmerz 2');
  const foreign=G.memberView(raw(false,false),vis,{effects:[{statuses:new Set(['inpain']),disabled:false,name:'Schmerz',getFlag:()=>1}]});
  assert.equal(foreign.lep.visible,false);assert.equal(foreign.anyValues,false);assert.deepEqual(foreign.conditions,[],'Zustände fremder nicht ohne Freigabe');assert.deepEqual(foreign.schips,[]);assert.equal(foreign.ident,'Mensch');
  const shared=G.memberView(raw(false,true),{identity:true,lep:true,pools:false,cond:true},{effects:[]});
  assert.equal(shared.lep.visible,true);assert.equal(shared.lep.own,false);assert.equal(shared.extraPools[0].visible,false);assert.equal(shared.conditionsVisible,true);
  assert.deepEqual(G.GROUP_TABS.map(t=>t.id),['cover','skills','inventory','travel','gm','camp','notes']);
  // Darstellung: SL in Mittel mit Bearbeiten, Spieler in Klein
  const base=gm=>({document:{name:'Gruppe',img:'g.webp',system:{details:{biography:'',notes:''},travel:{speed:{},forcedMarchPercent:0}}},fields:{name:{path:'name'}},systemFields:{details:{fields:{biography:{path:'system.details.biography'},notes:{path:'system.details.notes'}}}},isOwner:true,isGM:gm,memberCount:2,isPrimaryParty:true,
   groupCoins:[{_id:'c1',name:'Dukat',img:'d.webp',quantity:3}],groupSchips:[{value:1,cssClass:'fullSchip'}],characteristics:[{key:'mu',abbr:'MU',name:'Mut'}],tabs:{inventory:{cssClass:''},travel:{cssClass:''}},locations:[],travelLocations:[],travelSpeeds:{},travel:{},vehicleTypes:{},
   dsa5h:{group:true,isGM:gm,tabs:G.GROUP_TABS.filter(t=>gm||!t.gmOnly).map(t=>({...t,label:t.id})),currentTabLabel:'cover',editMode:gm,size:gm?'m':'s',sizes:G.TILE_SIZES.map(id=>({id,label:id,active:id===(gm?'m':'s')})),vis,visOptions:[{id:'lep',label:'LeP',active:false}],members:[mine,foreign],travelFoot:{meilen:'3,5'},sums:[],skillCategories:[{id:'body',label:'Körper',rows:[{name:'Klettern',best:{name:'Alrik',value:7},others:[{name:'Rhulana',value:'?'}]}]}],camp:{cards:[{id:'h1',label:'Jagd',icon:'fas fa-paw',gmOnly:true}],askable:gm?[]:[{id:'h2',label:'Nahrungssuche',icon:'fas fa-leaf',pending:true}],expanded:null,requests:gm?[{messageId:'m1',who:'Ben',label:'Nahrungssuche',note:'Proviant'}]:[]}}});
  const gmHtml=renderGroup(base(true));
  for(const part of ['data-tab-panel="gm"','data-action="rollGroupCheck"','data-action="requestSkillRoll"','data-action="requestAttributeRoll"','data-action="changeGroupSchip"','data-action="dsa5hGroupVis"','data-action="removeMember"','data-action="dsa5hRequestExecute"','data-action="setPrimaryParty"','data-action="shareOwnership"','data-action="rollAllBlind"','data-action="awardAP"','class="group-money-change"','data-dsa5h-member-pool="wounds"','data-action="heroSchip"','data-action="groupHelperAction"','data-tab-panel="inventory"','data-tab-panel="travel"'])assert(gmHtml.includes(part),'SL: '+part);
  const playerHtml=renderGroup(base(false));
  for(const part of ['data-tab-panel="gm"','data-action="rollGroupCheck"','data-action="requestAttributeRoll"','data-action="changeGroupSchip"','data-action="dsa5hGroupVis"','data-action="removeMember"','data-action="dsa5hRequestExecute"'])assert(!playerHtml.includes(part),'Spieler ohne '+part);
  assert(playerHtml.includes('data-action="dsa5hAskGm"')&&playerHtml.includes('aria-disabled="true"'),'Spieler fragt an, offene Anfrage gesperrt');
  assert(playerHtml.includes('dsa5h-group-tile size-s'));
  // Schicksal und Verdammnis (#55, Variante A): Liste in der linken Spalte, Knopf je nach Rolle, nicht in den Kacheln
  const fateCtx=gm=>{const b=base(gm);b.dsa5h.fate={helper:'dsa5-godsofaventuria2.godsmenu',label:gm?'Schips zuweisen':'Schip tauschen anfragen',pending:false,rows:[{uuid:'Actor.1',name:'Alrik',full:'Alrik Grimmwald',gods:[{path:'flags.dsa5.specialPoints.Rondra.current',name:'Rondra',current:1,max:2,style:'',tooltip:'t',tooltipClass:''}]}]};return b;};
  const fateGm=renderGroup(fateCtx(true)),fatePlayer=renderGroup(fateCtx(false));
  for(const part of ['dsa5h-group-fate-row','dsa5h-god-schip','dsa5h-god-more','dsa5h-group-fate"'])assert(fateGm.includes(part),'Liste Schicksal und Verdammnis: '+part);
  assert(fateGm.includes('data-action="groupHelperAction" data-group-helper="dsa5-godsofaventuria2.godsmenu"'),'SL öffnet den Helfer');
  assert(fatePlayer.includes('data-action="dsa5hAskGm" data-group-helper="dsa5-godsofaventuria2.godsmenu"')&&!fatePlayer.includes('data-action="groupHelperAction" data-group-helper="dsa5-godsofaventuria2'),'Spieler fragt bei der SL an');
  assert(!renderGroup(base(true)).includes('dsa5h-group-fate-row'),'ohne Helfer und ohne Götter-Schips kein Block');
  assert(!/dsa5h-group-member-schips[^]*?dsa5h-god-schip/.test(fateGm.split('dsa5h-group-fate')[0]),'Kacheln ohne Götter-Schips');
  // Jede Aktion in den Gruppenvorlagen gibt es im Modul oder im Gruppenbogen des Systems.
  const sources=[read('scripts/sheets/dsa5-helpers-group-sheet.js'),...systemJs([]),fs.readFileSync(path.join(app,'client/applications/api/document-sheet.mjs'),'utf8')].join('\n');
  for(const p of groupPaths)for(const [,action]of read(p).matchAll(/data-action="([\w-]+)"/g))assert(new RegExp('\\b'+action+'\\s*:').test(sources),action+' has no registered handler');
  // Registrierung, Vorlagen, Texte
  const main=read('scripts/dsa5-helpers.js');
  assert(main.includes("CONFIG.Actor.sheetClasses?.group?.['dsa5.GroupActorSheet']?.cls"),'Systemklasse aus den registrierten Bögen');
  assert(fs.existsSync(systemBundle)?fs.readFileSync(systemBundle,'utf8').includes('d(this,"GroupActorSheet")'):true,'Systemvertrag GroupActorSheet');
  for(const p of groupPaths)assert(main.includes('modules/dsa5-helpers/'+p),p+' geladen');
  assert(main.includes('initGroupRequests();'));
  for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(j.GroupSheetLabel,l);for(const k of ['MemberCount','FootSpeed','GroupSchips','VisTitle','Hidden','GroupCheck','Request','CampSystem','CampModule'])assert(j.Group[k],`${l} ${k}`);for(const t of G.GROUP_TABS)assert(j.Group.Tabs[t.id],`${l} Tab ${t.id}`);for(const k of ['open','done','declined'])assert(j.Group.Ask.Status[k],`${l} ${k}`);}
 } finally { global.game=savedGame; }
});

test('Tooltips im Bogen (#52): Karte des Systems an Namen und Zuständen, Einstellung je Benutzer, mobil aus, Höhe begrenzt', async()=>{
 const savedGame=global.game;
 const items=new Map([['s1',{type:'skill'}],['c1',{type:'combatskill'}],['l1',{type:'liturgy'}],['w1',{type:'meleeweapon'}],['a1',{type:'armor'}],['m1',{type:'money'}],['d1',{type:'disadvantage'}]]);
 const actor={items,effects:new Map()};const member={items:new Map(),effects:new Map()};
 global.game={...(savedGame??{}),actors:new Map([['mem',member]])};
 try {
  const T=await import(dataUrl(read('scripts/sheets/item-tooltips.js')));
  // Kleines Element-Modell: dataset + closest über eine Elternkette
  const node=(dataset,parent=null)=>({dataset,parent,closest(sel){const m=/^\[data-([\w-]+)\]$/.exec(sel);const key=m[1].replace(/-(\w)/g,(_,c)=>c.toUpperCase());let n=this;while(n){if(n.dataset[key]!==undefined)return n;n=n.parent;}return null;}});
  const inRow=(id,ds={action:'itemEdit'})=>node(ds,node({itemId:id}));
  assert.deepEqual(T.describeTarget(inRow('s1'),actor),{actor,category:'skill',id:'s1'});
  assert.equal(T.describeTarget(inRow('c1'),actor).category,'skill','Kampftechnik');
  assert.equal(T.describeTarget(inRow('l1'),actor).category,'spell','Liturgie');
  assert.equal(T.describeTarget(inRow('w1'),actor).category,'inventory','Waffe');
  assert.equal(T.describeTarget(inRow('a1',{dsa5hTt:''}),actor).category,'inventory','Name unter dem Wappenschild');
  assert.equal(T.describeTarget(inRow('d1'),actor).category,'disadvantage');
  assert.equal(T.describeTarget(inRow('m1'),actor),null,'Münzen ohne Karte');
  assert.equal(T.describeTarget(inRow('xx'),actor),null,'unbekanntes Item');
  assert.deepEqual(T.describeTarget(node({action:'conditionShow',id:'inpain'}),actor),{actor,category:'effect',id:'inpain'});
  assert.deepEqual(T.describeTarget(node({dsa5hTt:'effect',id:'e1',actorId:'mem'}),actor),{actor:member,category:'effect',id:'e1'},'Gruppenbogen: Zustand des Mitglieds');
  const depot={items:new Map([['x1',{type:'equipment'}]])};const depotItem={id:'x1',type:'equipment',parent:depot};const savedUuid=global.fromUuidSync;global.fromUuidSync=uuid=>uuid==='Actor.d.Item.x1'?depotItem:null;
  try{assert.deepEqual(T.describeTarget(node({action:'openLocationItem',uuid:'Actor.d.Item.x1'}),actor),{actor:depot,category:'inventory',id:'x1'},'Gruppeninventar: Item des Lagerorts');}finally{global.fromUuidSync=savedUuid;}
  for(const sel of ['[data-action="itemEdit"]','[data-action="conditionShow"]','[data-action="openLocationItem"]','[data-dsa5h-tt]'])assert(T.TOOLTIP_TARGETS.includes(sel),sel);
 } finally { global.game=savedGame; }
 const js=read('scripts/sheets/item-tooltips.js');
 assert(/pointerType === 'touch'/.test(js)&&js.includes("'dsa5h-phone'")&&js.includes("'dsa5h-tablet'"),'Touch, Tablet und Smartphone ohne Tooltips');
 assert(/scope: 'user'/.test(js)&&/default: false/.test(js),'Benutzer-Einstellung, Standard aus (Opt-in)');
 assert(js.includes("game.settings.get(MODULE_ID, TOOLTIP_SETTING)"),'zur Laufzeit geprüft (sofort, ohne Neuladen)');
 assert(js.includes('GlobalToolTipHandler')&&(js.match(/innerHTML\s*=/g)||[]).length===1&&js.includes('enrichHTML')&&js.includes('appendDetails'),'Karte des Systems; Regel und Beschreibung nur aus den Daten des Items, bereinigt');
 if(fs.existsSync(systemBundle)){const b=fs.readFileSync(systemBundle,'utf8');assert(b.includes('GlobalToolTipHandler:pa')||/GlobalToolTipHandler:[\w$]+/.test(b),'Systemvertrag: dsa5.apps.GlobalToolTipHandler');assert(b.includes('static async handleTooltip(e,t)'),'Systemvertrag: handleTooltip(event, actor)');}
 for(const p of ['scripts/sheets/dsa5-helpers-character-sheet.js','scripts/sheets/dsa5-helpers-group-sheet.js'])assert(read(p).includes('bindItemTooltips(this);'),p);
 assert(js.includes("SKILLdescr")&&js.includes("Combatskilldescr")&&js.includes("querySelector('.dsa-item-card')"),'Talent-Beschreibung aus der Übersetzung des Systems, Zusatz innerhalb der Karte');
 const {SHEET_SETTINGS,DISPLAY_SETTINGS}=await import(dataUrl(read('scripts/apps/sheet-settings.js')));
 assert(SHEET_SETTINGS.some(s=>s.key==='itemTooltips'&&s.kind==='checkbox'),'unter Heldenbogen einrichten');
 assert(!DISPLAY_SETTINGS.some(s=>s.key==='itemTooltips'),'nicht mehr unter Darstellung und Geräte');
 assert(read('scripts/dsa5-helpers.js').includes('registerItemTooltipSetting();'));
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(j.Settings.ItemTooltips.Name&&j.Settings.ItemTooltips.Hint&&j.Tooltip.More,l);}
 // Markierung an allen Orten: Zustände mit data-id, Wappenschild-Name, Zustände im Gruppenbogen
 const parts=fs.readdirSync(path.join(root,'templates/actors/parts')).map(f=>read('templates/actors/parts/'+f)).join('\n');
 for(const m of parts.matchAll(/<a data-action="conditionShow"[^>]*>/g))assert(/data-id="/.test(m[0]),m[0]);
 assert(read('templates/actors/parts/body.hbs').includes('<div class="dsa5h-armor-crest-name" data-dsa5h-tt>'));
 assert(read('templates/actors/group/members.hbs').includes('data-dsa5h-tt="effect" data-id="{{id}}" data-actor-id="{{actorId}}"'));
 const css=read('styles/dsa5-helpers-character-sheet.css');
 const at=css.indexOf('/* --- Tooltips im Bogen (#52)');
 assert(at>css.indexOf('6. Inhaltsbereich & gemeinsame Bausteine')&&at<css.indexOf('   7. Titelblatt\n'),'CSS in Abschnitt 6');
 assert(/#tooltip\.dsa5h-tt > :first-child,\n\.locked-tooltip\.dsa5h-tt > :first-child \{\n  max-height: 60vh;/.test(css),'Höhe begrenzt');
});

test('Zugriffsrecht „Beschränkt“ (#116): Freigabe je Bereich wie im System, Schalter für Besitzer, nichts Verborgenes im HTML', async () => {
 const {sharedAreas}=await import(runtimeUrl);
 const share=(personalData,biography,notes,limited,can)=>({limitedShare:{personalData,biography,notes},canToggleLimitedShare:can,showLimitedPersonalData:!limited||personalData,showLimitedBiography:!limited||biography,showLimitedNotes:!limited||notes});
 const view=async(flags,{limited,owner})=>{const {sheet}=await prepare();sheet.limited=limited;sheet.actor.isOwner=owner;sheet.options={actions:{editKeepField(){}}};sheet.actor.system.details.gender={value:'GENDER_VALUE'};
  Object.assign(sheet.context,share(...flags,limited,owner),{owner,isGM:false,enrichedNotes:'NOTES_TEXT',enrichedBiography:'BIO_TEXT'});return render(await sheet._prepareContext({}));};
 let html=await view([true,true,true],{limited:true,owner:false});
 for(const text of ['GENDER_VALUE','BIO_TEXT','NOTES_TEXT','data-action="editKeepField"','data-attr="system.details.notes.value"'])assert(html.includes(text),text);
 assert(!html.includes('toggleLimitedShare'),'Schalter nur für Besitzer');assert(!html.includes('OWNER_SECRET')&&!html.includes('GM_SECRET'));
 html=await view([false,false,false],{limited:true,owner:false});
 for(const text of ['GENDER_VALUE','BIO_TEXT','NOTES_TEXT','Public biography','data-limited-area','editKeepField'])assert(!html.includes(text),'verborgen: '+text);
 for(const [i,text] of ['GENDER_VALUE','BIO_TEXT','NOTES_TEXT'].entries()){html=await view([0,1,2].map(n=>n!==i),{limited:true,owner:false});assert(!html.includes(text),'einzeln verborgen: '+text);assert.equal(html.split('data-limited-area').length-1,2);}
 // Besitzer: voller Bogen mit drei Schaltern, Stand am Knopf; Vorschau „Ansicht mit Beschränkt-Rechten“ mit Schaltern ohne Inhalt
 html=await view([true,false,true],{limited:false,owner:true});
 assert.deepEqual(elements(html,el=>el.attribs?.['data-action']==='toggleLimitedShare').map(el=>[el.attribs['data-share'],el.attribs['aria-pressed']]),[['personalData','true'],['biography','false'],['notes','true']]);
 assert(html.includes('Public biography'),'Besitzer sehen den Text weiter');assert(!html.includes('editKeepField'));
 html=await view([false,false,false],{limited:true,owner:true});assert.equal(html.split('toggleLimitedShare').length-1,3);assert(!html.includes('BIO_TEXT'));
 // Ältere Systeme ohne Freigabe: sichtbar, kein Schalter
 const old=sharedAreas({});for(const key of ['personalData','biography','notes'])assert(old[key].visible&&old[key].shown&&!old[key].can);
 // Alle Bögen, Aktionen und Texte des Systems
 for(const name of ['character','group','vehicle'])assert(read(`scripts/sheets/dsa5-helpers-${name}-sheet.js`).includes('shares: sharedAreas(context)'),name);
 assert(read('templates/actors/parts/creature-notes.hbs').includes('area=dsa5h.shares.biography')&&read('templates/actors/group/notes.hbs').includes('{{#if dsa5h.shares.notes.visible}}{{formInput')&&read('templates/actors/dsa5-helpers-vehicle-sheet.hbs').includes('parts/limited-view.hbs'));
 for(const p of ['share-note','foreign-notes','limited-view'])assert(read('scripts/dsa5-helpers.js').includes(`parts/${p}.hbs`),'vorgeladen: '+p);
 if(targetGeneration>=14&&fs.existsSync(systemBundle)){const b=fs.readFileSync(systemBundle,'utf8');for(const k of ['toggleLimitedShare:','editKeepField:','showLimitedPersonalData:','limitedShare:','canToggleLimitedShare:'])assert(b.includes(k),'System: '+k);}
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(j.VisibleLimited&&j.HiddenLimited,l);}
});

test('Gruppenbogen (#120): lange Spezies/Kultur/Profession gekürzt, voller Text im Tooltip', () => {
 const css=read('styles/dsa5-helpers-character-sheet.css');
 assert(/\.dsa5h-group \.dsa5h-group-name \{[^}]*align-items: stretch;/.test(css),'Knopf-Zentrierung von Foundry aufgehoben');
 assert(/\.dsa5h-group \.dsa5h-group-name small \{[^}]*text-overflow: ellipsis;/.test(css));
 const tpl=read('templates/actors/group/members.hbs');
 assert.strictEqual(tpl.split('data-tooltip="{{member.name}}{{#if member.ident}} · {{member.ident}}{{/if}}"').length-1,2,'Klein und Mittel');
 assert(tpl.includes('data-tooltip="{{member.ident}}"'),'Groß');
});

test('Sprachen (#95): Beherrschungsgrad I–III als Plakette hinter dem Namen, keine MS, Tooltip ausgeschrieben', () => {
 const main=read('templates/actors/parts/main.hbs');
 const languages=main.slice(main.indexOf('(lookup prepare.specAbs "language") as |item|'));
 assert(/dsa5h-chip-level" data-tooltip="\{\{item\.dsa5hLevelTip\}\}">\{\{item\.dsa5hLevel\}\}/.test(languages),'Plakette im Sprachen-Chip');
 const js=read('scripts/sheets/dsa5-helpers-character-sheet.js');
 assert(!js.includes("step >= 4")&&!js.includes("'MS'"),'keine Muttersprache MS (Sprachen gehen nur bis III, 2026-12-02)');
 {const sheetJs=read('scripts/sheets/dsa5-helpers-character-sheet.js');assert(sheetJs.includes('export function languageDetails')&&sheetJs.includes('.concat(languageDetails(languages))'),'Sprachen und Schriften unter Persönliche Daten (#99)');for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(j.Languages&&j.Scripts,l);}}
 assert(read('styles/dsa5-helpers-character-sheet.css').includes('.dsa5h-chip-level'));
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;assert(!j.NativeTongue&&j.LevelOf.includes('{level}'),l);}
});

test('Probendialog (#96): kein Einmal-Hinweis mehr (Ersatz folgt mit dem Einrichtungsassistenten #97)', () => {
 const js=read('scripts/mobile/roll-dialog.js');
 assert(!js.includes('rollDialogHintSeen')&&!js.includes('showDesktopHint'),'Hinweis entfernt');
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Settings.RollDialogDesktop;for(const k of ['HintNotice','HintGm','HintPlayer'])assert(!(k in j),l+' '+k);}
});

test('Fahrzeugbogen (#93): erbt vom Systembogen, Reiter und Vorlagen des Systems, Registrierung, Texte', () => {
 const js=read('scripts/sheets/dsa5-helpers-vehicle-sheet.js');
 const tpl=read('templates/actors/dsa5-helpers-vehicle-sheet.hbs');
 assert(js.includes('extends BaseVehicleSheet')&&js.includes('static LIMITEDPARTS = null'),'erbt vom Fahrzeugbogen des Systems');
 const tabs=[...js.matchAll(/\{ id: '(\w+)', icon/g)].map(m=>m[1]);
 assert.deepEqual(tabs,['cover','combat','travel','crew','inventory','status','notes']);
 for(const id of tabs)assert(tpl.includes(`data-tab-panel="${id}"`),'Reiter '+id);
 // Vorlagen des Systems statt Nachbau
 for(const part of ['vehicle/vehicle-combat.hbs','vehicle/vehicle-crew.hbs','actor-equipment.hbs','parts/status_effects.hbs','vehicle/vehicle-notes.hbs'])assert(tpl.includes('systems/dsa5/templates/actors/'+part),part);
 for(const part of ['vehicle/vehicle-combat.hbs','vehicle/vehicle-crew.hbs','actor-equipment.hbs','parts/status_effects.hbs','vehicle/vehicle-notes.hbs'])assert(fs.existsSync(path.join(dataRoot,'systems/dsa5/templates/actors/'+part)),'im System: '+part);
 // Aktionen des Systems
 const actions=read('templates/actors/vehicle/actions.hbs');
 for(const a of ['navalHeroAction','navalBoarding','navalBroadside'])assert(actions.includes(`data-action="${a}"`),a);
 const main=read('scripts/dsa5-helpers.js');
 assert(main.includes('registerVehicleSheet')&&main.includes("'dsa5.ActorSheetdsa5Vehicle'")&&main.includes("types: ['vehicle'], makeDefault: false"),'zusätzlich wählbar, Systembogen bleibt Standard');
 for(const t of ['dsa5-helpers-vehicle-sheet.hbs','vehicle/overview.hbs','vehicle/actions.hbs','vehicle/crew-strip.hbs'])assert(main.includes('templates/actors/'+t),'vorgeladen: '+t);
 // Texte: jeder verwendete Schlüssel DSA5HELPERS.Vehicle.* in de und en
 const used=new Set([...(js+tpl+actions+read('templates/actors/vehicle/crew-strip.hbs')+read('templates/actors/vehicle/overview.hbs')).matchAll(/DSA5HELPERS\.Vehicle\.([\w.]+)/g)].map(m=>m[1]));
 for(const l of ['de','en']){const V=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Vehicle;for(const key of used)if(!key.endsWith('.'))assert(key.split('.').reduce((o,k)=>o?.[k],V)!==undefined,l+' '+key);for(const id of tabs)assert(V.Tabs[id],l+' Tab '+id);for(const id of ['cover','combat','travel','crew','inventory'])assert(V.Intro[id],l+' Intro '+id);assert(JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.VehicleSheetLabel);}
});

test('Händlerbogen: Ladenansicht scrollt im Fenster; Systemvorlagen im dunklen Bogen lesbar (#101)', () => {
 const css=read('styles/dsa5-helpers-character-sheet.css');
 assert(/\.dsa5h-shop-window \{[^}]*min-height: 0;[^}]*overflow-y: auto;/.test(css),'Ladenansicht scrollt');
 assert(css.includes(':is(.dsa5h-group, .dsa5h-vehicle) :is(.dsa5h-group-system, .dsa5h-vehicle-system) .row-section :is(b, span, label, div, i)'),'Zeilen der Systemvorlagen folgen den Tokens');
 assert(css.includes('.healthbar *'),'Leisten der Besatzungskarten bleiben hell beschriftet');
});

test('Dunkles Thema mobil (#61): eine Einstellung, Klasse am Body, Palette und Fenster im CSS', () => {
 const shell=read('scripts/mobile/shell.js'),mob=read('scripts/mobile/mobile.js'),css=read('styles/dsa5-helpers-mobile.css');
 assert(shell.includes('export function isDarkScheme')&&shell.includes("game.settings.get(MODULE_ID, 'theme') === 'dark'"),'Quelle: Modul-Einstellung theme');
 assert(!/set\('core', 'uiConfig'/.test(shell),'Foundrys Farbschema bleibt unberührt (DSA5 fragt sonst nach dem Skin)');
 assert(mob.includes("classList.toggle('dsa5h-m-dark', isDarkScheme())")&&mob.includes('`${MODULE_ID}.theme`'),'Klasse am Body, folgt der Einstellung');
 for(const v of ['--dsa5h-m-paper','--dsa5h-m-ink','--dsa5h-m-surface','--dsa5h-m-dangertext','--dsa5h-m-accenttext'])assert(new RegExp('body\.dsa5h-mobile\.dsa5h-m-dark \{[^}]*'+v+':').test(css),'dunkle Variable '+v);
 assert(css.includes('.dsa5h-m-dark .dsa5h-m-window:not(.dsa5-helpers-sheet)')&&css.includes('--color-text-primary: var(--dsa5h-m-ink)'),'Systemfenster dunkel');
 assert(!/rgba\(255, 250, 238/.test(css.replace(/--dsa5h-m-sheen1: rgba\(255, 250, 238, \.85\);/,'')),'keine festen hellen Verläufe mehr');
});

test('Standard-Bögen: Einstellung je Bogentyp (NSC, Gruppe, Fahrzeug), mobil immer der Helfer-Bogen', async () => {
 const main=read('scripts/dsa5-helpers.js');
 for(const key of ['defaultNpcSheet','defaultGroupSheet','defaultVehicleSheet'])assert(main.includes(`'${key}'`),key);
 assert(main.includes('export function applyDefaultSheets')&&main.includes('let wanted = !!mobileMode')&&main.indexOf('await registerVehicleSheet();')<main.indexOf('applyDefaultSheets();', main.indexOf('await registerVehicleSheet();')),'nach der Registrierung, mobil immer');
 const {SHEET_SETTINGS}=await import(dataUrl(read('scripts/apps/sheet-settings.js')));
 for(const key of ['defaultSheet','defaultCreatureSheet','defaultNpcSheet','defaultGroupSheet','defaultVehicleSheet'])assert(SHEET_SETTINGS.some(s=>s.key===key&&s.kind==='checkbox'),key);
 for(const l of ['de','en']){const S=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Settings;for(const k of ['DefaultSheet','DefaultCreatureSheet','DefaultNpcSheet','DefaultGroupSheet','DefaultVehicleSheet'])assert(S[k].Name&&S[k].Hint,l+' '+k);}
 assert(read('scripts/compat/merchant-return.js').includes("dsa5h-mobile"),'Rückweg aus Händlermodus mobil in den Helfer-Bogen');
});

test('Händler- und Schatzbogen (#77/#78): Ladenansicht, Aktionen des Systems, Registrierung, Rückweg', async () => {
 const shop=read('templates/actors/merchant/shop.hbs');
 // Jede Aktion der Ladenansicht und der Besitzer-Vorlage gibt es im Händlerbogen des Systems (oder im Bogen selbst)
 const sources=[...systemJs([]),fs.readFileSync(path.join(app,'client/applications/api/document-sheet.mjs'),'utf8')].join('\n');
 for(const file of ['templates/actors/merchant/shop.hbs','templates/actors/merchant/merchant-admin.hbs'])
  for(const [,action] of read(file).matchAll(/data-action="([\w-]+)"/g)) if(fs.existsSync(systemBundle)) assert(new RegExp('\\b'+action+'\\s*:').test(sources),action+' ohne Handler');
 for(const part of ['dsa5h-shop-split','dsa5h-shop-row','tradeWrapper','data-fct="{{fct}}"','sellItem','buyItem','dsa5h-shop-search','stall.sellTiles','stall.tiles'])assert(shop.includes(part),'shop.hbs: '+part);
 assert(!shop.includes('class="gearSearch"'),'Suche des Systems hängt an dessen Inventarlisten (Fehler _filterGear), eigene Suche');
 // Ladenansicht als Zweig der Hauptvorlage, Besitzeransicht im Inventar-Reiter
 const main=read('templates/actors/dsa5-helpers-character-sheet.hbs');
 assert(main.indexOf('dsa5h.shop')>-1&&main.indexOf('dsa5h.shop')<main.indexOf('dsa5h.limited'),'Ladenansicht vor „eingeschränkt“');
 assert(read('templates/actors/parts/inventory.hbs').includes('dsa5h.merchantAdmin'));
 // #122: Ohne Händlertyp (Bogen von Hand gewählt) trotzdem die Besitzeransicht — nur deren Zugang bietet die Typwahl
 assert(/merchantAdmin = !activated \? \{ kind: kind \?\? 'none'/.test(read('scripts/sheets/dsa5-helpers-merchant-sheet.js')),'Typwahl ohne Händlertyp');
 if(fs.existsSync(path.join(dataRoot,'systems/dsa5/templates/actors/merchant/merchant-access.hbs')))assert(fs.readFileSync(path.join(dataRoot,'systems/dsa5/templates/actors/merchant/merchant-access.hbs'),'utf8').includes('action="setMerchantType"'),'Typwahl des Systems im Zugang');
 // Klasse: Mixin des Systems über dem Helfer-Bogen, ein Wurzelteil, Registrierung im ready-Hook mit Vorlagen des Systems
 const js=read('scripts/sheets/dsa5-helpers-merchant-sheet.js');
 assert(js.includes('MerchantSheetMixin')&&js.includes('static PARTS = helper ?')&&js.includes('loadTemplates')&&js.includes("types: [type]"),'Mixin, ein Wurzelteil, Vorlagen laden, Registrierung');
 for(const type of ['character','npc','creature','vehicle'])assert(js.includes(type+':'),type);
 const entry=read('scripts/dsa5-helpers.js');
 assert(entry.includes('await registerMerchantSheets();')&&entry.includes('merchant/shop.hbs')&&entry.includes('merchant/merchant-admin.hbs'));
 for(const l of ['de','en']){const j=JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Merchant;for(const k of ['SheetLabel','TabShop','TabLoot','Goods','InLoot','Bag','OwnBag','Take','PutIn','NothingToSell','ViewGoods','ChangeBuyer','OwnHero','Locked','Open'])assert(j[k],l+' '+k);}
 // Rückweg-Hook: Typwechsel ohne Bogenwechsel des Systems (Helfer-Bogen bleibt stehen) → unser Händlerbogen und zurück
 const savedFoundry=global.foundry;let savedCONFIG=global.CONFIG;
 const get=(o,k)=>k.split('.').reduce((a,p)=>a?.[p],o);
 const set=(o,k,v)=>{const ps=k.split('.');let a=o;for(const p of ps.slice(0,-1))a=a[p]??={};a[ps.at(-1)]=v;};
 class ForcedDeletion {}
 global.foundry={utils:{getProperty:get,setProperty:set,hasProperty:(o,k)=>get(o,k)!==undefined},data:{operators:{ForcedDeletion}}};
 try {
  const {applyMerchantReturn}=await esm('scripts/compat/merchant-return.js');
  const actor=(type,core,stored,merchantType='none')=>({type,system:{merchant:{merchantType}},getFlag:(scope,key)=>scope==='core'?core:(key==='sheetBeforeMerchant'?stored:undefined)});
  let ch={system:{merchant:{merchantType:'loot'}}};
  assert.equal(applyMerchantReturn(actor('creature','dsa5-helpers.Dsa5HelpersCreatureSheet'),ch),'remember');
  assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersCreatureMerchantSheet');assert.equal(ch.flags['dsa5-helpers'].sheetBeforeMerchant,'dsa5-helpers.Dsa5HelpersCreatureSheet');
  ch={system:{merchant:{merchantType:'none'}}};
  assert.equal(applyMerchantReturn(actor('creature','dsa5-helpers.Dsa5HelpersCreatureMerchantSheet','dsa5-helpers.Dsa5HelpersCreatureSheet','loot'),ch),'restore');
  assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersCreatureSheet');assert(ch.flags['dsa5-helpers'].sheetBeforeMerchant instanceof ForcedDeletion);
  // Fremder oder Systembogen: nichts anfassen
  ch={system:{merchant:{merchantType:'loot'}}};assert.equal(applyMerchantReturn(actor('npc','dsa5.ActorSheetdsa5NPC'),ch),undefined);assert.equal(ch.flags,undefined);
  // System schreibt bei unserem Standard seinen Händlerbogen → unserer
  ch={flags:{core:{sheetClass:'dsa5.MerchantSheetDSA5'}}};assert.equal(applyMerchantReturn(actor('npc',undefined),ch,{},true),'remember');assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersNpcMerchantSheet');
  // #122: Unser Händlerbogen nicht registriert → Händlerbogen des Systems statt eines ungültigen Flags, und zurück
  savedCONFIG=global.CONFIG;global.CONFIG={Actor:{sheetClasses:{npc:{'dsa5-helpers.Dsa5HelpersNpcSheet':{},'dsa5.MerchantSheetDSA5':{}}}}};
  ch={system:{merchant:{merchantType:'merchant'}}};assert.equal(applyMerchantReturn(actor('npc','dsa5-helpers.Dsa5HelpersNpcSheet'),ch),'remember');assert.equal(ch.flags.core.sheetClass,'dsa5.MerchantSheetDSA5');
  ch={system:{merchant:{merchantType:'none'}}};assert.equal(applyMerchantReturn(actor('npc','dsa5.MerchantSheetDSA5','dsa5-helpers.Dsa5HelpersNpcSheet','merchant'),ch),'restore');assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersNpcSheet');
  // Händlerbogen von Hand gewählt (kein Merkzettel), „Normale Person“ → in unserem NSC-Bogen bleiben, nicht im System
  global.CONFIG={Actor:{sheetClasses:{npc:{'dsa5.ActorSheetdsa5NPC':{},'dsa5-helpers.Dsa5HelpersNpcSheet':{},'dsa5-helpers.Dsa5HelpersNpcMerchantSheet':{}}}}};
  ch={system:{merchant:{merchantType:'none'}}};assert.equal(applyMerchantReturn(actor('npc','dsa5-helpers.Dsa5HelpersNpcMerchantSheet',undefined,'merchant'),ch),'restore');assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersNpcSheet');
  ch={system:{merchant:{merchantType:'none'}},flags:{core:{sheetClass:'dsa5.ActorSheetdsa5NPC'}}};assert.equal(applyMerchantReturn(actor('npc','dsa5-helpers.Dsa5HelpersNpcMerchantSheet',undefined,'merchant'),ch),'restore');assert.equal(ch.flags.core.sheetClass,'dsa5-helpers.Dsa5HelpersNpcSheet');
  // Ist unserer Standard, bleibt es beim Standard-Bogen
  ch={system:{merchant:{merchantType:'none'}}};applyMerchantReturn(actor('npc','dsa5-helpers.Dsa5HelpersNpcMerchantSheet',undefined,'merchant'),ch,{},true);assert.equal(ch.flags.core.sheetClass,'');
 } finally { global.foundry=savedFoundry; global.CONFIG=savedCONFIG; }
});

test('8.1.1: dunkles Foundry-Design, Fahrzeug-Umschalter, Journal-Ordner mobil, Sprachen umbrechen',()=>{
 // Jede --dsa-*-Variable, die das System im dunklen Design am body überschreibt und in :root hell definiert, setzt der helle Bogen zurück.
 const css=read('styles/dsa5-helpers-character-sheet.css');const block=css.match(/body\.theme-dark \.dsa5-helpers-sheet:not\(\[data-theme="dark"\]\) \{([^}]*)\}/);assert(block,'Rücksetzblock fehlt');
 const sys=fs.readFileSync(path.join(dataRoot,'systems/dsa5/styles/css/dsa5.css'),'utf8');const dark=[...sys.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(m=>m[1].trim()==='body.theme-dark,.themed.theme-dark').flatMap(m=>[...m[2].matchAll(/(--dsa-[\w-]+):/g)].map(x=>x[1]));
 const rootKeys=new Set([...sys.matchAll(/(?:^|})\s*:root\{([^}]*)\}/g)].flatMap(m=>[...m[1].matchAll(/(--dsa-[\w-]+):/g)].map(x=>x[1])));
 assert(dark.length>20&&rootKeys.size>20,"Systemvariablen nicht gefunden");for(const key of dark)if(rootKeys.has(key))assert(block[1].includes(key+':'),'nicht zurückgesetzt: '+key);
 assert(/SWITCH_TYPES = \[[^\]]*'vehicle'/.test(read('scripts/sheet-switcher.js')));
 const mobile=read('styles/dsa5-helpers-mobile.css');assert(!/#e3d7c3 4px/.test(mobile));assert((mobile.match(/--dsa5h-m-folder:/g)||[]).length===2);
 assert(read('templates/actors/parts/cover-sidebar.hbs').includes('{{#if wrap}} class="dsa5h-side-wrap"{{/if}}'));assert(read('scripts/sheets/dsa5-helpers-character-sheet.js').includes("join(', '), wrap: true })"));
});

test('8.1.1: dunkles Modul-Design mit Foundry-Dunkelwerten, Reiter-Etiketten im herausgelösten Fenster',()=>{
 // Foundry färbt Beschriftungen/Hinweise der Systemvorlagen über --color-form-* am Fenster; im dunklen Modul-Design hell.
 const css=read('styles/dsa5-helpers-character-sheet.css');const block=css.match(/\.dsa5-helpers-sheet\.application\[data-theme="dark"\] \{([^}]*)\}/);assert(block,'Dunkelblock fehlt');
 for(const [k,v] of [['--color-form-label','var(--color-light-4)'],['--color-form-hint','var(--color-light-5)'],['--color-text-secondary','var(--color-light-3)'],['--color-text-emphatic','var(--color-light-1)']])assert(block[1].includes(k+': '+v+';'),k);
 // Jede Variable des hellen Blocks „Unabhängig vom DSA5-Design“ hat ein dunkles Gegenstück.
 const light=css.match(/:where\(body\.dsa5-modern, body\.dsa5-immersive\) \.dsa5-helpers-sheet \{([^}]*)\}/)[1];for(const m of light.matchAll(/(--[\w-]+):/g))assert(block[1].includes(m[1]+':'),'fehlt dunkel: '+m[1]);
 assert(block[1].includes('--dsa-surface:'));
 // Herausgelöst: Klasse aus detached-rail.js, Etikett links; Leiste oben (<= 640px) ohne Etikett.
 assert(read('scripts/sheets/detached-rail.js').includes("classList?.toggle('dsa5h-detached', detached)"));
 assert(/\.dsa5-helpers-sheet\.dsa5h-detached \.dsa5h-rail-label \{[^}]*right: calc\(100% \+ 14px\)/.test(css));
 const narrow=css.slice(css.indexOf('@media (max-width: 640px) {'));assert(/nav\.dsa5h-rail \.dsa5h-rail-label \{\s*display: none !important;/.test(narrow.slice(0,narrow.indexOf('@container'))));
});

test('Geldbörse (#104): Geld-Panel zeigt nur Zahlungsmittel, Knopf zählt weitere Währungen, Fenster mit Gegenwert und Entfernen',async()=>{
 const {sheet,context}=await prepare();
 const coin=(id,sub,price,qty)=>({_id:id,id,name:'Money-'+id,img:'x.webp',type:'money',system:{subcategory:sub,price:{value:price},quantity:{value:qty}}});
 context.prepare.money.coins=[coin('D',0,10,1),coin('O',1,1.5,3),coin('S',0,1,2),coin('M',1,0.2,14)];
 context.dsa5h.money=sheet._moneyPanel(context.prepare);
 assert.deepEqual(context.dsa5h.money.coins.map(c=>c._id),['D','S'],'nur Zahlungsmittel in der Zeile, Reihenfolge des Systems');
 assert.equal(context.dsa5h.money.extraCount,2);
 let html=render(context);
 assert.equal(elements(html,el=>el.attribs?.class==='money-change').length,2,'weitere Währungen nicht im Panel');
 const open=elements(html,el=>el.attribs?.['data-action']==='dsa5hOpenWallet');assert.equal(open.length,1);
 assert(dom.textContent(open[0]).includes('+2 weitere'));
 context.prepare.money.coins=[coin('D',0,10,1)];context.dsa5h.money=sheet._moneyPanel(context.prepare);html=render(context);
 assert(!dom.textContent(elements(html,el=>el.attribs?.['data-action']==='dsa5hOpenWallet')[0]).includes('weitere'),'ohne weitere Währungen kein Zähler');
 assert(read('scripts/sheets/dsa5-helpers-character-sheet.js').includes('dsa5hOpenWallet: this._openWallet'),'Aktion im Bogen');
 const W=await import(dataUrl(read('scripts/apps/wallet.js')));
 assert(W.isExtraCurrency({system:{subcategory:1}})&&W.isExtraCurrency({system:{subcategory:'1'}})&&!W.isExtraCurrency({system:{subcategory:0}}));
 const list=[coin('S',0,1,2),{type:'equipment'},coin('D',0,10,1),coin('O',1,1.5,3)];
 assert.deepEqual(W.moneyItems({items:{filter:fn=>list.filter(fn)}}).map(c=>c.id),['D','O','S'],'nur Münzen, nach Wert absteigend');
 missing.clear();
 const tpl=H.compile(read('templates/wallet.hbs'));
 const data={editable:true,payment:[{id:'D',name:'Dukaten',img:'',quantity:1}],extra:[{id:'M',name:'Marawedi',img:'',quantity:14,worth:'2,80'},{id:'B',name:'Fremdmünze',img:'',quantity:5,worth:null,confirm:true}],sum:'12,00'};
 html=tpl(data);
 assert.deepEqual([...missing],[],'alle Texte übersetzt');
 assert(html.includes('≈ 2,80 Silbertaler'),'Gegenwert der weiteren Währung');
 assert.equal(elements(html,el=>el.attribs?.class==='dsa5h-wallet-worth').length,1,'ohne Wert am Item kein Gegenwert');
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='askRemove').length,1,'Entfernen nur bei weiteren Währungen');
 assert.equal(elements(html,el=>el.attribs?.['data-action']==='confirmRemove').length,1,'Rückfrage an Ort und Stelle');
 assert(html.includes('12,00 Silbertaler'));
 html=tpl({...data,editable:false});
 assert.equal(elements(html,el=>['askRemove','confirmRemove'].includes(el.attribs?.['data-action'])).length,0,'ohne Recht kein Entfernen');
 assert(elements(html,el=>el.attribs?.class==='dsa5h-wallet-qty').every(el=>'disabled' in el.attribs),'ohne Recht nur lesen');
 for(const l of ['de','en'])assert(JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS.Wallet.Worth.includes('{value}'));
});

test('Fenster mit automatischer Höhe bleiben im Bildschirm (#108): Einstellungen scrollen, Speichern bleibt, Götter-Übersicht begrenzt',()=>{
 const js=read('scripts/apps/sheet-settings.js');
 assert.match(js,/contentClasses: \['standard-form'\], resizable: true/,'Einstellungsfenster in der Größe änderbar');
 assert.match(js,/scrollable: \['\.dsa5h-sheet-settings-fields'\]/,'Scrollposition der Liste bleibt beim Neuzeichnen');
 assert(read('templates/sheet-settings.hbs').includes('<div class="dsa5h-sheet-settings-fields">'));
 const css=read('styles/dsa5-helpers-character-sheet.css');
 assert.match(css,/\.dsa5-helpers-sheet-settings \{\s*max-height: calc\(100dvh - 16px\);/);
 assert.match(css,/\.dsa5-helpers-sheet-settings \.dsa5h-sheet-settings-fields \{[^}]*overflow-y: auto;/);
 assert.match(css,/\.dsa5-helpers-sheet-settings \.dsa5h-sheet-settings > \.form-footer \{\s*flex: none;/);
 assert.match(css,/\.dsa5-helpers-sheet \.dsa5h-god-pop \{[^}]*max-height: calc\(100dvh - 16px\);[^}]*overflow-y: auto;/);
 assert.match(css,/\.dsa5-helpers-wallet \{\s*max-height: calc\(100dvh - 16px\);/,'Geldbörse (#104) ebenso');
});

test('Hausregeln Sitzungs-Schips (#70) und Gebundene AP (#69): Rechenlogik, Texte, Einstiege', async () => {
 const S=await import(dataUrl(read('scripts/house-rules/session-schips.js')));
 // Sitzungsstart: 0 Schips → 1, wer welche hat, behält sie; ohne Obergrenze kein Schip.
 assert.deepEqual(S.sessionPlan([{id:'a',value:0,max:3},{id:'b',value:2,max:3},{id:'c',value:0,max:0}]).map(h=>h.gain),[1,0,0]);
 assert.deepEqual(S.parseGroupSchips('2/5'),{current:2,max:5});assert.deepEqual(S.parseGroupSchips(''),{current:0,max:0});
 assert.deepEqual(S.heroSchips({id:'x',name:'Alrik',system:{status:{fatePoints:{value:'1',max:4}}}}),{id:'x',name:'Alrik',value:1,max:4});
 const B=await import(dataUrl(read('scripts/house-rules/bound-ap.js')));
 // Kalender wie der aventurische: 12 Monate à 30 Tage, dazu die Namenlosen Tage (5, Schalttage), Tag = 86400 s.
 const months=[...Array(12)].map((_,i)=>({name:'M'+i,days:30})).concat([{name:'Namenlos',days:5}]);
 const cal={months:{values:months},
  timeToComponents(t){const day=Math.floor(t/86400);const year=Math.floor(day/365);let d=day%365,m=0;while(d>=months[m].days){d-=months[m].days;m++;}return {year,day:day%365,month:m,dayOfMonth:d,hour:0,minute:0,second:0,leapYear:false};},
  componentsToTime(c){return ((c.year*365)+(c.day??0))*86400;}};
 const at=(y,m,d)=>((y*365)+m*30+d)*86400;
 assert.equal(B.addMonth(cal,at(1047,1,14)),at(1047,2,14),'15. Travia → 15. Boron (gleicher Tag, nächster Monat)');
 assert.equal(B.addMonth(cal,at(1047,11,14)),at(1048,0,14),'Rahja → Praios des Folgejahrs, Namenlose Tage zählen nicht (im System ohne intercalary)');
 assert.equal(B.addMonth(null,1000),1000+30*86400,'ohne Kalender 30 Tage');
 assert.equal(B.loyaltyCost(3,[2,2,2,2]),6);assert.equal(B.loyaltyCost(0,[2]),0);
 const entries=[
  {id:'a',category:'companion',ap:20,lostAt:1,unlockAt:100,used:[{ap:5}]},
  {id:'b',category:'companion',ap:10,lostAt:2,unlockAt:500,used:[]},
  {id:'c',category:'item',ap:8,lostAt:3,unlockAt:50,used:[]}];
 const sum=B.summary(entries,200);
 assert.deepEqual(sum.companion,{bound:25,available:15,nextUnlock:500});assert.deepEqual(sum.item,{bound:8,available:8,nextUnlock:null});
 assert.deepEqual(B.allocate(entries,'companion',12,200),[{id:'a',ap:12}],'nur freigegebene Verluste');
 assert.equal(B.allocate(entries,'companion',16,200),null,'zu viel: nichts');
 assert.deepEqual(B.allocate(entries,'companion',20,600),[{id:'a',ap:15},{id:'b',ap:5}],'älteste zuerst, auf mehrere verteilt');
 assert.equal(B.allocate(entries,'item',8,10),null,'vor Ablauf der Frist nichts einsetzbar');
 // Texte in beiden Sprachen, Buchseiten geladen, Einstiege im Modul-Bogen und im HUD.
 const own=l=>JSON.parse(read(`lang/${l}.json`)).DSA5HELPERS;
 for(const l of ['de','en']){const h=own(l).HouseRules;
  for(const key of ['Title','Summary','SummaryLine','SheetLine','Open','Record','Use','Request','Chat','History','Page'])assert(h.boundAP[key],l+' boundAP.'+key);
  for(const key of ['Title','Summary','Start','Bonus','Group','AskLogin','ChatTitle','Page'])assert(h.sessionSchips[key],l+' sessionSchips.'+key);
  for(const key of [...read('templates/house-rules/bound-ap.hbs').matchAll(/boundAP\.Page\.(\w+)/g)].map(m=>m[1]))assert(h.boundAP.Page[key],l+' Seite '+key);
  for(const key of [...read('templates/house-rules/session-schips.hbs').matchAll(/sessionSchips\.Page\.(\w+)/g)].map(m=>m[1]))assert(h.sessionSchips.Page[key],l+' Seite '+key);
  assert(own(l).Hud.Short.boundAP&&own(l).Hud.Short.bonusSchip,l+' HUD-Kurznamen');}
 const entry=read('scripts/dsa5-helpers.js');for(const p of ['bound-ap.hbs','session-schips.hbs'])assert(entry.includes('templates/house-rules/'+p),p+' wird geladen');
 assert(/dsa5h\.boundAP/.test(read('templates/actors/parts/main.hbs')),'Zeile unter Erfahrung');
 assert(read('scripts/sheets/dsa5-helpers-character-sheet.js').includes("dsa5hBonusSchip: this._bonusSchip"),'Bonus-Schip im Kopfmenü des Modul-Bogens');
 assert(/data-action="startSession"/.test(read('templates/house-rules/session-schips.hbs'))&&read('scripts/apps/house-rules.js').includes('startSession:'),'Sitzungsstart auf der Buchseite');
});

