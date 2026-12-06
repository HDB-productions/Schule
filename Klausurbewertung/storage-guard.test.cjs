const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/app.js','utf8');
function fixture() {
  const initial = {version:1,exams:[],currentExamId:null,taskBlockLibrary:[],classListLibrary:[]};
  const key = 'klausurbewertung.nobuild.v1';
  const map = new Map([[key,JSON.stringify(initial)]]);
  const localStorage = {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  const handlers = {};
  const root = {innerHTML:'',querySelector:()=>null,addEventListener:(type, handler)=>handlers[type]=handler};
  const context = {console,Date,JSON,Map,Set,Math,structuredClone,
    window:{localStorage,setTimeout:()=>1,clearTimeout:()=>{},addEventListener:()=>{}},
    document:{getElementById:id=>id==='app'?root:null}};
  vm.createContext(context);
  vm.runInContext(source.slice(0,source.lastIndexOf('})();')) +
    '\nglobalThis.api={mutateStore,safeSetStorage,rescaleCriterionAfterMaxPointsChange,getStore:()=>store,isLocked:()=>archiveLocked,setClient:c=>cloudClient=c};})();',context);
  return {api:context.api,map,key,handlers,root};
}
test('normal saves keep the current archive writable',()=>{
 const {api,map,key}=fixture();
 api.mutateStore(s=>({...s,taskBlockLibrary:[{id:'template',nodes:[]}]}));
 assert.equal(JSON.parse(map.get(key)).taskBlockLibrary.length,1);
 assert.equal(api.isLocked(),false);
 api.mutateStore(s=>({...s,taskBlockLibrary:[]}));
 assert.equal(JSON.parse(map.get(key)).taskBlockLibrary.length,0);
});
test('another tab writing offline blocks stale saves and invalidates in-flight sync',()=>{
 const {api,map,key}=fixture();let suspends=0;
 api.setClient({suspend(){suspends++}});
 const latest={version:1,exams:[],currentExamId:null,taskBlockLibrary:[{id:'newer',nodes:[]}],classListLibrary:[]};
 const raw=JSON.stringify(latest);map.set(key,raw);
 api.mutateStore(s=>({...s,taskBlockLibrary:[{id:'stale',nodes:[]}]}));
 assert.equal(api.isLocked(),true);assert.equal(suspends,1);
 assert.equal(map.get(key),raw);
 assert.equal(api.safeSetStorage(JSON.stringify(api.getStore())),false);
 assert.equal(map.get(key),raw);
});

test('proportional reweighting respects exact half-point boundaries', () => {
  const {api} = fixture();
  for (const [points, from, to, expected] of [
    [1, 3, 6, 2], [2, 3, 6, 4], [1, 6, 3, 0.5], [1, 3, 5, 1.5],
    [0.8, 0.96, 1.8, 1.5], [0.8, 1.6, 3, 1.5], [1, 3, 5.999999999999999, 1.5],
    [1e-7, 2e-7, 3, 1.5], [0, 3, 6, 0], ["1", 3, 6, 2]
  ]) {
    const exam = {metadata:{},structure:[{id:'criterion',type:'criterion',isScorable:true,maxPoints:from}],
      evaluations:{entry:{criterionId:'criterion',achievedPoints:points}}};
    api.rescaleCriterionAfterMaxPointsChange(exam, 'criterion', to, 'proportional');
    assert.equal(exam.evaluations.entry.achievedPoints, expected, `${points}/${from} → /${to}`);
  }
});
test('absolute mode still caps points and leaves empty and unrelated entries alone', () => {
  const {api} = fixture();
  const unset = {criterionId:'criterion',achievedPoints:0,isUnset:true};
  const unrelated = {criterionId:'other',achievedPoints:2};
  const exam = {metadata:{},structure:[{id:'criterion',type:'criterion',isScorable:true,maxPoints:6}],
    evaluations:{entry:{criterionId:'criterion',achievedPoints:4},unset,unrelated}};
  api.rescaleCriterionAfterMaxPointsChange(exam, 'criterion', 3, 'absolute');
  assert.equal(exam.evaluations.entry.achievedPoints, 3);
  assert.equal(exam.evaluations.unset, unset);
  assert.equal(exam.evaluations.unrelated, unrelated);
});

test('max-points field and proportional button save the corrected scores', () => {
  const {api,map,key,handlers,root} = fixture();
  const click = dataset => handlers.click({target:{closest:()=>({dataset})}});
  click({action:'seed-demo'});
  const exam = api.getStore().exams[0];
  const criterion = exam.structure.find(node => node.isScorable && node.maxPoints === 3);
  api.mutateStore(store => {
    store.exams[0].students.forEach((student, i) => {
      store.exams[0].evaluations[student.id+'::'+criterion.id] = {
        studentId:student.id, criterionId:criterion.id, achievedPoints:i+1,
        scoreModeUsedLast:'points', rawInputValue:String(i+1), isUnset:false
      };
    });
    return store;
  });
  handlers.change({target:{
    matches: selector => selector === '[data-node-id][data-node-field]',
    dataset:{nodeId:criterion.id,nodeField:'maxPoints'}, value:'6'
  }});
  assert.match(root.innerHTML, /Leistungen proportional mitskalieren/);
  click({action:'apply-max-change',mode:'proportional'});
  const saved = JSON.parse(map.get(key)).exams[0];
  assert.equal(saved.structure.find(node => node.id === criterion.id).maxPoints, 6);
  assert.deepEqual(Object.values(saved.evaluations).map(entry => entry.achievedPoints), [2,4]);
});
